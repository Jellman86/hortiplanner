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
        bool UnitLocked,
        bool IsClosed = false,
        bool BalanceConfirmed = false);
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
        // Set aside because it isn't for the nursery: closed like discarded seed, but undone by clearing the mark.
        var discarded = item.SetAsideAt is not null || adjustments.Any(adjustment => adjustment.Kind == SeedStockAdjustmentKind.Discard);
        var finished = adjustments.Any(adjustment => adjustment.Kind == SeedStockAdjustmentKind.Finish);
        var confirmed = adjustments.Any(adjustment => adjustment.Kind == SeedStockAdjustmentKind.Confirm);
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
            batches.Count > 0 || adjustments.Count > 0,
            discarded || finished,
            confirmed);
    }

    internal static async Task<Dictionary<Guid, int>> LoadStandingStartQuantitiesAsync(
        HortiplannerDbContext db,
        Guid[] batchIds,
        CancellationToken cancellationToken)
    {
        if (batchIds.Length == 0)
        {
            return [];
        }

        var standingSown = db.Events.AsNoTracking()
            .Where(e => !db.Events.Any(undo => undo.CorrectsEventId == e.Id)
                && (e.Type == EventType.Sown
                    || (e.Type == EventType.Corrected
                        && db.Events.Any(orig => orig.Id == e.CorrectsEventId && orig.Type == EventType.Sown))));

        return await db.EventLines.AsNoTracking()
            .Where(line => batchIds.Contains(line.BatchId) && standingSown.Any(e => e.Id == line.EventId))
            .GroupBy(line => line.BatchId)
            .Select(group => new { BatchId = group.Key, StartQty = group.Sum(line => line.QuantityChange) })
            .ToDictionaryAsync(row => row.BatchId, row => row.StartQty, cancellationToken);
    }

    /// <summary>
    /// Derives seed consumed from a sowing's recorded measure when an explicit <c>seedStockUsed</c> was not supplied.
    /// Returns null for part-packet or unmeasured sowings so the packet stays marked uncertain until checked.
    /// </summary>
    internal static decimal? DeriveUsedAmount(
        SeedStockUnit unit,
        int? seedsPerPacket,
        SownMeasure? sownAs,
        decimal? sownAmount,
        PacketShare? packetShare,
        int? standingStartQuantity)
    {
        var effectiveMeasure = sownAs ?? SownMeasure.Counted;
        if (effectiveMeasure == SownMeasure.Unknown)
        {
            return null;
        }

        return unit switch
        {
            SeedStockUnit.Packets => DerivePacketsUsed(seedsPerPacket, effectiveMeasure, sownAmount, packetShare, standingStartQuantity),
            SeedStockUnit.Seeds => DeriveSeedsUsed(seedsPerPacket, effectiveMeasure, sownAmount, packetShare, standingStartQuantity),
            SeedStockUnit.Grams => effectiveMeasure == SownMeasure.Grams ? RoundPositiveOrNull(sownAmount) : null,
            _ => null,
        };
    }

    private static decimal? DerivePacketsUsed(
        int? seedsPerPacket,
        SownMeasure measure,
        decimal? sownAmount,
        PacketShare? packetShare,
        int? standingStartQuantity) => measure switch
        {
            SownMeasure.Packet => packetShare switch
            {
                PacketShare.Whole => sownAmount is > 1m ? decimal.Round(sownAmount.Value, 3) : 1m,
                PacketShare.Half => 0.5m,
                _ => null,
            },
            SownMeasure.Counted when standingStartQuantity is > 0 && seedsPerPacket is > 0 =>
                RoundPositiveOrNull((decimal)standingStartQuantity.Value / seedsPerPacket.Value),
            SownMeasure.About when sownAmount is > 0m && seedsPerPacket is > 0 =>
                RoundPositiveOrNull(sownAmount.Value / seedsPerPacket.Value),
            _ => null,
        };

    private static decimal? DeriveSeedsUsed(
        int? seedsPerPacket,
        SownMeasure measure,
        decimal? sownAmount,
        PacketShare? packetShare,
        int? standingStartQuantity) => measure switch
        {
            SownMeasure.Counted when standingStartQuantity is > 0 => standingStartQuantity.Value,
            SownMeasure.About => RoundPositiveOrNull(sownAmount),
            SownMeasure.Packet when seedsPerPacket is > 0 => packetShare switch
            {
                PacketShare.Whole => decimal.Round((sownAmount is > 1m ? sownAmount.Value : 1m) * seedsPerPacket.Value, 3),
                PacketShare.Half => Math.Max(1m, decimal.Round(seedsPerPacket.Value / 2m, 0, MidpointRounding.AwayFromZero)),
                _ => null,
            },
            _ => null,
        };

    private static decimal? RoundPositiveOrNull(decimal? value)
    {
        if (value is not > 0m)
        {
            return null;
        }

        var rounded = decimal.Round(value.Value, 3, MidpointRounding.AwayFromZero);
        return rounded >= 0.001m ? rounded : null;
    }

    internal static IQueryable<SeedStockCost> StandingCosts(IQueryable<SeedStockCost> costs) =>
        costs.Where(cost => !costs.Any(other => other.ReplacesId == cost.Id));

    internal static SeedStock FromPurchaseLine(
        Purchase purchase,
        PurchaseLine line,
        PlantMatcher matcher,
        Guid person,
        Guid? explicitPlantId = null,
        string? explicitDescription = null,
        bool defaultOriginToGb = true)
    {
        var parsed = SeedLineParser.Parse(line.Description);
        var suggestion = explicitPlantId is null ? SeedPlantSuggester.Suggest(line.Description, parsed) : null;
        var match = explicitPlantId is null
            ? matcher.Match(
                parsed.PlantQuery,
                parsed.InlinePassport?.BotanicalName ?? parsed.BotanicalHint,
                suggestion?.CommonName,
                suggestion?.Variety)
            : null;
        var description = !string.IsNullOrWhiteSpace(explicitDescription)
            ? explicitDescription.Trim()
            : !string.IsNullOrWhiteSpace(parsed.DisplayName)
                ? parsed.DisplayName
                : !string.IsNullOrWhiteSpace(parsed.PlantQuery)
                    ? parsed.PlantQuery
                    : line.Description.Trim();
        return new SeedStock
        {
            PlantId = explicitPlantId ?? match?.SuggestedPlantId,
            Description = description,
            PurchaseLineId = line.Id,
            SupplierId = purchase.SupplierId,
            Unit = SeedStockUnit.Packets,
            InitialAmount = line.Quantity is > 0 ? line.Quantity.Value : 1m,
            SeedsPerPacket = parsed.SeedsPerPacket,
            PacketSays = parsed.PacketSays,
            SourceReference = parsed.SourceReference,
            SowBy = parsed.SowBy,
            OriginCountry = parsed.InlinePassport?.OriginCountry ?? (defaultOriginToGb ? "GB" : string.Empty),
            SupplierDocumentRef = purchase.Reference,
            Notes = BuildIngestionNotes(parsed),
            CreatedBy = person,
        };
    }

    private static string? BuildIngestionNotes(SeedLineParser.DraftSeedDetails parsed)
    {
        var parts = new List<string>();
        if (!string.IsNullOrWhiteSpace(parsed.SupplierCode))
        {
            parts.Add($"Supplier code: {parsed.SupplierCode}.");
        }

        if (parsed.InlinePassport is { } passport && !string.IsNullOrWhiteSpace(passport.RawText))
        {
            parts.Add($"Inline passport: {passport.RawText}.");
        }

        if (!string.IsNullOrWhiteSpace(parsed.ExtraNotes))
        {
            parts.Add($"Note: {parsed.ExtraNotes}.");
        }

        return parts.Count == 0 ? null : string.Join(' ', parts);
    }

    internal static async Task<int> ActiveAtLocationAsync(Guid locationId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var within = await PlacePaths.WithinAsync(locationId, db, cancellationToken);
        var items = await db.SeedStock.AsNoTracking()
            .Where(item => item.LocationId != null && within.Contains(item.LocationId.Value))
            .ToListAsync(cancellationToken);
        if (items.Count == 0)
        {
            return 0;
        }

        return (await ActiveIdsAsync(items, db, cancellationToken)).Count;
    }

    internal static async Task<HashSet<Guid>> ActiveIdsAsync(List<SeedStock> items, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var ids = items.Select(item => item.Id).ToArray();
        var usages = (await LoadStandingUsageAsync(db, ids, cancellationToken)).ToLookup(row => row.SeedStockId);
        var adjustments = (await db.SeedStockAdjustments.AsNoTracking()
            .Where(adjustment => ids.Contains(adjustment.SeedStockId))
            .ToListAsync(cancellationToken)).ToLookup(adjustment => adjustment.SeedStockId);

        return items.Where(item => Compute(item, usages[item.Id].ToList(), adjustments[item.Id].ToList()).Status is SeedStockStatus.Held or SeedStockStatus.PartlySown)
            .Select(item => item.Id).ToHashSet();
    }
}
