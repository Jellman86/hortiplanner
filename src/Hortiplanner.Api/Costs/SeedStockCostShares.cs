using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Costs.BatchCostings;

namespace Hortiplanner.Api.Costs;

/// <summary>
/// Allocates seed stock costs across standing sown batches, keeping unspent stock in a remainder bucket
/// so a partial packet never absorbs the whole packet's cost or spare pennies.
/// </summary>
internal static class SeedStockCostShares
{
    internal sealed record StockMaterial(MaterialState State, MoneyPair? Cost, PurchaseSource? Purchase);

    private sealed record PurchaseLineInfo(Guid LineId, Guid PurchaseId, DateOnly PurchasedOn, decimal NetCost, decimal Vat, string Supplier);

    internal static async Task<Dictionary<Guid, StockMaterial>> LoadAsync(
        Guid[] stockIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (stockIds.Length == 0)
        {
            return [];
        }

        var items = await db.SeedStock.AsNoTracking()
            .Where(item => stockIds.Contains(item.Id))
            .ToListAsync(cancellationToken);
        if (items.Count == 0)
        {
            return [];
        }

        var lineIds = items.Where(item => item.FinancialVoidedAt == null && item.PurchaseLineId != null)
            .Select(item => item.PurchaseLineId!.Value)
            .Distinct()
            .ToArray();

        var lines = await LoadPurchaseLinesAsync(lineIds, db, cancellationToken);
        var standalone = await SeedStockAccounting.StandingCosts(db.SeedStockCosts.AsNoTracking())
            .Where(cost => stockIds.Contains(cost.SeedStockId) && cost.Answer != CostAnswer.Removed)
            .ToDictionaryAsync(cost => cost.SeedStockId, cancellationToken);

        var allUsage = (await SeedStockAccounting.LoadStandingUsageAsync(db, stockIds, cancellationToken))
            .ToLookup(row => row.SeedStockId);
        var allAdjustments = (await db.SeedStockAdjustments.AsNoTracking()
            .Where(adjustment => stockIds.Contains(adjustment.SeedStockId))
            .ToListAsync(cancellationToken))
            .ToLookup(adjustment => adjustment.SeedStockId);

        var shares = new Dictionary<Guid, StockMaterial>();
        foreach (var item in items)
        {
            var consumers = allUsage[item.Id].OrderBy(row => row.BatchId).ToArray();
            if (consumers.Length == 0)
            {
                continue;
            }

            var adjustments = allAdjustments[item.Id].ToArray();
            if (item.FinancialVoidedAt == null && item.PurchaseLineId is { } lineId && lines.TryGetValue(lineId, out var line))
            {
                AllocateToBatches(shares, item, consumers, adjustments, line.NetCost, line.Vat, line);
            }
            else if (standalone.TryGetValue(item.Id, out var cost))
            {
                ApplyStandaloneCost(shares, item, consumers, adjustments, cost);
            }
            else if (item.OwnSavedSeed)
            {
                var free = new StockMaterial(MaterialState.Free, new MoneyPair(0, 0), null);
                foreach (var consumer in consumers)
                {
                    shares[consumer.BatchId] = free;
                }
            }
        }

        return shares;
    }

    private static Task<Dictionary<Guid, PurchaseLineInfo>> LoadPurchaseLinesAsync(
        Guid[] lineIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken) =>
        lineIds.Length == 0
            ? Task.FromResult<Dictionary<Guid, PurchaseLineInfo>>([])
            : db.PurchaseLines.AsNoTracking()
                .Where(line => lineIds.Contains(line.Id))
                .Join(db.Purchases.Where(purchase => purchase.VoidedAt == null), line => line.PurchaseId, purchase => purchase.Id, (line, purchase) =>
                    new PurchaseLineInfo(
                        line.Id,
                        purchase.Id,
                        purchase.PurchasedOn,
                        line.NetCost,
                        line.Vat,
                        db.Suppliers.Where(supplier => supplier.Id == purchase.SupplierId).Select(supplier => supplier.Name).First()))
                .ToDictionaryAsync(row => row.LineId, cancellationToken);

    private static void ApplyStandaloneCost(
        Dictionary<Guid, StockMaterial> shares,
        SeedStock item,
        SeedStockAccounting.StandingSeedUsage[] consumers,
        SeedStockAdjustment[] adjustments,
        SeedStockCost cost)
    {
        if (cost.Answer == CostAnswer.Amount && cost.NetCost is { } net && cost.Vat is { } vat)
        {
            AllocateToBatches(shares, item, consumers, adjustments, net, vat, purchase: null);
            return;
        }

        var material = cost.Answer == CostAnswer.Free
            ? new StockMaterial(MaterialState.Free, new MoneyPair(0, 0), null)
            : new StockMaterial(MaterialState.NotKnown, null, null);
        foreach (var consumer in consumers)
        {
            shares[consumer.BatchId] = material;
        }
    }

