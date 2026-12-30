using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Labels;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Settings;

/// <summary>The nursery's own details, logo and label styles, set by the owner and used on labels and invoices.</summary>
internal static class NurserySettingsEndpoints
{
    private const int LargestLogo = 2 * 1024 * 1024;
    private const int LongestField = 500;
    private const int LongestPaymentDetails = 1000;
    private const int MostPaymentDays = 365;

    public static void MapNurserySettingsEndpoints(this IEndpointRouteBuilder app)
    {
        var settings = app.MapGroup("/api/settings");
        settings.MapGet("/nursery", GetDetailsAsync);
        settings.MapPut("/nursery", SaveDetailsAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces<NurseryDetailsRefused>(StatusCodes.Status409Conflict);
        settings.MapGet("/nursery/logo", GetLogoAsync);
        settings.MapPut("/nursery/logo", SaveLogoAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        settings.MapDelete("/nursery/logo", RemoveLogoAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        settings.MapGet("/labels", GetLabelStylesAsync);
        settings.MapPut("/labels/{kind}", SaveLabelStyleAsync).RequireAuthorization(AccountServices.OwnerPolicy);
    }

    private static string? Clean(string? value, int max = LongestField) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim()[..Math.Min(value.Trim().Length, max)];

    /// <summary>The single settings row, made when first needed.</summary>
    private static async Task<NurserySettings> RowAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.NurserySettings.FirstOrDefaultAsync(cancellationToken) is { } settings)
        {
            return settings;
        }

        settings = new NurserySettings();
        db.NurserySettings.Add(settings);
        return settings;
    }

    private static async Task<NurseryDetails> GetDetailsAsync(HttpContext http, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        http.Response.Headers.ETag = $"\"{settings.DetailsVersion}\"";
        return new NurseryDetails(
            settings.NurseryName,
            settings.Address,
            settings.Phone,
            settings.Email,
            settings.Website,
            settings.RegistrationNumber,
            settings.VatNumber,
            settings.Logo is { Length: > 0 },
            settings.VatRegistered,
            settings.PaymentTermsDays,
            settings.AuthorisationRenewsOn,
            SetsRenewal: true,
            CountNotForNurserySpending: settings.CountNotForNurserySpending,
            PaymentDetails: settings.PaymentDetails,
            PassportAuthorisationStatus: settings.PassportAuthorisationStatus,
            SetsAuthorisationStatus: true,
            SellsTradeOrDistance: settings.SellsTradeOrDistance,
            SetsTradeOrDistance: true,
            Version: settings.DetailsVersion);
    }

    private static string? CleanAuthorisationStatus(string? value) => Clean(value, 30) switch
    {
        null => null,
        "Yes" => "Yes",
        "NotYet" => "NotYet",
        "NotSure" => "NotSure",
        _ => "Invalid",
    };

    private static async Task<IResult> SaveDetailsAsync(NurseryDetails request, HttpContext http, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var authStatus = CleanAuthorisationStatus(request.PassportAuthorisationStatus);
        if (string.Equals(authStatus, "Invalid", StringComparison.Ordinal))
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock(hashtextextended('nursery-settings', 0))", cancellationToken);

        var settings = await RowAsync(db, cancellationToken);
        if (request.Version is { } expectedVersion && expectedVersion != settings.DetailsVersion)
        {
            return TypedResults.Conflict(new NurseryDetailsRefused("StaleDetails"));
        }

        var nextRegistrationNumber = Clean(request.RegistrationNumber);

        // Guard against an accidental blank save wiping an existing plant health registration number.
        if (!string.IsNullOrWhiteSpace(settings.RegistrationNumber)
            && nextRegistrationNumber is null
            && !request.ClearRegistrationNumber)
        {
            return TypedResults.Conflict(new NurseryDetailsRefused("RegistrationNumberProtected"));
        }

        ApplyDetails(settings, request, nextRegistrationNumber, authStatus);
        settings.DetailsVersion += 1;
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        http.Response.Headers.ETag = $"\"{settings.DetailsVersion}\"";
        return TypedResults.NoContent();
    }

    private static void ApplyDetails(NurserySettings settings, NurseryDetails request, string? nextRegistrationNumber, string? authStatus)
    {
        settings.NurseryName = Clean(request.Name);
        settings.Address = Clean(request.Address);
        settings.Phone = Clean(request.Phone);
        settings.Email = Clean(request.Email);
        settings.Website = Clean(request.Website);
        settings.RegistrationNumber = nextRegistrationNumber;
        settings.VatNumber = Clean(request.VatNumber);
        settings.VatRegistered = request.VatRegistered;
        settings.PaymentTermsDays = Math.Clamp(request.PaymentTermsDays, 0, MostPaymentDays);
        if (request.PaymentDetails is not null)
        {
            settings.PaymentDetails = Clean(request.PaymentDetails, LongestPaymentDetails);
        }

        // An app from before this setting existed sends nothing for it: leave it as it is.
        if (request.CountNotForNurserySpending is { } countNotForNursery)
        {
            settings.CountNotForNurserySpending = countNotForNursery;
        }

        if (request.SetsRenewal)
        {
            settings.AuthorisationRenewsOn = request.AuthorisationRenewsOn;
        }

        if (request.SetsAuthorisationStatus || request.PassportAuthorisationStatus is not null)
        {
            settings.PassportAuthorisationStatus = authStatus;
        }

        if (request.SetsTradeOrDistance || request.SellsTradeOrDistance.HasValue)
        {
            settings.SellsTradeOrDistance = request.SellsTradeOrDistance;
        }
    }

    private static async Task<IResult> GetLogoAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        return settings is { Logo: { Length: > 0 } logo, LogoContentType: { } type }
            ? TypedResults.File(logo, type)
            : TypedResults.NotFound();
    }

