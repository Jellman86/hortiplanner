using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using EventFacts = Hortiplanner.Api.Figures.BatchLedger.EventFacts;
using GroupFigures = Hortiplanner.Api.Figures.FigureEndpoints.GroupFigures;
using Row = Hortiplanner.Api.Figures.BatchLedger.Row;

namespace Hortiplanner.Api.Figures;

/// <summary>
/// Survival and germination by greenhouse, tunnel or bed, worked out from where each container stood at the time of
/// each piece of work rather than where it sits now. Counts each plant at most once in every top-level place it
/// arrives in (started, pricked out or potted on from elsewhere, or moved in), alongside losses and stock count
/// adjustments recorded while containers stood there.
/// </summary>
internal static class PlaceFigures
{
    private static string NoPlace => ServerText.Say("common.noPlaceRecorded");

    private sealed record LocationEntry(DateTimeOffset At, int Rank, DateTimeOffset RecordedAt, Guid Id, string Place);

    private sealed record Step(
        DateTimeOffset At,
        int Rank,
        DateTimeOffset RecordedAt,
        Guid Id,
        int SubRank,
        Guid ContainerId,
        Row? Row = null,
        BatchLedger.Absorbed? Absorbed = null,
        string? MoveTo = null);

    private sealed class PlaceTotals
    {
        public int Arrived { get; set; }

        public int Lost { get; set; }

        public int Adjusted { get; set; }
    }

    private sealed class ContainerState
    {
        public string CurrentPlace { get; set; } = NoPlace;

        public Dictionary<Guid, int> StockByBatch { get; } = [];

        public Dictionary<Guid, HashSet<string>> VisitedPlaces { get; } = [];
    }

    private sealed class ReplayContext(
        Dictionary<Guid, string> paths,
        Dictionary<Guid, List<LocationEntry>> placeHistory,
        Dictionary<Guid, Guid> transferSources,
        Dictionary<Guid, int> batchCeiling)
    {
        public Dictionary<Guid, string> Paths { get; } = paths;

        public Dictionary<Guid, List<LocationEntry>> PlaceHistory { get; } = placeHistory;

        public Dictionary<Guid, Guid> TransferSources { get; } = transferSources;

        public Dictionary<Guid, int> BatchCeiling { get; } = batchCeiling;

        public Dictionary<string, PlaceTotals> Totals { get; } = new(StringComparer.Ordinal);

        public Dictionary<Guid, ContainerState> Containers { get; } = [];

        public Dictionary<(Guid BatchId, string Place), int> BatchArrivedInPlace { get; } = [];
    }

    internal static List<GroupFigures> Compute(
        BatchLedger.Ledger ledger,
        Dictionary<Guid, string> paths,
        HashSet<Guid> germinatedBatches)
    {
        var placeHistory = BuildPlaceHistory(ledger, paths);
        var transferSources = TransferSources(ledger.Rows);
        var batchCeiling = ComputeBatchCeilings(ledger);
        var context = new ReplayContext(paths, placeHistory, transferSources, batchCeiling);

        WalkContainers(ledger, context);
        var germinationByPlace = GerminationByPlace(ledger, placeHistory, germinatedBatches);

        return [.. context.Totals
            .Where(entry => entry.Value.Arrived > 0 || entry.Value.Lost > 0 || entry.Value.Adjusted != 0)
            .Select(entry =>
            {
                var t = entry.Value;
                var effectiveArrived = t.Arrived + Math.Max(0, t.Adjusted);
                double? survival = effectiveArrived > 0
                    ? Math.Clamp((t.Arrived - t.Lost + t.Adjusted) / (double)effectiveArrived, 0, 1)
                    : null;
                var germ = germinationByPlace.GetValueOrDefault(entry.Key);
                return new GroupFigures(entry.Key, t.Arrived, t.Lost, germ.Rate, survival, germ.Approximate, t.Adjusted);
            })
            .OrderByDescending(group => group.Started)
            .ThenBy(group => group.Name, StringComparer.OrdinalIgnoreCase)];
    }

    private static string TopPlace(Guid? locationId, Dictionary<Guid, string> paths) =>
        locationId is { } id && paths.TryGetValue(id, out var path) ? path.Split(", ")[0] : NoPlace;

