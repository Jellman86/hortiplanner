using System.Globalization;
using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Work;

/// <summary>
/// Retrospectively links an already-started (including already germinated or potted-on) batch to a seed stock item or
/// a supplier purchase line. Uses canonical lock ordering (request lock -> purchase -> seed stock -> batch) so linking
/// cannot race invoice corrections, voiding or seed-stock conversions, and records every change in <see cref="CatalogueChange"/>.
/// </summary>
internal static class BatchSourceLinking
{
    private const decimal MaxSeedUsed = 1_000_000m;

    internal sealed record LinkBatchSourceRequest(
        Guid? SeedStockId = null,
        decimal? SeedStockUsed = null,
        Guid? PurchaseLineId = null,
        bool FillMissingDetails = true,
        bool ReplaceSupplier = false,
        bool LeaveUnmeasured = false);

    internal sealed record LinkBatchRefused(string Reason);

    internal sealed record BatchLinkResult(
        Guid BatchId,
        Guid? SeedStockId,
        decimal? SeedStockUsed,
        Guid? PurchaseLineId);

    private sealed record Change(string? Before, string? After);

    public static async Task<IResult> LinkAsync(
        Guid id,
        LinkBatchSourceRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        if (!IsValidRequest(request))
        {
            return TypedResults.BadRequest();
        }

        if (request.PurchaseLineId is not null && !AccountServices.IsOwner(user))
        {
            return TypedResults.StatusCode(StatusCodes.Status403Forbidden);
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(id, cancellationToken);

        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = request.SeedStockId is { } stockId
            ? await LinkToSeedStockAsync(id, stockId, request.SeedStockUsed, request.FillMissingDetails, request.LeaveUnmeasured, userId, db, cancellationToken)
            : await LinkToPurchaseLineAsync(id, request.PurchaseLineId!.Value, request.FillMissingDetails, request.ReplaceSupplier, userId, db, cancellationToken);

        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    private static bool IsValidRequest(LinkBatchSourceRequest request)
    {
        var hasStock = request.SeedStockId is not null;
        var hasLine = request.PurchaseLineId is not null;
        if (hasStock == hasLine)
        {
            return false;
        }

        if (request.SeedStockUsed is not { } used)
        {
            return true;
        }

        var rounded = decimal.Round(used, 3, MidpointRounding.AwayFromZero);
        return hasStock && rounded >= 0.001m && rounded <= MaxSeedUsed;
    }

    private static async Task<IResult> LinkToSeedStockAsync(
        Guid batchId,
        Guid stockId,
        decimal? seedStockUsed,
        bool fillMissingDetails,
        bool leaveUnmeasured,
        Guid userId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        // Canonical lock order: purchase (if any) -> seed_stock -> batch.
        var linkedPurchaseId = await db.SeedStock.AsNoTracking()
            .Where(s => s.Id == stockId && s.PurchaseLineId != null)
            .Join(db.PurchaseLines, s => s.PurchaseLineId, l => l.Id, (_, l) => (Guid?)l.PurchaseId)
            .FirstOrDefaultAsync(cancellationToken);
        if (linkedPurchaseId is { } pid)
        {
            await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM purchases WHERE id = {0} FOR UPDATE", [pid], cancellationToken);
        }

        await SeedStockAccounting.LockStockAsync(db, [stockId], cancellationToken);
        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM batches WHERE id = {0} FOR UPDATE", [batchId], cancellationToken);

        var batch = await db.Batches.FirstOrDefaultAsync(row => row.Id == batchId, cancellationToken);
        if (batch is null)
        {
            return TypedResults.NotFound();
        }

        if (RejectUnlinkableBatch(batch) is { } refused)
        {
            return refused;
        }

        if (batch.Source != BatchSource.SeedLot)
        {
            return TypedResults.Conflict(new LinkBatchRefused("NotSeedBatch"));
        }

        var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == stockId, cancellationToken);
        if (stock is null)
        {
            return TypedResults.NotFound();
        }

        if (await RejectSeedStockLinkAsync(batch, stock, db, cancellationToken) is { } stockRefused)
        {
            return stockRefused;
        }

        var usage = await SeedStockAccounting.LoadStandingUsageAsync(db, [stockId], cancellationToken);
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == stockId).ToListAsync(cancellationToken);
        var balance = SeedStockAccounting.Compute(stock, usage, adjustments);
        if (balance.Status == SeedStockAccounting.SeedStockStatus.Discarded)
        {
            return TypedResults.Conflict(new LinkBatchRefused("SeedStockDiscarded"));
        }

        var (roundedUsed, usedError) = await ResolveDerivedSeedUsedAsync(batch, stock, balance, seedStockUsed, leaveUnmeasured, db, cancellationToken);
        if (usedError is not null)
        {
            return usedError;
        }

        var changes = await ApplySeedStockDetailsAsync(batch, stock, roundedUsed, fillMissingDetails, db, cancellationToken);
        RecordAudit(batch.Id, userId, changes, db);
        await db.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok(new BatchLinkResult(batch.Id, batch.SeedStockId, batch.SeedStockUsed, null));
    }

