using System.Globalization;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Production;
using BatchFacts = Hortiplanner.Api.Figures.BatchLedger.BatchFacts;
using EventFacts = Hortiplanner.Api.Figures.BatchLedger.EventFacts;
using Row = Hortiplanner.Api.Figures.BatchLedger.Row;

namespace Hortiplanner.Api.Figures;

/// <summary>Germination and survival, worked out from events each time, so corrections are always reflected.</summary>
internal static class FigureEndpoints
{
    private static readonly EventType[] StartingTypes = BatchLedger.StartingTypes;

    public static void MapFigureEndpoints(this IEndpointRouteBuilder app) =>
        app.MapGet("/api/figures", GetFiguresAsync).RequireAuthorization(AccountServices.OwnerPolicy);

    private static string? LossReasonOf(string payload) => BatchLedger.LossReasonOf(payload);

    internal static async Task<Figures> GetFiguresAsync(HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var ledger = await BatchLedger.LoadAsync(db, cancellationToken);
        var (events, reversed, batches, lines) = (ledger.Events, ledger.Reversed, ledger.Batches, ledger.Rows);
        var absorbed = ledger.Absorbed
            .GroupBy(entry => batches[entry.Key].PlantId)
            .ToDictionary(group => group.Key, group => group.Sum(entry => entry.Value));

        var germinatedBatches = GerminatedBatches(ledger, events, reversed, lines, batches);

        var perPlant = lines
            .GroupBy(row => batches[row.Line.BatchId].PlantId)
            .Select(group => ForPlant(batches[group.First().Line.BatchId], group.ToList(), germinatedBatches, batches, absorbed.GetValueOrDefault(group.Key)))
            .OrderBy(figures => figures.CommonName, StringComparer.OrdinalIgnoreCase)
            .ThenBy(figures => figures.Variety, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var losses = lines
            .Where(row => row.Type == EventType.Lost)
            .GroupBy(row => LossReasonOf(row.Event.Payload) ?? nameof(LossReason.Other), StringComparer.Ordinal)
            // A tray lost altogether before anyone counted it has no number to add, so it's counted as a tray, once.
            .Select(group => new LossFigures(
                group.Key,
                -group.Sum(row => row.Line.QuantityChange),
                group.Where(row => row.Line.QuantityChange == 0 && EventStore.LostAll(row.Event.Payload)).Select(row => row.Line.ContainerId).Distinct().Count()))
            .OrderByDescending(figures => figures.Quantity)
            .ThenByDescending(figures => figures.UncountedTrays)
            .ToList();

        var (bySupplier, byPlace, bySeason) = await BreakdownsAsync(ledger, germinatedBatches, db, clock, cancellationToken);
        return new Figures(perPlant, losses, bySupplier, byPlace, bySeason);
    }

    /// <summary>
    /// Seed batches that count towards germination: only once someone has recorded that they germinated. Seed sown by
    /// weight, by the packet or not known has no number of seeds to measure against, so it gives no rate.
    /// </summary>
    private static HashSet<Guid> GerminatedBatches(
        BatchLedger.Ledger ledger,
        Dictionary<Guid, EventFacts> events,
        HashSet<Guid> reversed,
        List<Row> lines,
        Dictionary<Guid, BatchFacts> batches)
    {
        var germinatedContainers = events.Values
            .Where(e => e.Type == EventType.Germinated && !reversed.Contains(e.Id) && e.ContainerId is not null)
            .Select(e => e.ContainerId!.Value)
            .ToHashSet();

        // A tray where none came up, recorded as all lost for that reason, is a real nought.
        var noneCameUp = lines
            .Where(row => row.Type == EventType.Lost
                && EventStore.LostAll(row.Event.Payload)
                && string.Equals(LossReasonOf(row.Event.Payload), nameof(LossReason.FailedToGerminate), StringComparison.Ordinal))
            .Select(row => row.Line.BatchId)
            .ToHashSet();

        return lines
            .Where(row => row.Type == EventType.Sown && germinatedContainers.Contains(row.Line.ContainerId))
            .Select(row => row.Line.BatchId)
            .Concat(noneCameUp)
            .Where(id => batches[id].SownAs switch
            {
                null or SownMeasure.Counted => true,
                SownMeasure.About => BatchLedger.Settled(ledger, id),
                _ => false,
            })
            .ToHashSet();
    }

    /// <summary>Survival and germination by supplier, by place, and by the month batches were started.</summary>
    private static async Task<(List<GroupFigures>, List<GroupFigures>, List<GroupFigures>)> BreakdownsAsync(
        BatchLedger.Ledger ledger,
        HashSet<Guid> germinatedBatches,
        HortiplannerDbContext db,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var (events, batches, lines) = (ledger.Events, ledger.Batches, ledger.Rows);
        var paths = await PlacePaths.LoadAsync(db, cancellationToken);
        var started = lines
            .Where(row => StartingTypes.Contains(row.Type) && !ProductionEndpoints.IsStartDateUnknown(row.Event.Payload))
            .GroupBy(row => row.Line.BatchId)
            .ToDictionary(group => group.Key, group => group.Min(row => BatchLedger.EffectiveAt(row, events)));

        return (
            Group(lines, row => batches[row.Line.BatchId].SupplierName ?? ServerText.Say("figures.ownSeedAndCuttings"), germinatedBatches, ledger),
            PlaceFigures.Compute(ledger, paths, germinatedBatches),
            [.. Group(lines, row => started.TryGetValue(row.Line.BatchId, out var at) ? TimeZoneInfo.ConvertTime(at, clock.LocalTimeZone).ToString("yyyy-MM", CultureInfo.InvariantCulture) : null, germinatedBatches, ledger)
                .OrderBy(group => group.Name, StringComparer.Ordinal)]);
    }

    /// <summary>Survival and germination for each group of rows, largest first.</summary>
    private static List<GroupFigures> Group(List<Row> rows, Func<Row, string?> key, HashSet<Guid> germinatedBatches, BatchLedger.Ledger ledger) =>
        rows
            .Select(row => (Row: row, Key: key(row)))
            .Where(item => item.Key is not null)
            .GroupBy(item => item.Key!, StringComparer.Ordinal)
            .Select(group =>
            {
                var groupRows = group.Select(item => item.Row).ToList();
                var absorbed = groupRows.Select(row => row.Line.BatchId).Distinct().Sum(id => ledger.Absorbed.GetValueOrDefault(id));
                var measured = Measure(groupRows, absorbed, germinatedBatches, ledger.Batches);
                return new GroupFigures(group.Key, measured.Started, measured.Lost, measured.GerminationRate, measured.SurvivalRate, measured.Approximate, measured.Adjusted);
            })
            .Where(group => group.Started > 0)
            .OrderByDescending(group => group.Started)
            .ToList();

    internal static (double? Rate, bool Approximate) MeasureGermination(
        List<Row> rows,
        HashSet<Guid> germinatedBatches,
        Dictionary<Guid, BatchFacts> batches)
    {
        var watched = rows.Where(row => germinatedBatches.Contains(row.Line.BatchId)).ToList();

        // Counted sowings: seeds sown, less those that failed to germinate.
        var sown = watched.Where(row => row.Type == EventType.Sown && row.Line.QuantityChange > 0).Sum(row => row.Line.QuantityChange);
        var failed = -watched
            .Where(row => row.Type == EventType.Lost
                && batches[row.Line.BatchId].SownAs is null or SownMeasure.Counted
                && string.Equals(LossReasonOf(row.Event.Payload), nameof(LossReason.FailedToGerminate), StringComparison.Ordinal))
            .Sum(row => row.Line.QuantityChange);

        // "About so many" sowings: seedlings at the first count against the seeds thought sown, so approximate.
        var firstCountsByBatch = watched
            .Where(other => other.FirstCount)
            .GroupBy(other => other.Line.BatchId)
            .ToDictionary(group => group.Key, group => group.Sum(other => other.StartCount));
        var about = watched
            .Where(row => row.SownAbout is not null)
            .Select(row => (Seeds: row.SownAbout!.Value, Up: firstCountsByBatch.GetValueOrDefault(row.Line.BatchId)))
            .ToList();
        var aboutSeeds = about.Sum(item => item.Seeds);
        var seeds = sown + aboutSeeds;
        // Each batch is capped at its own estimate, so one that beat it can't hide failures elsewhere.
        var up = Math.Max(0, sown - failed) + about.Sum(item => Math.Min(item.Up, item.Seeds));
        var approximate = aboutSeeds > 0 || watched.Any(row => row.FirstCount && row.Type == EventType.StockCounted && EventStore.IsRough(row.Event.Payload));

        return (seeds > 0 ? Math.Clamp((double)up / (double)seeds, 0, 1) : null, approximate);
    }

    private static Measured Measure(List<Row> rows, int absorbed, HashSet<Guid> germinatedBatches, Dictionary<Guid, BatchFacts> batches)
    {
        // The same counts every batch's costing reads, so the two can't disagree.
        var counts = BatchLedger.CountsOf(rows, absorbed);
        var (germinationRate, approximate) = MeasureGermination(rows, germinatedBatches, batches);
        var effectiveStarted = counts.Started + Math.Max(0, counts.Adjusted);
        double? survivalRate = effectiveStarted > 0
            ? Math.Clamp(counts.Alive / (double)effectiveStarted, 0, 1)
            : null;

        return new(counts.Started, counts.Lost, counts.Adjusted, counts.Alive, germinationRate, approximate, survivalRate);
    }

    private static PlantFigures ForPlant(BatchFacts batch, List<Row> rows, HashSet<Guid> germinatedBatches, Dictionary<Guid, BatchFacts> batches, int absorbed)
    {
        var measured = Measure(rows, absorbed, germinatedBatches, batches);
        var sold = -rows.Where(row => row.Type == EventType.Sold).Sum(row => row.Line.QuantityChange);
        var growingNow = Math.Max(0, measured.Alive - sold);

        return new PlantFigures(
            batch.PlantId,
            batch.CommonName,
            batch.Variety,
            measured.Started,
            measured.Lost,
            measured.Adjusted,
            measured.Alive,
            measured.GerminationRate,
            measured.SurvivalRate,
            measured.Approximate,
            sold,
            growingNow);
    }

    private sealed record Measured(int Started, int Lost, int Adjusted, int Alive, double? GerminationRate, bool Approximate, double? SurvivalRate);

    internal sealed record PlantFigures(
        Guid PlantId,
        string CommonName,
        string? Variety,
        int Started,
        int Lost,
        int Adjusted,
        int Alive,
        double? GerminationRate,
        double? SurvivalRate,
        bool GerminationApproximate = false,
        int Sold = 0,
        int GrowingNow = 0);

    /// <param name="UncountedTrays">Trays lost altogether for this reason before anyone counted them, so not in Quantity.</param>
    internal sealed record LossFigures(string Reason, int Quantity, int UncountedTrays);

    /// <param name="Name">A supplier, a place such as "Greenhouse 2", or a month such as "2026-11".</param>
    /// <param name="GerminationApproximate">Whether the rate rests on seed sown "about so many", or on a rough first count.</param>
    internal sealed record GroupFigures(string Name, int Started, int Lost, double? GerminationRate, double? SurvivalRate, bool GerminationApproximate = false, int Adjusted = 0);

    internal sealed record Figures(
        IReadOnlyList<PlantFigures> Plants,
        IReadOnlyList<LossFigures> Losses,
        IReadOnlyList<GroupFigures> BySupplier,
        IReadOnlyList<GroupFigures> ByPlace,
        IReadOnlyList<GroupFigures> BySeason);
}
