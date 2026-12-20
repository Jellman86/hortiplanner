using System.Text.Json;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>An examination can put a tray and the batches in it on hold, until the owner records clearance.</summary>
internal static class PlantHealth
{
    internal const string HoldProblem = "These plants are on a plant health hold. Keep them isolated and contact APHA before moving, selling or treating them.";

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
        foreach (var row in active)
        {
            if (affectedBatches.Contains(row.BatchId))
            {
                heldContainers.Add(row.ContainerId);
            }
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
        var exams = await db.Events.AsNoTracking()
            .Where(e => e.Type == EventType.Examined && e.ContainerId != null && e.OccurredAt >= since
                && !db.Events.Any(c => c.CorrectsEventId == e.Id))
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
                checkedPairs.Add((exam.ContainerId!.Value, batch));
            }
        }

        var due = trays.Where(t => t.Any(batch => !checkedPairs.Contains((t.Key, batch)))).Select(t => t.Key).ToList();
        if (due.Count == 0) return [];
        var codes = await db.Containers.Where(c => due.Contains(c.Id)).Select(c => new { c.Id, c.LabelCode }).ToListAsync(token);
        var placements = await store.GetPlacementsAsync(due, token);
        var paths = await PlacePaths.LoadAsync(db, token);
        return codes.Select(c => new DueTray(c.LabelCode,
                placements.GetValueOrDefault(c.Id)?.LocationId is { } place ? paths.GetValueOrDefault(place) : null))
            .OrderBy(t => t.Place, StringComparer.OrdinalIgnoreCase).ThenBy(t => t.Code, StringComparer.Ordinal).ToList();
    }

    // Take this before locking trays. A hold and a passport issue must see each other even across trays.
    internal static Task LockAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_xact_lock(hashtextextended('plant-health-holds', 0))", cancellationToken);

    internal static Task<List<Hold>> HoldsAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Database.SqlQueryRaw<Hold>("""
            SELECT latest.id, latest.container_id, ARRAY(
                SELECT batch_id::uuid FROM jsonb_array_elements_text(latest.payload -> 'heldBatches') AS batches(batch_id)
            ) AS batch_ids
            FROM (
                SELECT DISTINCT ON (container_id) id, container_id, payload
                FROM events
                WHERE type = 'Examined' AND container_id IS NOT NULL
                    AND payload ->> 'plantHealth' IN ('Suspected', 'Released')
                ORDER BY container_id, occurred_at DESC, recorded_at DESC, id DESC
            ) latest
            WHERE latest.payload ->> 'plantHealth' = 'Suspected'
            """).ToListAsync(cancellationToken);

    internal static async Task<bool> CoversAsync(IReadOnlyList<Hold> holds, Guid trayId, IEnumerable<Guid> batchIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (holds.Any(hold => hold.ContainerId == trayId))
        {
            return true;
        }

        var held = holds.SelectMany(hold => hold.BatchIds).ToHashSet();
        var checking = batchIds.Distinct().ToArray();
        if (held.Count == 0 || checking.Length == 0)
        {
            return false;
        }

        var ancestors = await BatchAncestry.AncestorIds(db, checking).ToListAsync(cancellationToken);
        return ancestors.Any(held.Contains);
    }

    internal static async Task<bool> IsTrayHeldAsync(Guid trayId, IEnumerable<Guid>? batchIds, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var holds = await HoldsAsync(db, cancellationToken);
        if (holds.Count == 0)
        {
            return false;
        }

        var batches = batchIds ?? (await store.GetContainerStateAsync(trayId, cancellationToken)).Contents.Select(line => line.BatchId);
        return await CoversAsync(holds, trayId, batches, db, cancellationToken);
    }

    internal sealed record Hold(Guid Id, Guid ContainerId, Guid[] BatchIds);
}