    private static async Task<IResult?> RejectSeedStockLinkAsync(
        Batch batch, SeedStock stock, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (stock.ParentBatchId is { } parentBatchId
            && await BatchAncestry.AncestorIds(db, [parentBatchId]).ContainsAsync(batch.Id, cancellationToken))
        {
            return TypedResults.Conflict(new LinkBatchRefused("SeedProvenanceCycle"));
        }

        if (stock.PlantId is { } stockPlantId && stockPlantId != batch.PlantId)
        {
            return TypedResults.Conflict(new LinkBatchRefused("PlantMismatch"));
        }

        return null;
    }

    private static async Task<(decimal? Used, IResult? Error)> ResolveDerivedSeedUsedAsync(
        Batch batch,
        SeedStock stock,
        SeedStockAccounting.DerivedSeedBalance balance,
        decimal? seedStockUsed,
        bool leaveUnmeasured,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (seedStockUsed is { } used)
        {
            var rounded = decimal.Round(used, 3, MidpointRounding.AwayFromZero);
            return rounded > balance.RemainingAmount
                ? (null, TypedResults.Conflict(new LinkBatchRefused("ExceedsRemainingSeed")))
                : (rounded, null);
        }

        if (leaveUnmeasured)
        {
            return (null, null);
        }

        var startQuantities = await SeedStockAccounting.LoadStandingStartQuantitiesAsync(db, [batch.Id], cancellationToken);
        var startQty = startQuantities.TryGetValue(batch.Id, out var qty) ? qty : (int?)null;
        var derived = SeedStockAccounting.DeriveUsedAmount(stock.Unit, stock.SeedsPerPacket, batch.SownAs, batch.SownAmount, batch.PacketShare, startQty);
        return (derived is >= 0.001m && derived <= balance.RemainingAmount ? derived : null, null);
    }

    private static Microsoft.AspNetCore.Http.HttpResults.Conflict<LinkBatchRefused>? RejectUnlinkableBatch(Batch batch)
    {
        if (batch.SeedStockId is not null || batch.PurchaseLineId is not null)
        {
            return TypedResults.Conflict(new LinkBatchRefused("AlreadyLinked"));
        }

        return batch.Source == BatchSource.Cuttings
            ? TypedResults.Conflict(new LinkBatchRefused("CuttingsCannotLink"))
            : null;
    }

