using System.Globalization;
using System.Security.Claims;
using System.Text.Json.Serialization;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Email;
using Hortiplanner.Api.Passports;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Work;

internal static partial class WorkEndpoints
{
    private static async Task<IResult> PlantHealthAsync(Guid id, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        if (!await db.Containers.AnyAsync(tray => tray.Id == id, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        var isOwner = AccountServices.IsOwner(user);
        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        var batches = (await store.GetContainerStateAsync(id, cancellationToken)).Contents.Select(line => line.BatchId);
        var covering = await PlantHealth.CoveringHoldsAsync(holds, id, batches, db, cancellationToken);
        var directHold = holds.Find(hold => hold.ContainerId == id);
        var release = isOwner ? directHold?.LatestCheckId : null;
        var ownerName = await PlantHealthDetails.FirstOwnerNameAsync(db, cancellationToken);
        if (covering.Count == 0)
        {
            return TypedResults.Ok(new PlantHealthStatus(false, null, OwnerName: ownerName));
        }

        var originHold = directHold ?? covering[0];
        var context = await PlantHealthDetails.LoadContextAsync(originHold, isOwner, DateOnly.FromDateTime(clock.GetLocalNow().DateTime), db, store, cancellationToken);
        return TypedResults.Ok(new PlantHealthStatus(
            true,
            release,
            context.OriginContainerId,
            context.OriginTrayCode,
            context.HoldStartedAt,
            context.HoldFindings,
            context.RelatedTrays,
            context.OnwardRecipients,
            context.AphaReport,
            ownerName));
    }

    private static bool IsValidPlantHealth(PlantHealthRequest request, out PlantHealthOutcome outcome, out string? findings, out string? releaseKind)
    {
        findings = Clean(request.Findings);
        releaseKind = Clean(request.ReleaseKind);
        outcome = request.Outcome ?? default;
        return request.EventId != Guid.Empty
            && request.Outcome is { } value && Enum.IsDefined(value)
            && (findings?.Length ?? 0) <= LongestNote
            && (value == PlantHealthOutcome.Clear || findings is not null)
            && (value != PlantHealthOutcome.Released || releaseKind is null or "InspectorCleared" or "Mistake");
    }

    private static async Task<IResult> RecordPlantHealthAsync(
        Guid id,
        PlantHealthRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        IEmailSender emailSender,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (!IsValidPlantHealth(request, out var outcome, out var findings, out var releaseKind))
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
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(request.EventId)) : Refused("IdInUse");
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync([id], cancellationToken);
        if (!await db.Containers.AnyAsync(tray => tray.Id == id, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        var existing = outcome is PlantHealthOutcome.Clear or PlantHealthOutcome.MinorProblem ? null : (await PlantHealth.HoldsAsync(db, cancellationToken)).Find(hold => hold.ContainerId == id);
        if (outcome == PlantHealthOutcome.Released && (existing is null || existing.LatestCheckId != request.HoldId))
        {
            return Refused("PlantHealthHoldChanged");
        }

        var batches = (await store.GetContainerStateAsync(id, cancellationToken)).Contents.Select(line => line.BatchId).ToArray();
        var heldBatches = outcome == PlantHealthOutcome.Suspected ? batches.Union(existing?.BatchIds ?? []).ToArray() : [];
        var details = outcome == PlantHealthOutcome.Released
            ? (object)new { plantHealth = outcome.ToString(), releaseKind = releaseKind ?? "InspectorCleared", findings, batches, heldBatches }
            : new { plantHealth = outcome.ToString(), findings, batches, heldBatches };
        var work = NewEvent(request.EventId, EventType.Examined, await ExaminationTimeAsync(id, db, clock, cancellationToken), user, id, details: details);
        var result = await StoreAsync(() => store.AppendAsync(work, cancellationToken, alreadyOnServerClock: true), () => Task.FromResult<object>(new WorkRecorded(work.Id)));
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status201Created or StatusCodes.Status200OK } status)
        {
            await transaction.CommitAsync(cancellationToken);
            if (status.StatusCode == StatusCodes.Status201Created && outcome == PlantHealthOutcome.Suspected)
            {
                await PlantHealthDetails.TryEmailHoldAlertAsync(id, heldBatches, findings!, user.Identity?.Name ?? "Someone", db, store, emailSender, clock, cancellationToken);
            }
        }

        return result;
    }

    private static async Task<IResult> RecordAphaReportAsync(
        Guid id,
        AphaReportRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var (reportedBy, reference, notes) = (Clean(request.ReportedBy), Clean(request.Reference), Clean(request.Notes));
        if (request.EventId == Guid.Empty || request.HoldId == Guid.Empty || reportedBy is null or { Length: > 120 }
            || request.ReportedOn > today || reference?.Length > 120 || notes?.Length > LongestNote)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(request.EventId)) : Refused("IdInUse");
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync([id], cancellationToken);
        if (!await db.Containers.AnyAsync(tray => tray.Id == id, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        var existing = (await PlantHealth.HoldsAsync(db, cancellationToken)).Find(hold => hold.ContainerId == id);
        if (existing is null || !existing.IsNamedBy(request.HoldId))
        {
            return Refused("PlantHealthHoldChanged");
        }

        var details = new
        {
            plantHealth = "AphaReported",
            holdId = request.HoldId,
            reportedBy,
            reportedOn = request.ReportedOn.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            reference,
            notes,
            findings = BuildAphaFindings(reportedBy, request.ReportedOn, reference, notes),
            batches = existing.BatchIds,
        };
        var work = NewEvent(request.EventId, EventType.Examined, await ExaminationTimeAsync(id, db, clock, cancellationToken), user, id, details: details);
        var result = await StoreAsync(() => store.AppendAsync(work, cancellationToken, alreadyOnServerClock: true), () => Task.FromResult<object>(new WorkRecorded(work.Id)));
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status201Created or StatusCodes.Status200OK })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    private static string BuildAphaFindings(string reportedBy, DateOnly reportedOn, string? reference, string? notes)
    {
        var date = reportedOn.ToString("d MMMM yyyy", CultureInfo.GetCultureInfo("en-GB"));
        var parts = new List<string> { $"Reported by {reportedBy} on {date}." };
        if (reference is not null)
        {
            parts.Add($"Reference: {reference}.");
        }

        if (notes is not null)
        {
            parts.Add(notes);
        }

        return string.Join(" ", parts);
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

    internal sealed record PlantHealthRequest(
        Guid EventId,
        PlantHealthOutcome? Outcome,
        string? Findings,
        Guid? HoldId = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? ReleaseKind = null);

    internal sealed record AphaReportRequest(
        Guid EventId,
        Guid HoldId,
        string ReportedBy,
        DateOnly ReportedOn,
        string? Reference = null,
        string? Notes = null);

    internal sealed record PlantHealthStatus(
        bool OnHold,
        Guid? ReleaseHoldId,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] Guid? OriginContainerId = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? OriginTrayCode = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] DateTimeOffset? HoldStartedAt = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? HoldFindings = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<PlantHealthDetails.HeldTraySummary>? RelatedTrays = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<OnwardDeliveries.OnwardRecipient>? OnwardRecipients = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] PlantHealthDetails.AphaReportSummary? AphaReport = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? OwnerName = null);
}
