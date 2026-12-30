using System.Text.Json;
using System.Text.Json.Serialization;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Work;

/// <summary>What has happened to a container, and choices remembered from earlier work.</summary>
internal static class ContainerHistoryEndpoints
{
    private const int LongestHistory = 60;
    private const int TreatmentsLookedAt = 200;
    private const int ChoicesOffered = 8;

    public static void MapContainerHistoryEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/containers/{id:guid}/history", HistoryAsync);
        app.MapGet("/api/treatments/choices", TreatmentChoicesAsync);
    }

    /// <summary>Newest first. Work that has been undone is shown as undone rather than hidden.</summary>
    internal static async Task<List<HistoryEntry>> HistoryAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var touchedIds = await db.Events.AsNoTracking()
            .Where(e => e.ContainerId == id)
            .Select(e => e.Id)
            .Union(db.EventLines.AsNoTracking()
                .Where(line => line.ContainerId == id)
                .Select(line => line.EventId))
            .ToListAsync(cancellationToken);
        if (touchedIds.Count == 0)
        {
            return [];
        }

        var rows = await db.Events
            .AsNoTracking()
            .Where(e => touchedIds.Contains(e.Id) && e.Type != EventType.Corrected)
            .OrderByDescending(e => e.OccurredAt)
            .ThenByDescending(e => e.Type == EventType.Moved ? EventHistory.RankMove : EventHistory.RankRow)
            .ThenByDescending(e => e.RecordedAt)
            .ThenByDescending(e => e.Id)
            .Take(LongestHistory)
            .Select(e => new
            {
                e.Id,
                e.Type,
                e.OccurredAt,
                e.RecordedAt,
                RecordedBy = db.Users.Where(user => user.Id == e.RecordedBy).Select(user => user.UserName).FirstOrDefault(),
                Quantity = e.Lines.Where(line => line.ContainerId == id).Sum(line => (int?)line.QuantityChange),
                e.LocationId,
                PotSizeName = db.PotSizes.Where(size => size.Id == e.PotSizeId).Select(size => size.Name).FirstOrDefault(),
                e.Payload,
                Undone = db.Events.Any(c => c.CorrectsEventId == e.Id),
            })
            .ToListAsync(cancellationToken);

        rows.Sort((a, b) => EventHistory.Compare(
            b.OccurredAt, EventHistory.KindRank(b.Type), b.RecordedAt, b.Id,
            a.OccurredAt, EventHistory.KindRank(a.Type), a.RecordedAt, a.Id));

        var paths = await PlacePaths.LoadAsync(db, cancellationToken);
        var sownByEvent = await LoadSownByEventAsync(
            rows.Where(row => row.Type == EventType.Sown && (row.Quantity is null or 0)).Select(row => row.Id).Distinct().ToArray(),
            db,
            cancellationToken);

        return rows.ConvertAll(row => new HistoryEntry(
            row.Id,
            row.Type,
            row.OccurredAt,
            row.RecordedBy,
            row.Quantity,
            row.LocationId is { } locationId ? paths.GetValueOrDefault(locationId) : null,
            row.PotSizeName,
            JsonSerializer.Deserialize<JsonElement>(row.Payload),
            row.Undone,
            sownByEvent.GetValueOrDefault(row.Id)));
    }

    private static async Task<Dictionary<Guid, SeedSown?>> LoadSownByEventAsync(Guid[] sownEventIds, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        sownEventIds.Length == 0
            ? []
            : (await db.EventLines
                .AsNoTracking()
                .Where(line => sownEventIds.Contains(line.EventId))
                .Join(
                    db.Batches.AsNoTracking(),
                    line => line.BatchId,
                    batch => batch.Id,
                    (line, batch) => new { line.EventId, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays })
                .ToListAsync(cancellationToken))
            .GroupBy(row => row.EventId)
            .ToDictionary(
                group => group.Key,
                group =>
                {
                    var row = group.First();
                    return SeedSown.For(true, row.SownAs, row.SownAmount, row.PacketShare, row.PacketSays);
                });

    /// <summary>Products, doses and areas used before, most recent first, so they can be chosen rather than typed.</summary>
    private static async Task<TreatmentChoices> TreatmentChoicesAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var payloads = await db.Events
            .AsNoTracking()
            .Where(e => e.Type == EventType.Treated && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .OrderByDescending(e => e.RecordedAt)
            .Take(TreatmentsLookedAt)
            .Select(e => e.Payload)
            .ToListAsync(cancellationToken);

        var treatments = payloads.ConvertAll(payload => JsonSerializer.Deserialize<JsonElement>(payload));

        return new TreatmentChoices(
            Recent(treatments, "product"),
            Recent(treatments, "dose"),
            Recent(treatments, "area"));
    }

    private static List<string> Recent(List<JsonElement> treatments, string property) =>
        treatments
            .Select(treatment => treatment.TryGetProperty(property, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString()?.Trim() : null)
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .Select(value => value!)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(ChoicesOffered)
            .ToList();

    internal sealed record HistoryEntry(
        Guid EventId,
        EventType Type,
        DateTimeOffset OccurredAt,
        string? RecordedBy,
        int? Quantity,
        string? LocationName,
        string? PotSizeName,
        JsonElement Details,
        bool Undone,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] SeedSown? Sown = null);

    internal sealed record TreatmentChoices(IReadOnlyList<string> Products, IReadOnlyList<string> Doses, IReadOnlyList<string> Areas);
}
