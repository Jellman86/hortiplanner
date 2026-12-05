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
/// a supplier purchase line. Preserves full lineage and UK Plant Passport auditability via <see cref="CatalogueChange"/>.
/// </summary>
internal static class BatchSourceLinking
{
    private const decimal MaxSeedUsed = 1_000_000m;

    internal sealed record LinkBatchSourceRequest(
        Guid? SeedStockId = null,
        decimal? SeedStockUsed = null,
        Guid? PurchaseLineId = null,
        bool FillMissingDetails = true);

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
        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM batches WHERE id = {0} FOR UPDATE", [id], cancellationToken);

        var batch = await db.Batches.FirstOrDefaultAsync(row => row.Id == id, cancellationToken);
        if (batch is null)
        {
            return TypedResults.NotFound();
        }

        if (batch.SeedStockId is not null || batch.PurchaseLineId is not null)
        {
            return TypedResults.Conflict(new LinkBatchRefused("AlreadyLinked"));
        }

        if (batch.Source == BatchSource.Cuttings)
        {
            return TypedResults.Conflict(new LinkBatchRefused("CuttingsCannotLink"));
        }

        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = request.SeedStockId is { } stockId
            ? await LinkToSeedStockAsync(batch, stockId, request.SeedStockUsed, request.FillMissingDetails, userId, db, cancellationToken)
            : await LinkToPurchaseLineAsync(batch, request.PurchaseLineId!.Value, request.FillMissingDetails, userId, db, cancellationToken);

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

        return request.SeedStockUsed is null || (hasStock && request.SeedStockUsed is > 0m and <= MaxSeedUsed);
    }

    private static async Task<IResult> LinkToSeedStockAsync(
        Batch batch,
        Guid stockId,
        decimal? seedStockUsed,
        bool fillMissingDetails,
        Guid userId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (batch.Source != BatchSource.SeedLot)
        {
            return TypedResults.Conflict(new LinkBatchRefused("NotSeedBatch"));
        }

        await SeedStockAccounting.LockStockAsync(db, [stockId], cancellationToken);
        var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == stockId, cancellationToken);
        if (stock is null)
        {
            return TypedResults.NotFound();
        }

        if (stock.PlantId is { } stockPlantId && stockPlantId != batch.PlantId)
        {
            return TypedResults.Conflict(new LinkBatchRefused("PlantMismatch"));
        }

        var usage = await SeedStockAccounting.LoadStandingUsageAsync(db, [stockId], cancellationToken);
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == stockId).ToListAsync(cancellationToken);
        var balance = SeedStockAccounting.Compute(stock, usage, adjustments);
        if (balance.Status == SeedStockAccounting.SeedStockStatus.Discarded)
        {
            return TypedResults.Conflict(new LinkBatchRefused("SeedStockDiscarded"));
        }

        var roundedUsed = seedStockUsed is { } used ? decimal.Round(used, 3) : (decimal?)null;
        var changes = await ApplySeedStockDetailsAsync(batch, stock, roundedUsed, fillMissingDetails, db, cancellationToken);
        RecordAudit(batch.Id, userId, changes, db);
        await db.SaveChangesAsync(cancellationToken);

        return TypedResults.Ok(new BatchLinkResult(batch.Id, batch.SeedStockId, batch.SeedStockUsed, null));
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
            ["Seed stock"] = new(null, stock.Description),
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

        var hasPassports = await db.Set<ReceivedPassport>().AnyAsync(p => p.BatchId == batch.Id, cancellationToken);
        if (!hasPassports && string.Equals(batch.OriginCountry, "GB", StringComparison.Ordinal) && !string.Equals(stock.OriginCountry, "GB", StringComparison.Ordinal))
        {
            var beforeOrigin = batch.OriginCountry;
            batch.OriginCountry = stock.OriginCountry;
            changes["Country of origin"] = new(beforeOrigin, stock.OriginCountry);
        }

        return changes;
    }

    private static async Task<IResult> LinkToPurchaseLineAsync(
        Batch batch,
        Guid lineId,
        bool fillMissingDetails,
        Guid userId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var line = await db.PurchaseLines.AsNoTracking().FirstOrDefaultAsync(row => row.Id == lineId, cancellationToken);
        if (line is null)
        {
            return TypedResults.NotFound();
        }

        var purchase = await db.Purchases.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == line.PurchaseId && p.VoidedAt == null, cancellationToken);
        if (purchase is null || line.Kind == PurchaseLineKind.Sundries)
        {
            return TypedResults.Conflict(new LinkBatchRefused("PurchaseLineUnavailable"));
        }

        if (line.Kind == PurchaseLineKind.Seed && batch.Source != BatchSource.SeedLot)
        {
            return TypedResults.Conflict(new LinkBatchRefused("SourceKindMismatch"));
        }

        if (line.Kind == PurchaseLineKind.Plants && batch.Source != BatchSource.BoughtIn)
        {
            return TypedResults.Conflict(new LinkBatchRefused("SourceKindMismatch"));
        }

        if (line.Kind == PurchaseLineKind.Seed && await db.SeedStock.AnyAsync(s => s.PurchaseLineId == lineId, cancellationToken))
        {
            return TypedResults.Conflict(new LinkBatchRefused("UseSeedStock"));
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
            ? line.Description
            : $"{purchase.Reference} ({line.Description})";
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
