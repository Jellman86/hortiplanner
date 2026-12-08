using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using static Hortiplanner.Api.Buying.PurchaseEndpoints;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Changing a purchase: in one go it is voided and the corrected one saved in its place, keeping when it was paid and
/// its receipts. A batch started from one of its lines moves to the corrected line, so it keeps its cost; such a line
/// can't be taken off or made into compost, and the supplier and day stay as they are, because the batch's own
/// supplier and start came from them.
/// </summary>
internal static class PurchaseCorrections
{
    public static async Task<IResult> CorrectAsync(Guid id, CorrectionRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var newId = request.Id ?? Guid.CreateVersion7();
        await store.LockRequestAsync(newId, cancellationToken);
        var person = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var fingerprint = RequestFingerprint.For(new { id, request });

        if (await db.Purchases.AsNoTracking().FirstOrDefaultAsync(purchase => purchase.Id == newId, cancellationToken) is { } stored)
        {
            return stored.RecordedBy == person && stored.ReplacesPurchaseId == id && string.Equals(stored.RequestFingerprint, fingerprint, StringComparison.Ordinal)
                ? TypedResults.Ok(new PurchaseCreated(stored.Id)) : TypedResults.Conflict(new PurchaseRefused("IdInUse"));
        }

        // Held until saved, so a batch can't be started from one of its lines, nor the purchase paid or voided, meanwhile.
        await db.Database.ExecuteSqlInterpolatedAsync($"SELECT 1 FROM purchases WHERE id = {id} FOR UPDATE", cancellationToken);
        var old = await db.Purchases.Include(purchase => purchase.Lines).SingleOrDefaultAsync(purchase => purchase.Id == id, cancellationToken);

        if (old is not { VoidedAt: null })
        {
            return TypedResults.NotFound();
        }

        if (!IsValid(request, old, newId)
            || !await PurchaseEndpoints.ExplicitPlantsActiveAsync(request.Lines.Select(line => line.PlantId), db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        var oldLineIds = old.Lines.Select(line => line.Id).ToList();
        var batches = await db.Batches
            .Where(batch => batch.PurchaseLineId != null && oldLineIds.Contains(batch.PurchaseLineId.Value))
            .ToListAsync(cancellationToken);

        var (linkedStock, consumedStock) = await LoadAndLockSeedStockAsync(oldLineIds, db, cancellationToken);

        if (RefusalFor(request, old, batches, linkedStock, consumedStock) is { } refused)
        {
            return TypedResults.Conflict(new PurchaseRefused(refused));
        }

        var now = DateTimeOffset.UtcNow;
        var (corrected, moved, requestsByLine) = Corrected(request, old, newId, person, fingerprint);
        old.VoidedAt = now;
        db.Purchases.Add(corrected);
        MoveBatches(batches, moved, person, db);
        var directBatchLines = batches.Select(batch => batch.PurchaseLineId!.Value).ToHashSet();
        await MoveSeedStockAsync(old, corrected, linkedStock, consumedStock, moved, requestsByLine, directBatchLines, now, person, db, cancellationToken);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            return TypedResults.BadRequest();
        }

        await CopyReceiptsAsync(id, newId, db, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/purchases/{newId}", new PurchaseCreated(newId));
    }

    private static async Task<(List<SeedStock> Linked, HashSet<Guid> Consumed)> LoadAndLockSeedStockAsync(
        List<Guid> oldLineIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var stockIds = await db.SeedStock.AsNoTracking()
            .Where(stock => stock.PurchaseLineId != null && oldLineIds.Contains(stock.PurchaseLineId.Value))
            .Select(stock => stock.Id)
            .ToArrayAsync(cancellationToken);
        await SeedStockAccounting.LockStockAsync(db, stockIds, cancellationToken);
        var linkedStock = stockIds.Length == 0
            ? []
            : await db.SeedStock.Where(stock => stockIds.Contains(stock.Id)).ToListAsync(cancellationToken);
        var consumedStock = (await SeedStockAccounting.LoadStandingUsageAsync(db, stockIds, cancellationToken))
            .Select(usage => usage.SeedStockId)
            .ToHashSet();
        return (linkedStock, consumedStock);
    }

    private static Task<int> CopyReceiptsAsync(Guid oldId, Guid newId, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Database.ExecuteSqlInterpolatedAsync($"""
            INSERT INTO purchase_receipts (id, purchase_id, content_type, content, uploaded_by, created_at)
            SELECT gen_random_uuid(), {newId}, content_type, content, uploaded_by, created_at
            FROM purchase_receipts WHERE purchase_id = {oldId} AND removed_at IS NULL ORDER BY id
            """, cancellationToken);

    private static bool IsValid(CorrectionRequest request, Purchase old, Guid newId)
    {
        var replaced = request.Lines.Select(line => line.ReplacesLineId).OfType<Guid>().ToList();
        return newId != Guid.Empty
            && newId != old.Id
            && request.Lines.Count > 0
            && request.Lines.All(line => PurchaseEndpoints.IsValid(line.AsLine()))
            && request.PurchasedOn <= LatestAllowedDate
            && replaced.Distinct().Count() == replaced.Count
            && replaced.All(lineId => old.Lines.Any(line => line.Id == lineId));
    }

    /// <summary>Why the change can't be made to a purchase that batches or sown seed stock came from, or null if it can.</summary>
    private static string? RefusalFor(
        CorrectionRequest request,
        Purchase old,
        List<Batch> batches,
        List<SeedStock> linkedStock,
        HashSet<Guid> consumedStock)
    {
        var started = batches.Select(batch => batch.PurchaseLineId!.Value).ToHashSet();
        if (started.Count > 0)
        {
            if (!started.All(lineId => request.Lines.Any(line => line.ReplacesLineId == lineId)))
            {
                return "BatchLineRemoved";
            }

            if (request.Lines.Any(line => line.ReplacesLineId is { } lineId && started.Contains(lineId) && line.AsLine().ResolvedKind() == PurchaseLineKind.Sundries))
            {
                return "BatchLineNotPlants";
            }

            if (request.SupplierId != old.SupplierId || request.PurchasedOn != old.PurchasedOn)
            {
                return "BatchLocksHeader";
            }
        }

        var consumedLines = linkedStock
            .Where(stock => consumedStock.Contains(stock.Id) && stock.PurchaseLineId != null)
            .Select(stock => stock.PurchaseLineId!.Value)
            .ToHashSet();

        if (consumedLines.Count == 0)
        {
            return null;
        }

        if (!consumedLines.All(lineId => request.Lines.Any(line => line.ReplacesLineId == lineId)))
        {
            return "SeedStockLineRemoved";
        }

        if (request.Lines.Any(line => line.ReplacesLineId is { } lineId && consumedLines.Contains(lineId) && line.AsLine().ResolvedKind() != PurchaseLineKind.Seed))
        {
            return "SeedStockLineNotSeed";
        }

        return request.SupplierId != old.SupplierId || request.PurchasedOn != old.PurchasedOn ? "SeedStockLocksHeader" : null;
    }

    private static async Task MoveSeedStockAsync(
        Purchase old,
        Purchase corrected,
        List<SeedStock> linkedStock,
        HashSet<Guid> consumedStock,
        Dictionary<Guid, Guid> moved,
        Dictionary<Guid, CorrectionLine> requestsByLine,
        HashSet<Guid> directBatchLines,
        DateTimeOffset now,
        Guid person,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var oldLinesById = old.Lines.ToDictionary(line => line.Id);
        var newLinesById = corrected.Lines.ToDictionary(line => line.Id);
        var carriedLineIds = new HashSet<Guid>();
        var linkedIds = linkedStock.Select(s => s.Id).ToArray();
        var adjustedStock = linkedIds.Length == 0
            ? []
            : (await db.SeedStockAdjustments.AsNoTracking()
                .Where(a => linkedIds.Contains(a.SeedStockId))
                .Select(a => a.SeedStockId)
                .Distinct()
                .ToListAsync(cancellationToken)).ToHashSet();

        foreach (var stock in linkedStock)
        {
            if (stock.PurchaseLineId is { } oldLineId
                && moved.TryGetValue(oldLineId, out var newLineId)
                && newLinesById.TryGetValue(newLineId, out var replacement)
                && replacement.Kind == PurchaseLineKind.Seed)
            {
                stock.PurchaseLineId = newLineId;
                stock.SupplierId = corrected.SupplierId;
                stock.SupplierDocumentRef = corrected.Reference;
                stock.FinancialVoidedAt = null;
                if (stock.Unit == SeedStockUnit.Packets
                    && !consumedStock.Contains(stock.Id)
                    && !adjustedStock.Contains(stock.Id)
                    && oldLinesById.TryGetValue(oldLineId, out var oldLine))
                {
                    var oldQty = oldLine.Quantity is > 0 ? oldLine.Quantity.Value : 1m;
                    var nextQty = replacement.Quantity is > 0 ? replacement.Quantity.Value : 1m;
                    if (nextQty != oldQty && stock.InitialAmount == oldQty)
                    {
                        stock.InitialAmount = nextQty;
                    }
                }
                carriedLineIds.Add(newLineId);
            }
            else
            {
                stock.FinancialVoidedAt ??= now;
            }
        }

        var newSeedLines = corrected.Lines
            .Where(line => line.Kind == PurchaseLineKind.Seed && !carriedLineIds.Contains(line.Id) && !directBatchLines.Contains(line.Id))
            .ToList();
        if (newSeedLines.Count > 0)
        {
            var matcher = await PlantMatcher.LoadAsync(db, cancellationToken);
            foreach (var line in newSeedLines)
            {
                requestsByLine.TryGetValue(line.Id, out var req);
                db.SeedStock.Add(SeedStockAccounting.FromPurchaseLine(corrected, line, matcher, person, req?.PlantId, req?.SeedStockDescription));
            }
        }
    }

    private static (Purchase Corrected, Dictionary<Guid, Guid> Moved, Dictionary<Guid, CorrectionLine> RequestsByLine) Corrected(CorrectionRequest request, Purchase old, Guid newId, Guid person, string fingerprint)
    {
        var corrected = new Purchase
        {
            Id = newId,
            RequestFingerprint = fingerprint,
            SupplierId = request.SupplierId,
            PurchasedOn = request.PurchasedOn,
            Reference = Clean(request.Reference),
            Notes = Clean(request.Notes),
            RecordedBy = person,
            ReplacesPurchaseId = old.Id,
            PaidOn = old.PaidOn,
        };

        var moved = new Dictionary<Guid, Guid>();
        var requestsByLine = new Dictionary<Guid, CorrectionLine>();
        foreach (var line in request.Lines)
        {
            var added = new PurchaseLine { Description = line.Description.Trim(), Quantity = line.Quantity, NetCost = line.NetCost, Vat = line.Vat, Kind = line.AsLine().ResolvedKind() };
            corrected.Lines.Add(added);
            requestsByLine[added.Id] = line;
            if (line.ReplacesLineId is { } lineId)
            {
                moved[lineId] = added.Id;
            }
        }

        return (corrected, moved, requestsByLine);
    }

    /// <summary>Each batch moves to the corrected line, and the move is kept in the batch's history.</summary>
    private static void MoveBatches(List<Batch> batches, Dictionary<Guid, Guid> moved, Guid person, HortiplannerDbContext db)
    {
        foreach (var batch in batches)
        {
            var from = batch.PurchaseLineId!.Value;
            var to = moved[from];
            db.CatalogueChanges.Add(new CatalogueChange
            {
                Entity = nameof(Batch),
                EntityKey = batch.Id.ToString(),
                Action = "Modified",
                ChangedBy = person,
                Changes = JsonSerializer.Serialize(new Dictionary<string, object>(StringComparer.Ordinal)
                {
                    ["PurchaseLine"] = new { Before = from.ToString(), After = to.ToString() },
                }),
            });
            batch.PurchaseLineId = to;
        }
    }
}
