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
            new RegisterOperator(settings.NurseryName, settings.RegistrationNumber, settings.AuthorisationRenewsOn, settings.PassportAuthorisationStatus),
            start,
            end,
            await PassportRegisterReads.IssuedAsync(db, names, start, end, clock, cancellationToken),
            await PassportRegisterReads.ReceivedAsync(db, names, start, end, cancellationToken),
            await PassportRegisterReads.ExaminationsAsync(db, names, start, end, clock, cancellationToken),
            await PassportRegisterReads.PhytosanitaryCertificatesAsync(db, names, start, end, cancellationToken),
            await PassportRegisterReads.CertificateChangesAsync(db, names, start, end, clock, cancellationToken));
    }

    private static async Task<IResult> IssuedCsvAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (start, end) = Span(from, to, clock);
        var rows = await PassportRegisterReads.IssuedAsync(db, await PassportRegisterReads.NamesAsync(db, cancellationToken), start, end, clock, cancellationToken);
        string[] header = ["Issued on", "Sent on", "Issued to", "Quantity", "A Botanical name", "B Registration number", "C Traceability code", "D Country of origin", "How Part D was decided", "Active growth confirmed", "Batch", "Plant", "Tray", "Consignment", "Package", "Examined at", "Examined by", "Findings", "Issued by", "Bought from", "Supplier's passport code", "Not used on", "Not used reason", "Marked not used by", "Date sent changes"];
        return File(header, rows.Select(row => new object?[]
        {
            Day(row.IssuedOn), Day(row.SentOn), row.IssuedTo, row.Quantity, row.PartA, row.PartB, row.PartC, row.PartD, row.OriginRule,
            row.ActiveGrowthConfirmed is { } confirmed ? (confirmed ? "Yes" : "No") : null,
            row.BatchCode, row.PlantName, row.TrayCode, row.ConsignmentNumber, row.PackageNumber, Moment(row.ExaminedAt, clock),
            row.ExaminedBy, row.Findings, row.IssuedBy, row.BoughtFrom, row.SupplierPassportCodes,
            row.VoidedOn is { } voided ? Day(voided) : null, row.VoidReason, row.VoidedBy,
            string.Join("; ", row.SentOnChanges.Select(change => $"{Day(change.Before)} changed to {Day(change.After)}{ByWhom(change.ChangedAt, change.ChangedBy, change.Reason, clock)}")),
        }), "hortiplanner-passports-issued.csv");
    }

    private static async Task<IResult> ReceivedCsvAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (start, end) = Span(from, to, clock);
        var names = await PassportRegisterReads.NamesAsync(db, cancellationToken);
        var rows = await PassportRegisterReads.ReceivedAsync(db, names, start, end, cancellationToken);
        var certs = await PassportRegisterReads.PhytosanitaryCertificatesAsync(db, names, start, end, cancellationToken);
        var corrected = await PassportRegisterReads.CertificateChangesAsync(db, names, start, end, clock, cancellationToken);
        string[] header = ["Record type", "Received on", "Supplier", "Supplier's registration number", "Batch", "Plant", "A", "B", "C", "D", "E", "Certificate number", "Status", "Recorded by"];
        var combined = rows.Select(row => (
                Date: row.ReceivedOn,
                Cells: new object?[]
                {
                    "UK plant passport", Day(row.ReceivedOn), row.Supplier, row.SupplierRegistration, row.BatchCode, row.PlantName,
                    row.PartA, row.PartB, row.PartC, row.PartD, row.PartE, null, StatusWords(row.Status), row.RecordedBy,
                }))
            .Concat(certs.Select(cert => (
                Date: cert.CertificateDate,
                Cells: new object?[]
                {
                    "Phytosanitary certificate", Day(cert.CertificateDate), cert.Supplier, null, cert.BatchCode, cert.PlantName,
                    null, null, null, cert.OriginCountry, null, cert.CertificateNumber, "Direct import (not a UK plant passport)", null,
                })))
            .Concat(corrected.Select(change => (
                Date: change.PreviousDate ?? DateOnly.MinValue,
                Cells: new object?[]
                {
                    "Phytosanitary certificate, since changed or removed", change.PreviousDate is { } dated ? Day(dated) : null, change.Supplier, null, change.BatchCode, change.PlantName,
                    null, null, null, null, null, change.PreviousNumber,
                    (change.NewNumber is null ? "Removed" : $"Changed to {change.NewNumber}") + ByWhom(change.ChangedAt, change.ChangedBy, change.Reason, clock), null,
                })))
            .OrderByDescending(item => item.Date)
            .Select(item => item.Cells);
        return File(header, combined, "hortiplanner-passports-received.csv");
    }

    private static async Task<IResult> ExaminationsCsvAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (start, end) = Span(from, to, clock);
        var rows = await PassportRegisterReads.ExaminationsAsync(db, await PassportRegisterReads.NamesAsync(db, cancellationToken), start, end, clock, cancellationToken);
        string[] header = ["Examined at", "Tray", "Batches in the tray", "Examined by", "Findings", "Kind", "Before a passport"];
        return File(header, rows.Select(row => new object?[]
        {
            Moment(row.ExaminedAt, clock), row.TrayCode, string.Join("; ", row.BatchCodes), row.ExaminedBy, row.Findings, ExaminationKindWords(row.Kind), row.ForPassport ? "Yes" : "No",
        }), "hortiplanner-examinations.csv");
    }

    private static string ExaminationKindWords(string kind) => kind switch
    {
        "Passport" => "Before issuing a passport",
        "HoldPlaced" => "Plant health hold",
        "HoldCleared" => "Plant health hold cleared",
        "HoldMistake" => "Hold recorded by mistake",
        "AphaReported" => "Reported to APHA",
        _ => "Routine crop check",
    };

    private static Microsoft.AspNetCore.Http.HttpResults.FileContentHttpResult File(IReadOnlyList<string> header, IEnumerable<object?[]> rows, string name) =>
        TypedResults.File([.. Encoding.UTF8.GetPreamble(), .. Encoding.UTF8.GetBytes(Csv.Write(header, rows))], "text/csv", name);

    private static string Day(DateOnly day) => day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static string? Moment(DateTimeOffset? at, TimeProvider clock) =>
        at is { } value ? TimeZoneInfo.ConvertTime(value, clock.LocalTimeZone).ToString("yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture) : null;

    /// <summary>Who made a correction, on which day and why: " on 2026-12-03 by Sam Fielding (Typed the wrong day)".</summary>
    private static string ByWhom(DateTimeOffset at, string? by, string? reason, TimeProvider clock) =>
        $" on {Day(DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(at, clock.LocalTimeZone).DateTime))} by {by ?? "Someone"}{(reason is null ? null : $" ({reason})")}";

    private static string StatusWords(ReceivedPassportStatus status) => status switch
    {
        ReceivedPassportStatus.Held => "Held",
        ReceivedPassportStatus.UsedUp => "Used up",
        ReceivedPassportStatus.NoLongerValid => "No longer valid",
        _ => status.ToString(),
    };

    /// <summary>What an examination's details say, from its recorded work.</summary>
    internal static (string Findings, bool ForPassport, string Kind) ExaminationDetails(string payload, bool withoutNames = false)
    {
        using var details = JsonDocument.Parse(payload);
        var root = details.RootElement;

        if (root.ValueKind != JsonValueKind.Object)
        {
            return ("No findings were written down.", false, "Routine");
        }

        var findings = withoutNames && root.TryGetProperty("reportedBy", out _) ? AphaReportWithoutNames(root) : FindText(root, "findings");
        var forPassport = root.TryGetProperty("forPassport", out var passport) && passport.ValueKind == JsonValueKind.True;
        var outcome = root.TryGetProperty("plantHealth", out var health) && health.ValueKind == JsonValueKind.String ? health.GetString() : null;
        var releaseKind = root.TryGetProperty("releaseKind", out var rk) && rk.ValueKind == JsonValueKind.String ? rk.GetString() : null;
        var (result, kind) = outcome switch
        {
            "Suspected" => ($"Plant health hold recorded. {findings}", "HoldPlaced"),
            "Released" when string.Equals(releaseKind, "Mistake", StringComparison.Ordinal) => ($"Plant health hold ended as recorded by mistake. {findings}", "HoldMistake"),
            "Released" => ($"Plant health hold released. {findings}", "HoldCleared"),
            "AphaReported" => ($"Reported to APHA. {findings}", "AphaReported"),
            "MinorProblem" => ($"Minor problem noted, not notifiable. {findings}", "Routine"),
            "Clear" => (findings ?? "No plant health concerns were found.", "Routine"),
            _ => (findings ?? "No findings were written down.", forPassport ? "Passport" : "Routine"),
        };
        return (result, forPassport, kind);
    }

    /// <summary>A report made to APHA, with its day, reference and notes and not who made it.</summary>
    internal static string AphaReportWithoutNames(JsonElement report)
    {
        var parts = new List<string>();
        if (FindText(report, "reportedOn") is { } written && DateOnly.TryParseExact(written, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var on))
        {
            parts.Add($"Reported on {on.ToString("d MMMM yyyy", CultureInfo.GetCultureInfo("en-GB"))}.");
        }

        if (FindText(report, "reference") is { } reference)
        {
            parts.Add($"Reference: {reference}.");
        }

        if (FindText(report, "notes") is { } notes)
        {
            parts.Add(notes);
        }

        return string.Join(' ', parts);
    }

    private static string? FindText(JsonElement details, string name) =>
        details.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;

    internal sealed record PassportRegister(
        RegisterOperator Operator,
        DateOnly From,
        DateOnly To,
        IReadOnlyList<RegisterIssued> Issued,
        IReadOnlyList<RegisterReceived> Received,
        IReadOnlyList<RegisterExamination> Examinations,
        IReadOnlyList<RegisterPhytosanitaryCertificate>? PhytosanitaryCertificates,
        IReadOnlyList<RegisterCertificateChange> CertificateChanges);

    internal sealed record RegisterOperator(string? NurseryName, string? RegistrationNumber, DateOnly? AuthorisationRenewsOn, string? PassportAuthorisationStatus = null);

    internal sealed record RegisterPhytosanitaryCertificate(
        DateOnly CertificateDate,
        string CertificateNumber,
        string? Supplier,
        Guid? BatchId,
        string BatchCode,
        string PlantName,
        string OriginCountry);

    /// <summary>A phytosanitary certificate that was replaced, or taken off when there is no new number, and why.</summary>
    internal sealed record RegisterCertificateChange(
        string PreviousNumber,
        DateOnly? PreviousDate,
        string? NewNumber,
        DateOnly? NewDate,
        string? Reason,
        DateTimeOffset ChangedAt,
        string ChangedBy,
        Guid? BatchId,
        string BatchCode,
        string PlantName,
        string? Supplier);

    /// <summary>A passport the nursery issued, with what it said, who it went to, and the examination before it.</summary>
    internal sealed record RegisterIssued(
        Guid Id,
        DateOnly IssuedOn,
        DateOnly SentOn,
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
        string? SupplierPassportCodes,
        DateOnly? VoidedOn,
        string? VoidReason,
        string? VoidedBy,
        IReadOnlyList<RecordCorrections.DateChange> SentOnChanges);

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
        bool ForPassport,
        string Kind = "Routine");
}