    /// <summary>Takes a PNG or JPEG, recognised by its contents rather than what it says it is.</summary>
    private static async Task<IResult> SaveLogoAsync(HttpRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        using var buffer = new MemoryStream();
        await request.Body.CopyToAsync(buffer, cancellationToken);

        if (buffer.Length is 0 or > LargestLogo)
        {
            return TypedResults.BadRequest();
        }

        var content = buffer.ToArray();
        var type = content.AsSpan().StartsWith(new byte[] { 0x89, 0x50, 0x4E, 0x47 })
            ? "image/png"
            : content.AsSpan().StartsWith(new byte[] { 0xFF, 0xD8, 0xFF }) ? "image/jpeg" : null;

        if (type is null)
        {
            return TypedResults.BadRequest();
        }

        var settings = await RowAsync(db, cancellationToken);
        settings.Logo = content;
        settings.LogoContentType = type;
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> RemoveLogoAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var settings = await RowAsync(db, cancellationToken);
        settings.Logo = null;
        settings.LogoContentType = null;
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<Dictionary<LabelKind, LabelStyle>> GetLabelStylesAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        LabelSettings.Read((await db.GetNurserySettingsAsync(cancellationToken)).LabelStyles);

    private static async Task<IResult> SaveLabelStyleAsync(LabelKind kind, LabelStyle style, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var hasSafeMargin = style.UnprintableLeftMm > 0
            || style.UnprintableRightMm > 0
            || style.UnprintableTopMm > 0
            || style.UnprintableBottomMm > 0;
        if (!style.IsSensible || (kind == LabelKind.PackagePassport && hasSafeMargin))
        {
            return TypedResults.BadRequest();
        }

        var cleaned = kind is LabelKind.PlantPassport or LabelKind.PackagePassport
            ? style with { FieldOrder = null }
            : style;
        var settings = await RowAsync(db, cancellationToken);
        var styles = LabelSettings.Read(settings.LabelStyles);
        styles[kind] = cleaned;
        settings.LabelStyles = LabelSettings.Write(styles);
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    internal sealed record NurseryDetails(
        string? Name,
        string? Address,
        string? Phone,
        string? Email,
        string? Website,
        string? RegistrationNumber,
        string? VatNumber,
        bool HasLogo,
        bool VatRegistered,
        int PaymentTermsDays,
        DateOnly? AuthorisationRenewsOn = null,
        bool SetsRenewal = false,
        bool? CountNotForNurserySpending = null,
        bool ClearRegistrationNumber = false,
        string? PaymentDetails = null,
        string? PassportAuthorisationStatus = null,
        bool SetsAuthorisationStatus = false,
        bool? SellsTradeOrDistance = null,
        bool SetsTradeOrDistance = false,
        int? Version = null);

    private sealed record NurseryDetailsRefused(string Problem);
}
