using System.Globalization;
using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Lookup;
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
        PlantBotanicalMissing,
        PlantXylellaUnchecked,
    }

    internal sealed record ResolveUnmeasuredBatch(Guid BatchId, string TraceabilityCode, DateTimeOffset? SownAt);

    internal sealed record ResolveQueueCounts(
        int SeedBalanceUncertain,
        int SeedPlantUnmatched,
        int SeedPassportMissing,
        int TrayUncounted,
        int BatchProvenanceGap,
        int BatchCostMissing,
        int PlantBotanicalMissing = 0,
        int PlantXylellaUnchecked = 0);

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
        bool RemainingUncertain = false,
        string? SuggestedBotanicalName = null,
        bool XylellaHighRisk = false,
        DateOnly? SupplierPassportAskedOn = null,
        string? SupplierPassportAskedNote = null);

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
        bool remainingUncertain = false,
        string? suggestedBotanicalName = null,
        bool xylellaHighRisk = false,
        DateOnly? supplierPassportAskedOn = null,
        string? supplierPassportAskedNote = null) =>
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
            remainingUncertain,
            suggestedBotanicalName,
            xylellaHighRisk,
            supplierPassportAskedOn,
            supplierPassportAskedNote);

    internal sealed record ResolveQueueResponse(
        int TotalCount,
        ResolveQueueCounts Counts,
        List<ResolveQueueItem> Items);

    private sealed record QueueContext(
        bool IsOwner,
        bool PassportsOn,
        bool CostsOn,
        List<SeedStockReads.SeedStockResponse> AllStock,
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
        var passportItems = context.IsOwner && context.PassportsOn ? await BuildMissingPassportItemsAsync(context, db, cancellationToken) : [];
        var trayItems = await BuildUncountedTrayItemsAsync(context.LiveStock, db, store, clock, cancellationToken);
        var provenanceItems = context.IsOwner ? await BuildBatchProvenanceGapItemsAsync(context, db, cancellationToken) : [];
        var costItems = context.IsOwner && context.CostsOn ? await BuildMissingCostItemsAsync(context.LiveStock, db, cancellationToken) : [];
        var (botanicalItems, xylellaItems) = context.IsOwner && context.PassportsOn
            ? await BuildPlantComplianceItemsAsync(context, db, cancellationToken)
            : ([], []);

        List<ResolveQueueItem> allItems =
        [
            .. uncertainItems,
            .. unmatchedItems,
            .. passportItems,
            .. trayItems,
            .. provenanceItems,
            .. costItems,
            .. botanicalItems,
            .. xylellaItems,
        ];

        var counts = new ResolveQueueCounts(
            uncertainItems.Count,
            unmatchedItems.Count,
            passportItems.Count,
            trayItems.Count,
            provenanceItems.Count,
            costItems.Count,
            botanicalItems.Count,
            xylellaItems.Count);

        return new ResolveQueueResponse(allItems.Count, counts, allItems);
    }

    internal static async Task<int> CountBatchProvenanceGapsAsync(
        List<ContainerStock> liveStock,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var activeBatchIds = liveStock.Select(row => row.BatchId).Distinct().ToArray();
        if (activeBatchIds.Length == 0)
        {
            return 0;
        }

        var activeBatches = await db.Batches.AsNoTracking()
            .Where(batch => activeBatchIds.Contains(batch.Id))
            .ToListAsync(cancellationToken);
        var stockIds = activeBatches.Select(b => b.SeedStockId).OfType<Guid>().Distinct().ToArray();
        var stockById = stockIds.Length == 0
            ? []
            : await db.SeedStock.AsNoTracking().Where(s => stockIds.Contains(s.Id)).ToDictionaryAsync(s => s.Id, cancellationToken);
        var lineIds = activeBatches.Select(b => b.PurchaseLineId).Concat(stockById.Values.Select(s => s.PurchaseLineId)).OfType<Guid>().Distinct().ToArray();
        var purchaseLines = await LifecycleEndpoints.LoadPurchaseLinesAsync(lineIds, db, cancellationToken);
        var (answeredBatchIds, answeredSeedStockIds, _) = await LifecycleEndpoints.LoadProvenanceSetsAsync(stockIds, activeBatchIds, db, cancellationToken);

        return FindBatchesWithProvenanceGaps(activeBatches, stockById, purchaseLines, answeredBatchIds, answeredSeedStockIds).Count;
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

        var purchaseLineIds = shapedStock.Select(s => s.PurchaseLineId)
            .Concat(isOwner ? activeBatches.Select(b => b.PurchaseLineId) : [])
            .Concat(isOwner ? stockRows.Select(s => s.PurchaseLineId) : [])
            .OfType<Guid>()
            .Distinct()
            .ToArray();
        var purchaseLines = await LifecycleEndpoints.LoadPurchaseLinesAsync(purchaseLineIds, db, cancellationToken);
        var stockPhotos = await LoadPlantPhotoSetAsync(shapedStock.Select(s => s.PlantId).OfType<Guid>().Distinct().ToArray(), db, cancellationToken);
        var (answeredBatchIds, answeredSeedStockIds, _) = isOwner
            ? await LifecycleEndpoints.LoadProvenanceSetsAsync(stockRows.Select(s => s.Id).ToArray(), activeBatchIds, db, cancellationToken)
            : (new HashSet<Guid>(), new HashSet<Guid>(), new HashSet<Guid>());

        return new QueueContext(
            isOwner,
            !off.Contains(NurseryFeature.Passports),
            !off.Contains(NurseryFeature.Costs),
            shapedStock,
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
                        || (!plant.HideSpeciesPhoto && db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null))))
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

    private static async Task<Dictionary<Guid, UnmeasuredBatchInfo>> LoadUnmeasuredBatchInfoAsync(
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (batchIds.Length == 0)
        {
            return [];
        }

        var sownAtByBatch = await db.EventLines.AsNoTracking()
            .Where(line => batchIds.Contains(line.BatchId))
            .Join(db.Events.AsNoTracking(), line => line.EventId, e => e.Id, (line, e) => new { line.BatchId, e.OccurredAt })
            .GroupBy(row => row.BatchId)
            .Select(group => new { BatchId = group.Key, SownAt = group.Min(row => row.OccurredAt) })
            .ToDictionaryAsync(row => row.BatchId, row => row.SownAt, cancellationToken);

        var batches = await db.Batches.AsNoTracking()
            .Where(batch => batchIds.Contains(batch.Id))
            .Select(batch => new { batch.Id, batch.TraceabilityCode, batch.CreatedAt })
            .ToListAsync(cancellationToken);

        return batches.ToDictionary(
            row => row.Id,
            row => new UnmeasuredBatchInfo(row.TraceabilityCode, sownAtByBatch.TryGetValue(row.Id, out var at) ? at : row.CreatedAt));
    }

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

    private static async Task<List<ResolveQueueItem>> BuildMissingPassportItemsAsync(
        QueueContext context,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var stillGrowing = MissingSeedPassports.StillGrowing(context.ActiveBatches);
        var seedItems = context.AllStock
            .Where(item => MissingSeedPassports.Applies(item, stillGrowing))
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
                hasPhoto: item.PlantId is { } pid && context.StockPhotos.Contains(pid),
                supplierPassportAskedOn: item.SupplierPassportAskedOn,
                supplierPassportAskedNote: item.SupplierPassportAskedNote))
            .ToList();

        var boughtInItems = await BuildMissingBoughtInPassportItemsAsync(context, db, cancellationToken);
        return [.. boughtInItems, .. seedItems];
    }

    private static async Task<List<ResolveQueueItem>> BuildMissingBoughtInPassportItemsAsync(
        QueueContext context,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var boughtIn = context.ActiveBatches
            .Where(batch => batch.Source == BatchSource.BoughtIn && batch.Purpose != BatchPurpose.PersonalUse)
            .ToList();
        if (boughtIn.Count == 0) return [];

        var boughtInIds = boughtIn.Select(batch => batch.Id).ToArray();
        var withPassport = (await db.Set<ReceivedPassport>().AsNoTracking()
            .Where(passport => passport.BatchId != null && boughtInIds.Contains(passport.BatchId.Value) && passport.Status != ReceivedPassportStatus.NoLongerValid)
            .Select(passport => passport.BatchId!.Value)
            .Distinct()
            .ToListAsync(cancellationToken)).ToHashSet();

        var missing = boughtIn.Where(batch => !withPassport.Contains(batch.Id) && string.IsNullOrWhiteSpace(batch.PhytosanitaryCertificateNumber))
            .OrderBy(batch => batch.CreatedAt).ThenBy(batch => batch.TraceabilityCode, StringComparer.Ordinal).ToList();
        if (missing.Count == 0) return [];

        var plantIds = missing.Select(batch => batch.PlantId).Distinct().ToArray();
        var plants = await db.Plants.AsNoTracking()
            .Where(plant => plantIds.Contains(plant.Id))
            .Select(plant => new BatchPlantInfo(
                plant.Id, plant.CommonName, plant.Variety, plant.BotanicalName,
                db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                    || (!plant.HideSpeciesPhoto && db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null))))
            .ToDictionaryAsync(plant => plant.Id, cancellationToken);
        var supplierIds = missing.Select(batch => batch.SupplierId).OfType<Guid>().Distinct().ToArray();
        var suppliers = supplierIds.Length == 0
            ? []
            : await db.Suppliers.AsNoTracking().Where(s => supplierIds.Contains(s.Id)).ToDictionaryAsync(s => s.Id, s => s.Name, cancellationToken);
        var missingIds = missing.Select(batch => batch.Id).ToHashSet();
        var missingIdArray = missingIds.ToArray();
        var unknownStart = await ProductionEndpoints.BatchesWithUnknownStartDateAsync(missingIdArray, db, cancellationToken);
        var receivedAtByBatch = await db.EventLines.AsNoTracking()
            .Where(line => missingIdArray.Contains(line.BatchId) && !db.Events.Any(c => c.CorrectsEventId == line.EventId))
            .Join(db.Events.AsNoTracking(), line => line.EventId, e => e.Id, (line, e) => new { line.BatchId, At = line.EffectiveAt ?? e.OccurredAt })
            .GroupBy(row => row.BatchId)
            .Select(group => new { group.Key, StartedAt = group.Min(row => row.At) })
            .ToDictionaryAsync(row => row.Key, row => row.StartedAt, cancellationToken);
        var containerIds = context.LiveStock.Where(row => missingIds.Contains(row.BatchId)).Select(row => row.ContainerId).Distinct().ToArray();
        var trayCodes = containerIds.Length == 0
            ? []
            : await db.Containers.AsNoTracking().Where(c => containerIds.Contains(c.Id)).ToDictionaryAsync(c => c.Id, c => c.LabelCode, cancellationToken);
        var traysByBatch = context.LiveStock.GroupBy(row => row.BatchId)
            .ToDictionary(g => g.Key, g => g.Select(r => trayCodes.GetValueOrDefault(r.ContainerId)).OfType<string>().Distinct(StringComparer.Ordinal).Order(StringComparer.Ordinal).ToList());

        return missing.ConvertAll(batch =>
        {
            var plant = plants.GetValueOrDefault(batch.PlantId);
            return CreateItem(
                id: $"BoughtInPassportMissing:{batch.Id}", category: ResolveCategory.SeedPassportMissing,
                description: ServerText.Say("resolve.boughtInPlants", ("batch", batch.TraceabilityCode)),
                supplierId: batch.SupplierId, supplierName: batch.SupplierId is { } sid ? suppliers.GetValueOrDefault(sid) : null,
                sourceReference: batch.SourceReference, originCountry: batch.OriginCountry,
                batchId: batch.Id, traceabilityCode: batch.TraceabilityCode, source: batch.Source,
                startedAt: unknownStart.Contains(batch.Id) ? null : receivedAtByBatch.TryGetValue(batch.Id, out var receivedAt) ? receivedAt : batch.CreatedAt,
                trays: traysByBatch.GetValueOrDefault(batch.Id),
                plantId: batch.PlantId, plantName: plant is null ? batch.TraceabilityCode : FormatPlantName(plant.CommonName, plant.Variety),
                botanicalName: plant?.BotanicalName, hasPhoto: plant?.HasPhoto ?? false,
                supplierPassportAskedOn: batch.SupplierPassportAskedOn, supplierPassportAskedNote: batch.SupplierPassportAskedNote);
        });
    }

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
                && stage.Since is { } stageSince
                && now - stageSince > TimeSpan.FromDays(AlertEndpoints.UncountedTooLongDays))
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
                    || (!plant.HideSpeciesPhoto && db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null)),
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

    private static List<(Batch Batch, string GapReason)> FindBatchesWithProvenanceGaps(QueueContext context) =>
        FindBatchesWithProvenanceGaps(
            context.ActiveBatches,
            context.StockById,
            context.PurchaseLines,
            context.AnsweredBatchIds,
            context.AnsweredSeedStockIds);

    private static List<(Batch Batch, string GapReason)> FindBatchesWithProvenanceGaps(
        List<Batch> activeBatches,
        Dictionary<Guid, SeedStock> stockById,
        Dictionary<Guid, LifecycleModels.PurchaseInfo> purchaseLines,
        HashSet<Guid> answeredBatchIds,
        HashSet<Guid> answeredSeedStockIds)
    {
        var gapped = new List<(Batch Batch, string GapReason)>();
        foreach (var batch in activeBatches.Where(b => b.Purpose != BatchPurpose.PersonalUse))
        {
            if (batch.SeedStockId is { } stockId
                && stockById.TryGetValue(stockId, out var linkedStock)
                && linkedStock.PlantId is null)
            {
                continue;
            }

            if (ResolveBatchGapReason(batch, stockById, purchaseLines, answeredBatchIds, answeredSeedStockIds) is { } reason)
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
            if (stock.OwnSavedSeed)
            {
                return string.IsNullOrWhiteSpace(batch.OriginCountry) ? "MissingOrigin" : null;
            }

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

        var missingIds = missing.ToArray();
        var stockByBatch = liveStock.Where(row => missing.Contains(row.BatchId)).ToLookup(row => row.BatchId);
        var containerIds = stockByBatch.SelectMany(group => group).Select(row => row.ContainerId).Distinct().ToList();
        var labels = await LoadContainerLabelsAsync(containerIds, db, cancellationToken);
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
                plant.BotanicalName,
                batch.Source,
                CanLinkSource = batch.Source != BatchSource.Cuttings && batch.SeedStockId == null && batch.PurchaseLineId == null,
                HasPhoto = db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                    || (!plant.HideSpeciesPhoto && db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null)),
            })
            .ToListAsync(cancellationToken);

        return batches
            .Select(batch => (Batch: batch, StartedAt: startedByBatch.TryGetValue(batch.Id, out var at) ? (DateTimeOffset?)at : null))
            .OrderBy(item => item.StartedAt)
            .ThenBy(item => item.Batch.TraceabilityCode, StringComparer.Ordinal)
            .Select(item => CreateItem(
                id: $"BatchCostMissing:{item.Batch.Id}",
                category: ResolveCategory.BatchCostMissing,
                batchId: item.Batch.Id,
                traceabilityCode: item.Batch.TraceabilityCode,
                source: item.Batch.Source,
                startedAt: item.StartedAt,
                trays: [.. stockByBatch[item.Batch.Id].Select(row => labels.GetValueOrDefault(row.ContainerId)).OfType<string>().Distinct(StringComparer.Ordinal).Order(StringComparer.Ordinal)],
                canLinkSource: item.Batch.CanLinkSource,
                plantId: item.Batch.PlantId,
                plantName: FormatPlantName(item.Batch.CommonName, item.Batch.Variety),
                botanicalName: item.Batch.BotanicalName,
                hasPhoto: item.Batch.HasPhoto))
            .ToList();
    }

    private static async Task<(List<ResolveQueueItem> Botanical, List<ResolveQueueItem> Xylella)> BuildPlantComplianceItemsAsync(
        QueueContext context,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var activePlants = await db.Plants.AsNoTracking()
            .Where(plant => plant.ArchivedAt == null)
            .OrderBy(plant => plant.CommonName)
            .ThenBy(plant => plant.Variety)
            .ToListAsync(cancellationToken);

        var nurseryBatches = context.ActiveBatches.Where(batch => batch.Purpose != BatchPurpose.PersonalUse).ToList();
        var growingByPlant = nurseryBatches.ToLookup(batch => batch.PlantId, batch => batch.Id);
        var personalOnlyPlantIds = context.ActiveBatches
            .Where(batch => batch.Purpose == BatchPurpose.PersonalUse && !growingByPlant.Contains(batch.PlantId))
            .Select(batch => batch.PlantId)
            .ToHashSet();
        var botanicalPlants = activePlants.Where(p => growingByPlant.Contains(p.Id) && !PassportParts.Botanical(p.BotanicalName)).ToList();
        var xylellaPlants = activePlants.Where(p => p.XylellaHost is null && !personalOnlyPlantIds.Contains(p.Id)).ToList();
        if (botanicalPlants.Count == 0 && xylellaPlants.Count == 0)
        {
            return ([], []);
        }

        var plantIds = botanicalPlants.Select(p => p.Id).Concat(xylellaPlants.Select(p => p.Id)).Distinct().ToArray();
        var photoSet = await LoadPlantPhotoSetAsync(plantIds, db, cancellationToken);
        var traysByPlant = await LoadTraysByPlantAsync(plantIds, context, growingByPlant, db, cancellationToken);
        var botanicalItems = await MapBotanicalItemsAsync(botanicalPlants, traysByPlant, photoSet, db, cancellationToken);
        var xylellaItems = MapXylellaItems(xylellaPlants, growingByPlant, traysByPlant, photoSet);
        return (botanicalItems, xylellaItems);
    }

    private static async Task<List<ResolveQueueItem>> MapBotanicalItemsAsync(
        List<Plant> botanicalPlants,
        Dictionary<Guid, List<string>> traysByPlant,
        HashSet<Guid> photoSet,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (botanicalPlants.Count == 0)
        {
            return [];
        }

        var descriptionsByPlant = await BotanicalNameEnricher.LoadLinkedDescriptionsAsync(
            [.. botanicalPlants.Select(p => p.Id)], db, cancellationToken);

        return botanicalPlants.ConvertAll(plant => CreateItem(
            id: $"PlantBotanicalMissing:{plant.Id}",
            category: ResolveCategory.PlantBotanicalMissing,
            trays: traysByPlant.GetValueOrDefault(plant.Id, []),
            plantId: plant.Id,
            plantName: FormatPlantName(plant.CommonName, plant.Variety),
            botanicalName: plant.BotanicalName,
            hasPhoto: photoSet.Contains(plant.Id),
            suggestedBotanicalName: BotanicalNameEnricher.SuggestFromText(plant, descriptionsByPlant.GetValueOrDefault(plant.Id, []))));
    }

    private static List<ResolveQueueItem> MapXylellaItems(
        List<Plant> xylellaPlants,
        ILookup<Guid, Guid> growingByPlant,
        Dictionary<Guid, List<string>> traysByPlant,
        HashSet<Guid> photoSet) =>
        [.. xylellaPlants
            .Select(plant => (
                Plant: plant,
                Growing: growingByPlant.Contains(plant.Id),
                HighRisk: XylellaHostRules.IsHighRiskHost(plant.BotanicalName, plant.CommonName)))
            .OrderByDescending(row => row.Growing)
            .ThenByDescending(row => row.HighRisk)
            .ThenBy(row => row.Plant.CommonName, StringComparer.OrdinalIgnoreCase)
            .ThenBy(row => row.Plant.Variety, StringComparer.OrdinalIgnoreCase)
            .Select(row => CreateItem(
                id: $"PlantXylellaUnchecked:{row.Plant.Id}",
                category: ResolveCategory.PlantXylellaUnchecked,
                trays: traysByPlant.GetValueOrDefault(row.Plant.Id, []),
                plantId: row.Plant.Id,
                plantName: FormatPlantName(row.Plant.CommonName, row.Plant.Variety),
                botanicalName: row.Plant.BotanicalName,
                hasPhoto: photoSet.Contains(row.Plant.Id),
                xylellaHighRisk: row.HighRisk))];

    private static async Task<Dictionary<Guid, List<string>>> LoadTraysByPlantAsync(
        Guid[] plantIds,
        QueueContext context,
        ILookup<Guid, Guid> growingByPlant,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var relevantBatchIds = plantIds.SelectMany(id => growingByPlant[id]).ToHashSet();
        var containerIds = context.LiveStock
            .Where(row => relevantBatchIds.Contains(row.BatchId))
            .Select(row => row.ContainerId)
            .Distinct()
            .ToList();
        var labels = await LoadContainerLabelsAsync(containerIds, db, cancellationToken);

        return plantIds.ToDictionary(
            id => id,
            id => growingByPlant[id]
                .SelectMany(batchId => BatchTrays(batchId, context.LiveStock, labels))
                .Distinct(StringComparer.Ordinal)
                .Order(StringComparer.Ordinal)
                .ToList());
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
                        || (!plant.HideSpeciesPhoto && db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null))))
                .ToDictionaryAsync(plant => plant.Id, cancellationToken);

    private static async Task<Dictionary<Guid, DateTimeOffset>> LoadStartedAtAsync(
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (batchIds.Length == 0)
        {
            return [];
        }

        var unknownStart = await ProductionEndpoints.BatchesWithUnknownStartDateAsync(batchIds, db, cancellationToken);
        var map = await db.EventLines.AsNoTracking()
            .Where(line => batchIds.Contains(line.BatchId) && !db.Events.Any(correction => correction.CorrectsEventId == line.EventId))
            .Join(db.Events.AsNoTracking(), line => line.EventId, ev => ev.Id, (line, ev) => new { line.BatchId, OccurredAt = line.EffectiveAt ?? ev.OccurredAt })
            .GroupBy(row => row.BatchId)
            .Select(group => new { BatchId = group.Key, FirstAt = group.Min(row => row.OccurredAt) })
            .ToDictionaryAsync(row => row.BatchId, row => row.FirstAt, cancellationToken);
        foreach (var id in unknownStart)
        {
            map.Remove(id);
        }

        return map;
    }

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
            SownMeasure.About when sown.SownAmount is { } amount => ServerText.PluralDecimal(AppLanguage.Current, "resolve.aboutSeeds", amount, "0.###"),
            SownMeasure.Grams when sown.SownAmount is { } grams => $"{AppLanguage.FormatQuantity(grams, AppLanguage.Current, "0.###")} g",
            SownMeasure.Packet => FormatPacketSummary(sown.PacketShare, sown.PacketSays),
            _ => null,
        };
    }

    private static string FormatPacketSummary(PacketShare? share, string? packetSays)
    {
        var baseText = share switch
        {
            PacketShare.Whole => ServerText.Say("resolve.wholePacket"),
            PacketShare.Half => ServerText.Say("resolve.halfPacket"),
            _ => ServerText.Say("resolve.partPacket"),
        };
        return string.IsNullOrWhiteSpace(packetSays) ? baseText : $"{baseText} ({packetSays.Trim()})";
    }

    private static string FormatPlantName(string commonName, string? variety) =>
        string.IsNullOrWhiteSpace(variety) ? commonName : $"{commonName} '{variety}'";
}
