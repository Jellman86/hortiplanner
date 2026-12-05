using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Production.LifecycleModels;

namespace Hortiplanner.Api.Production;

/// <summary>
/// Provenance-first plant lifecycles stitching supplier invoice, seed stock, sowing, growing, losses, costs, sales and
/// UK Plant Passports into one chronological timeline per seed stock lot or standalone batch.
/// </summary>
internal static class LifecycleEndpoints
{
    public static void MapLifecycleEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/lifecycles");
        group.MapGet("/", ListAsync).Produces<List<LifecycleSummary>>();
        group.MapGet("/{kind}/{id:guid}", GetAsync).Produces<LifecycleDetail>();
    }

    private static bool CanSeeCosts(ClaimsPrincipal user) =>
        AccountServices.IsOwner(user) && user.FindFirst(AccountServices.BenchSessionClaim) is null;

    private static async Task<List<LifecycleSummary>> ListAsync(
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        string? q = null,
        string? stage = null,
        bool gapsOnly = false,
        bool includeFinished = false,
        CancellationToken cancellationToken = default)
    {
        var showCosts = CanSeeCosts(user);
        var data = await LoadOverviewDataAsync(db, store, showCosts, cancellationToken);
        var summaries = BuildAllSummaries(data, showCosts);

        return FilterSummaries(summaries, q, stage, gapsOnly, includeFinished)
            .OrderByDescending(item => item.LatestActivityAt)
            .ThenBy(item => item.Title, StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    private static async Task<IResult> GetAsync(
        string kind,
        Guid id,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var showCosts = CanSeeCosts(user);
        var normalizedKind = kind.Trim().ToLowerInvariant();
        if (!string.Equals(normalizedKind, "seed-stock", StringComparison.Ordinal)
            && !string.Equals(normalizedKind, "batch", StringComparison.Ordinal))
        {
            return TypedResults.BadRequest();
        }

        Guid? seedStockId = null;
        Guid? focusedBatchId = null;
        if (string.Equals(normalizedKind, "seed-stock", StringComparison.Ordinal))
        {
            seedStockId = id;
        }
        else
        {
            var batch = await db.Batches.AsNoTracking().FirstOrDefaultAsync(row => row.Id == id, cancellationToken);
            if (batch is null)
            {
                return TypedResults.NotFound();
            }

            focusedBatchId = batch.Id;
            seedStockId = batch.SeedStockId;
        }

        var detail = seedStockId is { } stockId
            ? await BuildSeedStockDetailAsync(stockId, focusedBatchId, showCosts, db, store, cancellationToken)
            : await BuildBatchDetailAsync(id, showCosts, db, store, cancellationToken);

        return detail is null ? TypedResults.NotFound() : TypedResults.Ok(detail);
    }

    private static async Task<OverviewData> LoadOverviewDataAsync(
        HortiplannerDbContext db,
        EventStore store,
        bool showCosts,
        CancellationToken cancellationToken)
    {
        var stockRows = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        var shapedStock = await SeedStockReads.ShapeAsync(stockRows, db, showCosts, cancellationToken);
        var batches = await db.Batches.AsNoTracking().ToListAsync(cancellationToken);

        var plantIds = batches.Select(b => b.PlantId)
            .Concat(shapedStock.Select(s => s.PlantId).OfType<Guid>())
            .Distinct()
            .ToArray();
        var plants = await LoadPlantsAsync(plantIds, db, cancellationToken);
        var suppliers = await db.Suppliers.AsNoTracking().ToDictionaryAsync(s => s.Id, s => s.Name, cancellationToken);

        var purchaseLineIds = batches.Select(b => b.PurchaseLineId).OfType<Guid>()
            .Concat(stockRows.Select(s => s.PurchaseLineId).OfType<Guid>())
            .Distinct()
            .ToArray();
        var purchaseLines = await LoadPurchaseLinesAsync(purchaseLineIds, db, cancellationToken);

        var stock = await store.GetStockAsync(cancellationToken);
        var stockByBatch = stock.GroupBy(row => row.BatchId).ToDictionary(g => g.Key, g => g.ToList());
        var containerIds = stock.Select(row => row.ContainerId).Distinct().ToList();
        var containerLabels = await db.Containers.AsNoTracking()
            .Where(c => containerIds.Contains(c.Id))
            .ToDictionaryAsync(c => c.Id, c => c.LabelCode, cancellationToken);
        var stages = containerIds.Count == 0
            ? []
            : await ProductionEndpoints.FindStagesAsync(containerIds, db, cancellationToken);

        var eventsByBatch = await LoadBatchEventSummariesAsync(db, cancellationToken);
        var directCosts = showCosts ? await LoadDirectBatchCostsAsync(db, cancellationToken) : [];
        var issuedPassports = (await db.IssuedPassports.AsNoTracking().Select(p => p.BatchId).Distinct().ToListAsync(cancellationToken)).ToHashSet();

        return new OverviewData(shapedStock, batches, plants, suppliers, purchaseLines, stockByBatch, containerLabels, stages, eventsByBatch, directCosts, issuedPassports);
    }

    private static async Task<Dictionary<Guid, PlantInfo>> LoadPlantsAsync(Guid[] plantIds, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        plantIds.Length == 0
            ? []
            : await db.Plants.AsNoTracking()
                .Where(p => plantIds.Contains(p.Id))
                .ToDictionaryAsync(
                    p => p.Id,
                    p => new PlantInfo(
                        p.Id,
                        p.CommonName,
                        p.Variety,
                        p.BotanicalName,
                        db.PlantPhotos.Any(photo => photo.PlantId == p.Id) || db.Species.Any(species => species.Id == p.SpeciesId && species.PhotoUrl != null)),
                    cancellationToken);

    private static async Task<Dictionary<Guid, PurchaseInfo>> LoadPurchaseLinesAsync(Guid[] lineIds, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        lineIds.Length == 0
            ? []
            : await db.PurchaseLines.AsNoTracking()
                .Where(line => lineIds.Contains(line.Id))
                .Join(db.Purchases.AsNoTracking(), line => line.PurchaseId, purchase => purchase.Id, (line, purchase) => new PurchaseInfo(
                    line.Id,
                    purchase.Id,
                    purchase.PurchasedOn,
                    purchase.Reference,
                    line.NetCost,
                    line.Vat))
                .ToDictionaryAsync(info => info.LineId, cancellationToken);

    private static async Task<Dictionary<Guid, BatchEventSummary>> LoadBatchEventSummariesAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var standingLines = await db.EventLines.AsNoTracking()
            .Where(line => !db.Events.Any(c => c.CorrectsEventId == line.EventId))
            .Join(db.Events.AsNoTracking(), line => line.EventId, ev => ev.Id, (line, ev) => new
            {
                line.BatchId,
                ev.Type,
                line.QuantityChange,
                ev.OccurredAt,
            })
            .ToListAsync(cancellationToken);

        return standingLines
            .GroupBy(row => row.BatchId)
            .ToDictionary(
                group => group.Key,
                group => new BatchEventSummary(
                    Germinated: group.Where(r => r.Type == EventType.Germinated && r.QuantityChange > 0).Sum(r => r.QuantityChange),
                    Lost: group.Where(r => r.Type == EventType.Lost && r.QuantityChange < 0).Sum(r => -r.QuantityChange),
                    Sold: group.Where(r => r.Type == EventType.Sold && r.QuantityChange < 0).Sum(r => -r.QuantityChange),
                    FirstAt: group.Min(r => r.OccurredAt),
                    LatestAt: group.Max(r => r.OccurredAt)));
    }

    private static async Task<Dictionary<Guid, decimal>> LoadDirectBatchCostsAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var standing = await BatchCostings.Standing(db.BatchCosts.AsNoTracking())
            .Where(cost => cost.Answer == CostAnswer.Amount && cost.NetCost != null)
            .Select(cost => new { cost.BatchId, Net = cost.NetCost!.Value })
            .ToListAsync(cancellationToken);

        return standing.GroupBy(row => row.BatchId).ToDictionary(g => g.Key, g => g.Sum(r => r.Net));
    }

    private static List<LifecycleSummary> BuildAllSummaries(OverviewData data, bool showCosts)
    {
        var batchesByStock = data.Batches
            .Where(b => b.SeedStockId is not null)
            .GroupBy(b => b.SeedStockId!.Value)
            .ToDictionary(g => g.Key, g => g.ToList());

        var result = new List<LifecycleSummary>();
        foreach (var stock in data.SeedStocks)
        {
            var linkedBatches = batchesByStock.GetValueOrDefault(stock.Id) ?? [];
            result.Add(BuildSeedStockSummary(stock, linkedBatches, data, showCosts));
        }

        foreach (var batch in data.Batches.Where(b => b.SeedStockId is null))
        {
            result.Add(BuildBatchSummary(batch, data, showCosts));
        }

        return result;
    }

    private static LifecycleSummary BuildSeedStockSummary(
        SeedStockReads.SeedStockResponse stock,
        List<Batch> batches,
        OverviewData data,
        bool showCosts)
    {
        var plant = stock.PlantId is { } pid ? data.Plants.GetValueOrDefault(pid) : null;
        var purchase = stock.PurchaseLineId is { } lid ? data.PurchaseLines.GetValueOrDefault(lid) : null;
        var metrics = ComputeBatchGroupMetrics(batches, data);
        var stage = ResolveStage(stock.RemainingAmount > 0 && batches.Count == 0, batches.Count > 0, metrics);
        var gapReason = ResolveSeedStockGap(stock, purchase);
        var totalCost = showCosts ? ComputeSeedLifecycleCost(stock, purchase, batches, data) : null;
        var unitCost = ComputeUnitCost(showCosts, totalCost, metrics.GrowingNow + metrics.SoldTotal);
        var startedAt = purchase is not null ? new DateTimeOffset(purchase.PurchasedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero) : stock.CreatedAt;
        var latestAt = metrics.LatestAt is { } latest && latest > stock.CreatedAt ? latest : stock.CreatedAt;

        return new LifecycleSummary(
            "seed-stock",
            stock.Id,
            plant?.CommonName ?? stock.Description,
            plant?.Variety,
            plant?.BotanicalName,
            stock.PlantId,
            plant?.HasPhoto ?? false,
            stage,
            BatchSource.SeedLot,
            stock.SupplierId,
            stock.SupplierName,
            showCosts ? purchase?.PurchaseId ?? stock.PurchaseId : null,
            showCosts ? purchase?.Reference : null,
            purchase?.PurchasedOn ?? stock.AcquiredOn,
            stock.SourceReference,
            stock.OriginCountry,
            stock.SowBy,
            stock.PurchaseLineId is not null || purchase is not null,
            gapReason is not null,
            gapReason,
            gapReason is null && !string.IsNullOrWhiteSpace(stock.OriginCountry) && stock.PlantId is not null,
            stock.InitialAmount,
            stock.RemainingAmount,
            stock.Unit.ToString(),
            stock.SeedsPerPacket,
            batches.Count,
            metrics.ContainerCount,
            metrics.GrowingNow,
            metrics.GerminatedTotal,
            metrics.LostTotal,
            metrics.SoldTotal,
            metrics.AnyNotCounted,
            totalCost,
            unitCost,
            batches.Select(b => b.TraceabilityCode).OrderBy(c => c, StringComparer.Ordinal).ToList(),
            metrics.ContainerLabels,
            startedAt,
            latestAt);
    }

    private static LifecycleSummary BuildBatchSummary(Batch batch, OverviewData data, bool showCosts)
    {
        var plant = data.Plants.GetValueOrDefault(batch.PlantId);
        var purchase = batch.PurchaseLineId is { } lid ? data.PurchaseLines.GetValueOrDefault(lid) : null;
        var supplierName = batch.SupplierId is { } sid ? data.Suppliers.GetValueOrDefault(sid) : null;
        var metrics = ComputeBatchGroupMetrics([batch], data);
        var stage = ResolveStage(false, true, metrics);
        var gapReason = ResolveBatchGap(batch, purchase);
        var totalCost = ComputeBatchLifecycleCost(showCosts, purchase, data.DirectCostsByBatch.GetValueOrDefault(batch.Id));
        var unitCost = ComputeUnitCost(showCosts, totalCost, metrics.GrowingNow + metrics.SoldTotal);

        return new LifecycleSummary(
            "batch",
            batch.Id,
            plant?.CommonName ?? batch.TraceabilityCode,
            plant?.Variety,
            plant?.BotanicalName,
            batch.PlantId,
            plant?.HasPhoto ?? false,
            stage,
            batch.Source,
            batch.SupplierId,
            supplierName,
            showCosts ? purchase?.PurchaseId : null,
            showCosts ? purchase?.Reference : null,
            purchase?.PurchasedOn,
            batch.SourceReference,
            batch.OriginCountry,
            batch.SowBy,
            batch.PurchaseLineId is not null,
            gapReason is not null,
            gapReason,
            gapReason is null && !string.IsNullOrWhiteSpace(batch.OriginCountry),
            null,
            null,
            null,
            null,
            1,
            metrics.ContainerCount,
            metrics.GrowingNow,
            metrics.GerminatedTotal,
            metrics.LostTotal,
            metrics.SoldTotal,
            metrics.AnyNotCounted,
            totalCost,
            unitCost,
            [batch.TraceabilityCode],
            metrics.ContainerLabels,
            metrics.FirstAt ?? batch.CreatedAt,
            metrics.LatestAt ?? batch.CreatedAt);
    }

    private static decimal? ComputeBatchLifecycleCost(bool showCosts, PurchaseInfo? purchase, decimal direct)
    {
        if (!showCosts)
        {
            return null;
        }

        var sum = (purchase?.NetCost ?? 0m) + direct;
        return sum > 0 ? sum : null;
    }

    private static decimal? ComputeUnitCost(bool showCosts, decimal? totalCost, int plantCount) =>
        showCosts && totalCost is > 0 && plantCount > 0
            ? (decimal?)decimal.Round(totalCost.Value / plantCount, 2)
            : null;

    private sealed record BatchGroupMetrics(
        int ContainerCount,
        int GrowingNow,
        int GerminatedTotal,
        int LostTotal,
        int SoldTotal,
        bool AnyNotCounted,
        bool AnyReady,
        bool AnyGrowing,
        bool AnyGerminated,
        List<string> ContainerLabels,
        DateTimeOffset? FirstAt,
        DateTimeOffset? LatestAt);

    private static BatchGroupMetrics ComputeBatchGroupMetrics(List<Batch> batches, OverviewData data)
    {
        var stockRows = batches.SelectMany(b => data.StockByBatch.GetValueOrDefault(b.Id) ?? []).ToList();
        var containerIds = stockRows.Select(r => r.ContainerId).Distinct().ToList();
        var labels = containerIds.Select(cid => data.ContainerLabels.GetValueOrDefault(cid)).OfType<string>().OrderBy(l => l, StringComparer.Ordinal).ToList();
        var stages = containerIds.Select(cid => data.StagesByContainer.GetValueOrDefault(cid)?.Stage).OfType<ProductionStage>().ToList();
        var summaries = batches.Select(b => data.EventsByBatch.GetValueOrDefault(b.Id)).OfType<BatchEventSummary>().ToList();
        var firstAt = summaries.Select(s => s.FirstAt).OfType<DateTimeOffset>().OrderBy(d => d).FirstOrDefault();
        var latestAt = summaries.Select(s => s.LatestAt).OfType<DateTimeOffset>().OrderByDescending(d => d).FirstOrDefault();

        return new BatchGroupMetrics(
            containerIds.Count,
            stockRows.Sum(r => r.Quantity),
            summaries.Sum(s => s.Germinated),
            summaries.Sum(s => s.Lost),
            summaries.Sum(s => s.Sold),
            stockRows.Any(r => r.NotCounted),
            stages.Contains(ProductionStage.Ready),
            stages.Any(s => s is ProductionStage.PrickedOut or ProductionStage.PottedOn or ProductionStage.BoughtIn or ProductionStage.Cuttings),
            stages.Contains(ProductionStage.Germinated),
            labels,
            firstAt == default ? null : firstAt,
            latestAt == default ? null : latestAt);
    }

    private static LifecycleStage ResolveStage(bool hasSeedRemaining, bool hasBatches, BatchGroupMetrics metrics)
    {
        if (hasSeedRemaining && !hasBatches) return LifecycleStage.SeedStore;
        if (metrics.GrowingNow == 0 && !metrics.AnyNotCounted) return metrics.SoldTotal > 0 ? LifecycleStage.Sold : LifecycleStage.SeedStore;
        if (metrics.AnyReady) return LifecycleStage.Ready;
        if (metrics.AnyGrowing) return LifecycleStage.Growing;
        if (metrics.AnyGerminated || metrics.GerminatedTotal > 0) return LifecycleStage.Germinated;
        return LifecycleStage.Sown;
    }

    private static string? ResolveSeedStockGap(SeedStockReads.SeedStockResponse stock, PurchaseInfo? purchase)
    {
        if (stock.PlantId is null) return "MissingPlant";
        if (purchase is null && stock.PurchaseLineId is null && stock.SupplierId is not null) return "MissingInvoice";
        return string.IsNullOrWhiteSpace(stock.OriginCountry) ? "MissingOrigin" : null;
    }

    private static string? ResolveBatchGap(Batch batch, PurchaseInfo? purchase)
    {
        if (batch.Source is BatchSource.SeedLot or BatchSource.BoughtIn && batch.PurchaseLineId is null && purchase is null) return "MissingInvoice";
        return string.IsNullOrWhiteSpace(batch.OriginCountry) ? "MissingOrigin" : null;
    }

    private static decimal? ComputeSeedLifecycleCost(
        SeedStockReads.SeedStockResponse stock,
        PurchaseInfo? purchase,
        List<Batch> batches,
        OverviewData data)
    {
        var total = (purchase?.NetCost ?? stock.NetCost ?? 0m) + batches.Sum(b => data.DirectCostsByBatch.GetValueOrDefault(b.Id));
        return total > 0 ? total : null;
    }

    private static IEnumerable<LifecycleSummary> FilterSummaries(
        List<LifecycleSummary> items,
        string? q,
        string? stage,
        bool gapsOnly,
        bool includeFinished)
    {
        IEnumerable<LifecycleSummary> query = items;

        if (!includeFinished && !string.Equals(stage, "sold", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(item => item.GrowingNow > 0 || item.NotCounted || item.SeedRemainingAmount is > 0 || item.Stage != LifecycleStage.Sold);
        }

        if (gapsOnly) query = query.Where(item => item.HasProvenanceGap);

        if (!string.IsNullOrWhiteSpace(stage) && !string.Equals(stage, "all", StringComparison.OrdinalIgnoreCase))
        {
            query = stage.Trim().ToLowerInvariant() switch
            {
                "seed" or "seedstore" or "seed-store" => query.Where(i => i.Stage == LifecycleStage.SeedStore || i.SeedRemainingAmount is > 0),
                "sown" => query.Where(i => i.Stage == LifecycleStage.Sown),
                "germinated" => query.Where(i => i.Stage == LifecycleStage.Germinated),
                "growing" => query.Where(i => i.Stage == LifecycleStage.Growing),
                "ready" => query.Where(i => i.Stage == LifecycleStage.Ready),
                "sold" => query.Where(i => i.SoldTotal > 0 || i.Stage == LifecycleStage.Sold),
                _ => query,
            };
        }

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            query = query.Where(item => MatchesQuery(item, term));
        }

        return query;
    }

    private static bool MatchesQuery(LifecycleSummary item, string term) =>
        Contains(item.Title, term)
        || Contains(item.Variety, term)
        || Contains(item.BotanicalName, term)
        || Contains(item.SupplierName, term)
        || Contains(item.PurchaseReference, term)
        || Contains(item.SourceReference, term)
        || item.TraceabilityCodes.Any(code => Contains(code, term))
        || item.ContainerLabels.Any(label => Contains(label, term));

    private static bool Contains(string? text, string term) =>
        text is not null && text.Contains(term, StringComparison.OrdinalIgnoreCase);

    private static async Task<LifecycleDetail?> BuildSeedStockDetailAsync(
        Guid stockId,
        Guid? focusedBatchId,
        bool showCosts,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var stockDetail = await SeedStockReads.GetDetailAsync(stockId, db, showCosts, cancellationToken);
        if (stockDetail is null) return null;

        var data = await LoadOverviewDataAsync(db, store, showCosts, cancellationToken);
        var batches = data.Batches.Where(b => b.SeedStockId == stockId).OrderBy(b => b.CreatedAt).ToList();
        var summary = BuildSeedStockSummary(stockDetail.Item, batches, data, showCosts);
        var (batchDtos, containers) = await BuildDetailBatchesAndContainersAsync(batches, data, db, store, cancellationToken);
        var timeline = await LifecycleTimelineBuilder.BuildAsync(summary, stockDetail, batches, containers, data, showCosts, db, cancellationToken);

        return new LifecycleDetail(summary, focusedBatchId, stockDetail.Item, batchDtos, containers, timeline);
    }

    private static async Task<LifecycleDetail?> BuildBatchDetailAsync(
        Guid batchId,
        bool showCosts,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var data = await LoadOverviewDataAsync(db, store, showCosts, cancellationToken);
        var batch = data.Batches.Find(b => b.Id == batchId);
        if (batch is null) return null;

        var summary = BuildBatchSummary(batch, data, showCosts);
        var (batchDtos, containers) = await BuildDetailBatchesAndContainersAsync([batch], data, db, store, cancellationToken);
        var timeline = await LifecycleTimelineBuilder.BuildAsync(summary, null, [batch], containers, data, showCosts, db, cancellationToken);

        return new LifecycleDetail(summary, batch.Id, null, batchDtos, containers, timeline);
    }

    private static async Task<(List<LifecycleBatch> Batches, List<LifecycleContainer> Containers)> BuildDetailBatchesAndContainersAsync(
        List<Batch> batches,
        OverviewData data,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var stockRows = batches.SelectMany(b => data.StockByBatch.GetValueOrDefault(b.Id) ?? []).ToList();
        var containerIds = stockRows.Select(r => r.ContainerId).Distinct().ToList();
        var containersById = containerIds.Count == 0
            ? []
            : await db.Containers.AsNoTracking().Where(c => containerIds.Contains(c.Id)).ToDictionaryAsync(c => c.Id, cancellationToken);
        var placements = containerIds.Count == 0 ? [] : await store.GetPlacementsAsync(containerIds, cancellationToken);
        var places = await PlacePaths.LoadAsync(db, cancellationToken);
        var potSizes = await db.PotSizes.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.Name, cancellationToken);
        var batchById = batches.ToDictionary(b => b.Id);

        var containerDtos = stockRows
            .Where(r => containersById.ContainsKey(r.ContainerId))
            .Select(row => MapContainer(row, containersById[row.ContainerId], batchById[row.BatchId], placements.GetValueOrDefault(row.ContainerId), data.StagesByContainer.GetValueOrDefault(row.ContainerId), places, potSizes))
            .OrderBy(c => c.LabelCode, StringComparer.Ordinal)
            .ToList();

        var batchDtos = batches.ConvertAll(batch => MapBatch(batch, data));
        return (batchDtos, containerDtos);
    }

    private static LifecycleContainer MapContainer(
        ContainerStock row,
        Container container,
        Batch batch,
        ContainerPlacement? placement,
        ProductionEndpoints.StageReached? stage,
        Dictionary<Guid, string> places,
        Dictionary<Guid, string> potSizes) => new(
            row.ContainerId,
            container.LabelCode,
            container.Kind,
            row.BatchId,
            batch.TraceabilityCode,
            row.Quantity,
            row.NotCounted,
            stage?.Stage,
            placement?.LocationId,
            placement?.LocationId is { } lid ? places.GetValueOrDefault(lid) : null,
            placement?.PotSizeId,
            placement?.PotSizeId is { } pid ? potSizes.GetValueOrDefault(pid) : null);

    private static LifecycleBatch MapBatch(Batch batch, OverviewData data)
    {
        var plant = data.Plants.GetValueOrDefault(batch.PlantId);
        var ev = data.EventsByBatch.GetValueOrDefault(batch.Id);
        var growing = (data.StockByBatch.GetValueOrDefault(batch.Id) ?? []).Sum(r => r.Quantity);
        var name = plant is null ? batch.TraceabilityCode
            : string.IsNullOrWhiteSpace(plant.Variety) ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'";
        return new LifecycleBatch(
            batch.Id,
            batch.TraceabilityCode,
            batch.PlantId,
            name,
            batch.Source,
            ev?.FirstAt ?? batch.CreatedAt,
            batch.SeedStockUsed,
            batch.OriginCountry,
            batch.SourceReference,
            batch.SowBy,
            batch.SupplierId,
            batch.SupplierId is { } sid ? data.Suppliers.GetValueOrDefault(sid) : null,
            batch.PurchaseLineId is not null,
            growing,
            ev?.Lost ?? 0,
            ev?.Sold ?? 0);
    }
}
