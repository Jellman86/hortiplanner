using Hortiplanner.Api.Buying;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Production;

/// <summary>
/// Single source of truth for derived seed stock balances, status and consistent locking.
/// Standing sowings include standing Sown and replacement Corrected events (including zero-quantity
/// uncounted sowings) and exclude pure undos.
/// </summary>
internal static class SeedStockAccounting
{
    internal enum SeedStockStatus
    {
        Held,
        PartlySown,
        UsedUp,
        Discarded,
    }

    internal sealed record StandingSeedUsage(Guid SeedStockId, Guid BatchId, decimal? Used);

    internal sealed record DerivedSeedBalance(
        decimal RemainingAmount,
        decimal UsedAmount,
        bool RemainingUncertain,
        SeedStockStatus Status,
        int BatchCount,
        bool UnitLocked);
    internal static Task LockStockAsync(HortiplannerDbContext db, IEnumerable<Guid> stockIds, CancellationToken cancellationToken)
    {
        var ids = stockIds.Distinct().Order().ToArray();
        return ids.Length == 0
            ? Task.CompletedTask
            : db.Database.ExecuteSqlInterpolatedAsync($"SELECT id FROM seed_stock WHERE id = ANY({ids}) ORDER BY id FOR UPDATE", cancellationToken);
    }

    internal static async Task<List<StandingSeedUsage>> LoadStandingUsageAsync(HortiplannerDbContext db, Guid[] stockIds, CancellationToken cancellationToken)
    {
        if (stockIds.Length == 0)
        {
            return [];
        }

        var standingEvents = db.Events.AsNoTracking()
            .Where(e => !db.Events.Any(undo => undo.CorrectsEventId == e.Id)
                && (e.Type == EventType.Sown
                    || (e.Type == EventType.Corrected
                        && db.Events.Any(original => original.Id == e.CorrectsEventId && original.Type == EventType.Sown))));

        return await db.Batches.AsNoTracking()
            .Where(batch => batch.SeedStockId != null && stockIds.Contains(batch.SeedStockId.Value))
            .Where(batch => db.EventLines.Any(line => line.BatchId == batch.Id && standingEvents.Any(e => e.Id == line.EventId)))
            .OrderBy(batch => batch.Id)
            .Select(batch => new StandingSeedUsage(batch.SeedStockId!.Value, batch.Id, batch.SeedStockUsed))
            .ToListAsync(cancellationToken);
    }

    internal static DerivedSeedBalance Compute(
        SeedStock item,
        IReadOnlyList<StandingSeedUsage> batches,
        IReadOnlyList<SeedStockAdjustment> adjustments)
    {
        var discarded = adjustments.Any(adjustment => adjustment.Kind == SeedStockAdjustmentKind.Discard);
        var finished = adjustments.Any(adjustment => adjustment.Kind == SeedStockAdjustmentKind.Finish);
        var adjustDelta = adjustments
            .Where(adjustment => adjustment.Kind == SeedStockAdjustmentKind.Adjust && adjustment.Amount != null)
            .Sum(adjustment => adjustment.Amount!.Value);

        var measuredUsed = batches.Where(batch => batch.Used != null).Sum(batch => batch.Used!.Value);
        var hasUnmeasured = batches.Any(batch => batch.Used == null);
        var rawRemaining = item.InitialAmount - measuredUsed + adjustDelta;
        var remaining = discarded || finished ? 0m : Math.Max(0m, decimal.Round(rawRemaining, 3));
        var uncertain = !discarded && !finished && hasUnmeasured;

        var status = discarded
            ? SeedStockStatus.Discarded
            : finished || (!uncertain && remaining <= 0m)
                ? SeedStockStatus.UsedUp
                : batches.Count > 0 || measuredUsed > 0m || adjustDelta < 0m
                    ? SeedStockStatus.PartlySown
                    : SeedStockStatus.Held;

        return new DerivedSeedBalance(
            remaining,
            decimal.Round(measuredUsed, 3),
            uncertain,
            status,
            batches.Count,
            batches.Count > 0 || adjustments.Count > 0);
    }

    internal static IQueryable<SeedStockCost> StandingCosts(IQueryable<SeedStockCost> costs) =>
        costs.Where(cost => !costs.Any(other => other.ReplacesId == cost.Id));

    internal static SeedStock FromPurchaseLine(Purchase purchase, PurchaseLine line, PlantMatcher matcher, Guid person)
    {
        var parsed = SeedLineParser.Parse(line.Description);
        var match = matcher.Match(parsed.PlantQuery);
        return new SeedStock
        {
            PlantId = match.SuggestedPlantId,
            Description = line.Description.Trim(),
            PurchaseLineId = line.Id,
            SupplierId = purchase.SupplierId,
            Unit = SeedStockUnit.Packets,
            InitialAmount = line.Quantity is > 0 ? line.Quantity.Value : 1m,
            SeedsPerPacket = parsed.SeedsPerPacket,
            PacketSays = parsed.PacketSays,
            SourceReference = parsed.SourceReference,
            SowBy = parsed.SowBy,
            OriginCountry = "GB",
            SupplierDocumentRef = purchase.Reference,
            CreatedBy = person,
        };
    }

    internal static async Task<int> ActiveAtLocationAsync(Guid locationId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var items = await db.SeedStock.AsNoTracking()
            .Where(item => item.LocationId == locationId)
            .ToListAsync(cancellationToken);
        if (items.Count == 0)
        {
            return 0;
        }

        var ids = items.Select(item => item.Id).ToArray();
        var usages = (await LoadStandingUsageAsync(db, ids, cancellationToken)).ToLookup(row => row.SeedStockId);
        var adjustments = (await db.SeedStockAdjustments.AsNoTracking()
            .Where(adjustment => ids.Contains(adjustment.SeedStockId))
            .ToListAsync(cancellationToken)).ToLookup(adjustment => adjustment.SeedStockId);

        return items.Count(item => Compute(item, usages[item.Id].ToList(), adjustments[item.Id].ToList()).Status is SeedStockStatus.Held or SeedStockStatus.PartlySown);
    }
}