    private static void AllocateToBatches(
        Dictionary<Guid, StockMaterial> shares,
        SeedStock item,
        SeedStockAccounting.StandingSeedUsage[] consumers,
        SeedStockAdjustment[] adjustments,
        decimal netCost,
        decimal vatCost,
        PurchaseLineInfo? purchase)
    {
        var (netShares, vatShares, hasRemainder, equally) = ComputeCostShares(item, consumers, adjustments, netCost, vatCost);

        var otherBatches = consumers.Length > 1;
        var shared = otherBatches || hasRemainder;
        for (var i = 0; i < consumers.Length; i++)
        {
            var money = new MoneyPair(netShares[i] + vatShares[i], netShares[i]);
            shares[consumers[i].BatchId] = purchase is not null
                ? new StockMaterial(MaterialState.Purchase, money, new PurchaseSource(purchase.PurchaseId, purchase.Supplier, purchase.PurchasedOn, shared, equally, money, OtherBatches: otherBatches, SeedRemaining: hasRemainder))
                : new StockMaterial(MaterialState.Amount, money, null);
        }
    }

    private static (decimal[] NetShares, decimal[] VatShares, bool HasRemainder, bool Equally) ComputeCostShares(
        SeedStock item,
        SeedStockAccounting.StandingSeedUsage[] consumers,
        SeedStockAdjustment[] adjustments,
        decimal netCost,
        decimal vatCost)
    {
        var adjustDelta = adjustments
            .Where(adjustment => adjustment.Kind == SeedStockAdjustmentKind.Adjust && adjustment.Amount != null)
            .Sum(adjustment => adjustment.Amount!.Value);
        var effectivePool = Math.Max(0m, item.InitialAmount + adjustDelta);
        var isFinished = adjustments.Any(adjustment => adjustment.Kind == SeedStockAdjustmentKind.Finish);
        var anyUnmeasured = consumers.Any(consumer => consumer.Used is null or <= 0m);

        if (!anyUnmeasured)
        {
            var sumUsed = consumers.Sum(consumer => consumer.Used!.Value);
            var remainder = isFinished ? 0m : Math.Max(0m, effectivePool - sumUsed);
            var denominator = sumUsed + remainder;
            if (denominator > 0m)
            {
                var hasRemainder = remainder > 0m;
                var netExact = consumers.Select(c => netCost * 100m * c.Used!.Value / denominator)
                    .Concat(hasRemainder ? [netCost * 100m * remainder / denominator] : []);
                var vatExact = consumers.Select(c => vatCost * 100m * c.Used!.Value / denominator)
                    .Concat(hasRemainder ? [vatCost * 100m * remainder / denominator] : []);
                return (PennyShares.Allocate(netCost, netExact), PennyShares.Allocate(vatCost, vatExact), hasRemainder, false);
            }
        }

        var measuredUsed = consumers.Where(c => c.Used is > 0m).Sum(c => c.Used!.Value);
        var unmeasuredCount = consumers.Count(c => c.Used is null or <= 0m);
        if (measuredUsed > 0m && measuredUsed < effectivePool && unmeasuredCount > 0)
        {
            if (isFinished)
            {
                var unmeasuredWeight = (effectivePool - measuredUsed) / unmeasuredCount;
                var weights = consumers.Select(c => c.Used is > 0m ? c.Used.Value : unmeasuredWeight).ToArray();
                var netShares = PennyShares.Allocate(netCost, weights.Select(w => netCost * 100m * w / effectivePool));
                var vatShares = PennyShares.Allocate(vatCost, weights.Select(w => vatCost * 100m * w / effectivePool));
                return (netShares, vatShares, false, false);
            }

            var unmeasuredBucketWeight = (effectivePool - measuredUsed) / (unmeasuredCount + 1);
            var activeWeights = consumers.Select(c => c.Used is > 0m ? c.Used.Value : unmeasuredBucketWeight)
                .Append(unmeasuredBucketWeight)
                .ToArray();
            var activeNet = PennyShares.Allocate(netCost, activeWeights.Select(w => netCost * 100m * w / effectivePool));
            var activeVat = PennyShares.Allocate(vatCost, activeWeights.Select(w => vatCost * 100m * w / effectivePool));
            return (activeNet, activeVat, true, false);
        }

        var count = (decimal)consumers.Length;
        return (
            PennyShares.Allocate(netCost, consumers.Select(_ => netCost * 100m / count)),
            PennyShares.Allocate(vatCost, consumers.Select(_ => vatCost * 100m / count)),
            false,
            true);
    }
}
