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

        var lines = lineIds.Length == 0
            ? []
            : await db.PurchaseLines.AsNoTracking()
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

        var standalone = await SeedStockAccounting.StandingCosts(db.SeedStockCosts.AsNoTracking())
            .Where(cost => stockIds.Contains(cost.SeedStockId) && cost.Answer != CostAnswer.Removed)
            .ToDictionaryAsync(cost => cost.SeedStockId, cancellationToken);

        var allUsage = (await SeedStockAccounting.LoadStandingUsageAsync(db, stockIds, cancellationToken))
            .ToLookup(row => row.SeedStockId);

        var shares = new Dictionary<Guid, StockMaterial>();
        foreach (var item in items)
        {
            var consumers = allUsage[item.Id].OrderBy(row => row.BatchId).ToArray();
            if (consumers.Length == 0)
            {
                continue;
            }

            if (item.FinancialVoidedAt == null && item.PurchaseLineId is { } lineId && lines.TryGetValue(lineId, out var line))
            {
                AllocateToBatches(shares, item, consumers, line.NetCost, line.Vat, line);
            }
            else if (standalone.TryGetValue(item.Id, out var cost))
            {
                ApplyStandaloneCost(shares, item, consumers, cost);
            }
        }

        return shares;
    }

    private static void ApplyStandaloneCost(
        Dictionary<Guid, StockMaterial> shares,
        SeedStock item,
        SeedStockAccounting.StandingSeedUsage[] consumers,
        SeedStockCost cost)
    {
        if (cost.Answer == CostAnswer.Amount && cost.NetCost is { } net && cost.Vat is { } vat)
        {
            AllocateToBatches(shares, item, consumers, net, vat, purchase: null);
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
        decimal netCost,
        decimal vatCost,
        PurchaseLineInfo? purchase)
    {
        var equally = consumers.Any(consumer => consumer.Used is null or <= 0m);
        decimal[] netShares;
        decimal[] vatShares;
        bool hasRemainder;

        if (equally)
        {
            var count = (decimal)consumers.Length;
            netShares = PennyShares.Allocate(netCost, consumers.Select(_ => netCost * 100m / count));
            vatShares = PennyShares.Allocate(vatCost, consumers.Select(_ => vatCost * 100m / count));
            hasRemainder = false;
        }
        else
        {
            var sumUsed = consumers.Sum(consumer => consumer.Used!.Value);
            var remainder = Math.Max(0m, item.InitialAmount - sumUsed);
            hasRemainder = remainder > 0m;
            var denominator = sumUsed + remainder;
            var netExact = consumers.Select(c => netCost * 100m * c.Used!.Value / denominator)
                .Concat(hasRemainder ? [netCost * 100m * remainder / denominator] : []);
            var vatExact = consumers.Select(c => vatCost * 100m * c.Used!.Value / denominator)
                .Concat(hasRemainder ? [vatCost * 100m * remainder / denominator] : []);
            netShares = PennyShares.Allocate(netCost, netExact);
            vatShares = PennyShares.Allocate(vatCost, vatExact);
        }

        var shared = consumers.Length > 1 || hasRemainder;
        for (var i = 0; i < consumers.Length; i++)
        {
            var money = new MoneyPair(netShares[i] + vatShares[i], netShares[i]);
            shares[consumers[i].BatchId] = purchase is not null
                ? new StockMaterial(MaterialState.Purchase, money, new PurchaseSource(purchase.PurchaseId, purchase.Supplier, purchase.PurchasedOn, shared, equally, money))
                : new StockMaterial(MaterialState.Amount, money, null);
        }
    }
}
