using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Settings;

/// <summary>
/// Sweeps expired Ask Hortiplanner conversations (over a year since last message) and old outgoing
/// email delivery logs (over 90 days) once a day, stopping silently during tests.
/// </summary>
internal sealed partial class DataRetentionWorker(
    IServiceScopeFactory scopes,
    IConfiguration configuration,
    TimeProvider clock,
    ILogger<DataRetentionWorker> logger) : BackgroundService
{
    /// <summary>How long outgoing email delivery log entries are kept.</summary>
    internal static readonly TimeSpan EmailDeliveryRetention = TimeSpan.FromDays(90);

    private static readonly TimeSpan FirstWait = TimeSpan.FromMinutes(10);
    private static readonly TimeSpan CheckEvery = TimeSpan.FromHours(24);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!configuration.GetValue("Retention:Worker", defaultValue: true))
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

    internal async Task<RetentionResult> RunOnceAsync(CancellationToken cancellationToken)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var now = clock.GetUtcNow();

        var conversationCutoff = now - AssistantConversations.KeptFor;
        var conversationsDeleted = await db.AssistantConversations
            .Where(conversation => conversation.UpdatedAt < conversationCutoff)
            .ExecuteDeleteAsync(cancellationToken);

        var deliveryCutoff = now - EmailDeliveryRetention;
        var deliveriesDeleted = await db.EmailDeliveries
            .Where(delivery => delivery.SentAt < deliveryCutoff)
            .ExecuteDeleteAsync(cancellationToken);

        return new RetentionResult(conversationsDeleted, deliveriesDeleted);
    }

    [LoggerMessage(Level = LogLevel.Warning, Message = "Daily retention sweep stopped: {Kind}")]
    private static partial void LogFailed(ILogger logger, string kind);

    internal sealed record RetentionResult(int ConversationsDeleted, int EmailDeliveriesDeleted);
}