    private static Dictionary<Guid, int> ComputeBatchCeilings(BatchLedger.Ledger ledger) =>
        ledger.Rows
            .GroupBy(row => row.Line.BatchId)
            .ToDictionary(
                group => group.Key,
                group =>
                {
                    var counts = BatchLedger.CountsOf([.. group], ledger.Absorbed.GetValueOrDefault(group.Key));
                    return Math.Max(0, counts.Started + Math.Max(0, counts.Adjusted));
                });

    private static Dictionary<Guid, List<LocationEntry>> BuildPlaceHistory(BatchLedger.Ledger ledger, Dictionary<Guid, string> paths)
    {
        var history = new Dictionary<Guid, List<LocationEntry>>();
        foreach (var e in ledger.Events.Values)
        {
            if (ledger.Reversed.Contains(e.Id) || e.ContainerId is not { } cid || e.LocationId is not { } locId)
            {
                continue;
            }

            if (!history.TryGetValue(cid, out var list))
            {
                list = [];
                history[cid] = list;
            }

            var rank = EventHistory.KindRank(BatchLedger.WorkDoneBy(e, ledger.Events));
            list.Add(new LocationEntry(BatchLedger.OriginalOccurredAt(e, ledger.Events), rank, e.RecordedAt, e.Id, TopPlace(locId, paths)));
        }

        foreach (var list in history.Values)
        {
            list.Sort((a, b) => EventHistory.Compare(a.At, a.Rank, a.RecordedAt, a.Id, b.At, b.Rank, b.RecordedAt, b.Id));
        }

        return history;
    }

    private static string PlaceAt(
        Dictionary<Guid, List<LocationEntry>> history,
        Guid containerId,
        DateTimeOffset at,
        int rank,
        DateTimeOffset recordedAt,
        Guid id)
    {
        if (!history.TryGetValue(containerId, out var list))
        {
            return NoPlace;
        }

        var place = NoPlace;
        foreach (var entry in list)
        {
            if (EventHistory.Compare(entry.At, entry.Rank, entry.RecordedAt, entry.Id, at, rank, recordedAt, id) <= 0)
            {
                place = entry.Place;
            }
            else
            {
                break;
            }
        }

        return place;
    }

    private static Dictionary<Guid, Guid> TransferSources(List<Row> rows) =>
        rows
            .Where(row => row.Type is EventType.PrickedOut or EventType.PottedOn
                && row.Event.ContainerId is { } target
                && row.Line.ContainerId != target)
            .GroupBy(row => row.Event.Id)
            .ToDictionary(group => group.Key, group => group.First().Line.ContainerId);

    private static void WalkContainers(BatchLedger.Ledger ledger, ReplayContext context)
    {
        var steps = CollectAllSteps(ledger, context.Paths);
        foreach (var step in steps)
        {
            var state = StateFor(context.Containers, step.ContainerId);
            if (step.MoveTo is { } moveTo)
            {
                ApplyMove(state, moveTo, context);
            }
            else if (step.Absorbed is { } item)
            {
                ApplyAbsorbed(state, item, context);
            }
            else if (step.Row is { } row)
            {
                ApplyRow(state, row, step.At, context);
            }
        }
    }

