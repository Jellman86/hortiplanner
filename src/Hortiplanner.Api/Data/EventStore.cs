using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Data;

/// <summary>
/// Stores events and works out stock from them. Stock is the sum of every change still in effect, each taking
/// effect at a time. A stock count says what was there at its time, so work from before a count that arrives
/// late, or is undone, is absorbed by that count rather than changing what the count found.
/// </summary>
internal sealed class EventStore(HortiplannerDbContext db, TimeProvider clock, DeviceClock? device = null)
{
    /// <summary>How far ahead of the server a device's clock may run before its time is not believed.</summary>
    private static readonly TimeSpan ClockAllowance = TimeSpan.FromMinutes(5);

    public Task<AppendResult> AppendAsync(Event newEvent, CancellationToken cancellationToken, bool alreadyOnServerClock = false, bool keepHistoricalPlace = false) =>
        AppendCoreAsync(newEvent, cancellationToken, alreadyOnServerClock, keepHistoricalPlace);

    /// <summary>Stores a stock count of one batch in one container, as it was when the count was made.</summary>
    public async Task<AppendResult> AppendStockCountAsync(Event stockCount, Guid batchId, int counted, CancellationToken cancellationToken, bool rough = false)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(counted);

        if (stockCount.Type != EventType.StockCounted || stockCount.ContainerId is not { } containerId)
        {
            throw new ArgumentException("A stock count must be a StockCounted event on a container.", nameof(stockCount));
        }

