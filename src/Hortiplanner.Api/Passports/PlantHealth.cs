using System.Text.Json;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>An examination can put a tray and the batches in it on hold, until the owner records clearance.</summary>
internal static class PlantHealth
{
    internal static bool IsRecordedExamination(Event work)
    {
        if (work.Type != EventType.Examined)
        {
            return false;
        }

        using var details = JsonDocument.Parse(work.Payload);
        return details.RootElement.ValueKind == JsonValueKind.Object && details.RootElement.TryGetProperty("plantHealth", out _);
    }

    internal static IEnumerable<Guid>? BatchesExamined(string payload)
    {
        using var details = JsonDocument.Parse(payload);
        return BatchesExamined(details.RootElement);
    }

    private static Guid[]? BatchesExamined(JsonElement details)
    {
        if (details.ValueKind != JsonValueKind.Object
            || !details.TryGetProperty("batches", out var batches)
            || batches.ValueKind != JsonValueKind.Array)
        {
            return null;
        }

        return batches.EnumerateArray()
            .Select(batch => batch.ValueKind == JsonValueKind.String && batch.TryGetGuid(out var id) ? id : (Guid?)null)
            .OfType<Guid>()
            .ToArray();
    }

    // The fortnight is a nursery reminder, not a statutory examination interval.
    internal const int ReminderDays = 14;
    internal sealed record DueTray(string Code, string? Place);

    internal static async Task<HashSet<Guid>> HeldContainerIdsAsync(
        IReadOnlyList<Hold> holds, IReadOnlyList<ContainerStock> active, HortiplannerDbContext db, CancellationToken token)
    {
        var heldContainers = holds.Select(h => h.ContainerId).ToHashSet();
        var heldBatches = holds.SelectMany(h => h.BatchIds).Distinct().ToArray();
        if (heldBatches.Length == 0 || active.Count == 0)
        {
            return heldContainers;
        }

        var affectedBatches = (await BatchAncestry.DescendantIds(db, heldBatches).ToListAsync(token)).ToHashSet();
        foreach (var containerId in active.Where(row => affectedBatches.Contains(row.BatchId)).Select(row => row.ContainerId))
        {
            heldContainers.Add(containerId);
        }

        return heldContainers;
    }