    private static List<Step> CollectAllSteps(BatchLedger.Ledger ledger, Dictionary<Guid, string> paths)
    {
        var containersWithRows = ledger.Rows.Select(row => row.Line.ContainerId).ToHashSet();
        var steps = new List<Step>(ledger.Rows.Count + ledger.AbsorbedAt.Count);

        foreach (var row in ledger.Rows)
        {
            var isIncomingTransfer = row.Type is EventType.PrickedOut or EventType.PottedOn
                && row.Line.QuantityChange > 0
                && row.Line.ContainerId == row.Event.ContainerId;
            steps.Add(new Step(
                BatchLedger.EffectiveAt(row, ledger.Events),
                EventHistory.RankRow,
                row.Event.RecordedAt,
                row.Event.Id,
                isIncomingTransfer ? 1 : 0,
                row.Line.ContainerId,
                Row: row));
        }

        foreach (var item in ledger.AbsorbedAt)
        {
            if (containersWithRows.Contains(item.ContainerId))
            {
                steps.Add(new Step(item.At, EventHistory.RankAbsorbed, default, item.CountEventId, 0, item.ContainerId, Absorbed: item));
            }
        }

        foreach (var move in ledger.Events.Values)
        {
            if (!ledger.Reversed.Contains(move.Id)
                && move.ContainerId is { } cid
                && containersWithRows.Contains(cid)
                && move.LocationId is not null
                && BatchLedger.WorkDoneBy(move, ledger.Events) == EventType.Moved)
            {
                steps.Add(new Step(
                    BatchLedger.OriginalOccurredAt(move, ledger.Events),
                    EventHistory.RankMove,
                    move.RecordedAt,
                    move.Id,
                    0,
                    cid,
                    MoveTo: TopPlace(move.LocationId, paths)));
            }
        }

        steps.Sort((a, b) =>
        {
            var byPoint = EventHistory.Compare(a.At, a.Rank, a.RecordedAt, a.Id, b.At, b.Rank, b.RecordedAt, b.Id);
            if (byPoint != 0)
            {
                return byPoint;
            }

            var bySub = a.SubRank.CompareTo(b.SubRank);
            return bySub != 0 ? bySub : a.ContainerId.CompareTo(b.ContainerId);
        });
        return steps;
    }

    private static void ApplyMove(ContainerState state, string moveTo, ReplayContext context)
    {
        if (string.Equals(moveTo, state.CurrentPlace, StringComparison.Ordinal))
        {
            return;
        }

        foreach (var (batchId, balance) in state.StockByBatch)
        {
            var carried = Math.Max(0, balance);
            if (carried > 0)
            {
                CreditArrival(state, batchId, moveTo, carried, context);
            }
        }

        state.CurrentPlace = moveTo;
    }

    private static void ApplyAbsorbed(ContainerState state, BatchLedger.Absorbed item, ReplayContext context)
    {
        For(context.Totals, state.CurrentPlace).Adjusted += item.Change;
        if (item.Change > 0)
        {
            VisitedFor(state, item.BatchId).Add(state.CurrentPlace);
        }

        AdjustStock(state.StockByBatch, item.BatchId, item.Change);
    }

    private static void ApplyRow(ContainerState state, Row row, DateTimeOffset at, ReplayContext context)
    {
        var qty = row.Line.QuantityChange;
        if (BatchLedger.StartingTypes.Contains(row.Type))
        {
            if (row.Event.ContainerId == row.Line.ContainerId && row.Event.LocationId is { } locId)
            {
                state.CurrentPlace = TopPlace(locId, context.Paths);
            }

            if (qty > 0)
            {
                CreditArrival(state, row.Line.BatchId, state.CurrentPlace, qty, context);
            }
        }
        else if (row.Type is EventType.PrickedOut or EventType.PottedOn && qty > 0 && row.Line.ContainerId == row.Event.ContainerId)
        {
            state.CurrentPlace = TopPlace(row.Event.LocationId, context.Paths);
            CreditIncomingTransfer(state, row, at, context);
        }
        else if (row.Type == EventType.StockCounted)
        {
            ApplyStockCount(state, row, qty, context);
        }
        else if (row.Type == EventType.Lost && qty < 0)
        {
            For(context.Totals, state.CurrentPlace).Lost += -qty;
        }

        AdjustStock(state.StockByBatch, row.Line.BatchId, qty);
    }

    private static void ApplyStockCount(ContainerState state, Row row, int qty, ReplayContext context)
    {
        var placeTotals = For(context.Totals, state.CurrentPlace);
        if (row.FirstCount)
        {
            CreditArrival(state, row.Line.BatchId, state.CurrentPlace, row.StartCount, context);
            var diff = qty - row.StartCount;
            placeTotals.Adjusted += diff;
            if (diff > 0)
            {
                VisitedFor(state, row.Line.BatchId).Add(state.CurrentPlace);
            }
        }
        else
        {
            placeTotals.Adjusted += qty;
            if (qty > 0)
            {
                VisitedFor(state, row.Line.BatchId).Add(state.CurrentPlace);
            }
        }
    }

