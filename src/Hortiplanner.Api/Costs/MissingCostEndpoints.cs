using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Hortiplanner.Api.Settings;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Costs;

/// <summary>
/// Costs to fill in: the batches nobody has said the cost of yet, for the owner to answer one by one or say, all at
/// once, that nobody knows.
/// </summary>
internal static class MissingCostEndpoints
{
    /// <summary>More batches than a nursery would have waiting, so one request can't hold the locks for long.</summary>
    private const int MostAtOnce = 2000;

    public static void MapMissingCostEndpoints(this IEndpointRouteBuilder app)
    {
        var costs = app.MapGroup("/api/costs").RequireAuthorization(AccountServices.OwnerPolicy).RequireFeature(NurseryFeature.Costs);
        costs.MapGet("/missing", ListAsync);
        costs.MapPost("/not-known", NotKnownAsync).Produces<MarkedNotKnown>();
    }

    /// <summary>Each batch with no answer, oldest first, with the trays it's in now.</summary>
    internal static async Task<List<MissingCost>> ListAsync(HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var missing = await BatchCostings.MissingAsync(db, await db.Batches.Select(batch => batch.Id).ToListAsync(cancellationToken), cancellationToken);

        if (missing.Count == 0)
        {
            return [];
        }

        var missingIds = missing.ToArray();
        var stockByBatch = (await store.GetStockAsync(cancellationToken))
            .Where(row => missing.Contains(row.BatchId))
            .ToLookup(row => row.BatchId);
        var containerIds = stockByBatch.SelectMany(group => group).Select(row => row.ContainerId).Distinct().ToArray();
        var labels = containerIds.Length == 0
            ? []
            : await db.Containers.AsNoTracking()
                .Where(container => containerIds.Contains(container.Id))
                .ToDictionaryAsync(container => container.Id, container => container.LabelCode, cancellationToken);
        var startedByBatch = await LoadStartedAtAsync(missingIds, db, cancellationToken);
        var batches = await db.Batches.AsNoTracking()
            .Where(batch => missingIds.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
            {
                batch.Id,
                batch.TraceabilityCode,
                PlantId = plant.Id,
                plant.CommonName,
                plant.Variety,
                batch.Source,
                CanLinkSource = batch.Source != BatchSource.Cuttings && batch.SeedStockId == null && batch.PurchaseLineId == null,
                HasPhoto = db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                    || (!plant.HideSpeciesPhoto && db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null)),
            })
            .ToListAsync(cancellationToken);

        return [.. batches
            .Select(batch => (Batch: batch, StartedAt: startedByBatch.TryGetValue(batch.Id, out var at) ? (DateTimeOffset?)at : null))
            .OrderBy(item => item.StartedAt)
            .ThenBy(item => item.Batch.TraceabilityCode, StringComparer.Ordinal)
            .Select(item => new MissingCost(
                item.Batch.Id,
                item.Batch.TraceabilityCode,
                item.Batch.PlantId,
                item.Batch.CommonName,
                item.Batch.Variety,
                item.Batch.Source,
                item.Batch.HasPhoto,
                item.StartedAt,
                [.. stockByBatch[item.Batch.Id].Select(row => labels[row.ContainerId]).Distinct(StringComparer.Ordinal).Order(StringComparer.Ordinal)],
                item.Batch.CanLinkSource))];
    }

    private static async Task<Dictionary<Guid, DateTimeOffset>> LoadStartedAtAsync(
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var unknownStart = await ProductionEndpoints.BatchesWithUnknownStartDateAsync(batchIds, db, cancellationToken);
        var started = await db.EventLines.AsNoTracking()
            .Where(line => batchIds.Contains(line.BatchId) && !db.Events.Any(correction => correction.CorrectsEventId == line.EventId))
            .Join(db.Events.AsNoTracking(), line => line.EventId, e => e.Id, (line, e) => new { line.BatchId, At = line.EffectiveAt ?? e.OccurredAt })
            .GroupBy(row => row.BatchId)
            .Select(group => new { BatchId = group.Key, StartedAt = group.Min(row => row.At) })
            .ToDictionaryAsync(row => row.BatchId, row => row.StartedAt, cancellationToken);
        foreach (var id in unknownStart)
        {
            started.Remove(id);
        }

        return started;
    }

    /// <summary>
    /// Says nobody knows what these batches cost, all in one go or not at all. A batch someone has answered in the
    /// meantime is left as they answered it.
    /// </summary>
    private static async Task<IResult> NotKnownAsync(NotKnownRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        if (request.BatchIds is not { Count: <= MostAtOnce })
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var ids = request.BatchIds.Distinct().Order().ToList();

        // In one order, so two people doing this at once can't each wait for the other.
        foreach (var id in ids)
        {
            await store.LockRequestAsync(id, cancellationToken);
        }

        var missing = await BatchCostings.MissingAsync(db, ids, cancellationToken);
        var removed = await BatchCostings.Standing(db.BatchCosts.AsNoTracking().Where(cost => missing.Contains(cost.BatchId) && cost.Kind == CostKind.Material))
            .ToDictionaryAsync(cost => cost.BatchId, cost => cost.Id, cancellationToken);
        var person = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var now = clock.GetUtcNow();

        foreach (var id in missing)
        {
            db.BatchCosts.Add(new BatchCost
            {
                Id = Guid.CreateVersion7(),
                BatchId = id,
                Kind = CostKind.Material,
                Answer = CostAnswer.NotKnown,
                ReplacesId = removed.TryGetValue(id, out var replaces) ? replaces : null,
                OccurredAt = now,
                RecordedBy = person,
            });
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Ok(new MarkedNotKnown(missing.Count));
    }

    /// <param name="StartedAt">When its first work was recorded, if any was.</param>
    /// <param name="Trays">The trays and pots it's in now.</param>
    /// <param name="HasPhoto">The plant has a picture, of its own or its species', to show beside its name.</param>
    internal sealed record MissingCost(Guid BatchId, string TraceabilityCode, Guid PlantId, string CommonName, string? Variety, BatchSource Source, bool HasPhoto, DateTimeOffset? StartedAt, IReadOnlyList<string> Trays, bool CanLinkSource = true);

    internal sealed record NotKnownRequest(IReadOnlyList<Guid>? BatchIds);

    internal sealed record MarkedNotKnown(int Marked);
}
