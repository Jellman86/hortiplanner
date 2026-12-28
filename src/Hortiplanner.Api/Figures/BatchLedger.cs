using System.Data;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Figures;

/// <summary>
/// The work on batches as it stands now, shared by Figures and each batch's costing so the two can never disagree
/// about what counts as started, lost or found at a count. Undone work is left out, a correction counts as the work
/// it corrected, and the first count of seed sown without one is where that batch starts.
/// </summary>
internal static class BatchLedger
{
    internal static readonly EventType[] StartingTypes = [EventType.Sown, EventType.Received, EventType.CuttingsTaken];

    internal static string? LossReasonOf(string payload)
    {
        using var details = JsonDocument.Parse(payload);
        return details.RootElement.TryGetProperty("reason", out var reason) ? reason.GetString() : null;
    }

    /// <summary>Every batch's work, read from one snapshot so work saved meanwhile can't leave a line without its event.</summary>
    internal static Task<Ledger> LoadAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        InSnapshotAsync(db, () => LoadAllAsync(db, cancellationToken), cancellationToken);

    /// <summary>Selected batches' work, read from one snapshot too.</summary>
    internal static Task<Ledger> LoadAsync(HortiplannerDbContext db, IReadOnlyCollection<Guid> batchIds, CancellationToken cancellationToken) =>
        InSnapshotAsync(db, () => LoadSelectedAsync(db, batchIds, cancellationToken), cancellationToken);

    /// <summary>
    /// Runs the reads in a repeatable-read transaction, unless the caller already has one open, in which case the
    /// caller's transaction decides what is seen.
    /// </summary>
    private static async Task<Ledger> InSnapshotAsync(HortiplannerDbContext db, Func<Task<Ledger>> read, CancellationToken cancellationToken)
    {
        if (db.Database.CurrentTransaction is not null)
        {
            return await read();
        }

        await using var snapshot = await db.Database.BeginTransactionAsync(IsolationLevel.RepeatableRead, cancellationToken);
        var ledger = await read();
        await snapshot.CommitAsync(cancellationToken);
        return ledger;
    }

