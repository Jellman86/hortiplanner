using System.Globalization;
using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Reminders;

/// <summary>
/// Unified "Resolve missing details" queue derived live from nursery records, respecting feature toggles and
/// strictly hiding costs, prices, invoices and owner-only gaps from staff and bench sessions.
/// </summary>
internal static class ResolveQueueEndpoints
{
    internal enum ResolveCategory
    {
        SeedBalanceUncertain,
        SeedPlantUnmatched,
        SeedPassportMissing,
        TrayUncounted,
        BatchProvenanceGap,
        BatchCostMissing,
    }

    internal sealed record ResolveUnmeasuredBatch(Guid BatchId, string TraceabilityCode, DateTimeOffset? SownAt);

    internal sealed record ResolveQueueCounts(
        int SeedBalanceUncertain,
        int SeedPlantUnmatched,
        int SeedPassportMissing,
        int TrayUncounted,
        int BatchProvenanceGap,
        int BatchCostMissing);

    internal sealed record ResolveQueueItem(
        string Id,
        ResolveCategory Category,
        Guid? SeedStockId,
        string? Description,
        string? Unit,
        decimal? InitialAmount,
        decimal? RemainingAmount,
        decimal? UsedAmount,
        int? SeedsPerPacket,
        Guid? SupplierId,
        string? SupplierName,
        string? SourceReference,
        DateOnly? SowBy,
        string? OriginCountry,
        IReadOnlyList<ResolveUnmeasuredBatch> UnmeasuredBatches,
        Guid? ContainerId,
        string? ContainerLabel,
        string? LocationName,
        ProductionStage? Stage,
        DateTimeOffset? StageSince,
        string? SownSummary,
        Guid? BatchId,
        string? TraceabilityCode,
        BatchSource? Source,
        string? GapReason,
        DateTimeOffset? StartedAt,
        IReadOnlyList<string> Trays,
        bool CanLinkSource,
        Guid? PlantId,
        string? PlantName,
        string? BotanicalName,
        bool HasPhoto,
        bool RemainingUncertain = false);

    private static ResolveQueueItem CreateItem(
        string id,
        ResolveCategory category,
        Guid? seedStockId = null,
        string? description = null,
        string? unit = null,
        decimal? initialAmount = null,
        decimal? remainingAmount = null,
        decimal? usedAmount = null,
        int? seedsPerPacket = null,
        Guid? supplierId = null,
        string? supplierName = null,
        string? sourceReference = null,
        DateOnly? sowBy = null,
        string? originCountry = null,
        IReadOnlyList<ResolveUnmeasuredBatch>? unmeasuredBatches = null,
        Guid? containerId = null,
        string? containerLabel = null,
        string? locationName = null,
        ProductionStage? stage = null,
        DateTimeOffset? stageSince = null,
        string? sownSummary = null,
        Guid? batchId = null,
        string? traceabilityCode = null,
        BatchSource? source = null,
        string? gapReason = null,
        DateTimeOffset? startedAt = null,
        IReadOnlyList<string>? trays = null,
        bool canLinkSource = false,
        Guid? plantId = null,
        string? plantName = null,
        string? botanicalName = null,
        bool hasPhoto = false,
        bool remainingUncertain = false) =>
        new(
            id,
            category,
            seedStockId,
            description,
            unit,
            initialAmount,
            remainingAmount,
            usedAmount,
            seedsPerPacket,
            supplierId,
            supplierName,
            sourceReference,
            sowBy,
            originCountry,
            unmeasuredBatches ?? [],
            containerId,
            containerLabel,
            locationName,
            stage,
            stageSince,
            sownSummary,
            batchId,
            traceabilityCode,
            source,
            gapReason,
            startedAt,
            trays ?? [],
            canLinkSource,
            plantId,
            plantName,
            botanicalName,
            hasPhoto,
            remainingUncertain);

