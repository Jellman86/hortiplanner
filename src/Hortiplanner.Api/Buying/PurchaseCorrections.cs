using System.Globalization;
using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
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
    private sealed record LinkedSeedStockState(
        List<SeedStock> Linked,
        HashSet<Guid> Consumed,
        ILookup<Guid, SeedStockAccounting.StandingSeedUsage> Usages,
        ILookup<Guid, SeedStockAdjustment> Adjustments);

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
        var stockState = await LoadAndLockSeedStockAsync(oldLineIds, db, cancellationToken);

        if (RefusalFor(request, old, batches, stockState) is { } refused)
        {
            return TypedResults.Conflict(refused);
        }

        return await SaveCorrectionAsync(old, request, newId, person, fingerprint, batches, stockState, db, transaction, cancellationToken);
    }

    private static async Task<bool> MoveSuppliesAsync(Purchase old, Purchase corrected, Dictionary<Guid, Guid> moved,
        HortiplannerDbContext db, CancellationToken token)
    {
        foreach (var line in old.Lines.Where(l => l.StockPotSizeId != null))
        {
            if (!moved.TryGetValue(line.Id, out var replacement)
                || corrected.Lines.FirstOrDefault(l => l.Id == replacement) is not { NotForNursery: false, Kind: PurchaseLineKind.Sundries } target)
            {
                return false;
            }

            target.StockPotSizeId = line.StockPotSizeId;
            target.PotsReceived = line.PotsReceived;
            target.PotCountId = line.PotCountId;
            line.StockPotSizeId = null;
            line.PotsReceived = null;
            line.PotCountId = null;
        }

        var ids = old.Lines.Select(l => l.Id).ToArray();
        var supplies = await db.Consumables.Where(c => c.PurchaseLineId != null && ids.Contains(c.PurchaseLineId.Value)).ToListAsync(token);
        foreach (var supply in supplies)
        {
            if (!moved.TryGetValue(supply.PurchaseLineId!.Value, out var replacement)
                || !corrected.Lines.Any(l => l.Id == replacement && !l.NotForNursery && l.Kind == PurchaseLineKind.Sundries))
            {
                return false;
            }

            supply.PurchaseLineId = replacement;
        }

        return true;
    }

    private static async Task<IResult> SaveCorrectionAsync(
        Purchase old,
        CorrectionRequest request,
        Guid newId,
        Guid person,
        string fingerprint,
        List<Batch> batches,
        LinkedSeedStockState stockState,
        HortiplannerDbContext db,
        Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction transaction,
        CancellationToken cancellationToken)
    {
        var now = DateTimeOffset.UtcNow;
        var (corrected, moved, requestsByLine) = Corrected(request, old, newId, person, fingerprint);
        MarkReplaced(old, person, now);
        db.Purchases.Add(corrected);
        if (!await MoveSuppliesAsync(old, corrected, moved, db, cancellationToken))
        {
            return TypedResults.Conflict(new PurchaseRefused("LineInUse", ServerText.Say("buying.keepAsSundries")));
        }

        MoveBatches(batches, moved, person, db);
        var directBatchLines = batches.Select(batch => batch.PurchaseLineId!.Value).ToHashSet();
        await MoveSeedStockAsync(old, corrected, stockState, moved, requestsByLine, directBatchLines, now, person, db, cancellationToken);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            return TypedResults.BadRequest();
        }

        await CopyReceiptsAsync(old.Id, newId, db, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/purchases/{newId}", new PurchaseCreated(newId));
    }

    /// <summary>
    /// Atomically voids and replaces an already-locked purchase so one line's quantity matches an edited seed stock
    /// packet count, preserving all line totals (net and VAT), paid status, receipts, batches and seed stock links.
    /// </summary>
    internal static async Task<Guid?> ReplaceLineQuantityInTransactionAsync(
        Purchase old,
        Guid targetLineId,
        int newQuantity,
        Guid person,
        DateTimeOffset now,
        List<SeedStock> allPurchaseStock,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var targetLine = old.Lines.FirstOrDefault(line => line.Id == targetLineId);
        if (targetLine is null)
        {
            return null;
        }

        if (targetLine.Quantity == newQuantity)
        {
            await db.SaveChangesAsync(cancellationToken);
            return old.Id;
        }

        var (corrected, moved) = CloneWithUpdatedQuantity(old, targetLineId, newQuantity, person);
        MarkReplaced(old, person, now);
        db.Purchases.Add(corrected);

        var oldLineIds = old.Lines.Select(line => line.Id).ToList();
        var batches = await db.Batches
            .Where(batch => batch.PurchaseLineId != null && oldLineIds.Contains(batch.PurchaseLineId.Value))
            .ToListAsync(cancellationToken);
        await MoveSuppliesAsync(old, corrected, moved, db, cancellationToken);
        MoveBatches(batches, moved, person, db);

        foreach (var stock in allPurchaseStock.Where(stock => stock.PurchaseLineId is { } oldLineId && moved.ContainsKey(oldLineId)))
        {
            stock.PurchaseLineId = moved[stock.PurchaseLineId!.Value];
        }

        await db.SaveChangesAsync(cancellationToken);
        await CopyReceiptsAsync(old.Id, corrected.Id, db, cancellationToken);
        return corrected.Id;
    }

    /// <summary>The old purchase is voided because a corrected one takes its place.</summary>
    private static void MarkReplaced(Purchase old, Guid person, DateTimeOffset now)
    {
        old.VoidedAt = now;
        old.VoidedBy = person;
        old.VoidReason = ChangedReason;
    }

    internal const string ChangedReason = "Changed";

    private static (Purchase Corrected, Dictionary<Guid, Guid> Moved) CloneWithUpdatedQuantity(
        Purchase old,
        Guid targetLineId,
        int newQuantity,
        Guid person)
    {
        var corrected = new Purchase
        {
            Id = Guid.CreateVersion7(),
            SupplierId = old.SupplierId,
            PurchasedOn = old.PurchasedOn,
            Reference = old.Reference,
            Notes = old.Notes,
            RecordedBy = person,
            ReplacesPurchaseId = old.Id,
            PaidOn = old.PaidOn,
        };

        var moved = new Dictionary<Guid, Guid>();
        var orderedOldLines = old.Lines.OrderBy(item => item.Position).ThenBy(item => item.Id).ToList();
        for (var index = 0; index < orderedOldLines.Count; index++)
        {
            var line = orderedOldLines[index];
            var added = new PurchaseLine
            {
                Position = line.Position > 0 ? line.Position : index + 1,
                Description = line.Description,
                Quantity = line.Id == targetLineId ? newQuantity : line.Quantity,
                NetCost = line.NetCost,
                Vat = line.Vat,
                Kind = line.Kind,
                NotForNursery = line.NotForNursery,
            };
            corrected.Lines.Add(added);
            moved[line.Id] = added.Id;
        }

        return (corrected, moved);
    }

    private static async Task<LinkedSeedStockState> LoadAndLockSeedStockAsync(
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
        var usageRows = await SeedStockAccounting.LoadStandingUsageAsync(db, stockIds, cancellationToken);
        var adjustmentRows = stockIds.Length == 0
            ? []
            : await db.SeedStockAdjustments.AsNoTracking()
                .Where(a => stockIds.Contains(a.SeedStockId))
                .ToListAsync(cancellationToken);
        var consumedStock = usageRows.Select(usage => usage.SeedStockId).ToHashSet();
        return new LinkedSeedStockState(
            linkedStock,
            consumedStock,
            usageRows.ToLookup(usage => usage.SeedStockId),
            adjustmentRows.ToLookup(adjustment => adjustment.SeedStockId));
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
    private static PurchaseRefused? RefusalFor(
        CorrectionRequest request,
        Purchase old,
        List<Batch> batches,
        LinkedSeedStockState stockState)
    {
        if (RefusalForBatches(request, old, batches) is { } batchRefusal)
        {
            return new PurchaseRefused(batchRefusal);
        }

        if (RefusalForConsumedSeedLines(request, old, stockState) is { } consumedRefusal)
        {
            return new PurchaseRefused(consumedRefusal);
        }

        if (RefusalForMarkedLinesInUse(request, batches, stockState) is { } inUse)
        {
            return inUse;
        }

        return RefusalForSeedStockQuantity(request, old, stockState);
    }

    private static string? RefusalForBatches(CorrectionRequest request, Purchase old, List<Batch> batches)
    {
        var started = batches.Select(batch => batch.PurchaseLineId!.Value).ToHashSet();
        if (started.Count == 0)
        {
            return null;
        }

        if (!started.All(lineId => request.Lines.Any(line => line.ReplacesLineId == lineId)))
        {
            return "BatchLineRemoved";
        }

        if (request.Lines.Any(line => line.ReplacesLineId is { } lineId && started.Contains(lineId) && line.AsLine().ResolvedKind() == PurchaseLineKind.Sundries))
        {
            return "BatchLineNotPlants";
        }

        return request.SupplierId != old.SupplierId || request.PurchasedOn != old.PurchasedOn ? "BatchLocksHeader" : null;
    }

    private static string? RefusalForConsumedSeedLines(CorrectionRequest request, Purchase old, LinkedSeedStockState stockState)
    {
        var consumedLines = stockState.Linked
            .Where(stock => stockState.Consumed.Contains(stock.Id) && stock.PurchaseLineId != null)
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

    /// <summary>A line that batches or sown seed came from is nursery stock, so it can't be marked as not for the nursery.</summary>
    private static PurchaseRefused? RefusalForMarkedLinesInUse(CorrectionRequest request, List<Batch> batches, LinkedSeedStockState stockState)
    {
        var inUse = batches.Select(batch => batch.PurchaseLineId!.Value)
            .Concat(stockState.Linked.Where(stock => stockState.Consumed.Contains(stock.Id) && stock.PurchaseLineId != null).Select(stock => stock.PurchaseLineId!.Value))
            .ToHashSet();
        return request.Lines.Any(line => line.NotForNursery && line.ReplacesLineId is { } lineId && inUse.Contains(lineId))
            ? new PurchaseRefused(PurchaseLineUse.LineInUse, ServerText.Say("buying.markedItemInUse"))
            : null;
    }

    private static PurchaseRefused? RefusalForSeedStockQuantity(CorrectionRequest request, Purchase old, LinkedSeedStockState stockState)
    {
        var oldLinesById = old.Lines.ToDictionary(line => line.Id);
        var requestByOldLine = request.Lines
            .Where(line => line.ReplacesLineId is not null)
            .ToDictionary(line => line.ReplacesLineId!.Value);

        foreach (var stock in stockState.Linked)
        {
            if (stock.Unit != SeedStockUnit.Packets
                || stock.PurchaseLineId is not { } oldLineId
                || !oldLinesById.TryGetValue(oldLineId, out var oldLine)
                || !requestByOldLine.TryGetValue(oldLineId, out var reqLine)
                || reqLine.AsLine().ResolvedKind() != PurchaseLineKind.Seed)
            {
                continue;
            }

            var oldQty = oldLine.Quantity is > 0 ? oldLine.Quantity.Value : 1m;
            var nextQty = reqLine.Quantity is > 0 ? reqLine.Quantity.Value : 1m;
            if (nextQty == oldQty || stock.InitialAmount != oldQty)
            {
                continue;
            }

            var usages = stockState.Usages[stock.Id].ToList();
            var adjustments = stockState.Adjustments[stock.Id].ToList();
            var balance = SeedStockAccounting.Compute(stock, usages, adjustments);
            if (balance.IsClosed || balance.BalanceConfirmed || HasManualAdjustment(adjustments))
            {
                continue;
            }

            var measuredUsed = usages.Where(u => u.Used != null).Sum(u => u.Used!.Value);
            if (nextQty < measuredUsed)
            {
                return new PurchaseRefused("SeedStockBelowUsed", BuildBelowUsedMessage(stock.Description, measuredUsed));
            }
        }

        return null;
    }

    private static string BuildBelowUsedMessage(string description, decimal minimumAllowed)
    {
        var lang = AppLanguage.Current;
        return ServerText.Sentences(
            lang,
            ServerText.PluralDecimal(lang, "buying.alreadySown", minimumAllowed, "0.###", ("item", description)),
            ServerText.Plural(lang, "buying.needsAtLeast", (int)Math.Ceiling(minimumAllowed)));
    }

    private static async Task MoveSeedStockAsync(
        Purchase old,
        Purchase corrected,
        LinkedSeedStockState stockState,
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

        foreach (var stock in stockState.Linked)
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
                stock.SetAsideAt = replacement.NotForNursery ? stock.SetAsideAt ?? now : null;
                SyncCarriedPacketQuantity(stock, oldLineId, oldLinesById, replacement, stockState);
                carriedLineIds.Add(newLineId);
            }
            else
            {
                stock.FinancialVoidedAt ??= now;
                stock.SetAsideAt ??= now;
            }
        }

        var newSeedLines = corrected.Lines
            .Where(line => line.Kind == PurchaseLineKind.Seed && !line.NotForNursery && !carriedLineIds.Contains(line.Id) && !directBatchLines.Contains(line.Id))
            .ToList();
        if (newSeedLines.Count > 0)
        {
            var matcher = await PlantMatcher.LoadAsync(db, cancellationToken);
            var passportsOn = await db.IsOnAsync(NurseryFeature.Passports, cancellationToken);
            foreach (var line in newSeedLines)
            {
                requestsByLine.TryGetValue(line.Id, out var req);
                db.SeedStock.Add(SeedStockAccounting.FromPurchaseLine(corrected, line, matcher, person, req?.PlantId, req?.SeedStockDescription, defaultOriginToGb: passportsOn));
            }
        }
    }

    private static void SyncCarriedPacketQuantity(
        SeedStock stock,
        Guid oldLineId,
        Dictionary<Guid, PurchaseLine> oldLinesById,
        PurchaseLine replacement,
        LinkedSeedStockState stockState)
    {
        if (stock.Unit != SeedStockUnit.Packets || !oldLinesById.TryGetValue(oldLineId, out var oldLine))
        {
            return;
        }

        var oldQty = oldLine.Quantity is > 0 ? oldLine.Quantity.Value : 1m;
        var nextQty = replacement.Quantity is > 0 ? replacement.Quantity.Value : 1m;
        if (nextQty == oldQty || stock.InitialAmount != oldQty)
        {
            return;
        }

        var adjustments = stockState.Adjustments[stock.Id].ToList();
        var balance = SeedStockAccounting.Compute(stock, stockState.Usages[stock.Id].ToList(), adjustments);
        if (!balance.IsClosed && !balance.BalanceConfirmed && !HasManualAdjustment(adjustments))
        {
            stock.InitialAmount = nextQty;
        }
    }

    private static bool HasManualAdjustment(List<SeedStockAdjustment> adjustments) =>
        adjustments.Any(a => a.Kind == SeedStockAdjustmentKind.Adjust);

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
        for (var index = 0; index < request.Lines.Count; index++)
        {
            var line = request.Lines[index];
            var added = new PurchaseLine { Position = index + 1, Description = line.Description.Trim(), Quantity = line.Quantity, NetCost = line.NetCost, Vat = line.Vat, Kind = line.AsLine().ResolvedKind(), NotForNursery = line.NotForNursery };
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