    internal static async Task<List<DueTray>> DueAsync(HortiplannerDbContext db, EventStore store, DateTimeOffset now,
        List<ContainerStock> active, List<Hold> holds, CancellationToken token)
    {
        var held = await HeldContainerIdsAsync(holds, active, db, token);
        var trays = active.Where(r => !held.Contains(r.ContainerId)).ToLookup(r => r.ContainerId, r => r.BatchId);
        if (trays.Count == 0) return [];

        var since = now.AddDays(-ReminderDays);
        var trayIds = trays.Select(t => t.Key).ToArray();
        var exams = await db.Events.AsNoTracking()
            .Where(e => e.Type == EventType.Examined
                && e.ContainerId != null
                && trayIds.Contains(e.ContainerId.Value)
                && e.OccurredAt >= since
                && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .Select(e => new { ContainerId = e.ContainerId!.Value, e.Payload })
            .ToListAsync(token);
        var checkedPairs = new HashSet<(Guid Container, Guid Batch)>();
        foreach (var exam in exams)
        {
            // Passport confirmations, old records without a batch snapshot and releases do not prove coverage.
            using var details = JsonDocument.Parse(exam.Payload);
            if (details.RootElement.ValueKind != JsonValueKind.Object || !details.RootElement.TryGetProperty("plantHealth", out var outcome)
                || outcome.ValueKind != JsonValueKind.String || outcome.GetString() is not ("Clear" or "MinorProblem")) continue;
            foreach (var batch in BatchesExamined(details.RootElement) ?? [])
            {
                checkedPairs.Add((exam.ContainerId, batch));
            }
        }

        var uncoveredTrayIds = trays
            .Where(t => t.Any(batch => !checkedPairs.Contains((t.Key, batch))))
            .Select(t => t.Key)
            .ToArray();
        if (uncoveredTrayIds.Length == 0) return [];

        // A brand-new tray starts its 14-day clock when plants arrive or are sown in it, not immediately on day 0.
        var firstSeen = await db.EventLines.AsNoTracking()
            .Where(line => uncoveredTrayIds.Contains(line.ContainerId) && !db.Events.Any(c => c.CorrectsEventId == line.EventId))
            .Join(db.Events.AsNoTracking(), line => line.EventId, e => e.Id, (line, e) => new { line.ContainerId, At = line.EffectiveAt ?? e.OccurredAt })
            .GroupBy(row => row.ContainerId)
            .Select(group => new { group.Key, FirstAt = group.Min(row => row.At) })
            .ToDictionaryAsync(row => row.Key, row => row.FirstAt, token);

        var due = uncoveredTrayIds
            .Where(id => !firstSeen.TryGetValue(id, out var startedAt) || startedAt <= since)
            .ToList();
        if (due.Count == 0) return [];
        var codes = await db.Containers.Where(c => due.Contains(c.Id)).Select(c => new { c.Id, c.LabelCode }).ToListAsync(token);
        var placements = await store.GetPlacementsAsync(due, token);
        var paths = await PlacePaths.LoadAsync(db, token);
        return codes.Select(c => new DueTray(c.LabelCode,
                placements.GetValueOrDefault(c.Id)?.LocationId is { } place ? paths.GetValueOrDefault(place) : null))
            .OrderBy(t => t.Place, StringComparer.OrdinalIgnoreCase).ThenBy(t => t.Code, StringComparer.Ordinal).ToList();
    }

    /// <summary>
    /// The first three places, each as its path, and how many more there are: "Tunnel › Bay 1, Shed › Bench A". The rest
    /// are counted so nobody thinks three is all of them.
    /// </summary>
    internal static string PlacesInWords(IEnumerable<string> names, string? lang = null)
    {
        lang ??= AppLanguage.Current;
        var places = names.Distinct(StringComparer.OrdinalIgnoreCase).Select(name => name.Replace(", ", " › ", StringComparison.Ordinal)).ToList();
        return ServerText.FirstNames(lang, places, moreKey: "list.andMorePlaces");
    }

    // Take this before locking trays. A hold and a passport issue must see each other even across trays.
    internal static Task LockAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_xact_lock(hashtextextended('plant-health-holds', 0))", cancellationToken);

    /// <summary>
    /// A hold runs from the first suspected check since the tray was last released. Later suspected checks add to it, so
    /// it keeps its start, everything that was found, and the batches from every one of them.
    /// </summary>
    internal static Task<List<Hold>> HoldsAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Database.SqlQueryRaw<Hold>("""
            WITH checks AS (
                SELECT id, container_id, occurred_at, recorded_at, payload,
                    count(*) FILTER (WHERE payload ->> 'plantHealth' = 'Released')
                        OVER (PARTITION BY container_id ORDER BY occurred_at DESC, recorded_at DESC, id DESC) AS released_since
                FROM events
                WHERE type = 'Examined' AND container_id IS NOT NULL
                    AND payload ->> 'plantHealth' IN ('Suspected', 'Released')
            ), standing AS (
                SELECT * FROM checks WHERE released_since = 0
            )
            SELECT (array_agg(id ORDER BY occurred_at, recorded_at, id))[1] AS id,
                container_id,
                array_agg(id ORDER BY occurred_at, recorded_at, id) AS check_ids,
                ARRAY(
                    SELECT DISTINCT batch_id::uuid
                    FROM standing AS same_tray, jsonb_array_elements_text(same_tray.payload -> 'heldBatches') AS batches(batch_id)
                    WHERE same_tray.container_id = standing.container_id
                ) AS batch_ids,
                min(occurred_at) AS occurred_at,
                string_agg(payload ->> 'findings', E'\n' ORDER BY occurred_at, recorded_at, id) AS findings
            FROM standing
            GROUP BY container_id
            """).ToListAsync(cancellationToken);

    internal static async Task<List<Hold>> CoveringHoldsAsync(
        IReadOnlyList<Hold> holds, Guid trayId, IEnumerable<Guid> batchIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (holds.Count == 0)
        {
            return [];
        }

        var checking = batchIds.Distinct().ToArray();
        HashSet<Guid> ancestors = checking.Length > 0 && holds.Any(hold => hold.BatchIds.Length > 0)
            ? (await BatchAncestry.AncestorIds(db, checking).ToListAsync(cancellationToken)).ToHashSet()
            : [];
        return holds
            .Where(hold => hold.ContainerId == trayId || hold.BatchIds.Any(ancestors.Contains))
            .OrderBy(hold => hold.OccurredAt)
            .ThenBy(hold => hold.Id)
            .ToList();
    }

    internal static async Task<bool> CoversAsync(IReadOnlyList<Hold> holds, Guid trayId, IEnumerable<Guid> batchIds, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        (await CoveringHoldsAsync(holds, trayId, batchIds, db, cancellationToken)).Count > 0;

    internal static async Task<DateTimeOffset?> EarliestActiveHoldAtAsync(
        Guid trayId, IEnumerable<Guid>? batchIds, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var holds = await HoldsAsync(db, cancellationToken);
        if (holds.Count == 0)
        {
            return null;
        }

        var batches = batchIds ?? (await store.GetContainerStateAsync(trayId, cancellationToken)).Contents.Select(line => line.BatchId);
        var covering = await CoveringHoldsAsync(holds, trayId, batches, db, cancellationToken);
        return covering.Count == 0 ? null : covering[0].OccurredAt;
    }

    internal static async Task<bool> IsTrayHeldAsync(Guid trayId, IEnumerable<Guid>? batchIds, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken) =>
        (await EarliestActiveHoldAtAsync(trayId, batchIds, db, store, cancellationToken)) is not null;

    /// <param name="Id">The first suspected check, which started the hold.</param>
    /// <param name="CheckIds">Every suspected check in the hold. Any of them names it.</param>
    internal sealed record Hold(Guid Id, Guid ContainerId, Guid[] CheckIds, Guid[] BatchIds, DateTimeOffset OccurredAt, string? Findings)
    {
        /// <summary>A release has to name this one, so nobody ends a hold without having seen the newest check.</summary>
        public Guid LatestCheckId => CheckIds[^1];

        public bool IsNamedBy(Guid? checkId) => checkId is { } id && CheckIds.Contains(id);
    }
}
