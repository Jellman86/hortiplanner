using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Reminders;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Email;

/// <summary>Owner-only endpoints for configuring outgoing SMTP mail, testing delivery and sending inspection checklists or alert digests.</summary>
internal static class EmailEndpoints
{
    private const int RecentDeliveryLimit = 10;

    public static void MapEmailEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/settings/email", GetSettingsAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<EmailSettingsResponse>();

        app.MapPut("/api/settings/email", SaveSettingsAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .AddEndpointFilter<PersonalCredentialFilter>()
            .Produces(StatusCodes.Status204NoContent)
            .Produces<EmailActionProblem>(StatusCodes.Status400BadRequest)
            .Produces<CredentialCheckRefused>(StatusCodes.Status403Forbidden);

        app.MapPost("/api/settings/email/test", SendTestEmailAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<EmailSentResponse>()
            .Produces<EmailActionProblem>(StatusCodes.Status400BadRequest)
            .Produces<EmailActionProblem>(StatusCodes.Status409Conflict)
            .Produces<EmailActionProblem>(StatusCodes.Status502BadGateway);

        app.MapPost("/api/inspection-readiness/email", SendInspectionReadinessEmailAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<EmailSentResponse>()
            .Produces<EmailActionProblem>(StatusCodes.Status400BadRequest)
            .Produces<EmailActionProblem>(StatusCodes.Status409Conflict)
            .Produces<EmailActionProblem>(StatusCodes.Status502BadGateway);

        app.MapPost("/api/email/send-digest", SendDigestNowAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<EmailSentResponse>()
            .Produces<EmailActionProblem>(StatusCodes.Status400BadRequest)
            .Produces<EmailActionProblem>(StatusCodes.Status409Conflict)
            .Produces<EmailActionProblem>(StatusCodes.Status502BadGateway);
    }

    private static async Task<EmailSettingsResponse> GetSettingsAsync(
        HortiplannerDbContext db,
        IEmailSender sender,
        CancellationToken cancellationToken)
    {
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var effective = sender.ResolveConfig(settings);

        var recentDeliveries = await db.EmailDeliveries.AsNoTracking()
            .OrderByDescending(delivery => delivery.SentAt)
            .ThenByDescending(delivery => delivery.Id)
            .Take(RecentDeliveryLimit)
            .Select(delivery => new EmailDeliveryItem(
                delivery.Id,
                delivery.Kind,
                delivery.Recipients,
                delivery.Subject,
                delivery.Status,
                ServerText.InCurrentLanguage("emailFailure.", delivery.ErrorSummary),
                delivery.SentAt))
            .ToListAsync(cancellationToken);

        var knownRecipients = await db.Users.AsNoTracking()
            .Where(user => !user.IsTeamAccount
                && user.ArchivedAt == null
                && user.Email != null
                && user.Email != string.Empty)
            .OrderBy(user => user.UserName)
            .Select(user => new KnownEmailRecipient(user.Id, user.UserName ?? "Colleague", user.Email!))
            .ToListAsync(cancellationToken);

        return new EmailSettingsResponse(
            SmtpHost: effective.UsingEnvironmentFallback ? effective.Host : Clean(settings.EmailSmtpHost),
            SmtpPort: effective.UsingEnvironmentFallback ? effective.Port : settings.EmailSmtpPort ?? 587,
            SmtpSecurity: effective.UsingEnvironmentFallback
                ? effective.Security
                : EmailAddressValidator.NormalizeSecurity(settings.EmailSmtpSecurity) ?? "StartTls",
            SmtpUsername: effective.UsingEnvironmentFallback ? effective.Username : Clean(settings.EmailSmtpUsername),
            HasPassword: !string.IsNullOrEmpty(effective.Password),
            FromAddress: effective.UsingEnvironmentFallback ? effective.FromAddress : Clean(settings.EmailFromAddress),
            FromName: effective.UsingEnvironmentFallback ? effective.FromName : Clean(settings.EmailFromName),
            Configured: effective.Configured,
            UsingEnvironmentFallback: effective.UsingEnvironmentFallback,
            DisabledByEnvironment: effective.DisabledByEnvironment,
            DigestEnabled: settings.EmailDigestEnabled,
            DigestFrequency: EmailAddressValidator.NormalizeFrequency(settings.EmailDigestFrequency) ?? "Weekly",
            DigestRecipients: settings.EmailDigestRecipients,
            LastDigestSentAt: settings.EmailLastDigestSentAt,
            RecentDeliveries: recentDeliveries,
            KnownRecipients: knownRecipients);
    }

    private static async Task<IResult> SaveSettingsAsync(
        SaveEmailSettingsRequest request,
        HortiplannerDbContext db,
        EmailSecrets secrets,
        CancellationToken cancellationToken)
    {
        var (parsed, error) = ValidateSettingsRequest(request);
        if (error is not null || parsed is null)
        {
            return ProblemResult(StatusCodes.Status400BadRequest, error ?? ServerText.Say("email.settingsWrong"));
        }

        var settings = await RowAsync(db, cancellationToken);
        var previousHost = Clean(settings.EmailSmtpHost);
        var previousUsername = Clean(settings.EmailSmtpUsername);
        var previousSecurity = EmailAddressValidator.NormalizeSecurity(settings.EmailSmtpSecurity) ?? "StartTls";
        var hasSavedPassword = !string.IsNullOrEmpty(settings.EmailSmtpPassword);
        var hostChanged = !string.Equals(previousHost, parsed.Host, StringComparison.OrdinalIgnoreCase);
        var usernameChanged = !string.Equals(previousUsername, parsed.Username, StringComparison.Ordinal);
        var droppedEncryption = !string.Equals(previousSecurity, "None", StringComparison.Ordinal)
            && string.Equals(parsed.Security, "None", StringComparison.Ordinal);

        if (hasSavedPassword && !request.ClearPassword && string.IsNullOrEmpty(request.SmtpPassword))
        {
            if (parsed.Host is null)
            {
                settings.EmailSmtpPassword = null;
            }
            else if (hostChanged || usernameChanged || droppedEncryption)
            {
                return ProblemResult(
                    StatusCodes.Status400BadRequest,
                    ServerText.Say("email.passwordAgain"));
            }
        }

        settings.EmailSmtpHost = parsed.Host;
        settings.EmailSmtpPort = parsed.Host is null && request.SmtpPort is null ? null : request.SmtpPort ?? 587;
        settings.EmailSmtpSecurity = parsed.Security;
        settings.EmailSmtpUsername = parsed.Username;
        settings.EmailFromAddress = parsed.FromAddress;
        settings.EmailFromName = parsed.FromName;
        settings.EmailDigestEnabled = request.DigestEnabled;
        settings.EmailDigestFrequency = parsed.Frequency;
        settings.EmailDigestRecipients = parsed.JoinedDigestRecipients;

        if (request.ClearPassword)
        {
            settings.EmailSmtpPassword = null;
        }
        else if (!string.IsNullOrEmpty(request.SmtpPassword))
        {
            settings.EmailSmtpPassword = secrets.Protect(request.SmtpPassword);
        }

        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static (ValidatedEmailSettings? Parsed, string? Error) ValidateSettingsRequest(SaveEmailSettingsRequest request)
    {
        var host = Clean(request.SmtpHost);
        if (host is { Length: > 255 })
        {
            return (null, ServerText.Say("email.hostTooLong"));
        }

        if (request.SmtpPort is { } port && port is < 1 or > 65535)
        {
            return (null, ServerText.Say("email.portRange"));
        }

        var security = EmailAddressValidator.NormalizeSecurity(request.SmtpSecurity);
        if (security is null)
        {
            return (null, ServerText.Say("email.security"));
        }

        var username = Clean(request.SmtpUsername);
        if (username is { Length: > 255 })
        {
            return (null, ServerText.Say("email.usernameTooLong"));
        }

        var (normalizedFrom, fromError) = ValidateOptionalFromAddress(request.FromAddress);
        if (fromError is not null)
        {
            return (null, fromError);
        }

        var fromName = Clean(request.FromName);
        if (fromName is { Length: > 120 })
        {
            return (null, ServerText.Say("email.senderNameTooLong"));
        }

        var frequency = EmailAddressValidator.NormalizeFrequency(request.DigestFrequency);
        if (frequency is null)
        {
            return (null, ServerText.Say("email.frequency"));
        }

        var (joinedDigest, digestError) = ValidateDigestRecipients(request.DigestRecipients, request.DigestEnabled);
        if (digestError is not null)
        {
            return (null, digestError);
        }

        return (new ValidatedEmailSettings(host, security, username, normalizedFrom, fromName, frequency, joinedDigest), null);
    }

    private static (string? Address, string? Error) ValidateOptionalFromAddress(string? raw)
    {
        var fromAddress = Clean(raw);
        if (fromAddress is null)
        {
            return (null, null);
        }

        return EmailAddressValidator.TryNormalizeAddress(fromAddress, out var validFrom)
            ? (validFrom, null)
            : (null, ServerText.Say("email.senderAddress"));
    }

    private static (string? Joined, string? Error) ValidateDigestRecipients(string? raw, bool digestEnabled)
    {
        var (recipients, invalid) = EmailAddressValidator.ParseRecipientList(raw);
        if (invalid.Count > 0)
        {
            return (null, ServerText.Say("email.digestAddressesWrong", ("addresses", string.Join(", ", invalid))));
        }

        if (recipients.Count > EmailAddressValidator.MaxRecipients)
        {
            return (null, ServerText.SayCount("email.digestMost", EmailAddressValidator.MaxRecipients));
        }

        if (digestEnabled && recipients.Count == 0)
        {
            return (null, ServerText.Say("email.digestNeedsRecipient"));
        }

        var joined = recipients.Count == 0 ? null : string.Join(", ", recipients);
        return joined is { Length: > 1000 }
            ? (null, ServerText.Say("email.digestListTooLong"))
            : (joined, null);
    }

    private static async Task<IResult> SendTestEmailAsync(
        SendTestEmailRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        IEmailSender sender,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (!EmailAddressValidator.TryNormalizeAddress(request.To, out var recipient))
        {
            return ProblemResult(StatusCodes.Status400BadRequest, ServerText.Say("email.testAddress"));
        }

        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var config = sender.ResolveConfig(settings);
        if (CheckAvailable(config) is { } unavailable)
        {
            return unavailable;
        }

        var now = clock.GetUtcNow();
        var message = EmailContentBuilder.BuildTestEmail(settings, recipient, clock);
        var result = await sender.SendAsync(config, message, cancellationToken);

        var delivery = NewDelivery("Test", [recipient], message.Subject, result, TryUserId(user), now);
        db.EmailDeliveries.Add(delivery);
        await db.SaveChangesAsync(cancellationToken);

        return result.Succeeded
            ? TypedResults.Ok(new EmailSentResponse(delivery.Id, delivery.SentAt, [recipient], delivery.Subject, ActionCount: 0))
            : ProblemResult(StatusCodes.Status502BadGateway, ServerText.InCurrentLanguage("emailFailure.", result.ErrorSummary) ?? ServerText.Say("email.testFailed"));
    }

    private static async Task<IResult> SendInspectionReadinessEmailAsync(
        SendInspectionEmailRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        IEmailSender sender,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var (recipients, recipientName, note, error) = ValidateInspectionRequest(request);
        if (error is not null || recipients is null)
        {
            return ProblemResult(StatusCodes.Status400BadRequest, error ?? ServerText.Say("email.checkRecipients"));
        }

        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var config = sender.ResolveConfig(settings);
        if (CheckAvailable(config) is { } unavailable)
        {
            return unavailable;
        }

        var report = await InspectionReadinessEndpoints.BuildReportAsync(db, store, clock, cancellationToken);
        var actionCount = report.Checks
            .Where(check => !string.Equals(check.Status, "Pass", StringComparison.Ordinal)
                && (request.IncludeOptionalTidying || string.Equals(check.Priority, "Required", StringComparison.Ordinal)))
            .Sum(check => check.Count > 0 ? check.Count : 1);

        var now = clock.GetUtcNow();
        var message = EmailContentBuilder.BuildInspectionReadinessEmail(
            report,
            recipientName,
            note,
            request.IncludeOptionalTidying,
            recipients,
            clock);
        var result = await sender.SendAsync(config, message, cancellationToken);

        var delivery = NewDelivery("InspectionReadiness", recipients, message.Subject, result, TryUserId(user), now);
        db.EmailDeliveries.Add(delivery);
        await db.SaveChangesAsync(cancellationToken);

        return result.Succeeded
            ? TypedResults.Ok(new EmailSentResponse(delivery.Id, delivery.SentAt, recipients, delivery.Subject, actionCount))
            : ProblemResult(StatusCodes.Status502BadGateway, ServerText.InCurrentLanguage("emailFailure.", result.ErrorSummary) ?? ServerText.Say("email.checklistFailed"));
    }

    private static (List<string>? Recipients, string? RecipientName, string? Note, string? Error) ValidateInspectionRequest(
        SendInspectionEmailRequest request)
    {
        var (recipients, invalid) = EmailAddressValidator.ParseRecipients(request.Recipients);
        if (invalid.Count > 0)
        {
            return (null, null, null, ServerText.Say("email.addressesWrong", ("addresses", string.Join(", ", invalid))));
        }

        if (recipients.Count == 0)
        {
            return (null, null, null, ServerText.Say("email.needsRecipient"));
        }

        if (recipients.Count > EmailAddressValidator.MaxRecipients)
        {
            return (null, null, null, ServerText.SayCount("email.sendMost", EmailAddressValidator.MaxRecipients));
        }

        var note = Clean(request.Note);
        if (note is { Length: > 1000 })
        {
            return (null, null, null, ServerText.Say("email.noteTooLong"));
        }

        var recipientName = Clean(request.RecipientName);
        if (recipientName is { Length: > 120 })
        {
            return (null, null, null, ServerText.Say("email.recipientNameTooLong"));
        }

        return (recipients, recipientName, note, null);
    }

    private static async Task<IResult> SendDigestNowAsync(
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        IEmailSender sender,
        TimeProvider clock,
        CancellationToken cancellationToken,
        SendDigestRequest? request = null)
    {
        var settings = await RowAsync(db, cancellationToken);
        var config = sender.ResolveConfig(settings);
        if (CheckAvailable(config) is { } unavailable)
        {
            return unavailable;
        }

        var usingSavedRecipients = request?.Recipients is null || request.Recipients.Count == 0;
        var (recipients, invalid) = usingSavedRecipients
            ? EmailAddressValidator.ParseRecipientList(settings.EmailDigestRecipients)
            : EmailAddressValidator.ParseRecipients(request!.Recipients);

        if (invalid.Count > 0)
        {
            return ProblemResult(StatusCodes.Status400BadRequest, ServerText.Say("email.addressesWrong", ("addresses", string.Join(", ", invalid))));
        }

        if (recipients.Count == 0)
        {
            return ProblemResult(StatusCodes.Status400BadRequest, ServerText.Say("email.digestRecipientFirst"));
        }

        if (recipients.Count > EmailAddressValidator.MaxRecipients)
        {
            return ProblemResult(StatusCodes.Status400BadRequest, ServerText.SayCount("email.sendMost", EmailAddressValidator.MaxRecipients));
        }

        var alerts = await AlertEndpoints.ListAsync(db, store, clock, forOwner: true, cancellationToken);
        var report = await InspectionReadinessEndpoints.BuildReportAsync(db, store, clock, cancellationToken);
        var now = clock.GetUtcNow();
        var message = EmailContentBuilder.BuildAlertDigestEmail(settings, alerts, report, recipients, clock);
        var result = await sender.SendAsync(config, message, cancellationToken);

        var delivery = NewDelivery("AlertDigest", recipients, message.Subject, result, TryUserId(user), now);
        db.EmailDeliveries.Add(delivery);
        if (result.Succeeded && usingSavedRecipients)
        {
            settings.EmailLastDigestSentAt = now;
        }

        await db.SaveChangesAsync(cancellationToken);

        return result.Succeeded
            ? TypedResults.Ok(new EmailSentResponse(
                delivery.Id,
                delivery.SentAt,
                recipients,
                delivery.Subject,
                alerts.Count + report.ActionNeededCount + report.AttentionCount))
            : ProblemResult(StatusCodes.Status502BadGateway, ServerText.InCurrentLanguage("emailFailure.", result.ErrorSummary) ?? ServerText.Say("email.digestFailed"));
    }

    internal static EmailDelivery NewDelivery(
        string kind,
        IReadOnlyList<string> recipients,
        string subject,
        EmailSendResult result,
        Guid? sentBy,
        DateTimeOffset sentAt) => new()
        {
            Id = Guid.CreateVersion7(),
            Kind = kind,
            Recipients = Cap(string.Join(", ", recipients), 1000),
            Subject = Cap(subject, 300),
            Status = result.Succeeded ? "Sent" : "Failed",
            ErrorSummary = result.ErrorSummary is null ? null : Cap(result.ErrorSummary, 500),
            SentBy = sentBy,
            SentAt = sentAt,
        };

    private static JsonHttpResult<EmailActionProblem>? CheckAvailable(EffectiveEmailConfig config)
    {
        if (config.DisabledByEnvironment)
        {
            return ProblemResult(StatusCodes.Status409Conflict, ServerText.Say("emailFailure.turnedOff"));
        }

        if (!config.Configured)
        {
            return ProblemResult(StatusCodes.Status409Conflict, ServerText.Say("email.notSetUp"));
        }

        return null;
    }

    private static JsonHttpResult<EmailActionProblem> ProblemResult(int statusCode, string problem) =>
        TypedResults.Json(new EmailActionProblem(problem), statusCode: statusCode);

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

    private static Guid? TryUserId(ClaimsPrincipal user) =>
        Guid.TryParse(user.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static string Cap(string value, int maxLength) =>
        value.Length <= maxLength ? value : value[..maxLength];

    private sealed record ValidatedEmailSettings(
        string? Host,
        string Security,
        string? Username,
        string? FromAddress,
        string? FromName,
        string Frequency,
        string? JoinedDigestRecipients);

    internal sealed record EmailSettingsResponse(
        string? SmtpHost,
        int SmtpPort,
        string SmtpSecurity,
        string? SmtpUsername,
        bool HasPassword,
        string? FromAddress,
        string? FromName,
        bool Configured,
        bool UsingEnvironmentFallback,
        bool DisabledByEnvironment,
        bool DigestEnabled,
        string DigestFrequency,
        string? DigestRecipients,
        DateTimeOffset? LastDigestSentAt,
        List<EmailDeliveryItem> RecentDeliveries,
        List<KnownEmailRecipient> KnownRecipients);

    internal sealed record EmailDeliveryItem(
        Guid Id,
        string Kind,
        string Recipients,
        string Subject,
        string Status,
        string? ErrorSummary,
        DateTimeOffset SentAt);

    internal sealed record KnownEmailRecipient(
        Guid UserId,
        string Name,
        string Email);

    internal sealed record SaveEmailSettingsRequest(
        string? SmtpHost,
        int? SmtpPort,
        string? SmtpSecurity,
        string? SmtpUsername,
        string? SmtpPassword,
        bool ClearPassword,
        string? FromAddress,
        string? FromName,
        bool DigestEnabled,
        string? DigestFrequency,
        string? DigestRecipients);

    internal sealed record SendTestEmailRequest(string? To);

    internal sealed record SendInspectionEmailRequest(
        List<string>? Recipients,
        string? RecipientName,
        string? Note,
        bool IncludeOptionalTidying = true);

    internal sealed record SendDigestRequest(List<string>? Recipients = null);

    internal sealed record EmailSentResponse(
        Guid DeliveryId,
        DateTimeOffset SentAt,
        IReadOnlyList<string> Recipients,
        string Subject,
        int ActionCount);

    internal sealed record EmailActionProblem(string Problem);
}
