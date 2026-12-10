using System.Globalization;
using System.Text;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Settings;
using Hortiplanner.Api.Transfer;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// The plant health register an inspector asks to see: the nursery's registration, every passport issued with who
/// it went to, every passport received with who supplied it, and every examination, for a span of days (three
/// years back by default, the time issued passports must be kept). Only the owner sees it, as it names customers.
/// </summary>
internal static class PassportRegisterEndpoints
{
    private const int YearsKept = 3;

    public static void MapPassportRegisterEndpoints(this IEndpointRouteBuilder app)
    {
        var register = app.MapGroup("/api/passport-register")
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .RequireFeature(NurseryFeature.Passports);
        register.MapGet("/", RegisterAsync).Produces<PassportRegister>();
        register.MapGet("/issued.csv", IssuedCsvAsync).Produces(StatusCodes.Status200OK, contentType: "text/csv");
        register.MapGet("/received.csv", ReceivedCsvAsync).Produces(StatusCodes.Status200OK, contentType: "text/csv");
        register.MapGet("/examinations.csv", ExaminationsCsvAsync).Produces(StatusCodes.Status200OK, contentType: "text/csv");
    }

    private static (DateOnly From, DateOnly To) Span(DateOnly? from, DateOnly? to, TimeProvider clock)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var end = to ?? today;
        return (from ?? end.AddYears(-YearsKept), end);
    }

    private static async Task<PassportRegister> RegisterAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (start, end) = Span(from, to, clock);
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var names = await PassportRegisterReads.NamesAsync(db, cancellationToken);

        return new PassportRegister(
            new RegisterOperator(settings.NurseryName, settings.RegistrationNumber, settings.AuthorisationRenewsOn),
            start,
            end,
            await PassportRegisterReads.IssuedAsync(db, names, start, end, clock, cancellationToken),
            await PassportRegisterReads.ReceivedAsync(db, names, start, end, cancellationToken),
            await PassportRegisterReads.ExaminationsAsync(db, names, start, end, clock, cancellationToken));
    }

    private static async Task<IResult> IssuedCsvAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (start, end) = Span(from, to, clock);
        var rows = await PassportRegisterReads.IssuedAsync(db, await PassportRegisterReads.NamesAsync(db, cancellationToken), start, end, clock, cancellationToken);
        string[] header = ["Issued on", "Issued to", "Quantity", "A Botanical name", "B Registration number", "C Traceability code", "D Country of origin", "How Part D was decided", "Active growth confirmed", "Batch", "Plant", "Tray", "Consignment", "Package", "Examined at", "Examined by", "Findings", "Issued by", "Bought from", "Supplier's passport code"];
        return File(header, rows.Select(row => new object?[]
        {
            Day(row.IssuedOn), row.IssuedTo, row.Quantity, row.PartA, row.PartB, row.PartC, row.PartD, row.OriginRule,
            row.ActiveGrowthConfirmed is { } confirmed ? (confirmed ? "Yes" : "No") : null,
            row.BatchCode, row.PlantName, row.TrayCode, row.ConsignmentNumber, row.PackageNumber, Moment(row.ExaminedAt, clock),
            row.ExaminedBy, row.Findings, row.IssuedBy, row.BoughtFrom, row.SupplierPassportCodes,
        }), "hortiplanner-passports-issued.csv");
    }

    private static async Task<IResult> ReceivedCsvAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (start, end) = Span(from, to, clock);
        var rows = await PassportRegisterReads.ReceivedAsync(db, await PassportRegisterReads.NamesAsync(db, cancellationToken), start, end, cancellationToken);
        string[] header = ["Received on", "Supplier", "Supplier's registration number", "Batch", "Plant", "A", "B", "C", "D", "E", "Status", "Recorded by"];
        return File(header, rows.Select(row => new object?[]
        {
            Day(row.ReceivedOn), row.Supplier, row.SupplierRegistration, row.BatchCode, row.PlantName,
            row.PartA, row.PartB, row.PartC, row.PartD, row.PartE, StatusWords(row.Status), row.RecordedBy,
        }), "hortiplanner-passports-received.csv");
    }

    private static async Task<IResult> ExaminationsCsvAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (start, end) = Span(from, to, clock);
        var rows = await PassportRegisterReads.ExaminationsAsync(db, await PassportRegisterReads.NamesAsync(db, cancellationToken), start, end, clock, cancellationToken);
        string[] header = ["Examined at", "Tray", "Batches in the tray", "Examined by", "Findings", "Before a passport"];
        return File(header, rows.Select(row => new object?[]
        {
            Moment(row.ExaminedAt, clock), row.TrayCode, string.Join("; ", row.BatchCodes), row.ExaminedBy, row.Findings, row.ForPassport ? "Yes" : "No",
        }), "hortiplanner-examinations.csv");
    }

    private static Microsoft.AspNetCore.Http.HttpResults.FileContentHttpResult File(IReadOnlyList<string> header, IEnumerable<object?[]> rows, string name) =>
        TypedResults.File([.. Encoding.UTF8.GetPreamble(), .. Encoding.UTF8.GetBytes(Csv.Write(header, rows))], "text/csv", name);

    private static string Day(DateOnly day) => day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static string? Moment(DateTimeOffset? at, TimeProvider clock) =>
        at is { } value ? TimeZoneInfo.ConvertTime(value, clock.LocalTimeZone).ToString("yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture) : null;

    private static string StatusWords(ReceivedPassportStatus status) => status switch
    {
        ReceivedPassportStatus.Held => "Held",
        ReceivedPassportStatus.UsedUp => "Used up",
        ReceivedPassportStatus.NoLongerValid => "No longer valid",
        _ => status.ToString(),
    };

    /// <summary>What an examination's details say, from its recorded work.</summary>
    internal static (string Findings, bool ForPassport) ExaminationDetails(string payload)
    {
        using var details = JsonDocument.Parse(payload);
        var root = details.RootElement;

        if (root.ValueKind != JsonValueKind.Object)
        {
            return ("No findings were written down.", false);
        }

        var findings = root.TryGetProperty("findings", out var said) && said.ValueKind == JsonValueKind.String ? said.GetString() : null;
        var forPassport = root.TryGetProperty("forPassport", out var passport) && passport.ValueKind == JsonValueKind.True;
        var outcome = root.TryGetProperty("plantHealth", out var health) && health.ValueKind == JsonValueKind.String ? health.GetString() : null;
        var result = outcome switch
        {
            "Suspected" => $"Plant health hold recorded. {findings}",
            "Released" => $"Plant health hold released. {findings}",
            "MinorProblem" => $"Minor problem noted, not notifiable. {findings}",
            "Clear" => findings ?? "No plant health concerns were found.",
            _ => findings ?? "No findings were written down.",
        };
        return (result, forPassport);
    }

    internal sealed record PassportRegister(
        RegisterOperator Operator,
        DateOnly From,
        DateOnly To,
        IReadOnlyList<RegisterIssued> Issued,
        IReadOnlyList<RegisterReceived> Received,
        IReadOnlyList<RegisterExamination> Examinations);

    internal sealed record RegisterOperator(string? NurseryName, string? RegistrationNumber, DateOnly? AuthorisationRenewsOn);

    /// <summary>A passport the nursery issued, with what it said, who it went to, and the examination before it.</summary>
    internal sealed record RegisterIssued(
        Guid Id,
        DateOnly IssuedOn,
        string IssuedTo,
        int Quantity,
        string PartA,
        string PartB,
        string PartC,
        string PartD,
        string OriginRule,
        bool? ActiveGrowthConfirmed,
        Guid BatchId,
        string BatchCode,
        string PlantName,
        string? TrayCode,
        int? ConsignmentNumber,
        int? PackageNumber,
        DateTimeOffset? ExaminedAt,
        string? ExaminedBy,
        string? Findings,
        string IssuedBy,
        string? BoughtFrom,
        string? SupplierPassportCodes);

    /// <summary>A passport that came with plants or seed, with who supplied it.</summary>
    internal sealed record RegisterReceived(
        Guid Id,
        DateOnly ReceivedOn,
        string Supplier,
        string? SupplierRegistration,
        Guid? BatchId,
        string BatchCode,
        string PlantName,
        string PartA,
        string PartB,
        string? PartC,
        string PartD,
        string? PartE,
        ReceivedPassportStatus Status,
        string RecordedBy);

    /// <summary>An examination of a tray, with the batches in it at the time.</summary>
    internal sealed record RegisterExamination(
        Guid Id,
        DateTimeOffset ExaminedAt,
        string? TrayCode,
        IReadOnlyList<string> BatchCodes,
        string ExaminedBy,
        string Findings,
        bool ForPassport);
}