    internal sealed record ResolveQueueResponse(
        int TotalCount,
        ResolveQueueCounts Counts,
        List<ResolveQueueItem> Items);

    private sealed record QueueContext(
        bool IsOwner,
        bool PassportsOn,
        bool CostsOn,
        List<SeedStockReads.SeedStockResponse> ActiveStock,
        Dictionary<Guid, SeedStock> StockById,
        List<ContainerStock> LiveStock,
        List<Batch> ActiveBatches,
        Dictionary<Guid, LifecycleModels.PurchaseInfo> PurchaseLines,
        HashSet<Guid> StockPhotos,
        HashSet<Guid> AnsweredBatchIds,
        HashSet<Guid> AnsweredSeedStockIds);

    private sealed record UnmeasuredBatchInfo(string Code, DateTimeOffset SownAt);

    private sealed record BatchPlantInfo(Guid Id, string CommonName, string? Variety, string? BotanicalName, bool HasPhoto);

    public static void MapResolveQueueEndpoints(this IEndpointRouteBuilder app) =>
        app.MapGet("/api/resolve", GetAsync).Produces<ResolveQueueResponse>();

    internal static async Task<ResolveQueueResponse> GetAsync(
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var context = await LoadContextAsync(user, db, store, cancellationToken);
        var uncertainItems = await BuildUncertainSeedItemsAsync(context, db, cancellationToken);
        var unmatchedItems = BuildUnmatchedSeedItems(context);
        var passportItems = context.IsOwner && context.PassportsOn ? BuildMissingPassportItems(context) : [];
        var trayItems = await BuildUncountedTrayItemsAsync(context.LiveStock, db, store, clock, cancellationToken);
        var provenanceItems = context.IsOwner ? await BuildBatchProvenanceGapItemsAsync(context, db, cancellationToken) : [];
        var costItems = context.IsOwner && context.CostsOn ? await BuildMissingCostItemsAsync(context.LiveStock, db, cancellationToken) : [];

        List<ResolveQueueItem> allItems =
        [
            .. uncertainItems,
            .. unmatchedItems,
            .. passportItems,
            .. trayItems,
            .. provenanceItems,
            .. costItems,
        ];

        var counts = new ResolveQueueCounts(
            uncertainItems.Count,
            unmatchedItems.Count,
            passportItems.Count,
            trayItems.Count,
            provenanceItems.Count,
            costItems.Count);

        return new ResolveQueueResponse(allItems.Count, counts, allItems);
    }

    private static async Task<QueueContext> LoadContextAsync(
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var isOwner = AccountServices.IsOwner(user) && user.FindFirst(AccountServices.BenchSessionClaim) is null;
        var off = (await db.GetNurserySettingsAsync(cancellationToken)).FeaturesOff;
        var stockRows = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        var shapedStock = stockRows.Count == 0
            ? []
            : await SeedStockReads.ShapeAsync(stockRows, db, showCosts: false, cancellationToken);
        var activeStock = shapedStock
            .Where(item => item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
            .ToList();

        var liveStock = await store.GetStockAsync(cancellationToken);
        var activeBatchIds = liveStock.Select(row => row.BatchId).Distinct().ToArray();
        var activeBatches = activeBatchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking().Where(batch => activeBatchIds.Contains(batch.Id)).ToListAsync(cancellationToken);

        var purchaseLineIds = activeStock.Select(s => s.PurchaseLineId)
            .Concat(isOwner ? activeBatches.Select(b => b.PurchaseLineId) : [])
            .Concat(isOwner ? stockRows.Select(s => s.PurchaseLineId) : [])
            .OfType<Guid>()
            .Distinct()
            .ToArray();
        var purchaseLines = await LifecycleEndpoints.LoadPurchaseLinesAsync(purchaseLineIds, db, cancellationToken);
        var stockPhotos = await LoadPlantPhotoSetAsync(activeStock.Select(s => s.PlantId).OfType<Guid>().Distinct().ToArray(), db, cancellationToken);
        var (answeredBatchIds, answeredSeedStockIds, _) = isOwner
            ? await LifecycleEndpoints.LoadProvenanceSetsAsync(stockRows.Select(s => s.Id).ToArray(), activeBatchIds, db, cancellationToken)
            : (new HashSet<Guid>(), new HashSet<Guid>(), new HashSet<Guid>());

        return new QueueContext(
            isOwner,
            !off.Contains(NurseryFeature.Passports),
            !off.Contains(NurseryFeature.Costs),
            activeStock,
            stockRows.ToDictionary(row => row.Id),
            liveStock,
            activeBatches,
            purchaseLines,
            stockPhotos,
            answeredBatchIds,
            answeredSeedStockIds);
    }

    private static async Task<HashSet<Guid>> LoadPlantPhotoSetAsync(
        Guid[] plantIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken) =>
        plantIds.Length == 0
            ? []
            : (await db.Plants.AsNoTracking()
                .Where(plant => plantIds.Contains(plant.Id)
                    && (db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                        || db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null)))
                .Select(plant => plant.Id)
                .ToListAsync(cancellationToken))
                .ToHashSet();

