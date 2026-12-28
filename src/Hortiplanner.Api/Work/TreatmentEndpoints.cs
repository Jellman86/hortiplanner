using System.Globalization;
using System.Text;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Transfer;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Work;

/// <summary>Owner-only treatments list and CSV export by date, kept for at least three years (Reg 1107/2009 art 67).</summary>
internal static class TreatmentEndpoints
{
    private const int YearsKept = 3;

    public static void MapTreatmentEndpoints(this IEndpointRouteBuilder app)
    {
        var treatments = app.MapGroup("/api/treatments").RequireAuthorization(AccountServices.OwnerPolicy);
        treatments.MapGet("/", ListAsync).Produces<List<TreatmentRecord>>();
        treatments.MapGet("/export.csv", ExportCsvAsync).Produces(StatusCodes.Status200OK, contentType: "text/csv");
    }

    private static (DateOnly From, DateOnly To) Span(DateOnly? from, DateOnly? to, TimeProvider clock)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var end = to ?? today;
        return (from ?? end.AddYears(-YearsKept), end);
    }

    private static (DateTimeOffset From, DateTimeOffset Before) Bounds(DateOnly from, DateOnly to, TimeProvider clock)
    {
        DateTimeOffset StartOf(DateOnly day)
        {
            var local = day.ToDateTime(TimeOnly.MinValue);
            return new DateTimeOffset(local, clock.LocalTimeZone.GetUtcOffset(local)).ToUniversalTime();
        }

        return (StartOf(from), StartOf(to.AddDays(1)));
    }

    private static async Task<IResult> ListAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        if (from is not null && to is not null && from > to)
        {
            return TypedResults.BadRequest();
        }

        var (start, end) = Span(from, to, clock);
        return TypedResults.Ok(await LoadRowsAsync(db, start, end, clock, cancellationToken));
    }

    private static async Task<IResult> ExportCsvAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        if (from is not null && to is not null && from > to)
        {
            return TypedResults.BadRequest();
        }

        var (start, end) = Span(from, to, clock);
        var rows = await LoadRowsAsync(db, start, end, clock, cancellationToken);
        string[] header = ["Date and time", "Tray", "Crop", "Product", "MAPP number", "Dose", "Area treated", "Recorded by", "Inspector", "Date instructed", "Inspector instruction"];
        var body = Csv.Write(header, rows.Select(row => new object?[]
        {
            TimeZoneInfo.ConvertTime(row.TreatedAt, clock.LocalTimeZone).ToString("yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture),
            row.TrayCode,
            row.Crop,
            row.Product,
            row.MappNumber,
            row.Dose,
            row.Area,
            row.RecordedBy,
            row.InspectorWho,
            row.InspectorInstructedOn?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            row.InspectorNote,
        }));
        return TypedResults.File([.. Encoding.UTF8.GetPreamble(), .. Encoding.UTF8.GetBytes(body)], "text/csv", "hortiplanner-treatments.csv");
    }

    internal static async Task<List<TreatmentRecord>> LoadRowsAsync(
        HortiplannerDbContext db, DateOnly? from, DateOnly? to, TimeProvider clock, CancellationToken cancellationToken)
    {
        var query = db.Events.AsNoTracking()
            .Where(e => e.Type == EventType.Treated && !db.Events.Any(c => c.CorrectsEventId == e.Id));
        if (from is { } start && to is { } end)
        {
            var (fromAt, beforeAt) = Bounds(start, end, clock);
            query = query.Where(e => e.OccurredAt >= fromAt && e.OccurredAt < beforeAt);
        }

        var rows = await query
            .OrderByDescending(e => e.OccurredAt)
            .ThenByDescending(e => e.RecordedAt)
            .Select(e => new { e.Id, e.OccurredAt, e.ContainerId, e.RecordedBy, e.Payload })
            .ToListAsync(cancellationToken);
        if (rows.Count == 0)
        {
            return [];
        }

        var containerIds = rows.Select(r => r.ContainerId).OfType<Guid>().Distinct().ToArray();
        var trays = await db.Containers.AsNoTracking()
            .Where(c => containerIds.Contains(c.Id))
            .ToDictionaryAsync(c => c.Id, c => c.LabelCode, cancellationToken);
        var people = await db.Users.AsNoTracking()
            .ToDictionaryAsync(u => u.Id, u => u.UserName ?? "Someone", cancellationToken);
        var plants = await TreatedPlants.NamesAsync([.. rows.Select(row => new TreatedPlants.Treatment(row.Id, row.ContainerId, row.OccurredAt, row.Payload))], db, cancellationToken);

        return rows.ConvertAll(row =>
        {
            var parsed = ParsePayload(row.Payload);
            return new TreatmentRecord(
                row.Id,
                row.OccurredAt,
                row.ContainerId is { } c ? trays.GetValueOrDefault(c) : null,
                string.Join("; ", plants[row.Id]),
                parsed.Product,
                parsed.Mapp,
                parsed.Dose,
                parsed.Area,
                people.GetValueOrDefault(row.RecordedBy, "Someone"),
                parsed.InspectorWho,
                parsed.InspectorInstructedOn,
                parsed.InspectorNote);
        });
    }

    private sealed record ParsedTreatment(
        string Product,
        string? Mapp,
        string Dose,
        string Area,
        string? InspectorWho,
        DateOnly? InspectorInstructedOn,
        string? InspectorNote);

    private static ParsedTreatment ParsePayload(string payload)
    {
        using var doc = JsonDocument.Parse(payload);
        var root = doc.RootElement;
        if (root.ValueKind != JsonValueKind.Object)
        {
            return new(string.Empty, null, string.Empty, string.Empty, null, null, null);
        }

        static string Text(JsonElement el, string name) => el.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() ?? string.Empty : string.Empty;
        static string? OptionalText(JsonElement el, string name) => el.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(value.GetString()) ? value.GetString()!.Trim() : null;
        string? who = null;
        DateOnly? instructedOn = null;
        string? note = null;
        if (root.TryGetProperty("inspectorInstruction", out var instr) && instr.ValueKind == JsonValueKind.Object)
        {
            who = OptionalText(instr, "who");
            note = OptionalText(instr, "note");
            if (OptionalText(instr, "instructedOn") is { } rawDate
                && DateOnly.TryParseExact(rawDate, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsedDate))
            {
                instructedOn = parsedDate;
            }
        }

        return new(Text(root, "product"), OptionalText(root, "mappNumber"), Text(root, "dose"), Text(root, "area"), who, instructedOn, note);
    }

    internal sealed record TreatmentRecord(
        Guid EventId,
        DateTimeOffset TreatedAt,
        string? TrayCode,
        string Crop,
        string Product,
        string? MappNumber,
        string Dose,
        string Area,
        string RecordedBy,
        string? InspectorWho = null,
        DateOnly? InspectorInstructedOn = null,
        string? InspectorNote = null);
}