        stockCount.Payload = rough
            ? JsonSerializer.Serialize(new { batchId, counted, rough })
            : JsonSerializer.Serialize(new { batchId, counted });
        return await AppendCoreAsync(stockCount, cancellationToken);
    }

    /// <summary>
    /// Batches in containers whose latest count was only a rough guess, as when seedlings are estimated as they
    /// come up. Pricking out from them still asks how many were taken and how many are left.
    /// </summary>
    public async Task<HashSet<(Guid ContainerId, Guid BatchId)>> RoughlyCountedAsync(IReadOnlyCollection<Guid> containerIds, CancellationToken cancellationToken)
    {
        var counts = await db.Events
            .AsNoTracking()
            .Where(e => e.Type == EventType.StockCounted
                && e.ContainerId != null
                && containerIds.Contains(e.ContainerId.Value)
                && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .Select(e => new { ContainerId = e.ContainerId!.Value, e.OccurredAt, e.RecordedAt, e.Payload })
            .ToListAsync(cancellationToken);

        return [.. counts
            .Select(e => (e.ContainerId, e.OccurredAt, e.RecordedAt, Count: CountOf(e.Payload), Rough: IsRough(e.Payload)))
            .Where(e => e.Count is not null)
            .GroupBy(e => (e.ContainerId, e.Count!.BatchId))
            .Where(group => group.OrderBy(e => e.OccurredAt).ThenBy(e => e.RecordedAt).Last().Rough)
            .Select(group => group.Key)];
    }

    internal static bool IsRough(string payload) => HasFlag(payload, "rough");

    internal static bool IsUncountedSource(string payload) => HasFlag(payload, "uncountedSource");

    internal static bool IsUncountedRemaining(string payload) => HasFlag(payload, "uncountedRemaining");

    private static bool HasFlag(string payload, string property)
    {
        if (string.IsNullOrWhiteSpace(payload))
        {
            return false;
        }

        using var details = JsonDocument.Parse(payload);
        return details.RootElement.TryGetProperty(property, out var value) && value.ValueKind == JsonValueKind.True;
    }

    public async Task<ContainerState> GetContainerStateAsync(Guid containerId, CancellationToken cancellationToken)
    {
        var contents = (await SumStockAsync(containerId, cancellationToken))
            .Select(row => new BatchCount(row.BatchId, row.Quantity, row.NotCounted))
            .ToList();

        var placement = (await GetPlacementsAsync([containerId], cancellationToken)).GetValueOrDefault(containerId);
        return new ContainerState(contents, placement?.LocationId, placement?.PotSizeId);
    }

    /// <summary>Whether a batch in a container was sown without a count and hasn't been counted since.</summary>
    public async Task<bool> IsNotCountedAsync(Guid containerId, Guid batchId, CancellationToken cancellationToken) =>
        (await NotCountedAsync(containerId, cancellationToken)).Contains(new StockKey(containerId, batchId));

    /// <summary>
    /// Records a count of a batch in a container just before other work on it, as when seedlings are counted while
    /// they are pricked out of a tray nobody had counted. The count is placed strictly before the work, on the same
    /// clock, so it never absorbs the work it was made for. Both are kept or neither.
    /// </summary>
    public async Task<AppendResult> AppendCountThenAsync(Event stockCount, Guid batchId, int counted, Event then, CancellationToken cancellationToken, bool rough = false)
    {
        var outer = db.Database.CurrentTransaction is not null;
        await using var transaction = outer ? null : await db.Database.BeginTransactionAsync(cancellationToken);
        await LockAsync(stockCount.ContainerId is { } source ? [source] : [], cancellationToken);
        PutOnServerClock(then);

        // Placed after its tray's start first, if need be, so the count still falls just before it.
        if (!Starts.Contains(then.Type)
            && await StartedAsync(then, [.. then.Lines.Select(line => new StockKey(line.ContainerId, line.BatchId))], cancellationToken) is { PutPlantsIn: true } started
            && then.OccurredAt <= started.At.AddTicks(10)
            && SameDay(then.OccurredAt, started.At))
        {
            if (!await PlaceAfterStartAsync(then, started.At, 20, cancellationToken))
            {
                return AppendResult.BeforeStart;
            }
        }

        stockCount.OccurredAt = then.OccurredAt.AddTicks(-10);
        stockCount.Payload = rough
            ? JsonSerializer.Serialize(new { batchId, counted, rough })
            : JsonSerializer.Serialize(new { batchId, counted });

        var first = await AppendCoreAsync(stockCount, cancellationToken, alreadyOnServerClock: true);

        if (first is not (AppendResult.Stored or AppendResult.AlreadyStored))
        {
            return first;
        }

        var second = await AppendCoreAsync(then, cancellationToken, alreadyOnServerClock: true);

        if (transaction is not null && second is AppendResult.Stored or AppendResult.AlreadyStored)
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return second;
    }

    /// <summary>Every batch in every container that still has plants, or was sown and hasn't been counted yet.</summary>
    public Task<List<ContainerStock>> GetStockAsync(CancellationToken cancellationToken) =>
        SumStockAsync(containerId: null, containerIds: null, batchIds: null, cancellationToken);

    /// <summary>Live stock rows scoped to one set of batches so detail reads do not scan the whole nursery.</summary>
    public Task<List<ContainerStock>> GetStockForBatchesAsync(Guid[] batchIds, CancellationToken cancellationToken) =>
        batchIds.Length == 0 ? Task.FromResult(new List<ContainerStock>()) : SumStockAsync(containerId: null, containerIds: null, batchIds, cancellationToken);

    /// <summary>Live stock rows scoped to one set of containers, e.g. when printing a sheet of tray labels.</summary>
    public Task<List<ContainerStock>> GetStockForContainersAsync(Guid[] containerIds, CancellationToken cancellationToken) =>
        containerIds.Length == 0 ? Task.FromResult(new List<ContainerStock>()) : SumStockAsync(containerId: null, containerIds, batchIds: null, cancellationToken);

    /// <summary>Where each container is and what pot size it's in, as its events have left it.</summary>
    public async Task<Dictionary<Guid, ContainerPlacement>> GetPlacementsAsync(List<Guid> containerIds, CancellationToken cancellationToken)
    {
        if (containerIds.Count == 0)
        {
            return [];
        }

        var rows = await db.Events
            .AsNoTracking()
            .Where(e => e.ContainerId != null
                && containerIds.Contains(e.ContainerId.Value)
                && (e.LocationId != null || e.PotSizeId != null)
                && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .Select(e => new { e.Id, ContainerId = e.ContainerId!.Value, e.Type, e.CorrectsEventId, e.OccurredAt, e.RecordedAt, e.LocationId, e.PotSizeId })
            .ToListAsync(cancellationToken);

        var correctedIds = rows.Select(e => e.CorrectsEventId).OfType<Guid>().Distinct().ToArray();
        var originals = correctedIds.Length == 0
            ? []
            : await EventHistory.ResolveOriginalsAsync(correctedIds, db, cancellationToken);

        var trayIds = (await db.Containers.AsNoTracking()
            .Where(container => containerIds.Contains(container.Id) && container.Kind == ContainerKind.Tray)
            .Select(container => container.Id)
            .ToListAsync(cancellationToken)).ToHashSet();

        return rows
            .Select(e =>
            {
                var (effectiveType, effectiveAt) = EventHistory.ResolveEffective(e.Type, e.CorrectsEventId, e.OccurredAt, originals);
                return (e.Id, e.ContainerId, At: effectiveAt, Rank: EventHistory.KindRank(effectiveType), e.RecordedAt, e.LocationId, e.PotSizeId);
            })
            .GroupBy(e => e.ContainerId)
            .ToDictionary(
                group => group.Key,
                group =>
                {
                    var ordered = group.ToList();
                    ordered.Sort((a, b) => EventHistory.Compare(b.At, b.Rank, b.RecordedAt, b.Id, a.At, a.Rank, a.RecordedAt, a.Id));
                    return new ContainerPlacement(
                        ordered.Select(e => e.LocationId).FirstOrDefault(id => id != null),
                        trayIds.Contains(group.Key) ? null : ordered.Select(e => e.PotSizeId).FirstOrDefault(id => id != null));
                });
    }

    /// <summary>What a stock count recorded, or null for counts made before counts kept their figure.</summary>
    internal static CountDetails? CountOf(string payload)
    {
        using var details = JsonDocument.Parse(payload);
        var root = details.RootElement;

        return root.TryGetProperty("batchId", out var batch) && root.TryGetProperty("counted", out var counted)
            ? new CountDetails(batch.GetGuid(), counted.GetInt32())
            : null;
    }

    private async Task<AppendResult> AppendCoreAsync(Event newEvent, CancellationToken cancellationToken, bool alreadyOnServerClock = false, bool keepHistoricalPlace = false)
    {
        newEvent.RequestFingerprint ??= device?.RequestFingerprint;
        if (!alreadyOnServerClock)
        {
            PutOnServerClock(newEvent);
        }

        // Joins a transaction already open, as when an invoice and the stock it takes are saved together.
        var outer = db.Database.CurrentTransaction is not null;
        await using var transaction = outer ? null : await db.Database.BeginTransactionAsync(cancellationToken);

        await LockRequestAsync(newEvent.Id, cancellationToken);
        var keys = await KeysAsync(newEvent, cancellationToken);

        await LockContainersAsync(keys, newEvent.ContainerId, cancellationToken);

        // Checked first: a resend is not a new change, whatever has happened to the stock since.
        if (await RefusedAsync(newEvent, keys, cancellationToken) is { } refused)
        {
            return refused;
        }

        if (newEvent.ContainerId is not null || newEvent.LocationId is not null || keys.Count > 0)
        {
            await LockPlacesAsync(cancellationToken);
        }

        if (!keepHistoricalPlace && await CheckDestinationAsync(newEvent, cancellationToken) is { } invalidPlace)
        {
            return invalidPlace;
        }

        if (newEvent.Type == EventType.StockCounted && newEvent.ContainerId is { } countedContainer && CountOf(newEvent.Payload) is { } counted
            && !await db.EventLines.AnyAsync(line => line.ContainerId == countedContainer && line.BatchId == counted.BatchId, cancellationToken))
        {
            return AppendResult.NotInContainer;
        }

        foreach (var key in keys)
        {
            if (await SettleAsync(newEvent, key, cancellationToken) is { } stockProblem)
            {
                return stockProblem;
            }
        }

        return await SaveCheckedAsync(newEvent, keys, transaction, cancellationToken);
    }

    /// <summary>Work in different trays shares the hierarchy while places are moved, archived or changed.</summary>
    internal Task LockPlacesAsync(CancellationToken cancellationToken) =>
        WorkPlaces.LockAsync(db, cancellationToken);

    private async Task<AppendResult?> CheckDestinationAsync(Event work, CancellationToken cancellationToken)
    {
        if (work.LocationId is not { } destination
            || (work.CorrectsEventId is { } original && await db.Events.AnyAsync(e => e.Id == original && e.LocationId == destination, cancellationToken)))
        {
            return null;
        }

        var place = await db.Locations.AsNoTracking().FirstOrDefaultAsync(place => place.Id == destination, cancellationToken);
        return place is null || place.ArchivedAt is not null ? AppendResult.PlaceUnavailable
            : place.Kind == LocationKind.Site ? AppendResult.OnSite
            : place.Kind is LocationKind.SeedStore or LocationKind.SeedBox ? AppendResult.SeedOnly : null;
    }

    /// <summary>Saves the event, unless it would leave plants on a site; inside another transaction only this event is undone.</summary>
    private async Task<AppendResult> SaveCheckedAsync(
        Event newEvent,
        List<StockKey> keys,
        Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction? transaction,
        CancellationToken cancellationToken)
    {
        var outer = transaction is null;
        db.Events.Add(newEvent);

        // Inside someone else's transaction, a refusal must undo only this event.
        const string BeforeEvent = "before_event";
        if (outer)
        {
            await db.Database.CurrentTransaction!.CreateSavepointAsync(BeforeEvent, cancellationToken);
        }

        try
        {
            await db.SaveChangesAsync(cancellationToken);

            if (await LeavesPlantsInUnavailablePlaceAsync(newEvent, keys, cancellationToken) is { } refused)
            {
                if (outer)
                {
                    await db.Database.CurrentTransaction!.RollbackToSavepointAsync(BeforeEvent, cancellationToken);
                    Forget(newEvent);
                }
                else
                {
                    db.ChangeTracker.Clear();
                }

                return refused;
            }

            if (transaction is not null)
            {
                await transaction.CommitAsync(cancellationToken);
            }

            return AppendResult.Stored;
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.UniqueViolation,
            ConstraintName: "pk_events",
        })
        {
            if (outer)
            {
                // Keeps the surrounding transaction usable after the failed insert.
                await db.Database.CurrentTransaction!.RollbackToSavepointAsync(BeforeEvent, cancellationToken);
                Forget(newEvent);
            }
            else
            {
                db.ChangeTracker.Clear();
            }

            return await AlreadyStoredAsync(newEvent, cancellationToken) ?? AppendResult.AlreadyStored;
        }
    }

    /// <summary>Stops tracking one event and its lines, leaving anything else the surrounding work is saving.</summary>
    private void Forget(Event newEvent)
    {
        foreach (var line in newEvent.Lines)
        {
            db.Entry(line).State = EntityState.Detached;
        }

        db.Entry(newEvent).State = EntityState.Detached;
    }

    private async Task<List<StockKey>> KeysAsync(Event newEvent, CancellationToken cancellationToken)
    {
        var reversed = await ReversedKeysAsync(newEvent.CorrectsEventId, cancellationToken);
        return newEvent.Lines.Select(line => new StockKey(line.ContainerId, line.BatchId))
            .Concat(reversed)
            .Concat(newEvent.ContainerId is { } containerId && CountOf(newEvent.Payload) is { } count && newEvent.Type == EventType.StockCounted
                ? [new StockKey(containerId, count.BatchId)]
                : [])
            .Distinct()
            .ToList();

    }

    /// <summary>A resend, an identifier clash, or work dated before its tray was started; null if the work can go in.</summary>
    private async Task<AppendResult?> RefusedAsync(Event newEvent, List<StockKey> keys, CancellationToken cancellationToken)
    {
        if (await AlreadyStoredAsync(newEvent, cancellationToken) is { } earlier)
        {
            return earlier;
        }

        return await BeforeStartAsync(newEvent, keys, cancellationToken) ? AppendResult.BeforeStart : null;
    }

    private static readonly EventType[] Starts = [EventType.Sown, EventType.Received, EventType.CuttingsTaken, EventType.Corrected];

    /// <summary>
    /// Whether work is dated before a container it touches was started, as when someone picks the wrong day while
    /// writing up earlier work. Starting work, and corrections, which stand in for earlier work, are never refused.
    /// Work written up for the day the container was started, but timed earlier that day than the start, is moved
    /// to just after the start: the day is what the person chose.
    /// </summary>
    private async Task<bool> BeforeStartAsync(Event newEvent, List<StockKey> keys, CancellationToken cancellationToken)
    {
        if (Starts.Contains(newEvent.Type) || await StartedAsync(newEvent, keys, cancellationToken) is not { } first || newEvent.OccurredAt >= first.At)
        {
            return false;
        }

        // Only work after a real start, one that put plants in, is moved; anything else stays refused.
        if (!first.PutPlantsIn || !SameDay(newEvent.OccurredAt, first.At))
        {
            return true;
        }

        return !await PlaceAfterStartAsync(newEvent, first.At, 10, cancellationToken);
    }

    private bool SameDay(DateTimeOffset one, DateTimeOffset other) =>
        TimeZoneInfo.ConvertTime(one, clock.LocalTimeZone).Date == TimeZoneInfo.ConvertTime(other, clock.LocalTimeZone).Date;

    /// <summary>
    /// The earliest work on the containers this work touches, and whether it put plants in them, as a start does;
    /// null if there's none.
    /// </summary>
    private async Task<(DateTimeOffset At, bool PutPlantsIn)?> StartedAsync(Event newEvent, List<StockKey> keys, CancellationToken cancellationToken)
    {
        var containers = keys.Select(key => key.ContainerId)
            .Concat(newEvent.ContainerId is { } id ? [id] : [])
            .Distinct()
            .ToList();
        if (containers.Count == 0)
        {
            return null;
        }

        var eventIds = await db.Events.AsNoTracking()
            .Where(e => e.ContainerId != null && containers.Contains(e.ContainerId.Value))
            .Select(e => e.Id)
            .Union(db.EventLines.AsNoTracking()
                .Where(line => containers.Contains(line.ContainerId))
                .Select(line => line.EventId))
            .ToListAsync(cancellationToken);
        if (eventIds.Count == 0)
        {
            return null;
        }

        var candidates = await db.Events.AsNoTracking().Include(e => e.Lines)
            .Where(e => eventIds.Contains(e.Id) && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .ToListAsync(cancellationToken);
        (DateTimeOffset At, bool PutPlantsIn)? first = null;
        foreach (var candidate in candidates.Where(e => e.CorrectsEventId is null || e.Lines.Count > 0 || e.LocationId is not null))
        {
            var resolved = await EventHistory.ResolveAsync(candidate, db, cancellationToken);
            if (first is null || resolved.At < first.Value.At)
            {
                first = (resolved.At, candidate.Lines.Any(line => containers.Contains(line.ContainerId) && line.QuantityChange >= 0));
            }
        }
        return first;
    }

    private async Task<bool> PlaceAfterStartAsync(Event work, DateTimeOffset start, int ticks, CancellationToken cancellationToken)
    {
        var next = start.AddTicks(ticks);
        var containerIds = work.Lines.Select(line => line.ContainerId).Concat(work.ContainerId is { } id ? [id] : []).Distinct().ToList();
        var observation = await db.Events.Where(e => e.OccurredAt > start && e.ContainerId != null && containerIds.Contains(e.ContainerId.Value)
                && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .MinAsync(e => (DateTimeOffset?)e.OccurredAt, cancellationToken);
        if (!SameDay(start, next) || observation <= next)
        {
            return false;
        }
        work.OccurredAt = next;
        return true;
    }

    /// <summary>Adjusts a client-supplied timestamp for device clock skew without allowing future times.</summary>
    internal DateTimeOffset AdjustToServerClock(DateTimeOffset occurredAt)
    {
        var now = clock.GetUtcNow();

        if (device?.Skew is { } skew && skew.Duration() > DeviceClock.Tolerance)
        {
            occurredAt += skew;
        }

        return occurredAt > now + ClockAllowance ? now : occurredAt;
    }

    /// <summary>Work timed by a device whose clock is out is put back on the server's clock, and never in the future.</summary>
    private void PutOnServerClock(Event newEvent) =>
        newEvent.OccurredAt = AdjustToServerClock(newEvent.OccurredAt);

    /// <summary>A resend of the same work, or a clash with different work under the same identifier.</summary>
    public async Task LockRequestAsync(Guid id, CancellationToken cancellationToken) =>
        await db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_xact_lock(hashtextextended({0}, 0))", [id.ToString()], cancellationToken);

    /// <summary>Recognises the original request before stock-dependent decisions are made.</summary>
    public async Task<AppendResult?> MatchRequestAsync(Guid id, Guid recordedBy, CancellationToken cancellationToken)
    {
        var stored = await db.Events.AsNoTracking().FirstOrDefaultAsync(e => e.Id == id, cancellationToken);

        if (stored is null)
        {
            return null;
        }

        if (stored.RecordedBy != recordedBy)
        {
            return AppendResult.IdInUse;
        }

        // Work saved before fingerprints were kept is left to the full comparison of its contents when appended.
        if (stored.RequestFingerprint is null)
        {
            return null;
        }

        return string.Equals(stored.RequestFingerprint, device?.RequestFingerprint, StringComparison.Ordinal)
            ? AppendResult.AlreadyStored : AppendResult.IdInUse;
    }

    private async Task<AppendResult?> AlreadyStoredAsync(Event newEvent, CancellationToken cancellationToken)
    {
        var stored = await db.Events.AsNoTracking().Include(e => e.Lines).FirstOrDefaultAsync(e => e.Id == newEvent.Id, cancellationToken);
        if (stored is null)
        {
            return null;
        }
        var same = stored.Type == newEvent.Type && stored.RecordedBy == newEvent.RecordedBy && stored.CorrectsEventId == newEvent.CorrectsEventId;
        if (stored.RequestFingerprint is not null && newEvent.RequestFingerprint is not null)
        {
            same &= string.Equals(stored.RequestFingerprint, newEvent.RequestFingerprint, StringComparison.Ordinal);
        }
        else
        {
            same &= SameContent(stored, newEvent);
        }
        return same ? AppendResult.AlreadyStored : AppendResult.IdInUse;
    }

    private static bool SameContent(Event stored, Event incoming) =>
        stored.ContainerId == incoming.ContainerId && stored.LocationId == incoming.LocationId && stored.PotSizeId == incoming.PotSizeId
        && JsonElement.DeepEquals(JsonSerializer.Deserialize<JsonElement>(stored.Payload), JsonSerializer.Deserialize<JsonElement>(incoming.Payload))
        && (stored.Type == EventType.StockCounted || stored.Lines.Select(line => (line.ContainerId, line.BatchId, line.QuantityChange, line.EffectiveAt)).ToHashSet()
            .SetEquals(incoming.Lines.Select(line => (line.ContainerId, line.BatchId, line.QuantityChange, line.EffectiveAt))));

    /// <summary>The stock an undo or correction takes away from, including what a reversed count absorbed.</summary>
    private async Task<List<StockKey>> ReversedKeysAsync(Guid? correctedId, CancellationToken cancellationToken)
    {
        if (correctedId is null)
        {
            return [];
        }

        var lines = await db.EventLines
            .Where(line => line.EventId == correctedId)
            .Select(line => new StockKey(line.ContainerId, line.BatchId))
            .ToListAsync(cancellationToken);

        var adjustments = await db.CountAdjustments
            .Where(adjustment => adjustment.EventId == correctedId || adjustment.CountEventId == correctedId)
            .Select(adjustment => new StockKey(adjustment.ContainerId, adjustment.BatchId))
            .ToListAsync(cancellationToken);

        var counted = await db.Events
            .Where(e => e.Id == correctedId && e.Type == EventType.StockCounted && e.ContainerId != null)
            .Select(e => new { ContainerId = e.ContainerId!.Value, e.Payload })
            .FirstOrDefaultAsync(cancellationToken);

        return [.. lines, .. adjustments, .. counted is not null && CountOf(counted.Payload) is { } count ? [new StockKey(counted.ContainerId, count.BatchId)] : Array.Empty<StockKey>()];
    }

    /// <summary>
    /// Makes every stock count of one batch in one container still hold with the new event in place, adding
    /// the difference to the new event as adjustments, and returns any stock refusal.
    /// </summary>
    private async Task<AppendResult?> SettleAsync(Event newEvent, StockKey key, CancellationToken cancellationToken)
    {
        var ignoring = newEvent.CorrectsEventId;
        var before = await ChangesAsync(key, ignoring: null, cancellationToken);
        var changes = ignoring is null ? new List<TimedChange>(before) : await ChangesAsync(key, ignoring, cancellationToken);

        changes.AddRange(newEvent.Lines
            .Where(line => line.ContainerId == key.ContainerId && line.BatchId == key.BatchId)
            .Select(line => new TimedChange(line.EffectiveAt ?? newEvent.OccurredAt, line.QuantityChange)));

        var counts = await CountsAsync(key, ignoring, cancellationToken);

        if (newEvent.Type == EventType.StockCounted && CountOf(newEvent.Payload) is { } own && own.BatchId == key.BatchId && newEvent.ContainerId == key.ContainerId)
        {
            counts.Add(new TimedCount(newEvent.Id, newEvent.OccurredAt, own.Counted));
        }

        if (newEvent.Type == EventType.Lost && LostAll(newEvent.Payload) && newEvent.ContainerId == key.ContainerId)
        {
            counts.Add(new TimedCount(newEvent.Id, newEvent.OccurredAt, 0));
        }

        foreach (var count in counts.OrderBy(count => count.At))
        {
            var difference = count.Counted - changes.Where(change => change.At <= count.At).Sum(change => change.Quantity);

            if (difference == 0)
            {
                continue;
            }

            if (count.EventId == newEvent.Id && newEvent.Type == EventType.StockCounted)
            {
                newEvent.Lines.Add(new EventLine { ContainerId = key.ContainerId, BatchId = key.BatchId, QuantityChange = difference, EffectiveAt = count.At });
            }
            else
            {
                newEvent.Adjustments.Add(new CountAdjustment { ContainerId = key.ContainerId, BatchId = key.BatchId, CountEventId = count.EventId, QuantityChange = difference });
            }

            changes.Add(new TimedChange(count.At, difference));
        }

        if (changes.Sum(change => change.Quantity) < 0)
        {
            return AppendResult.BelowZero;
        }

        return WorsensNegativeBalance(before, changes) ? AppendResult.BelowZeroBeforeCount : null;
    }

    /// <summary>
    /// Whether putting this event in place creates or deepens a negative balance at any moment before a later count
    /// absorbs it. Comparing against the prior timeline leaves trays with older bad history usable afterwards.
    /// </summary>
    private static bool WorsensNegativeBalance(List<TimedChange> before, List<TimedChange> after)
    {
        var beforeByTime = before.GroupBy(change => change.At).OrderBy(group => group.Key).Select(group => (At: group.Key, Delta: group.Sum(change => change.Quantity))).ToList();
        var afterByTime = after.GroupBy(change => change.At).OrderBy(group => group.Key).Select(group => (At: group.Key, Delta: group.Sum(change => change.Quantity))).ToList();

        int bi = 0, ai = 0, balBefore = 0, balAfter = 0;
        while (bi < beforeByTime.Count || ai < afterByTime.Count)
        {
            var next = bi < beforeByTime.Count && (ai >= afterByTime.Count || beforeByTime[bi].At <= afterByTime[ai].At)
                ? beforeByTime[bi].At
                : afterByTime[ai].At;
            if (bi < beforeByTime.Count && beforeByTime[bi].At == next)
            {
                balBefore += beforeByTime[bi++].Delta;
            }

            if (ai < afterByTime.Count && afterByTime[ai].At == next)
            {
                balAfter += afterByTime[ai++].Delta;
            }

            if (balAfter < 0 && balAfter < balBefore)
            {
                return true;
            }
        }

        return false;
    }

    /// <summary>Every change to one batch in one container still in effect, with when it takes effect.</summary>
    private async Task<List<TimedChange>> ChangesAsync(StockKey key, Guid? ignoring, CancellationToken cancellationToken)
    {
        var lines = await ActiveLines(ignoring)
            .Where(line => line.ContainerId == key.ContainerId && line.BatchId == key.BatchId)
            .Join(db.Events, line => line.EventId, e => e.Id, (line, e) => new TimedChange(line.EffectiveAt ?? e.OccurredAt, line.QuantityChange))
            .ToListAsync(cancellationToken);

        var adjustments = await ActiveAdjustments(ignoring)
            .Where(adjustment => adjustment.ContainerId == key.ContainerId && adjustment.BatchId == key.BatchId)
            .Join(db.Events, adjustment => adjustment.CountEventId, e => e.Id, (adjustment, e) => new TimedChange(e.OccurredAt, adjustment.QuantityChange))
            .ToListAsync(cancellationToken);

        return [.. lines, .. adjustments];
    }

    /// <summary>The stock counts of one batch in one container still in effect.</summary>
    private async Task<List<TimedCount>> CountsAsync(StockKey key, Guid? ignoring, CancellationToken cancellationToken)
    {
        var counts = await db.Events
            .AsNoTracking()
            .Where(e => e.Type == EventType.StockCounted
                && e.ContainerId == key.ContainerId
                && e.Id != ignoring
                && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .OrderBy(e => e.OccurredAt)
            .ThenBy(e => e.RecordedAt)
            .Select(e => new { e.Id, e.OccurredAt, e.Payload })
            .ToListAsync(cancellationToken);

        // "All of them lost" says the tray held none afterwards, as a count of nought would. So a count timed before it,
        // arriving late from a device that was offline, can't bring the plants back.
        var lostAll = (await db.Events
            .AsNoTracking()
            .Where(e => e.Type == EventType.Lost
                && e.ContainerId == key.ContainerId
                && e.Id != ignoring
                && e.Lines.Any(line => line.BatchId == key.BatchId)
                && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .Select(e => new { e.Id, e.OccurredAt, e.Payload })
            .ToListAsync(cancellationToken))
            .Where(e => LostAll(e.Payload))
            .Select(e => new TimedCount(e.Id, e.OccurredAt, 0));

        var legacy = await db.Set<LegacyCount>()
            .Where(count => count.ContainerId == key.ContainerId && count.BatchId == key.BatchId && count.EventId != ignoring
                && !db.Events.Any(c => c.CorrectsEventId == count.EventId))
            .Join(db.Events, count => count.EventId, e => e.Id, (count, e) => new TimedCount(e.Id, e.OccurredAt, count.Counted))
            .ToListAsync(cancellationToken);
        return [.. legacy, .. counts
            .Select(e => (e.Id, e.OccurredAt, Count: CountOf(e.Payload)))
            .Where(e => e.Count is { } count && count.BatchId == key.BatchId)
            .Select(e => new TimedCount(e.Id, e.OccurredAt, e.Count!.Counted))
            .Concat(lostAll)];
    }

    /// <summary>Checks where stock would stand after this work, including stock brought back by undo or correction.</summary>
    private async Task<AppendResult?> LeavesPlantsInUnavailablePlaceAsync(Event newEvent, List<StockKey> keys, CancellationToken cancellationToken)
    {
        var containers = keys.Select(key => key.ContainerId).ToHashSet();

        if (newEvent.ContainerId is { } own)
        {
            containers.Add(own);
        }

        if (newEvent.CorrectsEventId is { } corrected
            && await db.Events.Where(e => e.Id == corrected).Select(e => e.ContainerId).FirstOrDefaultAsync(cancellationToken) is { } undone)
        {
            containers.Add(undone);
        }

        if (containers.Count == 0)
        {
            return null;
        }

        var placements = await GetPlacementsAsync([.. containers], cancellationToken);
        var placeIds = placements.Values.Select(placement => placement.LocationId).OfType<Guid>().Distinct().ToArray();

        if (placeIds.Length == 0)
        {
            return null;
        }

        var unavailable = await db.Locations.AsNoTracking()
            .Where(place => placeIds.Contains(place.Id) && (place.Kind == LocationKind.Site || place.Kind == LocationKind.SeedStore || place.Kind == LocationKind.SeedBox || place.ArchivedAt != null))
            .ToDictionaryAsync(place => place.Id, place => place.Kind == LocationKind.Site ? AppendResult.OnSite
                : place.ArchivedAt != null ? AppendResult.PlaceUnavailable : AppendResult.SeedOnly, cancellationToken);

        foreach (var (container, placement) in placements)
        {
            if (placement.LocationId is { } at && unavailable.TryGetValue(at, out var refused) && (await SumStockAsync(container, cancellationToken)).Count > 0)
            {
                return refused;
            }
        }

        return null;
    }

    private async Task<List<ContainerStock>> SumStockAsync(Guid? containerId, CancellationToken cancellationToken) =>
        await SumStockAsync(containerId, containerIds: null, batchIds: null, cancellationToken);

    private async Task<List<ContainerStock>> SumStockAsync(Guid? containerId, Guid[]? containerIds, Guid[]? batchIds, CancellationToken cancellationToken)
    {
        var lines = await ActiveLines(ignoring: null)
            .Where(line => (containerId == null || line.ContainerId == containerId)
                && (containerIds == null || containerIds.Contains(line.ContainerId))
                && (batchIds == null || batchIds.Contains(line.BatchId)))
            .GroupBy(line => new { line.ContainerId, line.BatchId })
            .Select(group => new ContainerStock(group.Key.ContainerId, group.Key.BatchId, group.Sum(line => line.QuantityChange)))
            .ToListAsync(cancellationToken);

        var adjustments = await ActiveAdjustments(ignoring: null)
            .Where(adjustment => (containerId == null || adjustment.ContainerId == containerId)
                && (containerIds == null || containerIds.Contains(adjustment.ContainerId))
                && (batchIds == null || batchIds.Contains(adjustment.BatchId)))
            .GroupBy(adjustment => new { adjustment.ContainerId, adjustment.BatchId })
            .Select(group => new ContainerStock(group.Key.ContainerId, group.Key.BatchId, group.Sum(adjustment => adjustment.QuantityChange)))
            .ToListAsync(cancellationToken);

        var counted = lines.Concat(adjustments)
            .GroupBy(row => new StockKey(row.ContainerId, row.BatchId))
            .Select(group => new ContainerStock(group.Key.ContainerId, group.Key.BatchId, group.Sum(row => row.Quantity)))
            .Where(row => row.Quantity > 0)
            .ToList();

        // Sown without a count, or the rest left uncounted: there, but how many nobody knows yet. Plants put back since,
        // as when one of two sizes of tray is undone, join those nobody has counted rather than standing for them all.
        var notCounted = await NotCountedAsync(containerId, containerIds, batchIds, cancellationToken);

        return [.. counted.Where(row => !notCounted.Contains(new StockKey(row.ContainerId, row.BatchId))),
            .. notCounted.Select(key => new ContainerStock(key.ContainerId, key.BatchId, 0, NotCounted: true))];
    }

    /// <summary>
    /// Batches sown into a container without a count (or left uncounted after partial pricking out or potting on)
    /// that have not been counted there since and were not all lost.
    /// </summary>
    private Task<HashSet<StockKey>> NotCountedAsync(Guid? containerId, CancellationToken cancellationToken) =>
        NotCountedAsync(containerId, containerIds: null, batchIds: null, cancellationToken);

    private async Task<HashSet<StockKey>> NotCountedAsync(Guid? containerId, Guid[]? containerIds, Guid[]? batchIds, CancellationToken cancellationToken)
    {
        var candidates = await LoadUncountedCandidatesAsync(containerId, containerIds, batchIds, cancellationToken);
        if (candidates.Count == 0)
        {
            return [];
        }

        var containers = candidates.Select(row => row.ContainerId).Distinct().ToList();
        var settled = await LoadSettledStateEventsAsync(containers, cancellationToken);

        var correctedIds = candidates.Select(row => row.CorrectsEventId)
            .Concat(settled.Select(row => row.CorrectsEventId))
            .OfType<Guid>()
            .Distinct()
            .ToArray();
        var originals = correctedIds.Length == 0
            ? []
            : await EventHistory.ResolveOriginalsAsync(correctedIds, db, cancellationToken);

        return ComputeStillUncounted(candidates, settled, originals);
    }

    private sealed record UncountedCandidate(
        Guid ContainerId,
        Guid BatchId,
        int QuantityChange,
        Guid EventId,
        EventType Type,
        Guid? CorrectsEventId,
        Guid? EventContainerId,
        DateTimeOffset OccurredAt,
        DateTimeOffset RecordedAt,
        string Payload);

    private sealed record SettledCandidate(
        Guid Id,
        EventType Type,
        Guid? CorrectsEventId,
        Guid ContainerId,
        DateTimeOffset OccurredAt,
        DateTimeOffset RecordedAt,
        string Payload,
        List<Guid> Batches);

    private Task<List<UncountedCandidate>> LoadUncountedCandidatesAsync(Guid? containerId, Guid[]? containerIds, Guid[]? batchIds, CancellationToken cancellationToken) =>
        ActiveLines(ignoring: null)
            .Where(line => (containerId == null || line.ContainerId == containerId)
                && (containerIds == null || containerIds.Contains(line.ContainerId))
                && (batchIds == null || batchIds.Contains(line.BatchId)))
            .Join(
                db.Events.AsNoTracking().Where(e =>
                    e.Type == EventType.Sown
                    || e.Type == EventType.PrickedOut
                    || e.Type == EventType.PottedOn
                    || e.Type == EventType.Corrected),
                line => line.EventId,
                e => e.Id,
                (line, e) => new
                {
                    LineContainerId = line.ContainerId,
                    line.BatchId,
                    line.QuantityChange,
                    EventId = e.Id,
                    e.Type,
                    e.CorrectsEventId,
                    EventContainerId = e.ContainerId,
                    e.OccurredAt,
                    e.RecordedAt,
                    e.Payload,
                })
            .Where(row => row.QuantityChange == 0
                || (row.EventContainerId != null
                    && row.EventContainerId.Value != row.LineContainerId
                    && row.QuantityChange < 0
                    && EF.Functions.JsonContains(row.Payload, """{"uncountedRemaining":true}""")))
            .Select(row => new UncountedCandidate(
                row.LineContainerId,
                row.BatchId,
                row.QuantityChange,
                row.EventId,
                row.Type,
                row.CorrectsEventId,
                row.EventContainerId,
                row.OccurredAt,
                row.RecordedAt,
                row.Payload))
            .ToListAsync(cancellationToken);

    private Task<List<SettledCandidate>> LoadSettledStateEventsAsync(List<Guid> containers, CancellationToken cancellationToken) =>
        db.Events
            .AsNoTracking()
            .Where(e => e.ContainerId != null
                && containers.Contains(e.ContainerId.Value)
                && !db.Events.Any(c => c.CorrectsEventId == e.Id)
                && (e.Type == EventType.StockCounted
                    || e.Type == EventType.Lost
                    || (e.Type == EventType.Corrected && e.Lines.Any())))
            .Select(e => new SettledCandidate(
                e.Id,
                e.Type,
                e.CorrectsEventId,
                e.ContainerId!.Value,
                e.OccurredAt,
                e.RecordedAt,
                e.Payload,
                e.Lines.Select(line => line.BatchId).ToList()))
            .ToListAsync(cancellationToken);

    private static HashSet<StockKey> ComputeStillUncounted(
        List<UncountedCandidate> candidates,
        List<SettledCandidate> settled,
        Dictionary<Guid, EventHistory.OriginalMeta> originals)
    {
        var stateEvents = new Dictionary<StockKey, List<(DateTimeOffset At, DateTimeOffset RecordedAt, Guid Id, bool Uncounted)>>();

        void AddState(StockKey key, DateTimeOffset at, DateTimeOffset recordedAt, Guid eventId, bool uncounted)
        {
            if (!stateEvents.TryGetValue(key, out var list))
            {
                list = [];
                stateEvents[key] = list;
            }

            list.Add((at, recordedAt, eventId, uncounted));
        }

        foreach (var row in candidates)
        {
            var (effectiveType, effectiveAt) = EventHistory.ResolveEffective(row.Type, row.CorrectsEventId, row.OccurredAt, originals);
            var entersUncounted = (effectiveType == EventType.Sown && row.QuantityChange == 0)
                || (effectiveType is EventType.PrickedOut or EventType.PottedOn
                    && row.EventContainerId != null
                    && row.ContainerId != row.EventContainerId
                    && IsUncountedRemaining(row.Payload));
            if (entersUncounted)
            {
                AddState(new StockKey(row.ContainerId, row.BatchId), effectiveAt, row.RecordedAt, row.EventId, uncounted: true);
            }
        }

        AddSettledStates(settled, originals, stateEvents, AddState);

        return stateEvents
            .Where(entry => entry.Value
                .OrderBy(item => item.At)
                .ThenBy(item => item.RecordedAt)
                .ThenBy(item => item.Id)
                .Last()
                .Uncounted)
            .Select(entry => entry.Key)
            .ToHashSet();
    }

    private static void AddSettledStates(
        List<SettledCandidate> settled,
        Dictionary<Guid, EventHistory.OriginalMeta> originals,
        Dictionary<StockKey, List<(DateTimeOffset At, DateTimeOffset RecordedAt, Guid Id, bool Uncounted)>> stateEvents,
        Action<StockKey, DateTimeOffset, DateTimeOffset, Guid, bool> addState)
    {
        foreach (var work in settled)
        {
            var (effectiveType, effectiveAt) = EventHistory.ResolveEffective(work.Type, work.CorrectsEventId, work.OccurredAt, originals);

            if (effectiveType == EventType.StockCounted && CountOf(work.Payload) is { } count)
            {
                var key = new StockKey(work.ContainerId, count.BatchId);
                if (stateEvents.ContainsKey(key))
                {
                    addState(key, effectiveAt, work.RecordedAt, work.Id, false);
                }
            }
            else if (effectiveType == EventType.Lost && LostAll(work.Payload))
            {
                foreach (var key in work.Batches.Select(batchId => new StockKey(work.ContainerId, batchId)).Where(stateEvents.ContainsKey))
                {
                    addState(key, effectiveAt, work.RecordedAt, work.Id, false);
                }
            }
        }
    }

    /// <summary>Whether a loss from an uncounted tray was all of them, which ends it.</summary>
    internal static bool LostAll(string payload) => HasFlag(payload, "all");

    /// <summary>Lines still in effect: those of events that have not been reversed.</summary>
    private IQueryable<EventLine> ActiveLines(Guid? ignoring) =>
        db.EventLines.Where(line => line.EventId != ignoring && !db.Events.Any(c => c.CorrectsEventId == line.EventId));

    /// <summary>Adjustments still in effect: neither the event that caused them nor their count has been reversed.</summary>
    private IQueryable<CountAdjustment> ActiveAdjustments(Guid? ignoring) =>
        db.CountAdjustments.Where(adjustment => adjustment.EventId != ignoring
            && adjustment.CountEventId != ignoring
            && !db.Events.Any(c => c.CorrectsEventId == adjustment.EventId || c.CorrectsEventId == adjustment.CountEventId));

    /// <summary>Makes concurrent changes to the same container wait, so two people cannot both spend the same stock.</summary>
    private async Task LockContainersAsync(List<StockKey> keys, Guid? containerId, CancellationToken cancellationToken)
    {
        var containerIds = keys.Select(key => key.ContainerId)
            .Concat(containerId is { } id ? [id] : [])
            .Distinct()
            .ToArray();

        await LockAsync(containerIds, cancellationToken);
    }

    public async Task LockAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken)
    {
        await db.Database.ExecuteSqlRawAsync(
            "SELECT 1 FROM containers WHERE id = ANY({0}) ORDER BY id FOR UPDATE",
            [ids.Distinct().ToArray()],
            cancellationToken);
    }

    internal sealed record CountDetails(Guid BatchId, int Counted);

    private sealed record StockKey(Guid ContainerId, Guid BatchId);

    private sealed record TimedChange(DateTimeOffset At, int Quantity);

    private sealed record TimedCount(Guid EventId, DateTimeOffset At, int Counted);
}