    private static async Task<List<ResolveQueueItem>> BuildUncertainSeedItemsAsync(
        QueueContext context,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var uncertain = context.ActiveStock.Where(item => item.RemainingUncertain).ToList();
        if (uncertain.Count == 0)
        {
            return [];
        }

        var usages = await SeedStockAccounting.LoadStandingUsageAsync(db, [.. uncertain.Select(item => item.Id)], cancellationToken);
        var unmeasuredByStock = usages.Where(u => u.Used is null).ToLookup(u => u.SeedStockId);
        var batches = await LoadUnmeasuredBatchInfoAsync([.. usages.Where(u => u.Used is null).Select(u => u.BatchId).Distinct()], db, cancellationToken);

        return uncertain
            .Select(item =>
            {
                var unmeasured = unmeasuredByStock[item.Id]
                    .Select(usage => batches.TryGetValue(usage.BatchId, out var info)
                        ? new ResolveUnmeasuredBatch(usage.BatchId, info.Code, info.SownAt)
                        : null)
                    .OfType<ResolveUnmeasuredBatch>()
                    .OrderBy(b => b.SownAt)
                    .ThenBy(b => b.TraceabilityCode, StringComparer.Ordinal)
                    .ToList();
                return (SortAt: unmeasured.Min(b => b.SownAt) ?? item.CreatedAt, Item: item, Batches: unmeasured);
            })
            .OrderBy(row => row.SortAt)
            .ThenBy(row => row.Item.CreatedAt)
            .ThenBy(row => row.Item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(row => row.Item.Id)
            .Select(row => MapUncertainSeedItem(row.Item, row.SortAt, row.Batches, context))
            .ToList();
    }

    private static Task<Dictionary<Guid, UnmeasuredBatchInfo>> LoadUnmeasuredBatchInfoAsync(
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken) =>
        batchIds.Length == 0
            ? Task.FromResult(new Dictionary<Guid, UnmeasuredBatchInfo>())
            : db.Batches.AsNoTracking()
                .Where(batch => batchIds.Contains(batch.Id))
                .Select(batch => new
                {
                    batch.Id,
                    batch.TraceabilityCode,
                    batch.CreatedAt,
                    SownAt = db.EventLines
                        .Where(line => line.BatchId == batch.Id)
                        .Join(db.Events, line => line.EventId, e => e.Id, (line, e) => (DateTimeOffset?)e.OccurredAt)
                        .Min(),
                })
                .ToDictionaryAsync(
                    row => row.Id,
                    row => new UnmeasuredBatchInfo(row.TraceabilityCode, row.SownAt.GetValueOrDefault(row.CreatedAt)),
                    cancellationToken);

    private static ResolveQueueItem MapUncertainSeedItem(
        SeedStockReads.SeedStockResponse item,
        DateTimeOffset sortAt,
        List<ResolveUnmeasuredBatch> batches,
        QueueContext context) =>
        CreateItem(
            id: $"SeedBalanceUncertain:{item.Id}",
            category: ResolveCategory.SeedBalanceUncertain,
            seedStockId: item.Id,
            description: item.Description,
            unit: item.Unit.ToString(),
            initialAmount: item.InitialAmount,
            remainingAmount: item.RemainingAmount,
            usedAmount: item.UsedAmount,
            seedsPerPacket: item.SeedsPerPacket,
            supplierId: item.SupplierId,
            supplierName: item.SupplierName,
            sourceReference: RedactSeedSourceReference(item, context.PurchaseLines, context.IsOwner),
            sowBy: item.SowBy,
            originCountry: item.OriginCountry,
            unmeasuredBatches: batches,
            locationName: item.LocationName,
            startedAt: sortAt,
            plantId: item.PlantId,
            plantName: item.PlantName,
            botanicalName: item.BotanicalName,
            hasPhoto: item.PlantId is { } pid && context.StockPhotos.Contains(pid),
            remainingUncertain: item.RemainingUncertain);

    private static List<ResolveQueueItem> BuildUnmatchedSeedItems(QueueContext context) =>
        context.ActiveStock
            .Where(item => item.PlantId is null && item.BatchCount > 0)
            .OrderBy(item => item.CreatedAt)
            .ThenBy(item => item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(item => item.Id)
            .Select(item => CreateItem(
                id: $"SeedPlantUnmatched:{item.Id}",
                category: ResolveCategory.SeedPlantUnmatched,
                seedStockId: item.Id,
                description: item.Description,
                unit: item.Unit.ToString(),
                initialAmount: item.InitialAmount,
                remainingAmount: item.RemainingAmount,
                usedAmount: item.UsedAmount,
                remainingUncertain: item.RemainingUncertain,
                seedsPerPacket: item.SeedsPerPacket,
                supplierId: item.SupplierId,
                supplierName: item.SupplierName,
                sourceReference: RedactSeedSourceReference(item, context.PurchaseLines, context.IsOwner),
                sowBy: item.SowBy,
                originCountry: item.OriginCountry,
                locationName: item.LocationName,
                startedAt: item.CreatedAt))
            .ToList();

    private static List<ResolveQueueItem> BuildMissingPassportItems(QueueContext context) =>
        context.ActiveStock
            .Where(item => item.PassportRequirement == SeedPassportRequirement.Required && !item.HasValidPassport)
            .OrderBy(item => item.CreatedAt)
            .ThenBy(item => item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(item => item.Id)
            .Select(item => CreateItem(
                id: $"SeedPassportMissing:{item.Id}",
                category: ResolveCategory.SeedPassportMissing,
                seedStockId: item.Id,
                description: item.Description,
                unit: item.Unit.ToString(),
                initialAmount: item.InitialAmount,
                remainingAmount: item.RemainingAmount,
                usedAmount: item.UsedAmount,
                remainingUncertain: item.RemainingUncertain,
                seedsPerPacket: item.SeedsPerPacket,
                supplierId: item.SupplierId,
                supplierName: item.SupplierName,
                sourceReference: RedactSeedSourceReference(item, context.PurchaseLines, showCosts: true),
                sowBy: item.SowBy,
                originCountry: item.OriginCountry,
                locationName: item.LocationName,
                startedAt: item.CreatedAt,
                plantId: item.PlantId,
                plantName: item.PlantName,
                botanicalName: item.BotanicalName,
                hasPhoto: item.PlantId is { } pid && context.StockPhotos.Contains(pid)))
            .ToList();

    private static async Task<List<ResolveQueueItem>> BuildUncountedTrayItemsAsync(
        List<ContainerStock> liveStock,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var uncountedRows = liveStock.Where(row => row.NotCounted).ToList();
        if (uncountedRows.Count == 0)
        {
            return [];
        }

        var stages = await ProductionEndpoints.FindStagesAsync([.. uncountedRows.Select(row => row.ContainerId).Distinct()], db, cancellationToken);
        var now = clock.GetUtcNow();
        var overdue = uncountedRows
            .Where(row => stages.TryGetValue(row.ContainerId, out var stage)
                && stage.Stage != ProductionStage.Sown
                && now - stage.Since > TimeSpan.FromDays(AlertEndpoints.UncountedTooLongDays))
            .ToList();
        if (overdue.Count == 0)
        {
            return [];
        }

        var containerIds = overdue.Select(row => row.ContainerId).Distinct().ToList();
        var batchIds = overdue.Select(row => row.BatchId).Distinct().ToArray();
        var labels = await LoadContainerLabelsAsync(containerIds, db, cancellationToken);
        var placements = await store.GetPlacementsAsync(containerIds, cancellationToken);
        var placeNames = await PlacePaths.LoadAsync(db, cancellationToken);
        var batches = await LoadUncountedBatchDetailsAsync(batchIds, db, cancellationToken);

        return overdue
            .Select(row => MapUncountedTrayItem(row, stages[row.ContainerId], labels, placements, placeNames, batches[row.BatchId]))
            .OrderBy(item => item.StageSince)
            .ThenBy(item => item.ContainerLabel, StringComparer.Ordinal)
            .ThenBy(item => item.TraceabilityCode, StringComparer.Ordinal)
            .ToList();
    }

    private sealed record UncountedBatchDetail(
        Guid Id,
        string TraceabilityCode,
        Guid PlantId,
        string CommonName,
        string? Variety,
        string? BotanicalName,
        bool HasPhoto,
        SownMeasure? SownAs,
        decimal? SownAmount,
        PacketShare? PacketShare,
        string? PacketSays);

    private static Task<Dictionary<Guid, UncountedBatchDetail>> LoadUncountedBatchDetailsAsync(
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken) =>
        db.Batches.AsNoTracking()
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new UncountedBatchDetail(
                batch.Id,
                batch.TraceabilityCode,
                plant.Id,
                plant.CommonName,
                plant.Variety,
                plant.BotanicalName,
                db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                    || db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null),
                batch.SownAs,
                batch.SownAmount,
                batch.PacketShare,
                batch.PacketSays))
            .ToDictionaryAsync(row => row.Id, cancellationToken);

    private static ResolveQueueItem MapUncountedTrayItem(
        ContainerStock row,
        ProductionEndpoints.StageReached stage,
        Dictionary<Guid, string> labels,
        Dictionary<Guid, ContainerPlacement> placements,
        Dictionary<Guid, string> placeNames,
        UncountedBatchDetail batch)
    {
        var locationName = placements.GetValueOrDefault(row.ContainerId)?.LocationId is { } lid
            ? placeNames.GetValueOrDefault(lid)
            : null;
        var sown = SeedSown.For(true, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays);
        return CreateItem(
            id: $"TrayUncounted:{row.ContainerId}:{row.BatchId}",
            category: ResolveCategory.TrayUncounted,
            containerId: row.ContainerId,
            containerLabel: labels.GetValueOrDefault(row.ContainerId) ?? "",
            locationName: locationName,
            stage: stage.Stage,
            stageSince: stage.Since,
            sownSummary: FormatSownSummary(sown),
            batchId: row.BatchId,
            traceabilityCode: batch.TraceabilityCode,
            startedAt: stage.Since,
            plantId: batch.PlantId,
            plantName: FormatPlantName(batch.CommonName, batch.Variety),
            botanicalName: batch.BotanicalName,
            hasPhoto: batch.HasPhoto);
    }

    private static async Task<List<ResolveQueueItem>> BuildBatchProvenanceGapItemsAsync(
        QueueContext context,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var gapped = FindBatchesWithProvenanceGaps(context);
        if (gapped.Count == 0)
        {
            return [];
        }

        var batchIds = gapped.Select(x => x.Batch.Id).ToArray();
        var plantIds = gapped.Select(x => x.Batch.PlantId).Distinct().ToArray();
        var supplierIds = gapped
            .Select(x => ResolveBatchSupplierId(x.Batch, context.StockById))
            .OfType<Guid>()
            .Distinct()
            .ToArray();
        var containerIds = context.LiveStock
            .Where(row => batchIds.Contains(row.BatchId))
            .Select(row => row.ContainerId)
            .Distinct()
            .ToList();

        var plants = await LoadBatchPlantsAsync(plantIds, db, cancellationToken);
        var suppliers = supplierIds.Length == 0
            ? []
            : await db.Suppliers.AsNoTracking().Where(s => supplierIds.Contains(s.Id)).ToDictionaryAsync(s => s.Id, s => s.Name, cancellationToken);
        var labels = await LoadContainerLabelsAsync(containerIds, db, cancellationToken);
        var startedMap = await LoadStartedAtAsync(batchIds, db, cancellationToken);

        return gapped
            .Select(entry => MapProvenanceGapItem(entry.Batch, entry.GapReason, context, plants, suppliers, labels, startedMap))
            .OrderBy(item => item.StartedAt)
            .ThenBy(item => item.TraceabilityCode, StringComparer.Ordinal)
            .ToList();
    }

    private static List<(Batch Batch, string GapReason)> FindBatchesWithProvenanceGaps(QueueContext context)
    {
        var gapped = new List<(Batch Batch, string GapReason)>();
        foreach (var batch in context.ActiveBatches)
        {
            if (batch.SeedStockId is { } stockId
                && context.StockById.TryGetValue(stockId, out var linkedStock)
                && linkedStock.PlantId is null)
            {
                continue;
            }

            if (ResolveBatchGapReason(batch, context.StockById, context.PurchaseLines, context.AnsweredBatchIds, context.AnsweredSeedStockIds) is { } reason)
            {
                gapped.Add((batch, reason));
            }
        }

        return gapped;
    }

    private static Guid? ResolveBatchSupplierId(Batch batch, Dictionary<Guid, SeedStock> stockById) =>
        batch.SupplierId ?? (batch.SeedStockId is { } sid && stockById.TryGetValue(sid, out var s) ? s.SupplierId : null);

    private static ResolveQueueItem MapProvenanceGapItem(
        Batch batch,
        string gapReason,
        QueueContext context,
        Dictionary<Guid, BatchPlantInfo> plants,
        Dictionary<Guid, string> suppliers,
        Dictionary<Guid, string> labels,
        Dictionary<Guid, DateTimeOffset> startedMap)
    {
        var plant = plants[batch.PlantId];
        var supplierId = ResolveBatchSupplierId(batch, context.StockById);
        return CreateItem(
            id: $"BatchProvenanceGap:{batch.Id}",
            category: ResolveCategory.BatchProvenanceGap,
            seedStockId: batch.SeedStockId,
            supplierId: supplierId,
            supplierName: supplierId is { } supId ? suppliers.GetValueOrDefault(supId) : null,
            originCountry: batch.OriginCountry,
            batchId: batch.Id,
            traceabilityCode: batch.TraceabilityCode,
            source: batch.Source,
            gapReason: gapReason,
            startedAt: startedMap.TryGetValue(batch.Id, out var first) ? first : batch.CreatedAt,
            trays: BatchTrays(batch.Id, context.LiveStock, labels),
            canLinkSource: batch.Source != BatchSource.Cuttings && batch.SeedStockId is null && batch.PurchaseLineId is null,
            plantId: batch.PlantId,
            plantName: FormatPlantName(plant.CommonName, plant.Variety),
            botanicalName: plant.BotanicalName,
            hasPhoto: plant.HasPhoto);
    }

    private static string? ResolveBatchGapReason(
        Batch batch,
        Dictionary<Guid, SeedStock> stockById,
        Dictionary<Guid, LifecycleModels.PurchaseInfo> purchaseLines,
        HashSet<Guid> answeredBatchIds,
        HashSet<Guid> answeredSeedStockIds)
    {
        if (batch.Source == BatchSource.Cuttings)
        {
            return string.IsNullOrWhiteSpace(batch.OriginCountry) ? "MissingOrigin" : null;
        }

        if (batch.SeedStockId is { } stockId && stockById.TryGetValue(stockId, out var stock))
        {
            var stockPurchase = stock.PurchaseLineId is { } stockLineId
                ? purchaseLines.GetValueOrDefault(stockLineId)
                : null;
            if (stockPurchase is not { IsVoided: false }
                && stock.SupplierId is not null
                && !answeredSeedStockIds.Contains(stock.Id)
                && !answeredBatchIds.Contains(batch.Id))
            {
                return "MissingInvoice";
            }

            return string.IsNullOrWhiteSpace(batch.OriginCountry) ? "MissingOrigin" : null;
        }

        var purchase = batch.PurchaseLineId is { } lineId ? purchaseLines.GetValueOrDefault(lineId) : null;
        if (purchase is not { IsVoided: false })
        {
            if (batch.Source == BatchSource.SeedLot && answeredBatchIds.Contains(batch.Id))
            {
                return string.IsNullOrWhiteSpace(batch.OriginCountry) ? "MissingOrigin" : null;
            }

            return batch.SupplierId is not null
                ? "MissingInvoice"
                : batch.Source == BatchSource.SeedLot ? "MissingSeedStock" : "MissingSupplier";
        }

        return string.IsNullOrWhiteSpace(batch.OriginCountry) ? "MissingOrigin" : null;
    }

    private static async Task<List<ResolveQueueItem>> BuildMissingCostItemsAsync(
        List<ContainerStock> liveStock,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var allBatchIds = await db.Batches.AsNoTracking().Select(batch => batch.Id).ToListAsync(cancellationToken);
        var missing = await BatchCostings.MissingAsync(db, allBatchIds, cancellationToken);
        if (missing.Count == 0)
        {
            return [];
        }

        var containerIds = liveStock.Where(row => missing.Contains(row.BatchId)).Select(row => row.ContainerId).Distinct().ToList();
        var labels = await LoadContainerLabelsAsync(containerIds, db, cancellationToken);
        var batches = await db.Batches.AsNoTracking()
            .Where(batch => missing.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
            {
                batch.Id,
                batch.TraceabilityCode,
                PlantId = plant.Id,
                plant.CommonName,
                plant.Variety,
                plant.BotanicalName,
                batch.Source,
                CanLinkSource = batch.Source != BatchSource.Cuttings && batch.SeedStockId == null && batch.PurchaseLineId == null,
                HasPhoto = db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                    || db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null),
                StartedAt = db.EventLines
                    .Where(line => line.BatchId == batch.Id)
                    .Join(db.Events, line => line.EventId, e => e.Id, (line, e) => (DateTimeOffset?)e.OccurredAt)
                    .Min(),
            })
            .ToListAsync(cancellationToken);

        return batches
            .OrderBy(batch => batch.StartedAt)
            .ThenBy(batch => batch.TraceabilityCode, StringComparer.Ordinal)
            .Select(batch => CreateItem(
                id: $"BatchCostMissing:{batch.Id}",
                category: ResolveCategory.BatchCostMissing,
                batchId: batch.Id,
                traceabilityCode: batch.TraceabilityCode,
                source: batch.Source,
                startedAt: batch.StartedAt,
                trays: BatchTrays(batch.Id, liveStock, labels),
                canLinkSource: batch.CanLinkSource,
                plantId: batch.PlantId,
                plantName: FormatPlantName(batch.CommonName, batch.Variety),
                botanicalName: batch.BotanicalName,
                hasPhoto: batch.HasPhoto))
            .ToList();
    }