    private static void CreditIncomingTransfer(ContainerState targetState, Row row, DateTimeOffset at, ReplayContext context)
    {
        var batchId = row.Line.BatchId;
        var targetPlace = targetState.CurrentPlace;
        string? sourcePlace = null;

        if (context.TransferSources.TryGetValue(row.Event.Id, out var sourceId))
        {
            var sourceState = StateFor(context.Containers, sourceId);
            if (sourceState.VisitedPlaces.TryGetValue(batchId, out var sourceVisited))
            {
                VisitedFor(targetState, batchId).UnionWith(sourceVisited);
            }

            sourcePlace = PlaceAt(context.PlaceHistory, sourceId, at, EventHistory.RankRow, row.Event.RecordedAt, row.Event.Id);
        }

        var movedPlaces = sourcePlace is null || !string.Equals(sourcePlace, targetPlace, StringComparison.Ordinal);
        if (EventStore.IsUncountedSource(row.Event.Payload))
        {
            if (movedPlaces && sourcePlace is not null)
            {
                CreditArrival(targetState, batchId, sourcePlace, row.Line.QuantityChange, context);
            }

            CreditArrival(targetState, batchId, targetPlace, row.Line.QuantityChange, context);
        }
        else if (movedPlaces)
        {
            CreditArrival(targetState, batchId, targetPlace, row.Line.QuantityChange, context);
        }
        else
        {
            VisitedFor(targetState, batchId).Add(targetPlace);
        }
    }

    private static void CreditArrival(ContainerState state, Guid batchId, string place, int qty, ReplayContext context)
    {
        if (qty <= 0 || !VisitedFor(state, batchId).Add(place))
        {
            return;
        }

        var already = context.BatchArrivedInPlace.GetValueOrDefault((batchId, place));
        var room = Math.Max(0, context.BatchCeiling.GetValueOrDefault(batchId) - already);
        var add = Math.Min(qty, room);
        if (add > 0)
        {
            context.BatchArrivedInPlace[(batchId, place)] = already + add;
            For(context.Totals, place).Arrived += add;
        }
    }

    /// <summary>Keeps the true signed running balance so an absorbed count or legacy over-sale never invents plants.</summary>
    private static void AdjustStock(Dictionary<Guid, int> stockByBatch, Guid batchId, int change) =>
        stockByBatch[batchId] = stockByBatch.GetValueOrDefault(batchId) + change;

    private static ContainerState StateFor(Dictionary<Guid, ContainerState> containers, Guid containerId)
    {
        if (!containers.TryGetValue(containerId, out var state))
        {
            state = new ContainerState();
            containers[containerId] = state;
        }

        return state;
    }

    private static HashSet<string> VisitedFor(ContainerState state, Guid batchId)
    {
        if (!state.VisitedPlaces.TryGetValue(batchId, out var visited))
        {
            visited = new HashSet<string>(StringComparer.Ordinal);
            state.VisitedPlaces[batchId] = visited;
        }

        return visited;
    }

    private static PlaceTotals For(Dictionary<string, PlaceTotals> totals, string place)
    {
        if (!totals.TryGetValue(place, out var bucket))
        {
            bucket = new PlaceTotals();
            totals[place] = bucket;
        }

        return bucket;
    }

    private static Dictionary<string, (double? Rate, bool Approximate)> GerminationByPlace(
        BatchLedger.Ledger ledger,
        Dictionary<Guid, List<LocationEntry>> placeHistory,
        HashSet<Guid> germinatedBatches)
    {
        var sownPlace = ledger.Rows
            .Where(row => row.Type == EventType.Sown && germinatedBatches.Contains(row.Line.BatchId))
            .GroupBy(row => row.Line.BatchId)
            .ToDictionary(
                group => group.Key,
                group =>
                {
                    var first = group.OrderBy(row => BatchLedger.EffectiveAt(row, ledger.Events)).First();
                    return PlaceAt(placeHistory, first.Line.ContainerId, BatchLedger.EffectiveAt(first, ledger.Events), EventHistory.RankRow, first.Event.RecordedAt, first.Event.Id);
                });

        return ledger.Rows
            .Where(row => sownPlace.ContainsKey(row.Line.BatchId))
            .GroupBy(row => sownPlace[row.Line.BatchId], StringComparer.Ordinal)
            .ToDictionary(
                group => group.Key,
                group => FigureEndpoints.MeasureGermination([.. group], germinatedBatches, ledger.Batches),
                StringComparer.Ordinal);
    }
}
