using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Work;

/// <summary>
/// The plants a treatment was given to, by the names they have now. The work itself keeps the names written at the
/// time, so when a batch's plant is put right the list of treatments follows it and the history doesn't change.
/// </summary>
internal static class TreatedPlants
{
    internal sealed record Treatment(Guid Id, Guid? ContainerId, DateTimeOffset OccurredAt, string Payload);

    /// <summary>One batch that has been in the tray. How many were in it at a time is the sum of its movements by then.</summary>
    private sealed record InTray(Guid ContainerId, Guid BatchId, int Change, DateTimeOffset At);

    public static async Task<Dictionary<Guid, IReadOnlyList<string>>> NamesAsync(
        IReadOnlyCollection<Treatment> treatments, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var written = treatments.ToDictionary(work => work.Id, work => Read(work.Payload));
        // Treatments recorded before the batches were kept with them have only the names, so their trays are looked at.
        var trays = treatments.Where(work => written[work.Id].Batches.Count == 0).Select(work => work.ContainerId).OfType<Guid>().Distinct().ToArray();
        var inTrays = (await db.EventLines.AsNoTracking()
                .Where(line => trays.Contains(line.ContainerId) && !db.Events.Any(undo => undo.CorrectsEventId == line.EventId))
                .Join(db.Events, line => line.EventId, work => work.Id, (line, work) => new { line.ContainerId, line.BatchId, line.QuantityChange, At = line.EffectiveAt ?? work.OccurredAt })
                .ToListAsync(cancellationToken))
            .ToLookup(row => row.ContainerId, row => new InTray(row.ContainerId, row.BatchId, row.QuantityChange, row.At));

        var batchIds = written.Values.SelectMany(work => work.Batches).Concat(inTrays.SelectMany(group => group).Select(row => row.BatchId)).Distinct().ToArray();
        var plants = await db.Batches.AsNoTracking()
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants.AsNoTracking(), batch => batch.PlantId, plant => plant.Id, (batch, plant) => new { batch.Id, Plant = new PlantNow(plant.Id, plant.CommonName, plant.Variety) })
            .ToDictionaryAsync(row => row.Id, row => row.Plant, cancellationToken);
        var everNamed = trays.Length == 0 ? [] : await EverNamedAsync(plants, db, cancellationToken);

        return treatments.ToDictionary(work => work.Id, IReadOnlyList<string> (work) =>
        {
            var (names, batches) = written[work.Id];
            var known = batches.Where(plants.ContainsKey).Select(id => Name(plants[id].CommonName, plants[id].Variety)).ToList();
            if (known.Count > 0)
            {
                return Tidy(known);
            }

            var movements = work.ContainerId is { } tray ? inTrays[tray].ToList() : [];
            if (names.Count == 0)
            {
                return Tidy(movements.Where(row => plants.ContainsKey(row.BatchId)).Select(row => Name(plants[row.BatchId].CommonName, plants[row.BatchId].Variety)));
            }

            return Tidy(names.SelectMany(name => NamedNow(name, movements, work.OccurredAt)));
        });

        IEnumerable<string> NamedNow(string name, List<InTray> movements, DateTimeOffset at)
        {
            var matching = movements.Where(row => everNamed.TryGetValue(row.BatchId, out var had) && had.Contains(name)).GroupBy(row => row.BatchId).ToList();
            var there = matching.Where(batch => batch.Where(row => row.At <= at).Sum(row => row.Change) > 0).ToList();
            var chosen = there.Count > 0 ? there : matching;
            return chosen.Count == 0 ? [name] : chosen.Select(batch => Name(plants[batch.Key].CommonName, plants[batch.Key].Variety));
        }
    }

    /// <summary>Every name each batch's plants have gone by: what its plant was changed from, and what that plant was called before.</summary>
    private static async Task<Dictionary<Guid, HashSet<string>>> EverNamedAsync(Dictionary<Guid, PlantNow> batches, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var batchKeys = batches.Keys.Select(id => id.ToString()).ToArray();
        var plantKeys = batches.Values.Select(plant => plant.Id.ToString()).Distinct(StringComparer.Ordinal).ToArray();
        var changes = (await db.CatalogueChanges.AsNoTracking()
                .Where(change => (change.Entity == nameof(Batch) && batchKeys.Contains(change.EntityKey))
                    || (change.Entity == nameof(Plant) && plantKeys.Contains(change.EntityKey)))
                .OrderByDescending(change => change.ChangedAt)
                .Select(change => new { change.EntityKey, change.Changes })
                .ToListAsync(cancellationToken))
            .ToLookup(change => change.EntityKey, change => change.Changes, StringComparer.Ordinal);

        return batches.ToDictionary(batch => batch.Key, batch =>
        {
            var (id, commonName, variety) = batch.Value;
            var names = new HashSet<string>(StringComparer.Ordinal) { Name(commonName, variety) };
            foreach (var change in changes[id.ToString()])
            {
                using var document = JsonDocument.Parse(change);
                commonName = Before(document.RootElement, nameof(Plant.CommonName), commonName) ?? commonName;
                variety = Before(document.RootElement, nameof(Plant.Variety), variety);
                names.Add(Name(commonName, variety));
            }

            foreach (var change in changes[batch.Key.ToString()])
            {
                using var document = JsonDocument.Parse(change);
                if (Before(document.RootElement, "Plant", now: null) is { } before)
                {
                    names.Add(before);
                }
            }

            return names;
        });
    }

    /// <summary>What a field was before a change, or what it is now when the change left it alone.</summary>
    private static string? Before(JsonElement changes, string field, string? now)
    {
        if (changes.ValueKind != JsonValueKind.Object || !changes.TryGetProperty(field, out var change) || change.ValueKind != JsonValueKind.Object)
        {
            return now;
        }

        return (change.TryGetProperty("before", out var before) || change.TryGetProperty("Before", out before)) && before.ValueKind == JsonValueKind.String
            ? before.GetString()
            : null;
    }

    private static (List<string> Names, List<Guid> Batches) Read(string payload)
    {
        using var document = JsonDocument.Parse(payload);
        return (List("crops").Where(name => !string.IsNullOrWhiteSpace(name)).ToList(),
            List("batches").Select(id => Guid.TryParse(id, out var batch) ? batch : (Guid?)null).OfType<Guid>().ToList());

        IEnumerable<string> List(string name) =>
            document.RootElement.ValueKind == JsonValueKind.Object && document.RootElement.TryGetProperty(name, out var list) && list.ValueKind == JsonValueKind.Array
                ? list.EnumerateArray().Where(item => item.ValueKind == JsonValueKind.String).Select(item => item.GetString()!)
                : [];
    }

    public static string Name(string commonName, string? variety) =>
        string.IsNullOrWhiteSpace(variety) ? commonName : $"{commonName} '{variety}'";

    public static string[] Tidy(IEnumerable<string> names) =>
        [.. names.Distinct(StringComparer.Ordinal).OrderBy(name => name, StringComparer.OrdinalIgnoreCase)];

    private sealed record PlantNow(Guid Id, string CommonName, string? Variety);
}