    private static Task<Dictionary<Guid, string>> LoadContainerLabelsAsync(
        List<Guid> containerIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken) =>
        containerIds.Count == 0
            ? Task.FromResult(new Dictionary<Guid, string>())
            : db.Containers.AsNoTracking()
                .Where(c => containerIds.Contains(c.Id))
                .ToDictionaryAsync(c => c.Id, c => c.LabelCode, cancellationToken);

    private static List<string> BatchTrays(
        Guid batchId,
        List<ContainerStock> liveStock,
        Dictionary<Guid, string> labels) =>
        [.. liveStock
            .Where(row => row.BatchId == batchId)
            .Select(row => labels.GetValueOrDefault(row.ContainerId))
            .OfType<string>()
            .Distinct(StringComparer.Ordinal)
            .Order(StringComparer.Ordinal)];

    private static Task<Dictionary<Guid, BatchPlantInfo>> LoadBatchPlantsAsync(
        Guid[] plantIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken) =>
        plantIds.Length == 0
            ? Task.FromResult(new Dictionary<Guid, BatchPlantInfo>())
            : db.Plants.AsNoTracking()
                .Where(plant => plantIds.Contains(plant.Id))
                .Select(plant => new BatchPlantInfo(
                    plant.Id,
                    plant.CommonName,
                    plant.Variety,
                    plant.BotanicalName,
                    db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                        || db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null)))
                .ToDictionaryAsync(plant => plant.Id, cancellationToken);

    private static Task<Dictionary<Guid, DateTimeOffset>> LoadStartedAtAsync(
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken) =>
        batchIds.Length == 0
            ? Task.FromResult(new Dictionary<Guid, DateTimeOffset>())
            : db.EventLines.AsNoTracking()
                .Where(line => batchIds.Contains(line.BatchId))
                .Join(db.Events.AsNoTracking(), line => line.EventId, ev => ev.Id, (line, ev) => new { line.BatchId, ev.OccurredAt })
                .GroupBy(row => row.BatchId)
                .Select(group => new { BatchId = group.Key, FirstAt = group.Min(row => row.OccurredAt) })
                .ToDictionaryAsync(row => row.BatchId, row => row.FirstAt, cancellationToken);

    private static string? RedactSeedSourceReference(
        SeedStockReads.SeedStockResponse stock,
        Dictionary<Guid, LifecycleModels.PurchaseInfo> purchaseLines,
        bool showCosts)
    {
        var purchase = stock.PurchaseLineId is { } lineId ? purchaseLines.GetValueOrDefault(lineId) : null;
        return LifecycleEndpoints.RedactSourceReference(stock.SourceReference, purchase, stock.SupplierDocumentRef, showCosts);
    }

    private static string? FormatSownSummary(SeedSown? sown)
    {
        if (sown is null)
        {
            return null;
        }

        return sown.SownAs switch
        {
            SownMeasure.About when sown.SownAmount is { } amount => $"About {amount.ToString("0.###", CultureInfo.InvariantCulture)} seeds",
            SownMeasure.Grams when sown.SownAmount is { } grams => $"{grams.ToString("0.###", CultureInfo.InvariantCulture)} g",
            SownMeasure.Packet => FormatPacketSummary(sown.PacketShare, sown.PacketSays),
            _ => null,
        };
    }

    private static string FormatPacketSummary(PacketShare? share, string? packetSays)
    {
        var baseText = share switch
        {
            PacketShare.Whole => "A whole packet",
            PacketShare.Half => "Half a packet",
            _ => "Part of a packet",
        };
        return string.IsNullOrWhiteSpace(packetSays) ? baseText : $"{baseText} ({packetSays.Trim()})";
    }

    private static string FormatPlantName(string commonName, string? variety) =>
        string.IsNullOrWhiteSpace(variety) ? commonName : $"{commonName} '{variety}'";
}
