using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Production;

/// <summary>Everything growing, and the stage each container has reached, worked out from what was recorded.</summary>
internal static class ProductionEndpoints
{
    private static readonly EventType[] StageAndCorrectionTypes =
    [
        EventType.Sown,
        EventType.CuttingsTaken,
        EventType.Received,
        EventType.Germinated,
        EventType.PrickedOut,
        EventType.PottedOn,
        EventType.Ready,
        EventType.Corrected,
    ];

    private static readonly EventType[] StartAndCorrectionTypes =
    [
        EventType.Sown,
        EventType.CuttingsTaken,
        EventType.Received,
        EventType.Corrected,
    ];

    private static readonly Dictionary<EventType, ProductionStage> Stages = new()
    {
        [EventType.Sown] = ProductionStage.Sown,
        [EventType.CuttingsTaken] = ProductionStage.Cuttings,
        [EventType.Received] = ProductionStage.BoughtIn,
        [EventType.Germinated] = ProductionStage.Germinated,
        [EventType.PrickedOut] = ProductionStage.PrickedOut,
        [EventType.PottedOn] = ProductionStage.PottedOn,
        [EventType.Ready] = ProductionStage.Ready,
    };

    public static void MapProductionEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/production", ListAsync);
        app.MapGet("/api/production/bench-counts", GetBenchCountsAsync).Produces<BenchCounts>();
    }

    /// <summary>
    /// Live stage counts for Record work's Lifecycle Bench strip, matching the client calculation without
    /// downloading full purchases, seed stock and production lists on every save.
    /// </summary>
    internal static async Task<BenchCounts> GetBenchCountsAsync(
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var isOwner = AccountServices.IsOwner(user) && user.FindFirst(AccountServices.BenchSessionClaim) is null;
        var canSeePurchases = isOwner && await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken);
        var (buyingWaitingCount, loggedInvoiceCount) = canSeePurchases
            ? await CountBuyingAsync(db, cancellationToken)
            : (0, 0);
        var (seedStoreCount, uncertainSeedCount) = await CountSeedStoreAsync(db, cancellationToken);
        var (growingTrayCount, readyTrayCount) = await CountTraysAsync(db, store, cancellationToken);

        return new BenchCounts(
            buyingWaitingCount,
            loggedInvoiceCount,
            seedStoreCount,
            uncertainSeedCount,
            growingTrayCount,
            readyTrayCount);
    }

    private static async Task<(int BuyingWaiting, int LoggedInvoices)> CountBuyingAsync(
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var loggedInvoiceCount = await db.Purchases.AsNoTracking()
            .CountAsync(purchase => purchase.VoidedAt == null, cancellationToken);
        var buyingWaitingCount = await db.PurchaseLines.AsNoTracking()
            .Where(line => line.Kind == PurchaseLineKind.Plants
                && db.Purchases.Any(purchase => purchase.Id == line.PurchaseId && purchase.VoidedAt == null)
                && !db.Batches.Any(batch => batch.PurchaseLineId == line.Id))
            .CountAsync(cancellationToken);
        return (buyingWaitingCount, loggedInvoiceCount);
    }

    private static async Task<(int SeedStore, int UncertainSeed)> CountSeedStoreAsync(
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var seedItems = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        if (seedItems.Count == 0)
        {
            return (0, 0);
        }

        var stockIds = seedItems.Select(item => item.Id).ToArray();
        var usages = (await SeedStockAccounting.LoadStandingUsageAsync(db, stockIds, cancellationToken))
            .ToLookup(row => row.SeedStockId);
        var adjustments = (await db.SeedStockAdjustments.AsNoTracking()
            .Where(adjustment => stockIds.Contains(adjustment.SeedStockId))
            .ToListAsync(cancellationToken))
            .ToLookup(adjustment => adjustment.SeedStockId);

        var seedStoreCount = 0;
        var uncertainSeedCount = 0;
        foreach (var item in seedItems)
        {
            var balance = SeedStockAccounting.Compute(item, usages[item.Id].ToList(), adjustments[item.Id].ToList());
            if (balance.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
            {
                seedStoreCount += 1;
                if (balance.RemainingUncertain)
                {
                    uncertainSeedCount += 1;
                }
            }
        }

        return (seedStoreCount, uncertainSeedCount);
    }

    private static async Task<(int GrowingTrays, int ReadyTrays)> CountTraysAsync(
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var stock = await store.GetStockAsync(cancellationToken);
        if (stock.Count == 0)
        {
            return (0, 0);
        }

        var containerIds = stock.Select(row => row.ContainerId).Distinct().ToList();
        var batchIds = stock.Select(row => row.BatchId).Distinct().ToArray();
        var purposes = await db.Batches.AsNoTracking()
            .Where(batch => batchIds.Contains(batch.Id))
            .ToDictionaryAsync(batch => batch.Id, batch => batch.Purpose, cancellationToken);
        var stages = await FindStagesAsync(containerIds, db, cancellationToken);

        var growingTrayCount = 0;
        var readyTrayCount = 0;
        foreach (var tray in stock.GroupBy(row => row.ContainerId))
        {
            var isForSale = tray.All(row => purposes.GetValueOrDefault(row.BatchId, BatchPurpose.ForSale) == BatchPurpose.ForSale);
            if (stages.GetValueOrDefault(tray.Key)?.Stage == ProductionStage.Ready && isForSale)
            {
                readyTrayCount += 1;
            }
            else
            {
                growingTrayCount += 1;
            }
        }

        return (growingTrayCount, readyTrayCount);
    }

    internal static async Task<List<ProductionRow>> ListAsync(HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var stock = await store.GetStockAsync(cancellationToken);
        var containerIds = stock.Select(row => row.ContainerId).Distinct().ToList();
        var batchIds = stock.Select(row => row.BatchId).Distinct().ToList();

        var containers = await db.Containers
            .Where(container => containerIds.Contains(container.Id))
            .ToDictionaryAsync(container => container.Id, container => (container.LabelCode, container.Kind, container.Trays, container.CellsPerTray, container.CellsUsed), cancellationToken);
        var batches = await FindBatchesAsync(batchIds, db, cancellationToken);
        var stages = await FindStagesAsync(containerIds, db, cancellationToken);
        var places = await store.GetPlacementsAsync(containerIds, cancellationToken);
        var locationNames = await PlacePaths.LoadAsync(db, cancellationToken);
        var potSizeNames = await db.PotSizes.ToDictionaryAsync(size => size.Id, size => size.Name, cancellationToken);

        return [.. stock.Select(row =>
        {
            var batch = batches[row.BatchId];
            var container = containers[row.ContainerId];
            var place = places.GetValueOrDefault(row.ContainerId);
            var reached = stages.GetValueOrDefault(row.ContainerId);

            return new ProductionRow(
                row.ContainerId,
                container.LabelCode,
                row.BatchId,
                batch.TraceabilityCode,
                batch.PlantId,
                batch.CommonName,
                batch.Variety,
                batch.BotanicalName,
                row.Quantity,
                reached?.Stage,
                reached?.Since,
                place?.LocationId is { } locationId ? locationNames[locationId] : null,
                place?.PotSizeId is { } potSizeId ? potSizeNames[potSizeId] : null,
                batch.SupplierName,
                batch.HasPhoto,
                place?.LocationId,
                row.NotCounted,
                SeedSown.For(row.NotCounted, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays),
                batch.Purpose,
                container.Kind,
                container.Trays,
                container.CellsPerTray,
                container.CellsUsed);
        })];
    }

    private static async Task<Dictionary<Guid, BatchFacts>> FindBatchesAsync(List<Guid> batchIds, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        await db.Batches
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new BatchFacts(
                batch.Id,
                batch.TraceabilityCode,
                plant.Id,
                plant.CommonName,
                plant.Variety,
                plant.BotanicalName,
                db.Suppliers.Where(supplier => supplier.Id == batch.SupplierId).Select(supplier => supplier.Name).FirstOrDefault(),
                db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                    || (!plant.HideSpeciesPhoto && db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null)),
                batch.SownAs,
                batch.SownAmount,
                batch.PacketShare,
                batch.PacketSays,
                batch.Purpose))
            .ToDictionaryAsync(batch => batch.Id, cancellationToken);

    /// <summary>The latest stage for each container that hasn't been undone. A correction that replaces work stands in for it.</summary>
    internal static async Task<Dictionary<Guid, StageReached>> FindStagesAsync(List<Guid> containerIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (containerIds.Count == 0)
        {
            return [];
        }

        var events = await db.Events
            .AsNoTracking()
            .Where(e => e.ContainerId != null
                && containerIds.Contains(e.ContainerId.Value)
                && StageAndCorrectionTypes.Contains(e.Type))
            .Select(e => new EventFacts(
                e.Id,
                e.Type,
                e.ContainerId!.Value,
                e.CorrectsEventId,
                e.OccurredAt,
                e.RecordedAt,
                e.Type == EventType.Corrected && (e.LocationId != null || e.Lines.Any()),
                e.Type == EventType.Sown || e.Type == EventType.CuttingsTaken || e.Type == EventType.Received ? e.Payload : null))
            .ToListAsync(cancellationToken);

        var byId = events.ToDictionary(e => e.Id);
        var reversed = events.Where(e => e.CorrectsEventId is not null).Select(e => e.CorrectsEventId!.Value).ToHashSet();

        return events
            .Where(e => !reversed.Contains(e.Id))
            .Select(e => (Event: e, Stage: StageOf(e, byId)))
            .Where(row => row.Stage is not null)
            .GroupBy(row => row.Event.ContainerId)
            .ToDictionary(
                group => group.Key,
                group =>
                {
                    var latest = group
                        .OrderBy(row => EffectiveOccurredAt(row.Event, byId))
                        .ThenBy(row => row.Event.RecordedAt)
                        .Last();
                    var payload = EffectivePayload(latest.Event, byId);

                    // Put in already growing: the day is when they were sown or arrived, not when they reached this stage.
                    var since = ReadStartingStage(payload) is null ? EffectiveOccurredAt(latest.Event, byId) : (DateTimeOffset?)null;
                    return new StageReached(latest.Stage!.Value, since);
                });
    }

    private static DateTimeOffset EffectiveOccurredAt(EventFacts work, Dictionary<Guid, EventFacts> byId) =>
        work.CorrectsEventId is { } cid && byId.TryGetValue(cid, out var original)
            ? original.OccurredAt
            : work.OccurredAt;

    private static string? EffectivePayload(EventFacts work, Dictionary<Guid, EventFacts> byId) =>
        work.Type == EventType.Corrected && work.CorrectsEventId is { } cid && byId.TryGetValue(cid, out var original)
            ? original.Payload
            : work.Payload;

    private static ProductionStage? StageOf(EventFacts work, Dictionary<Guid, EventFacts> byId)
    {
        var type = work.Type;
        var payload = work.Payload;

        if (type == EventType.Corrected)
        {
            // With nothing in its place, a correction is an undo.
            if (!work.Replaces || !byId.TryGetValue(work.CorrectsEventId!.Value, out var original))
            {
                return null;
            }

            type = original.Type;
            payload = original.Payload;
        }

        if (type is EventType.Sown or EventType.CuttingsTaken or EventType.Received
            && ReadStartingStage(payload) is { } startingStage)
        {
            return startingStage;
        }

        return Stages.TryGetValue(type, out var stage) ? stage : null;
    }

    private static ProductionStage? ReadStartingStage(string? payload)
    {
        if (string.IsNullOrWhiteSpace(payload) || !payload.Contains("startingStage", StringComparison.Ordinal))
        {
            return null;
        }

        try
        {
            using var doc = JsonDocument.Parse(payload);
            if (doc.RootElement.TryGetProperty("startingStage", out var prop)
                && prop.ValueKind == JsonValueKind.String
                && Enum.TryParse<ProductionStage>(prop.GetString(), ignoreCase: false, out var stage))
            {
                return stage;
            }
        }
        catch (JsonException)
        {
            // Ignore malformed payload and fall back to event type stage.
        }

        return null;
    }

    internal static bool IsStartDateUnknown(string? payload)
    {
        if (string.IsNullOrWhiteSpace(payload) || !payload.Contains("startDateUnknown", StringComparison.Ordinal))
        {
            return false;
        }

        try
        {
            using var doc = JsonDocument.Parse(payload);
            return IsStartDateUnknown(doc.RootElement);
        }
        catch (JsonException)
        {
            return false;
        }
    }

    internal static bool IsStartDateUnknown(JsonElement details) =>
        details.ValueKind == JsonValueKind.Object
        && details.TryGetProperty("startDateUnknown", out var prop)
        && prop.ValueKind == JsonValueKind.True;

    /// <summary>Batches whose standing start event(s) were recorded with an unknown start date.</summary>
    internal static async Task<HashSet<Guid>> BatchesWithUnknownStartDateAsync(
        IReadOnlyCollection<Guid> batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (batchIds.Count == 0)
        {
            return [];
        }

        var ids = batchIds as Guid[] ?? [.. batchIds];
        var rows = await db.EventLines
            .AsNoTracking()
            .Where(line => ids.Contains(line.BatchId) && !db.Events.Any(c => c.CorrectsEventId == line.EventId))
            .Join(
                db.Events.AsNoTracking().Where(e => StartAndCorrectionTypes.Contains(e.Type)),
                line => line.EventId,
                e => e.Id,
                (line, e) => new
                {
                    line.BatchId,
                    e.Type,
                    e.CorrectsEventId,
                    e.Payload,
                })
            .ToListAsync(cancellationToken);

        var correctedIds = rows.Select(row => row.CorrectsEventId).OfType<Guid>().Distinct().ToArray();
        var originals = correctedIds.Length == 0
            ? []
            : await db.Events.AsNoTracking()
                .Where(o => correctedIds.Contains(o.Id))
                .Select(o => new { o.Id, o.Type, o.Payload })
                .ToDictionaryAsync(o => o.Id, cancellationToken);

        return rows
            .Select(row =>
            {
                var orig = row.CorrectsEventId is { } cid && originals.TryGetValue(cid, out var found) ? found : null;
                return (row.BatchId, EffectiveType: orig?.Type ?? row.Type, EffectivePayload: orig is not null ? orig.Payload : row.Payload);
            })
            .Where(row => row.EffectiveType is EventType.Sown or EventType.CuttingsTaken or EventType.Received)
            .GroupBy(row => row.BatchId)
            .Where(group => group.All(row => IsStartDateUnknown(row.EffectivePayload)))
            .Select(group => group.Key)
            .ToHashSet();
    }

    internal sealed record BenchCounts(
        int BuyingWaitingCount,
        int LoggedInvoiceCount,
        int SeedStoreCount,
        int UncertainSeedCount,
        int GrowingTrayCount,
        int ReadyTrayCount);

    private sealed record EventFacts(Guid Id, EventType Type, Guid ContainerId, Guid? CorrectsEventId, DateTimeOffset OccurredAt, DateTimeOffset RecordedAt, bool Replaces, string? Payload);

    /// <param name="Since">When they reached it, or null when they were put in already at this stage.</param>
    internal sealed record StageReached(ProductionStage Stage, DateTimeOffset? Since);

    private sealed record BatchFacts(Guid Id, string TraceabilityCode, Guid PlantId, string CommonName, string? Variety, string? BotanicalName, string? SupplierName, bool HasPhoto, SownMeasure? SownAs, decimal? SownAmount, PacketShare? PacketShare, string? PacketSays, BatchPurpose Purpose);

    /// <param name="Trays">How many seed or module trays it was laid out in, when that was recorded.</param>
    /// <param name="CellsPerTray">The cells in each module tray, or null for seed trays.</param>
    /// <param name="CellsUsed">The exact number of cells used when the module trays were filled, if known.</param>
    internal sealed record ProductionRow(
        Guid ContainerId,
        string LabelCode,
        Guid BatchId,
        string TraceabilityCode,
        Guid PlantId,
        string CommonName,
        string? Variety,
        string? BotanicalName,
        int Quantity,
        ProductionStage? Stage,
        DateTimeOffset? StageSince,
        string? LocationName,
        string? PotSizeName,
        string? SupplierName,
        bool HasPhoto,
        Guid? LocationId,
        bool NotCounted,
        SeedSown? Sown = null,
        BatchPurpose Purpose = BatchPurpose.ForSale,
        ContainerKind ContainerKind = ContainerKind.Tray,
        decimal? Trays = null,
        int? CellsPerTray = null,
        int? CellsUsed = null);
}