    private static async Task<Ledger> LoadAllAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var events = await db.Events
            .AsNoTracking()
            .Select(e => new EventFacts(e.Id, e.Type, e.CorrectsEventId, e.ContainerId, e.LocationId, e.PotSizeId, e.Payload, e.OccurredAt, e.RecordedAt))
            .ToDictionaryAsync(e => e.Id, cancellationToken);
        var batches = await BatchesAsync(db.Batches.AsNoTracking(), db, cancellationToken);
        var lines = await db.EventLines.AsNoTracking().ToListAsync(cancellationToken);
        var adjustments = await db.CountAdjustments.AsNoTracking().ToListAsync(cancellationToken);
        return Build(events, batches, lines, adjustments);
    }

    /// <summary>
    /// Selected batches' work: their lines, the counts and late work their adjustments
    /// name, any count of its trays (a count that found what was expected has no line), whatever corrects any of
    /// those, and whatever a correction corrected.
    /// </summary>
    private static async Task<Ledger> LoadSelectedAsync(HortiplannerDbContext db, IReadOnlyCollection<Guid> batchIds, CancellationToken cancellationToken)
    {
        var lines = await db.EventLines.AsNoTracking().Where(line => batchIds.Contains(line.BatchId)).ToListAsync(cancellationToken);
        var adjustments = await db.CountAdjustments.AsNoTracking().Where(adjustment => batchIds.Contains(adjustment.BatchId)).ToListAsync(cancellationToken);
        var containers = lines.Select(line => line.ContainerId).Distinct().ToList();
        var named = lines.Select(line => line.EventId)
            .Concat(adjustments.Select(adjustment => adjustment.EventId))
            .Concat(adjustments.Select(adjustment => adjustment.CountEventId))
            .Distinct()
            .ToList();

        var events = named.Count == 0
            ? new Dictionary<Guid, EventFacts>()
            : await db.Events.AsNoTracking()
                .Where(e => named.Contains(e.Id))
                .Select(e => new EventFacts(e.Id, e.Type, e.CorrectsEventId, e.ContainerId, e.LocationId, e.PotSizeId, e.Payload, e.OccurredAt, e.RecordedAt))
                .ToDictionaryAsync(e => e.Id, cancellationToken);

        if (containers.Count > 0)
        {
            await AddAsync(events, db.Events.Where(e => e.Type == EventType.StockCounted && e.ContainerId != null && containers.Contains(e.ContainerId.Value)), cancellationToken);
        }

        // What corrects any of them, then whatever a correction corrected, to know what it stands for.
        var known = events.Keys.ToList();
        if (known.Count > 0)
        {
            await AddAsync(events, db.Events.Where(e => e.CorrectsEventId != null && known.Contains(e.CorrectsEventId.Value)), cancellationToken);
        }
        var originals = events.Values.Where(e => e.CorrectsEventId is { } of && !events.ContainsKey(of)).Select(e => e.CorrectsEventId!.Value).ToList();
        if (originals.Count > 0)
        {
            await AddAsync(events, db.Events.Where(e => originals.Contains(e.Id)), cancellationToken);
        }

        var batches = await BatchesAsync(db.Batches.AsNoTracking().Where(batch => batchIds.Contains(batch.Id)), db, cancellationToken);
        return Build(events, batches, lines, adjustments);
    }

    private static async Task AddAsync(Dictionary<Guid, EventFacts> events, IQueryable<Event> query, CancellationToken cancellationToken)
    {
        foreach (var e in await query.AsNoTracking()
            .Select(e => new EventFacts(e.Id, e.Type, e.CorrectsEventId, e.ContainerId, e.LocationId, e.PotSizeId, e.Payload, e.OccurredAt, e.RecordedAt))
            .ToListAsync(cancellationToken))
        {
            events.TryAdd(e.Id, e);
        }
    }

    private static async Task<Dictionary<Guid, BatchFacts>> BatchesAsync(IQueryable<Batch> query, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var rows = await query
            .Join(db.Plants.AsNoTracking(), batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
            {
                batch.Id,
                batch.PlantId,
                plant.CommonName,
                plant.Variety,
                batch.SupplierId,
                batch.SownAs,
                batch.SownAmount,
            })
            .ToListAsync(cancellationToken);

        var supplierIds = rows.Select(row => row.SupplierId).OfType<Guid>().Distinct().ToArray();
        var suppliers = supplierIds.Length == 0
            ? []
            : await db.Suppliers.AsNoTracking()
                .Where(supplier => supplierIds.Contains(supplier.Id))
                .ToDictionaryAsync(supplier => supplier.Id, supplier => supplier.Name, cancellationToken);

        return rows.ToDictionary(
            row => row.Id,
            row => new BatchFacts(
                row.Id,
                row.PlantId,
                row.CommonName,
                row.Variety,
                row.SupplierId is { } sid ? suppliers.GetValueOrDefault(sid) : null,
                row.SownAs,
                row.SownAmount));
    }

    private static Ledger Build(Dictionary<Guid, EventFacts> events, Dictionary<Guid, BatchFacts> batches, List<EventLine> lines, List<CountAdjustment> adjustments)
    {
        var reversed = events.Values.Where(e => e.CorrectsEventId is not null).Select(e => e.CorrectsEventId!.Value).ToHashSet();
        var rows = FirstCountsAsStarts(
            lines
                .Where(line => !reversed.Contains(line.EventId) && batches.ContainsKey(line.BatchId))
                .Select(line => new Row(line, events[line.EventId], WorkDoneBy(events[line.EventId], events)))
                .ToList(),
            events,
            batches);

        // Changes stock counts absorbed when earlier work arrived late or was undone: part of each count's adjustment.
        var standing = adjustments
            .Where(adjustment => !reversed.Contains(adjustment.EventId) && !reversed.Contains(adjustment.CountEventId) && batches.ContainsKey(adjustment.BatchId))
            .ToList();
        var absorbed = standing
            .GroupBy(adjustment => adjustment.BatchId)
            .ToDictionary(group => group.Key, group => group.Sum(adjustment => adjustment.QuantityChange));
        var absorbedAt = standing
            .Where(adjustment => events.ContainsKey(adjustment.CountEventId))
            .Select(adjustment => new Absorbed(adjustment.BatchId, adjustment.ContainerId, adjustment.CountEventId, events[adjustment.CountEventId].OccurredAt, adjustment.QuantityChange))
            .ToList();

        return new Ledger(events, reversed, batches, rows, absorbed, absorbedAt);
    }

    /// <summary>When the work was done, whatever day a correction to it was recorded.</summary>
    internal static DateTimeOffset EffectiveAt(Row row, Dictionary<Guid, EventFacts> events) =>
        row.Line.EffectiveAt ?? OriginalOccurredAt(row.Event, events);

    internal static DateTimeOffset OriginalOccurredAt(EventFacts ev, Dictionary<Guid, EventFacts> events)
    {
        var seen = new HashSet<Guid>();
        while (ev.Type == EventType.Corrected && ev.CorrectsEventId is { } cid && seen.Add(ev.Id) && events.TryGetValue(cid, out var orig))
        {
            ev = orig;
        }

        return ev.OccurredAt;
    }

    /// <summary>
    /// Seed sown without a count is first counted later (or pricked out from an uncounted tray before a count),
    /// so those counts are where that batch starts for the figures, not adjustments. Only a count of the tray it was sown
    /// in says how many came up: plants pricked out of it were counted on the way, so a later count of their new tray is
    /// an adjustment like any other. Rows for "about so many" sowings carry the seeds thought sown.
    /// </summary>
    private static List<Row> FirstCountsAsStarts(List<Row> rows, Dictionary<Guid, EventFacts> events, Dictionary<Guid, BatchFacts> batches)
    {
        var sownUncounted = rows
            .Where(row => row.Type == EventType.Sown && row.Line.QuantityChange == 0)
            .ToLookup(row => row.Line.BatchId, row => row.Line.ContainerId);
        // Plants pricked out of an uncounted tray were counted on the way, even if the sowing itself was later undone.
        var filledFromUncounted = rows
            .Where(row => row.Type is EventType.PrickedOut or EventType.PottedOn && row.Line.QuantityChange > 0 && EventStore.IsUncountedSource(row.Event.Payload))
            .Select(row => (row.Line.BatchId, row.Line.ContainerId))
            .ToHashSet();
        var earliestStockCount = rows
            .Where(row => row.Type == EventType.StockCounted && batches[row.Line.BatchId].SownAs is not (null or SownMeasure.Counted))
            .Where(row => !sownUncounted.Contains(row.Line.BatchId) || sownUncounted[row.Line.BatchId].Contains(row.Line.ContainerId))
            .Where(row => !filledFromUncounted.Contains((row.Line.BatchId, row.Line.ContainerId)))
            .GroupBy(row => row.Line.BatchId)
            .Select(group => group.OrderBy(row => EffectiveAt(row, events)).ThenBy(row => row.Event.RecordedAt).ThenBy(row => row.Event.Id).First())
            .ToDictionary(row => row.Line.BatchId);
        var earliestCountSet = earliestStockCount.Values.ToHashSet();

        return rows.ConvertAll(row =>
        {
            var isUncountedBatch = batches[row.Line.BatchId].SownAs is not (null or SownMeasure.Counted);
            var isFirstStockCount = earliestCountSet.Contains(row);
            var isEarlyUncountedTransfer = isUncountedBatch
                && row.Type is EventType.PrickedOut or EventType.PottedOn
                && row.Line.QuantityChange > 0
                && EventStore.IsUncountedSource(row.Event.Payload)
                && (!earliestStockCount.TryGetValue(row.Line.BatchId, out var countRow)
                    || EffectiveAt(row, events) < EffectiveAt(countRow, events));

            var firstCount = isFirstStockCount || isEarlyUncountedTransfer;
            var startCount = isFirstStockCount
                ? EventStore.CountOf(row.Event.Payload)?.Counted ?? row.Line.QuantityChange
                : isEarlyUncountedTransfer
                    ? row.Line.QuantityChange
                    : 0;

            return row with
            {
                FirstCount = firstCount,
                StartCount = startCount,
                SownAbout = row.Type == EventType.Sown && batches[row.Line.BatchId] is { SownAs: SownMeasure.About, SownAmount: { } amount } ? (int)amount : null,
            };
        });
    }

    /// <summary>A correction stands in for the event it reversed, so it counts as that kind of work.</summary>
    internal static EventType WorkDoneBy(EventFacts work, Dictionary<Guid, EventFacts> events)
    {
        while (work.Type == EventType.Corrected)
        {
            work = events[work.CorrectsEventId!.Value];
        }

        return work.Type;
    }

    /// <summary>
    /// Whether every container of the batch has been counted or closed ("all of them lost"), matching EventStore.
    /// Batches started with a count and no uncounted-remaining transfers are always settled.
    /// </summary>
    internal static bool Settled(Ledger ledger, Guid batchId)
    {
        var batchRows = ledger.RowsByBatch[batchId].ToList();
        var isUncountedSowing = ledger.Batches[batchId].SownAs is not (null or SownMeasure.Counted);

        var candidateContainers = batchRows
            .Where(row => IsUncountedContainerEntry(row))
            .Select(row => row.Line.ContainerId)
            .Distinct()
            .ToList();

        if (candidateContainers.Count == 0)
        {
            return !isUncountedSowing || ledger.CountsByBatch.Contains(batchId) || LostAll(batchRows);
        }

        var standingCounts = ledger.CountsByBatch[batchId]
            .Where(e => e.ContainerId != null && candidateContainers.Contains(e.ContainerId.Value))
            .ToLookup(e => e.ContainerId!.Value);

        return candidateContainers.TrueForAll(cid => !IsContainerStillUncounted(cid, batchRows, standingCounts[cid], ledger.Events));
    }

    private static bool IsUncountedContainerEntry(Row row) =>
        (row.Type == EventType.Sown && row.Line.QuantityChange == 0)
        || (row.Type is EventType.PrickedOut or EventType.PottedOn
            && row.Event.ContainerId != null
            && row.Line.ContainerId != row.Event.ContainerId
            && EventStore.IsUncountedRemaining(row.Event.Payload));

    private static bool IsContainerStillUncounted(
        Guid containerId,
        List<Row> batchRows,
        IEnumerable<EventFacts> containerCounts,
        Dictionary<Guid, EventFacts> events)
    {
        var states = new List<(DateTimeOffset At, DateTimeOffset RecordedAt, Guid Id, bool Uncounted)>();
        foreach (var row in batchRows.Where(r => r.Line.ContainerId == containerId))
        {
            if (IsUncountedContainerEntry(row))
            {
                states.Add((EffectiveAt(row, events), row.Event.RecordedAt, row.Event.Id, true));
            }
            else if (row.Type == EventType.Lost && EventStore.LostAll(row.Event.Payload))
            {
                states.Add((EffectiveAt(row, events), row.Event.RecordedAt, row.Event.Id, false));
            }
        }

        foreach (var countEvent in containerCounts)
        {
            states.Add((OriginalOccurredAt(countEvent, events), countEvent.RecordedAt, countEvent.Id, false));
        }

        return states.Count > 0 && states.OrderBy(s => s.At).ThenBy(s => s.RecordedAt).ThenBy(s => s.Id).Last().Uncounted;
    }

    internal static IEnumerable<Guid> CountedBatches(Ledger ledger) =>
        ledger.CountsByBatch.Select(group => group.Key);

    /// <summary>Whether a standing loss took every plant of the batch, said as "all of them".</summary>
    internal static bool LostAll(Ledger ledger, Guid batchId) =>
        LostAll(ledger.RowsByBatch[batchId]);

    internal static bool LostAll(IEnumerable<Row> rows) =>
        rows.Any(row => row.Type == EventType.Lost && EventStore.LostAll(row.Event.Payload));

    /// <summary>How many plants started, were lost, and were found more or fewer at a count, from some rows.</summary>
    internal static Counts CountsOf(IReadOnlyCollection<Row> rows, int absorbed)
    {
        var started = rows.Where(row => StartingTypes.Contains(row.Type)).Sum(row => row.Line.QuantityChange) + rows.Where(row => row.FirstCount).Sum(row => row.StartCount);
        var lost = -rows.Where(row => row.Type == EventType.Lost).Sum(row => row.Line.QuantityChange);

        // A first count's own line can differ from what it counted, if an earlier count was undone: the rest is adjustment.
        // Partial transfers from an uncounted tray arriving after the batch's first count add counted stock alongside it.
        var adjusted = rows.Where(row => row.Type == EventType.StockCounted).Sum(row => row.FirstCount ? row.Line.QuantityChange - row.StartCount : row.Line.QuantityChange)
            + rows.Where(row => !row.FirstCount
                && row.Type is EventType.PrickedOut or EventType.PottedOn
                && row.Line.QuantityChange > 0
                && EventStore.IsUncountedSource(row.Event.Payload))
                .Sum(row => row.Line.QuantityChange)
            + absorbed;
        return new Counts(started, lost, adjusted);
    }

    /// <param name="Absorbed">For each batch, stock changes counts absorbed: part of each count's adjustment.</param>
    /// <param name="AbsorbedAt">The same, one by one, with the time of the count that absorbed each.</param>
    internal sealed record Ledger(
        Dictionary<Guid, EventFacts> Events,
        HashSet<Guid> Reversed,
        Dictionary<Guid, BatchFacts> Batches,
        List<Row> Rows,
        Dictionary<Guid, int> Absorbed,
        List<Absorbed> AbsorbedAt)
    {
        private readonly Lazy<ILookup<Guid, Row>> rowsByBatch = new(() => Rows.ToLookup(row => row.Line.BatchId));

        private readonly Lazy<ILookup<Guid, EventFacts>> countsByBatch = new(() => Events.Values
            .Where(e => !Reversed.Contains(e.Id) && WorkDoneBy(e, Events) == EventType.StockCounted)
            .Select(e => (Event: e, BatchId: EventStore.CountOf(e.Payload)?.BatchId))
            .Where(item => item.BatchId is not null)
            .ToLookup(item => item.BatchId!.Value, item => item.Event));

        public ILookup<Guid, Row> RowsByBatch => rowsByBatch.Value;

        public ILookup<Guid, EventFacts> CountsByBatch => countsByBatch.Value;
    }

    internal sealed record Absorbed(Guid BatchId, Guid ContainerId, Guid CountEventId, DateTimeOffset At, int Change);

    /// <param name="Alive">Still growing or sold: started, less lost, give or take what counts found.</param>
    internal sealed record Counts(int Started, int Lost, int Adjusted)
    {
        public int Alive => Started - Lost + Adjusted;
    }

    internal sealed record BatchFacts(Guid Id, Guid PlantId, string CommonName, string? Variety, string? SupplierName, SownMeasure? SownAs, decimal? SownAmount);

    /// <param name="FirstCount">The first count of seed sown without one: where it starts, for the figures.</param>
    /// <param name="SownAbout">For "about so many" sowings, the seeds thought sown.</param>
    /// <param name="StartCount">For a first count, the number it counted: where the batch starts.</param>
    internal sealed record Row(EventLine Line, EventFacts Event, EventType Type, bool FirstCount = false, int? SownAbout = null, int StartCount = 0);

    internal sealed record EventFacts(Guid Id, EventType Type, Guid? CorrectsEventId, Guid? ContainerId, Guid? LocationId, Guid? PotSizeId, string Payload, DateTimeOffset OccurredAt, DateTimeOffset RecordedAt = default);
}
