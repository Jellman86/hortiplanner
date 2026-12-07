using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Reminders;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Email;

/// <summary>
/// Checks hourly whether a scheduled Daily or Weekly alert and inspection digest is due,
/// stopping silently during tests or when outgoing mail is disabled or not yet configured.
/// </summary>
internal sealed partial class EmailDigestWorker(
    IServiceScopeFactory scopes,
    IConfiguration configuration,
    TimeProvider clock,
    ILogger<EmailDigestWorker> logger) : BackgroundService
{
    private static readonly TimeSpan FirstWait = TimeSpan.FromMinutes(5);
    private static readonly TimeSpan CheckEvery = TimeSpan.FromHours(1);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!configuration.GetValue("Email:DigestWorker", defaultValue: true)
            || configuration.GetValue<bool>("Email:Disabled"))
        {
            return;
        }

        try
        {
            await Task.Delay(FirstWait, clock, stoppingToken);

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await RunOnceAsync(stoppingToken);
                }
                catch (Exception exception) when (!stoppingToken.IsCancellationRequested)
                {
                    LogFailed(logger, exception.GetType().Name);
                }

                await Task.Delay(CheckEvery, clock, stoppingToken);
            }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            // Stopping with the application.
        }
    }

    internal async Task<bool> RunOnceAsync(CancellationToken cancellationToken)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var store = scope.ServiceProvider.GetRequiredService<EventStore>();
        var sender = scope.ServiceProvider.GetRequiredService<IEmailSender>();

        var settings = await db.NurserySettings.FirstOrDefaultAsync(cancellationToken);
        if (settings is null || !settings.EmailDigestEnabled)
        {
            return false;
        }

        var config = sender.ResolveConfig(settings);
        if (config.DisabledByEnvironment || !config.Configured)
        {
            return false;
        }

        var (recipients, invalid) = EmailAddressValidator.ParseRecipientList(settings.EmailDigestRecipients);
        if (recipients.Count == 0 || invalid.Count > 0)
        {
            return false;
        }

        var interval = string.Equals(settings.EmailDigestFrequency, "Daily", StringComparison.Ordinal)
            ? TimeSpan.FromHours(24)
            : TimeSpan.FromDays(7);

        var now = clock.GetUtcNow();
        if (settings.EmailLastDigestSentAt is { } lastSent && now - lastSent < interval)
        {
            return false;
        }

        var alerts = await AlertEndpoints.ListAsync(db, store, clock, forOwner: true, cancellationToken);
        var report = await InspectionReadinessEndpoints.BuildReportAsync(db, store, clock, cancellationToken);
        var message = EmailContentBuilder.BuildAlertDigestEmail(settings, alerts, report, recipients, clock);
        var result = await sender.SendAsync(config, message, cancellationToken);

        db.EmailDeliveries.Add(EmailEndpoints.NewDelivery(
            kind: "AlertDigest",
            recipients: recipients,
            subject: message.Subject,
            result: result,
            sentBy: null,
            sentAt: now));

        if (result.Succeeded)
        {
            settings.EmailLastDigestSentAt = now;
        }

        await db.SaveChangesAsync(cancellationToken);
        return result.Succeeded;
    }

    [LoggerMessage(Level = LogLevel.Warning, Message = "Scheduled email digest check stopped: {Kind}")]
    private static partial void LogFailed(ILogger logger, string kind);
}
