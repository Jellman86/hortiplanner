using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Work;

internal static partial class WorkEndpoints
{
    private static async Task<IResult> PlantHealthAsync(Guid id, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        if (!await db.Containers.AnyAsync(tray => tray.Id == id, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        var batches = (await store.GetContainerStateAsync(id, cancellationToken)).Contents.Select(line => line.BatchId);
        var onHold = await PlantHealth.CoversAsync(holds, id, batches, db, cancellationToken);
        var release = AccountServices.IsOwner(user) ? holds.Find(hold => hold.ContainerId == id)?.Id : null;
        return TypedResults.Ok(new PlantHealthStatus(onHold, release));
    }

    private static async Task<IResult> RecordPlantHealthAsync(Guid id, PlantHealthRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        var findings = Clean(request.Findings);
        if (request.EventId == Guid.Empty || request.Outcome is not { } outcome || !Enum.IsDefined(outcome) || findings?.Length > LongestNote
            || (outcome is not PlantHealthOutcome.Clear && findings is null))
        {
            return TypedResults.BadRequest();
        }

        if (outcome == PlantHealthOutcome.Released && !AccountServices.IsOwner(user))
        {
            return TypedResults.Forbid();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored
                ? TypedResults.Ok(new WorkRecorded(request.EventId))
                : Refused("IdInUse");
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync([id], cancellationToken);
        if (!await db.Containers.AnyAsync(tray => tray.Id == id, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        var existing = outcome is PlantHealthOutcome.Clear or PlantHealthOutcome.MinorProblem ? null : (await PlantHealth.HoldsAsync(db, cancellationToken)).Find(hold => hold.ContainerId == id);
        if (outcome == PlantHealthOutcome.Released && (existing is null || request.HoldId != existing.Id))
        {
            return Refused("PlantHealthHoldChanged");
        }

        var batches = (await store.GetContainerStateAsync(id, cancellationToken)).Contents.Select(line => line.BatchId).ToArray();
        var heldBatches = outcome == PlantHealthOutcome.Suspected ? batches.Union(existing?.BatchIds ?? []).ToArray() : [];
        var at = await ExaminationTimeAsync(id, db, clock, cancellationToken);
        var work = NewEvent(request.EventId, EventType.Examined, at, user, id,
            details: new { plantHealth = outcome.ToString(), findings, batches, heldBatches });
        var result = await StoreAsync(() => store.AppendAsync(work, cancellationToken, alreadyOnServerClock: true),
            () => Task.FromResult<object>(new WorkRecorded(work.Id)));
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status201Created or StatusCodes.Status200OK })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    private static async Task<DateTimeOffset> ExaminationTimeAsync(Guid id, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var previous = await db.Events.Where(e => e.ContainerId == id && e.Type == EventType.Examined)
            .MaxAsync(e => (DateTimeOffset?)e.OccurredAt, cancellationToken);
        var now = clock.GetUtcNow();
        // PostgreSQL keeps microseconds. Preserve the order of actions even on a fixed test clock.
        return previous is { } last && now < last.AddTicks(10) ? last.AddTicks(10) : now;
    }

    internal enum PlantHealthOutcome
    {
        Clear,
        Suspected,
        Released,

        // An everyday problem, such as aphids or mildew, that isn't notifiable. It never starts, extends or ends a hold.
        MinorProblem,
    }

    internal sealed record PlantHealthRequest(Guid EventId, PlantHealthOutcome? Outcome, string? Findings, Guid? HoldId = null);

    internal sealed record PlantHealthStatus(bool OnHold, Guid? ReleaseHoldId);
}