    private static async Task<Dictionary<string, Change>> ApplySeedStockDetailsAsync(
        Batch batch,
        SeedStock stock,
        decimal? roundedUsed,
        bool fillMissingDetails,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var changes = new Dictionary<string, Change>(StringComparer.Ordinal)
        {
            ["Seed stock"] = new(null, $"{stock.Description} ({stock.Id})"),
        };

        if (roundedUsed is { } used)
        {
            changes["Seed used"] = new(null, $"{used.ToString("0.###", CultureInfo.InvariantCulture)} {stock.Unit}");
        }

        batch.SeedStockId = stock.Id;
        batch.SeedStockUsed = roundedUsed;

        if (!fillMissingDetails)
        {
            return changes;
        }

        if (batch.SupplierId is null && stock.SupplierId is { } supplierId)
        {
            var supplierName = await db.Suppliers.AsNoTracking()
                .Where(s => s.Id == supplierId)
                .Select(s => s.Name)
                .FirstOrDefaultAsync(cancellationToken);
            batch.SupplierId = supplierId;
            changes["Supplier"] = new(null, supplierName);
        }

        if (string.IsNullOrWhiteSpace(batch.SourceReference) && !string.IsNullOrWhiteSpace(stock.SourceReference))
        {
            batch.SourceReference = stock.SourceReference;
            changes["Lot or reference"] = new(null, stock.SourceReference);
        }

        if (batch.SowBy is null && stock.SowBy is { } sowBy)
        {
            batch.SowBy = sowBy;
            changes["Sow by"] = new(null, sowBy.ToString("yyyy-MM", CultureInfo.InvariantCulture));
        }

        return changes;
    }

    private static async Task<IResult> LinkToPurchaseLineAsync(
        Guid batchId,
        Guid lineId,
        bool fillMissingDetails,
        bool replaceSupplier,
        Guid userId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var line = await db.PurchaseLines.AsNoTracking().FirstOrDefaultAsync(row => row.Id == lineId, cancellationToken);
        if (line is null)
        {
            return TypedResults.NotFound();
        }

        // Canonical lock order matching PurchaseCorrections: purchase -> batch.
        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM purchases WHERE id = {0} FOR UPDATE", [line.PurchaseId], cancellationToken);
        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM batches WHERE id = {0} FOR UPDATE", [batchId], cancellationToken);

        var batch = await db.Batches.FirstOrDefaultAsync(row => row.Id == batchId, cancellationToken);
        if (batch is null)
        {
            return TypedResults.NotFound();
        }

        if (RejectUnlinkableBatch(batch) is { } refused)
        {
            return refused;
        }

        var purchase = await db.Purchases.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == line.PurchaseId && p.VoidedAt == null, cancellationToken);
        if (purchase is null || line.Kind == PurchaseLineKind.Sundries || line.NotForNursery)
        {
            return TypedResults.Conflict(new LinkBatchRefused("PurchaseLineUnavailable"));
        }

        if ((line.Kind == PurchaseLineKind.Seed && batch.Source != BatchSource.SeedLot)
            || (line.Kind == PurchaseLineKind.Plants && batch.Source != BatchSource.BoughtIn))
        {
            return TypedResults.Conflict(new LinkBatchRefused("SourceKindMismatch"));
        }

        if (line.Kind == PurchaseLineKind.Seed && await db.SeedStock.AnyAsync(s => s.PurchaseLineId == lineId, cancellationToken))
        {
            return TypedResults.Conflict(new LinkBatchRefused("UseSeedStock"));
        }

        // Never overwrite an already-recorded supplier unless the user explicitly opts in via ReplaceSupplier.
        if (batch.SupplierId is not null && batch.SupplierId != purchase.SupplierId && !replaceSupplier)
        {
            return TypedResults.Conflict(new LinkBatchRefused("SupplierMismatch"));
        }

        var changes = await ApplyPurchaseLineDetailsAsync(batch, purchase, line, fillMissingDetails, db, cancellationToken);
        RecordAudit(batch.Id, userId, changes, db);
        await db.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok(new BatchLinkResult(batch.Id, null, null, batch.PurchaseLineId));
    }

    private static async Task<Dictionary<string, Change>> ApplyPurchaseLineDetailsAsync(
        Batch batch,
        Purchase purchase,
        PurchaseLine line,
        bool fillMissingDetails,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var label = string.IsNullOrWhiteSpace(purchase.Reference)
            ? $"{line.Description} ({line.Id})"
            : $"{purchase.Reference}: {line.Description} ({line.Id})";
        var changes = new Dictionary<string, Change>(StringComparer.Ordinal)
        {
            ["Purchase line"] = new(null, label),
        };

        batch.PurchaseLineId = line.Id;

        if (batch.SupplierId != purchase.SupplierId)
        {
            var ids = batch.SupplierId is { } prev ? new[] { prev, purchase.SupplierId } : [purchase.SupplierId];
            var names = await db.Suppliers.AsNoTracking()
                .Where(s => ids.Contains(s.Id))
                .ToDictionaryAsync(s => s.Id, s => s.Name, cancellationToken);
            var beforeName = batch.SupplierId is { } oldId ? names.GetValueOrDefault(oldId) : null;
            batch.SupplierId = purchase.SupplierId;
            changes["Supplier"] = new(beforeName, names.GetValueOrDefault(purchase.SupplierId));
        }

        if (fillMissingDetails && string.IsNullOrWhiteSpace(batch.SourceReference) && !string.IsNullOrWhiteSpace(purchase.Reference))
        {
            batch.SourceReference = purchase.Reference;
            changes["Lot or reference"] = new(null, purchase.Reference);
        }

        return changes;
    }

    private static void RecordAudit(Guid batchId, Guid userId, Dictionary<string, Change> changes, HortiplannerDbContext db) =>
        db.CatalogueChanges.Add(new CatalogueChange
        {
            Entity = nameof(Batch),
            EntityKey = batchId.ToString(),
            Action = "Modified",
            ChangedBy = userId,
            Changes = JsonSerializer.Serialize(changes),
        });
}
