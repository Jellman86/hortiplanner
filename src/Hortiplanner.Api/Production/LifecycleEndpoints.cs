using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Settings;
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

    private static Guid? TryUserId(ClaimsPrincipal user) =>
        Guid.TryParse(user.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    internal static Task<List<LifecycleSummary>> ListAsync(
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        string? q = null,
        string? stage = null,
        bool gapsOnly = false,
        bool includeFinished = false,
        CancellationToken cancellationToken = default) =>
        ListForAsync(CanSeeCosts(user), db, store, clock, q, stage, gapsOnly, includeFinished, cancellationToken);

    internal static async Task<List<LifecycleSummary>> ListForAsync(
        bool showCosts,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        string? q = null,
        string? stage = null,
        bool gapsOnly = false,
        bool includeFinished = false,
        CancellationToken cancellationToken = default)
    {
        var activeOnly = !includeFinished && !string.Equals(stage, "sold", StringComparison.OrdinalIgnoreCase);
        var data = await LoadDataAsync(null, null, showCosts, db, store, clock, cancellationToken, activeOnly);
        var summaries = BuildAllSummaries(data, showCosts);

        return FilterSummaries(summaries, q, stage, gapsOnly, includeFinished)
            .OrderByDescending(item => item.LatestActivityAt)
            .ThenBy(item => item.Title, StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    internal static Task<(bool InvalidKind, LifecycleDetail? Detail)> GetDetailAsync(
        string kind,
        Guid id,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken,
        string lang = AppLanguage.English) =>
        GetDetailForAsync(kind, id, CanSeeCosts(user), TryUserId(user), db, store, clock, cancellationToken, lang);

    internal static async Task<(bool InvalidKind, LifecycleDetail? Detail)> GetDetailForAsync(
        string kind,
        Guid id,
        bool showCosts,
        Guid? currentUserId,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken,
        string lang = AppLanguage.English)
    {
        var normalizedKind = kind.Trim().ToLowerInvariant();
        if (!string.Equals(normalizedKind, "seed-stock", StringComparison.Ordinal)
            && !string.Equals(normalizedKind, "batch", StringComparison.Ordinal))
        {
            return (true, null);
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
                return (false, null);
            }

            focusedBatchId = batch.Id;
            seedStockId = batch.SeedStockId;
        }

        var detail = seedStockId is { } stockId
            ? await BuildSeedStockDetailAsync(stockId, focusedBatchId, showCosts, currentUserId, db, store, clock, lang, cancellationToken)
            : await BuildBatchDetailAsync(id, showCosts, currentUserId, db, store, clock, lang, cancellationToken);

        return (false, detail);
    }

    private static async Task<IResult> GetAsync(
        string kind,
        Guid id,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var (invalidKind, detail) = await GetDetailAsync(kind, id, user, db, store, clock, cancellationToken, AppLanguage.Resolve(http));
        if (invalidKind)
        {
            return TypedResults.BadRequest();
        }

        return detail is null ? TypedResults.NotFound() : TypedResults.Ok(detail);
    }

    private static async Task<OverviewData> LoadDataAsync(
        Guid? onlyStockId,
        Guid? onlyBatchId,
        bool showCosts,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken,
        bool activeOnly = false)
    {
        var (stockRows, shapedStock, batches) = await LoadScopedEntitiesAsync(onlyStockId, onlyBatchId, showCosts, db, cancellationToken);
        var stock = await LoadScopedStockAsync(onlyStockId, onlyBatchId, batches, store, cancellationToken);
        if (onlyStockId is null && onlyBatchId is null && activeOnly)
        {
            (stockRows, shapedStock, batches) = FilterActiveEntities(stockRows, shapedStock, batches, stock);
        }

        var batchIds = batches.Select(b => b.Id).ToArray();
        var plantIds = batches.Select(b => b.PlantId).Concat(shapedStock.Select(s => s.PlantId).OfType<Guid>()).Distinct().ToArray();
        var supplierIds = batches.Select(b => b.SupplierId).OfType<Guid>().Concat(stockRows.Select(s => s.SupplierId).OfType<Guid>()).Distinct().ToArray();
        var purchaseLineIds = batches.Select(b => b.PurchaseLineId).OfType<Guid>().Concat(stockRows.Select(s => s.PurchaseLineId).OfType<Guid>()).Distinct().ToArray();

        var plants = await LoadPlantsAsync(plantIds, db, cancellationToken);
        var suppliers = supplierIds.Length == 0
            ? []
            : await db.Suppliers.AsNoTracking().Where(s => supplierIds.Contains(s.Id)).ToDictionaryAsync(s => s.Id, s => s.Name, cancellationToken);
        var purchaseLines = await LoadPurchaseLinesAsync(purchaseLineIds, db, cancellationToken);

        var stockByBatch = stock.GroupBy(row => row.BatchId).ToDictionary(g => g.Key, g => g.ToList());
        var containerIds = stock.Select(row => row.ContainerId).Distinct().ToList();
        var containerLabels = containerIds.Count == 0
            ? []
            : await db.Containers.AsNoTracking().Where(c => containerIds.Contains(c.Id)).ToDictionaryAsync(c => c.Id, c => c.LabelCode, cancellationToken);
        var stages = containerIds.Count == 0 ? [] : await ProductionEndpoints.FindStagesAsync(containerIds, db, cancellationToken);
        var (eventsByBatch, activeBatchIds) = await LoadBatchEventSummariesAsync(batchIds, db, cancellationToken);
        var stockIds = stockRows.Select(s => s.Id).ToArray();
        var latestSeedAdjustmentAt = stockIds.Length == 0
            ? []
            : await db.SeedStockAdjustments.AsNoTracking()
                .Where(a => stockIds.Contains(a.SeedStockId))
                .GroupBy(a => a.SeedStockId)
                .Select(g => new { StockId = g.Key, Latest = g.Max(a => a.RecordedAt) })
                .ToDictionaryAsync(x => x.StockId, x => x.Latest, cancellationToken);
        var (answeredBatchIds, answeredSeedStockIds, heldBatchPassportIds) = await LoadProvenanceSetsAsync(stockIds, batchIds, db, cancellationToken);
        var costings = showCosts && batchIds.Length > 0 ? await BatchCostings.LoadAsync(batchIds, db, clock, cancellationToken) : null;
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var placesMapEnabled = await db.IsOnAsync(NurseryFeature.PlacesMap, cancellationToken);
        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        var heldRoots = holds.SelectMany(hold => hold.BatchIds).Distinct().ToArray();
        var heldBatchIds = heldRoots.Length == 0
            ? []
            : (await BatchAncestry.DescendantIds(db, heldRoots).ToListAsync(cancellationToken)).ToHashSet();
        var placements = containerIds.Count == 0 ? [] : await store.GetPlacementsAsync(containerIds, cancellationToken);
        var locationByContainer = placements
            .Where(pair => pair.Value.LocationId is not null)
            .ToDictionary(pair => pair.Key, pair => pair.Value.LocationId!.Value);
        var placeMedia = locationByContainer.Count == 0 ? null : await LifecycleTimelineBuilder.LocationMediaResolver.LoadAsync(placesMapEnabled, db, cancellationToken);

        return new OverviewData(
            shapedStock, batches, plants, suppliers, purchaseLines, stockByBatch, containerLabels, stages, eventsByBatch, costings,
            settings.VatRegistered, PassportEndpoints.PartB(settings.RegistrationNumber) is not null,
            holds.Select(h => h.ContainerId).ToHashSet(), heldBatchIds, activeBatchIds,
            answeredBatchIds, answeredSeedStockIds, heldBatchPassportIds, latestSeedAdjustmentAt, placesMapEnabled,
            locationByContainer, placeMedia, !settings.FeaturesOff.Contains(NurseryFeature.Passports));
    }

    internal static async Task<(HashSet<Guid> AnsweredBatches, HashSet<Guid> AnsweredStocks, HashSet<Guid> HeldBatchPassports)> LoadProvenanceSetsAsync(
        Guid[] stockIds,
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        // Only "it cost nothing" or "nobody knows" says the seed had no supplier invoice. A price typed from a packet
        // says what it cost, not where it came from, so a missing supplier or invoice is still flagged.
        var answeredBatchIds = batchIds.Length == 0
            ? []
            : (await BatchCostings.Standing(db.BatchCosts.AsNoTracking())
                .Where(cost => batchIds.Contains(cost.BatchId) && cost.Kind == CostKind.Material && (cost.Answer == CostAnswer.Free || cost.Answer == CostAnswer.NotKnown))
                .Select(cost => cost.BatchId)
                .Distinct()
                .ToListAsync(cancellationToken)).ToHashSet();

        var answeredSeedStockIds = stockIds.Length == 0
            ? []
            : (await SeedStockAccounting.StandingCosts(db.SeedStockCosts.AsNoTracking())
                .Where(cost => stockIds.Contains(cost.SeedStockId) && (cost.Answer == CostAnswer.Free || cost.Answer == CostAnswer.NotKnown))
                .Select(cost => cost.SeedStockId)
                .Distinct()
                .ToListAsync(cancellationToken)).ToHashSet();

        var heldBatchPassportIds = batchIds.Length == 0
            ? []
            : (await db.Set<ReceivedPassport>().AsNoTracking()
                .Where(p => p.BatchId != null && batchIds.Contains(p.BatchId.Value) && p.Status != ReceivedPassportStatus.NoLongerValid)
                .Select(p => p.BatchId!.Value)
                .Distinct()
                .ToListAsync(cancellationToken)).ToHashSet();

        return (answeredBatchIds, answeredSeedStockIds, heldBatchPassportIds);
    }

    private static Task<List<ContainerStock>> LoadScopedStockAsync(
        Guid? onlyStockId,
        Guid? onlyBatchId,
        List<Batch> batches,
        EventStore store,
        CancellationToken cancellationToken)
    {
        if (batches.Count == 0)
        {
            return Task.FromResult<List<ContainerStock>>([]);
        }

        return onlyStockId is not null || onlyBatchId is not null
            ? store.GetStockForBatchesAsync(batches.Select(b => b.Id).ToArray(), cancellationToken)
            : store.GetStockAsync(cancellationToken);
    }

    private static (List<SeedStock> StockRows, List<SeedStockReads.SeedStockResponse> Shaped, List<Batch> Batches) FilterActiveEntities(
        List<SeedStock> stockRows,
        List<SeedStockReads.SeedStockResponse> shapedStock,
        List<Batch> batches,
        List<ContainerStock> liveStock)
    {
        var liveBatchIds = liveStock.Select(row => row.BatchId).ToHashSet();
        var stockIdsWithLiveBatches = batches
            .Where(b => b.SeedStockId is not null && liveBatchIds.Contains(b.Id))
            .Select(b => b.SeedStockId!.Value)
            .ToHashSet();
        var activeStockIds = shapedStock
            .Where(s =>
                ((s.RemainingAmount > 0 || s.RemainingUncertain)
                    && s.Status is not (SeedStockAccounting.SeedStockStatus.UsedUp or SeedStockAccounting.SeedStockStatus.Discarded))
                || stockIdsWithLiveBatches.Contains(s.Id))
            .Select(s => s.Id)
            .ToHashSet();

        return (
            stockRows.Where(s => activeStockIds.Contains(s.Id)).ToList(),
            shapedStock.Where(s => activeStockIds.Contains(s.Id)).ToList(),
            batches
                .Where(b => (b.SeedStockId is { } sid && activeStockIds.Contains(sid))
                    || (b.SeedStockId is null && liveBatchIds.Contains(b.Id)))
                .ToList());
    }

    private static async Task<(List<SeedStock> StockRows, List<SeedStockReads.SeedStockResponse> Shaped, List<Batch> Batches)> LoadScopedEntitiesAsync(
        Guid? onlyStockId,
        Guid? onlyBatchId,
        bool showCosts,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var stockRows = onlyBatchId is not null
            ? []
            : onlyStockId is { } sid
                ? await db.SeedStock.AsNoTracking().Where(s => s.Id == sid).ToListAsync(cancellationToken)
                : await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        var shapedStock = await SeedStockReads.ShapeAsync(stockRows, db, showCosts, cancellationToken);

        var batches = onlyStockId is { } stockFilter
            ? await db.Batches.AsNoTracking().Where(b => b.SeedStockId == stockFilter).ToListAsync(cancellationToken)
            : onlyBatchId is { } batchFilter
                ? await db.Batches.AsNoTracking().Where(b => b.Id == batchFilter).ToListAsync(cancellationToken)
                : await db.Batches.AsNoTracking().ToListAsync(cancellationToken);

        return (stockRows, shapedStock, batches);
    }

    private static async Task<Dictionary<Guid, PlantInfo>> LoadPlantsAsync(Guid[] plantIds, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        plantIds.Length == 0
            ? []
            : await db.Plants.AsNoTracking()
                .Where(p => plantIds.Contains(p.Id))
                .Select(p => new PlantInfo(
                    p.Id,
                    p.CommonName,
                    p.Variety,
                    p.BotanicalName,
                    db.PlantPhotos.Any(photo => photo.PlantId == p.Id)
                        || (!p.HideSpeciesPhoto && db.Species.Any(species => species.Id == p.SpeciesId && species.PhotoUrl != null)),
                    p.ArchivedAt != null))
                .ToDictionaryAsync(info => info.Id, cancellationToken);

    internal static async Task<Dictionary<Guid, PurchaseInfo>> LoadPurchaseLinesAsync(Guid[] lineIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (lineIds.Length == 0)
        {
            return [];
        }

        var rows = await db.PurchaseLines.AsNoTracking()
            .Where(line => lineIds.Contains(line.Id))
            .Join(db.Purchases.AsNoTracking(), line => line.PurchaseId, purchase => purchase.Id, (line, purchase) => new
            {
                LineId = line.Id,
                PurchaseId = purchase.Id,
                purchase.PurchasedOn,
                purchase.Reference,
                line.NetCost,
                line.Vat,
                line.Quantity,
                IsVoided = purchase.VoidedAt != null,
                purchase.ReplacesPurchaseId,
            })
            .ToListAsync(cancellationToken);

        var chainRefs = await LoadReplacedPurchaseReferencesAsync(rows.Select(r => r.ReplacesPurchaseId).OfType<Guid>().Distinct().ToArray(), db, cancellationToken);
        var purchaseIds = rows.Select(r => r.PurchaseId).Distinct().ToArray();
        var receiptRows = purchaseIds.Length == 0
            ? []
            : await db.PurchaseReceipts.AsNoTracking()
                .Where(receipt => purchaseIds.Contains(receipt.PurchaseId) && receipt.RemovedAt == null)
                .OrderBy(receipt => receipt.Id)
                .Select(receipt => new { receipt.PurchaseId, receipt.Id })
                .ToListAsync(cancellationToken);
        var firstReceipts = receiptRows
            .GroupBy(receipt => receipt.PurchaseId)
            .ToDictionary(group => group.Key, group => group.First().Id);

        return rows.ToDictionary(
            r => r.LineId,
            r =>
            {
                var refs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                if (!string.IsNullOrWhiteSpace(r.Reference)) refs.Add(r.Reference.Trim());
                var seen = new HashSet<Guid> { r.PurchaseId };
                var prev = r.ReplacesPurchaseId;
                while (prev is { } pid && seen.Add(pid) && chainRefs.TryGetValue(pid, out var node))
                {
                    if (!string.IsNullOrWhiteSpace(node.Reference)) refs.Add(node.Reference.Trim());
                    prev = node.ReplacesPurchaseId;
                }

                return new PurchaseInfo(
                    r.LineId, r.PurchaseId, r.PurchasedOn, r.Reference, r.NetCost, r.Vat, r.IsVoided, refs.ToList(),
                    firstReceipts.TryGetValue(r.PurchaseId, out var receiptId) ? receiptId : null,
                    r.Quantity);
            });
    }

    internal static async Task<IReadOnlyList<string>> LoadPurchaseHistoryReferencesAsync(Guid? purchaseLineId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (purchaseLineId is not { } lineId)
        {
            return [];
        }

        var loaded = await LoadPurchaseLinesAsync([lineId], db, cancellationToken);
        return loaded.TryGetValue(lineId, out var info) ? info.AllReferences : [];
    }

    private static async Task<Dictionary<Guid, (string? Reference, Guid? ReplacesPurchaseId)>> LoadReplacedPurchaseReferencesAsync(
        Guid[] seedIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var result = new Dictionary<Guid, (string? Reference, Guid? ReplacesPurchaseId)>();
        var frontier = seedIds;
        while (frontier.Length > 0)
        {
            var found = await db.Purchases.AsNoTracking()
                .Where(p => frontier.Contains(p.Id))
                .Select(p => new { p.Id, p.Reference, p.ReplacesPurchaseId })
                .ToListAsync(cancellationToken);
            var next = new List<Guid>();
            foreach (var p in found)
            {
                if (result.TryAdd(p.Id, (p.Reference, p.ReplacesPurchaseId))
                    && p.ReplacesPurchaseId is { } prev
                    && !result.ContainsKey(prev))
                {
                    next.Add(prev);
                }
            }

            frontier = next.ToArray();
        }

        return result;
    }

    private sealed record EffectiveLine(Guid BatchId, EventType EffectiveType, int QuantityChange, DateTimeOffset EffectiveAt, bool StartDateUnknown);

    private static async Task<(Dictionary<Guid, BatchEventSummary> Summaries, HashSet<Guid> ActiveBatches)> LoadBatchEventSummariesAsync(
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (batchIds.Length == 0)
        {
            return ([], []);
        }

        var standingLines = await db.EventLines.AsNoTracking()
            .Where(line => batchIds.Contains(line.BatchId) && !db.Events.Any(c => c.CorrectsEventId == line.EventId))
            .Join(db.Events.AsNoTracking(), line => line.EventId, ev => ev.Id, (line, ev) => new
            {
                line.BatchId,
                line.ContainerId,
                ev.Id,
                ev.Type,
                ev.CorrectsEventId,
                line.QuantityChange,
                ev.OccurredAt,
                Payload = ev.Type == EventType.Sown || ev.Type == EventType.CuttingsTaken || ev.Type == EventType.Received ? ev.Payload : null,
            })
            .ToListAsync(cancellationToken);

        var correctedIds = standingLines.Select(l => l.CorrectsEventId).OfType<Guid>().Distinct().ToArray();
        var originals = correctedIds.Length == 0
            ? []
            : await db.Events.AsNoTracking()
                .Where(e => correctedIds.Contains(e.Id))
                .Select(e => new { e.Id, e.Type, e.OccurredAt, e.Payload })
                .ToDictionaryAsync(e => e.Id, cancellationToken);

        var effective = standingLines.Select(row =>
        {
            var orig = row.Type == EventType.Corrected && row.CorrectsEventId is { } cid ? originals.GetValueOrDefault(cid) : null;
            var payload = orig is not null ? orig.Payload : row.Payload;
            return new EffectiveLine(row.BatchId, orig?.Type ?? row.Type, row.QuantityChange, orig?.OccurredAt ?? row.OccurredAt, ProductionEndpoints.IsStartDateUnknown(payload));
        }).ToList();

        var germinatedCounts = await LoadGerminationCountsAsync(
            standingLines.Select(l => l.ContainerId).Distinct().ToArray(),
            batchIds,
            db,
            cancellationToken);

        var activeBatches = effective.Select(row => row.BatchId).ToHashSet();
        var summaries = effective
            .GroupBy(row => row.BatchId)
            .ToDictionary(
                group => group.Key,
                group => new BatchEventSummary(
                    Germinated: germinatedCounts.GetValueOrDefault(group.Key)
                        + group.Where(r => r.EffectiveType == EventType.Germinated && r.QuantityChange > 0).Sum(r => r.QuantityChange),
                    Lost: group.Where(r => r.EffectiveType == EventType.Lost && r.QuantityChange < 0).Sum(r => -r.QuantityChange),
                    Sold: Math.Max(0, group.Where(r => r.EffectiveType == EventType.Sold).Sum(r => -r.QuantityChange)),
                    FirstAt: group.Min(r => r.EffectiveAt),
                    LatestAt: group.Max(r => r.EffectiveAt),
                    SownQuantity: group.Where(r => r.EffectiveType == EventType.Sown && r.QuantityChange > 0).Sum(r => r.QuantityChange),
                    StartDateUnknown: group.Any(r => r.EffectiveType is EventType.Sown or EventType.CuttingsTaken or EventType.Received)
                        && group.Where(r => r.EffectiveType is EventType.Sown or EventType.CuttingsTaken or EventType.Received).All(r => r.StartDateUnknown)));

        await IncludeInputDatesAsync(batchIds, summaries, db, cancellationToken);
        return (summaries, activeBatches);
    }

    private static async Task IncludeInputDatesAsync(Guid[] batchIds, Dictionary<Guid, BatchEventSummary> summaries,
        HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var latestInputs = await db.InputUses.AsNoTracking().Where(u => batchIds.Contains(u.BatchId) && u.UndoneAt == null)
            .GroupBy(u => u.BatchId).Select(g => new { BatchId = g.Key, Latest = g.Max(u => u.UsedAt) }).ToListAsync(cancellationToken);
        foreach (var input in latestInputs)
        {
            if (summaries.TryGetValue(input.BatchId, out var summary) && summary.LatestAt < input.Latest)
            {
                summaries[input.BatchId] = summary with { LatestAt = input.Latest };
            }
        }
    }

    private static async Task<Dictionary<Guid, int>> LoadGerminationCountsAsync(
        Guid[] containerIds,
        Guid[] batchIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (containerIds.Length == 0)
        {
            return [];
        }

        var germPayloads = await db.Events.AsNoTracking()
            .Where(ev => ev.Type == EventType.Germinated
                && ev.ContainerId != null
                && containerIds.Contains(ev.ContainerId.Value)
                && !db.Events.Any(c => c.CorrectsEventId == ev.Id))
            .Select(ev => ev.Payload)
            .ToListAsync(cancellationToken);

        var countEventIds = germPayloads.Select(TryReadCountEventId).OfType<Guid>().Distinct().ToArray();
        if (countEventIds.Length == 0)
        {
            return [];
        }

        var countPayloads = await db.Events.AsNoTracking()
            .Where(ev => countEventIds.Contains(ev.Id) && !db.Events.Any(c => c.CorrectsEventId == ev.Id))
            .Select(ev => ev.Payload)
            .ToListAsync(cancellationToken);

        var batchSet = batchIds.ToHashSet();
        var totals = new Dictionary<Guid, int>();
        foreach (var payload in countPayloads)
        {
            if (EventStore.CountOf(payload) is { } detail && batchSet.Contains(detail.BatchId) && detail.Counted > 0)
            {
                totals[detail.BatchId] = totals.GetValueOrDefault(detail.BatchId) + detail.Counted;
            }
        }

        return totals;
    }

    internal static Guid? TryReadCountEventId(string? payload)
    {
        if (string.IsNullOrWhiteSpace(payload))
        {
            return null;
        }

        try
        {
            using var doc = JsonDocument.Parse(payload);
            return doc.RootElement.TryGetProperty("countEventId", out var prop) && prop.ValueKind == JsonValueKind.String
                && Guid.TryParse(prop.GetString(), out var id)
                    ? id
                    : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private static List<LifecycleSummary> BuildAllSummaries(OverviewData data, bool showCosts)
    {
        var standingBatches = data.Batches.Where(b => data.ActiveBatchIds.Contains(b.Id)).ToList();
        var batchesByStock = standingBatches
            .Where(b => b.SeedStockId is not null)
            .GroupBy(b => b.SeedStockId!.Value)
            .ToDictionary(g => g.Key, g => g.ToList());

        var result = new List<LifecycleSummary>();
        foreach (var stock in data.SeedStocks)
        {
            var linkedBatches = batchesByStock.GetValueOrDefault(stock.Id) ?? [];
            result.Add(BuildSeedStockSummary(stock, linkedBatches, data, showCosts));
        }

        foreach (var batch in standingBatches.Where(b => b.SeedStockId is null))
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
        var activePurchase = purchase is { IsVoided: false } ? purchase : null;
        var metrics = ComputeBatchGroupMetrics(batches, data);
        var activeSeedRemaining = (stock.RemainingAmount > 0 || stock.RemainingUncertain)
            && stock.Status is not (SeedStockAccounting.SeedStockStatus.UsedUp or SeedStockAccounting.SeedStockStatus.Discarded);
        var isFinished = !activeSeedRemaining && metrics.GrowingNow == 0 && !metrics.AnyNotCounted;
        var stage = ResolveStage(activeSeedRemaining, metrics);
        var gapReason = ResolveSeedStockGap(stock, activePurchase, data);
        var (totalCost, unitCost) = ComputeSeedLifecycleCost(stock, activePurchase, batches, metrics, data, showCosts);
        var earliestKnownAt = metrics.FirstAt is { } firstAt && firstAt < stock.CreatedAt ? firstAt : stock.CreatedAt;
        var startedAt = ResolveStartedAt(activePurchase, earliestKnownAt);
        var latestAt = ResolveSeedStockLatestAt(stock, batches, metrics, data, startedAt);
        var purpose = ResolveGroupPurpose(batches);
        var hasValidSeedPassport = stock.HasValidPassport || batches.Any(b => data.HeldBatchPassportIds.Contains(b.Id));
        var needsSeedPassport = !stock.OwnSavedSeed
            && !stock.SetAside
            && SeedPassportRules.Evaluate(plant?.BotanicalName, plant?.CommonName, stock.Description, stock.Notes) == SeedPassportRequirement.Required
            && !hasValidSeedPassport;
        var (provenanceComplete, passportReady) = stock.SetAside
            ? (false, false)
            : EvaluateProvenance(
                BatchSource.SeedLot, plant, stock.Description, stock.OriginCountry, gapReason, hasValidSeedPassport, metrics, data, stock.Notes, stock.OwnSavedSeed, purpose == BatchPurpose.ForSale);

        return new LifecycleSummary(
            "seed-stock", stock.Id, plant?.CommonName ?? stock.Description, plant?.Variety, plant?.BotanicalName,
            stock.PlantId, plant?.HasPhoto ?? false, stage, BatchSource.SeedLot, stock.SupplierId, stock.SupplierName,
            showCosts ? activePurchase?.PurchaseId ?? stock.PurchaseId : null,
            showCosts ? activePurchase?.Reference : null,
            showCosts ? activePurchase?.PurchasedOn ?? stock.AcquiredOn : null,
            RedactSourceReference(stock.SourceReference, purchase, stock.SupplierDocumentRef, showCosts),
            stock.OriginCountry, stock.SowBy, activePurchase is not null, gapReason is not null, gapReason,
            passportReady, provenanceComplete, isFinished, stock.InitialAmount, stock.RemainingAmount,
            stock.Unit.ToString(), stock.SeedsPerPacket, batches.Count, metrics.ContainerCount,
            metrics.GrowingNow, metrics.GerminatedTotal, metrics.LostTotal, metrics.SoldTotal, metrics.AnyNotCounted,
            totalCost, unitCost,
            batches.Select(b => b.TraceabilityCode).OrderBy(c => c, StringComparer.Ordinal).ToList(),
            metrics.ContainerLabels, startedAt, latestAt, stock.RemainingUncertain, needsSeedPassport,
            stock.Status.ToString(), purpose, stock.OwnSavedSeed, stock.ParentBatchId, stock.ParentBatchCode, metrics.Places, metrics.HasHealthHold);
    }

    private static BatchPurpose ResolveGroupPurpose(List<Batch> batches) =>
        batches.Count == 0
            ? BatchPurpose.ForSale
            : batches.All(b => b.Purpose == BatchPurpose.PersonalUse)
                ? BatchPurpose.PersonalUse
                : batches.All(b => b.Purpose == BatchPurpose.DisplayOrSeedSaving)
                    ? BatchPurpose.DisplayOrSeedSaving
                    : BatchPurpose.ForSale;

    private static DateTimeOffset ResolveSeedStockLatestAt(
        SeedStockReads.SeedStockResponse stock,
        List<Batch> batches,
        BatchGroupMetrics metrics,
        OverviewData data,
        DateTimeOffset startedAt)
    {
        var latestAdj = data.LatestSeedAdjustmentAt.TryGetValue(stock.Id, out var adjAt) ? adjAt : (DateTimeOffset?)null;
        return batches.Count > 0 && metrics.LatestAt is not null
            ? MaxNullable(metrics.LatestAt, latestAdj) ?? startedAt
            : MaxNullable(latestAdj, stock.CreatedAt) ?? startedAt;
    }

    private static LifecycleSummary BuildBatchSummary(Batch batch, OverviewData data, bool showCosts)
    {
        var plant = data.Plants.GetValueOrDefault(batch.PlantId);
        var purchase = batch.PurchaseLineId is { } lid ? data.PurchaseLines.GetValueOrDefault(lid) : null;
        var activePurchase = purchase is { IsVoided: false } ? purchase : null;
        var supplierName = batch.SupplierId is { } sid ? data.Suppliers.GetValueOrDefault(sid) : null;
        var metrics = ComputeBatchGroupMetrics([batch], data);
        var isFinished = metrics.GrowingNow == 0 && !metrics.AnyNotCounted;
        var stage = ResolveStage(false, metrics);
        var gapReason = ResolveBatchGap(batch, activePurchase, data);
        var (totalCost, unitCost) = ComputeBatchLifecycleCost(batch.Id, metrics, data, showCosts);
        var hasValidSeedPassport = data.HeldBatchPassportIds.Contains(batch.Id);
        var (provenanceComplete, passportReady) = EvaluateProvenance(
            batch.Source, plant, null, batch.OriginCountry, gapReason, hasValidSeedPassport, metrics, data, forSale: batch.Purpose == BatchPurpose.ForSale);

        var startDateUnknown = activePurchase is null && metrics.StartDateUnknown;
        DateTimeOffset? startedAt = startDateUnknown ? null : ResolveStartedAt(activePurchase, metrics.FirstAt ?? batch.CreatedAt);
        var needsSeedPassport = batch.Purpose != BatchPurpose.PersonalUse
            && !hasValidSeedPassport
            && (batch.Source == BatchSource.BoughtIn
                || (batch.Source == BatchSource.SeedLot
                    && SeedPassportRules.Evaluate(plant?.BotanicalName, plant?.CommonName, null) == SeedPassportRequirement.Required));

        return new LifecycleSummary(
            "batch", batch.Id, plant?.CommonName ?? batch.TraceabilityCode, plant?.Variety, plant?.BotanicalName,
            batch.PlantId, plant?.HasPhoto ?? false, stage, batch.Source, batch.SupplierId, supplierName,
            showCosts ? activePurchase?.PurchaseId : null,
            showCosts ? activePurchase?.Reference : null,
            showCosts ? activePurchase?.PurchasedOn : null,
            RedactSourceReference(batch.SourceReference, purchase, null, showCosts),
            batch.OriginCountry, batch.SowBy, activePurchase is not null, gapReason is not null, gapReason,
            passportReady, provenanceComplete, isFinished,
            null, null, null, null,
            1, metrics.ContainerCount, metrics.GrowingNow, metrics.GerminatedTotal, metrics.LostTotal, metrics.SoldTotal,
            metrics.AnyNotCounted, totalCost, unitCost, [batch.TraceabilityCode], metrics.ContainerLabels,
            startedAt, metrics.LatestAt ?? batch.CreatedAt, false, needsSeedPassport, null, batch.Purpose, Places: metrics.Places, OnPlantHealthHold: metrics.HasHealthHold, StartDateUnknown: startDateUnknown);
    }

    private static DateTimeOffset? MaxNullable(DateTimeOffset? a, DateTimeOffset? b) => (a, b) switch
    {
        (null, null) => null,
        ({ } left, null) => left,
        (null, { } right) => right,
        ({ } left, { } right) => left >= right ? left : right,
    };

    private static DateTimeOffset ResolveStartedAt(PurchaseInfo? activePurchase, DateTimeOffset fallbackAt)
    {
        if (activePurchase is null)
        {
            return fallbackAt;
        }

        var purchasedAt = new DateTimeOffset(activePurchase.PurchasedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        return purchasedAt < fallbackAt ? purchasedAt : fallbackAt;
    }

    internal static string? RedactSourceReference(string? sourceReference, PurchaseInfo? purchase, string? supplierDocRef, bool showCosts)
    {
        if (showCosts || string.IsNullOrWhiteSpace(sourceReference))
        {
            return sourceReference;
        }

        var trimmed = sourceReference.Trim();
        if (purchase is not null
            && purchase.AllReferences.Any(r => string.Equals(trimmed, r, StringComparison.OrdinalIgnoreCase)))
        {
            return null;
        }

        if (!string.IsNullOrWhiteSpace(supplierDocRef)
            && string.Equals(trimmed, supplierDocRef.Trim(), StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        return sourceReference;
    }

    private static SeedStockReads.SeedStockResponse RedactSeedStock(SeedStockReads.SeedStockResponse stock, PurchaseInfo? purchase, bool showCosts) =>
        showCosts
            ? stock
            : stock with
            {
                PurchaseId = null,
                PurchaseLineId = null,
                PurchaseLineQuantity = null,
                SupplierDocumentRef = null,
                SourceReference = RedactSourceReference(stock.SourceReference, purchase, stock.SupplierDocumentRef, false),
                NetCost = null,
                Vat = null,
                CostAnswer = null,
                AcquiredOn = null,
            };

    private static (bool ProvenanceComplete, bool PassportReady) EvaluateProvenance(
        BatchSource source,
        PlantInfo? plant,
        string? description,
        string? originCountry,
        string? gapReason,
        bool hasValidSeedPassport,
        BatchGroupMetrics metrics,
        OverviewData data,
        string? notes = null,
        bool ownSavedSeed = false,
        bool forSale = true)
    {
        var missingReceivedPassport = !hasValidSeedPassport
            && (source == BatchSource.BoughtIn
                || (!ownSavedSeed
                    && source == BatchSource.SeedLot
                    && SeedPassportRules.Evaluate(plant?.BotanicalName, plant?.CommonName, description, notes) == SeedPassportRequirement.Required));
        var provenanceComplete = gapReason is null
            && (!data.PassportsOn || !string.IsNullOrWhiteSpace(originCountry))
            && !missingReceivedPassport;
        var passportReady = forSale && IsPassportReady(source, plant, description, originCountry, hasValidSeedPassport, metrics, data, notes, ownSavedSeed);
        return (provenanceComplete, passportReady);
    }

    private static bool IsPassportReady(
        BatchSource source,
        PlantInfo? plant,
        string? description,
        string? originCountry,
        bool hasValidSeedPassport,
        BatchGroupMetrics metrics,
        OverviewData data,
        string? notes = null,
        bool ownSavedSeed = false)
    {
        if (!data.HasRegistrationNumber
            || !PassportParts.Botanical(plant?.BotanicalName)
            || originCountry is null
            || !PassportParts.Country(originCountry)
            || metrics.AnyNotCounted
            || metrics.GrowingNow <= 0
            || metrics.HasHealthHold)
        {
            return false;
        }

        if (source == BatchSource.BoughtIn && !hasValidSeedPassport)
        {
            return false;
        }

        if (source == BatchSource.SeedLot && !ownSavedSeed)
        {
            var requirement = SeedPassportRules.Evaluate(plant!.BotanicalName, plant.CommonName, description, notes);
            if (requirement != SeedPassportRequirement.NotRequired && !hasValidSeedPassport)
            {
                return false;
            }
        }

        return true;
    }

    private static decimal? PickMoney(BatchCostings.MoneyPair? pair, bool vatRegistered) =>
        pair is null ? null : decimal.Round(vatRegistered ? pair.BeforeVat : pair.WithVat, 2);

    private static (decimal? TotalCost, decimal? UnitCost) ComputeBatchLifecycleCost(
        Guid batchId,
        BatchGroupMetrics metrics,
        OverviewData data,
        bool showCosts)
    {
        if (!showCosts || data.Costings is null || !data.Costings.Batches.TryGetValue(batchId, out var costing))
        {
            return (null, null);
        }

        var total = PickMoney(costing.Total, data.VatRegistered);
        var each = PickMoney(costing.PerPlant.Each, data.VatRegistered);
        if (each is null && total is > 0 && !metrics.AnyNotCounted && metrics.GrowingNow + metrics.SoldTotal > 0)
        {
            each = decimal.Round(total.Value / (metrics.GrowingNow + metrics.SoldTotal), 2);
        }

        return (total, each);
    }

    private static (decimal? TotalCost, decimal? UnitCost) ComputeSeedLifecycleCost(
        SeedStockReads.SeedStockResponse stock,
        PurchaseInfo? activePurchase,
        List<Batch> batches,
        BatchGroupMetrics metrics,
        OverviewData data,
        bool showCosts)
    {
        if (!showCosts)
        {
            return (null, null);
        }

        if (batches.Count > 0 && data.Costings is not null)
        {
            var batchCostings = batches.Select(b => data.Costings.Batches.GetValueOrDefault(b.Id)).OfType<BatchCostings.BatchCosting>().ToList();
            var totals = batchCostings.Select(c => PickMoney(c.Total, data.VatRegistered)).OfType<decimal>().ToList();
            if (totals.Count == batches.Count)
            {
                var sum = decimal.Round(totals.Sum(), 2);
                var unit = batchCostings.Count == 1
                    ? PickMoney(batchCostings[0].PerPlant.Each, data.VatRegistered)
                    : !metrics.AnyNotCounted && metrics.GrowingNow + metrics.SoldTotal > 0
                        ? decimal.Round(sum / (metrics.GrowingNow + metrics.SoldTotal), 2)
                        : null;
                return (sum, unit);
            }

            return (null, null);
        }

        if (stock.FinancialVoided)
        {
            return (null, null);
        }

        decimal? stockCost = activePurchase is not null
            ? data.VatRegistered ? activePurchase.NetCost : activePurchase.NetCost + activePurchase.Vat
            : stock.NetCost is { } net
                ? data.VatRegistered ? net : net + (stock.Vat ?? 0m)
                : null;
        var rounded = stockCost is > 0 ? (decimal?)decimal.Round(stockCost.Value, 2) : null;
        return (rounded, null);
    }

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
        bool HasHealthHold,
        List<string> ContainerLabels,
        DateTimeOffset? FirstAt,
        DateTimeOffset? LatestAt,
        List<LifecyclePlace> Places,
        bool StartDateUnknown = false);

    private static BatchGroupMetrics ComputeBatchGroupMetrics(List<Batch> batches, OverviewData data)
    {
        var stockRows = batches.SelectMany(b => data.StockByBatch.GetValueOrDefault(b.Id) ?? []).ToList();
        var containerIds = stockRows.Select(r => r.ContainerId).Distinct().ToList();
        var labels = containerIds.Select(cid => data.ContainerLabels.GetValueOrDefault(cid)).OfType<string>().OrderBy(l => l, StringComparer.Ordinal).ToList();
        var stages = containerIds.Select(cid => data.StagesByContainer.GetValueOrDefault(cid)?.Stage).OfType<ProductionStage>().ToList();
        var summaries = batches.Select(b => data.EventsByBatch.GetValueOrDefault(b.Id)).OfType<BatchEventSummary>().ToList();
        var firstAt = summaries.Select(s => s.FirstAt).OfType<DateTimeOffset>().OrderBy(d => d).FirstOrDefault();
        var latestAt = summaries.Select(s => s.LatestAt).OfType<DateTimeOffset>().OrderByDescending(d => d).FirstOrDefault();
        var hasHold = containerIds.Any(data.HeldContainerIds.Contains) || batches.Any(b => data.HeldBatchIds.Contains(b.Id));
        var startDateUnknown = summaries.Count > 0 && summaries.TrueForAll(s => s.StartDateUnknown);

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
            hasHold,
            labels,
            firstAt == default ? null : firstAt,
            latestAt == default ? null : latestAt,
            PlacesOf(containerIds, data),
            startDateUnknown);
    }

    // Where the crop's trays are now, the place holding most trays first.
    private static List<LifecyclePlace> PlacesOf(List<Guid> containerIds, OverviewData data)
    {
        if (data.LocationByContainer is not { } locations || data.PlaceMedia is not { } media)
        {
            return [];
        }

        return [.. containerIds
            .Select(id => locations.TryGetValue(id, out var location) ? (Guid?)location : null)
            .OfType<Guid>()
            .GroupBy(location => location)
            .Select(group => (Id: group.Key, Path: media.PathOf(group.Key), Trays: group.Count()))
            .Where(place => place.Path is not null)
            .OrderByDescending(place => place.Trays)
            .ThenBy(place => place.Path, StringComparer.Ordinal)
            .Select(place => new LifecyclePlace(place.Id, media.NameOf(place.Id)!, place.Path!, place.Trays, media.Resolve(place.Id)))];
    }

    private static LifecycleStage ResolveStage(bool hasActiveSeedRemaining, BatchGroupMetrics metrics)
    {
        if (metrics.GrowingNow > 0 || metrics.AnyNotCounted)
        {
            if (metrics.AnyReady) return LifecycleStage.Ready;
            if (metrics.AnyGrowing) return LifecycleStage.Growing;
            if (metrics.AnyGerminated || metrics.GerminatedTotal > 0) return LifecycleStage.Germinated;
            return LifecycleStage.Sown;
        }

        if (metrics.SoldTotal > 0) return LifecycleStage.Sold;
        if (hasActiveSeedRemaining) return LifecycleStage.SeedStore;
        return LifecycleStage.Finished;
    }

    private static string? ResolveSeedStockGap(SeedStockReads.SeedStockResponse stock, PurchaseInfo? activePurchase, OverviewData data)
    {
        if (stock.SetAside) return null;
        if (stock.PlantId is null) return "MissingPlant";
        if (!stock.OwnSavedSeed && activePurchase is null && stock.SupplierId is not null && !data.AnsweredSeedStockIds.Contains(stock.Id)) return "MissingInvoice";
        return data.PassportsOn && string.IsNullOrWhiteSpace(stock.OriginCountry) ? "MissingOrigin" : null;
    }

    private static string? ResolveBatchGap(Batch batch, PurchaseInfo? activePurchase, OverviewData data)
    {
        if (batch.Purpose == BatchPurpose.PersonalUse) return null;
        if (batch.Source == BatchSource.BoughtIn && activePurchase is null) return "MissingInvoice";
        if (batch.Source == BatchSource.SeedLot && activePurchase is null && !data.AnsweredBatchIds.Contains(batch.Id)) return "MissingInvoice";
        return data.PassportsOn && string.IsNullOrWhiteSpace(batch.OriginCountry) ? "MissingOrigin" : null;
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
            query = query.Where(item => !item.IsFinished);
        }

        if (gapsOnly) query = query.Where(item => item.HasProvenanceGap);

        if (!string.IsNullOrWhiteSpace(stage) && !string.Equals(stage, "all", StringComparison.OrdinalIgnoreCase))
        {
            query = stage.Trim().ToLowerInvariant() switch
            {
                "seed" or "seedstore" or "seed-store" => query.Where(i => i.Stage == LifecycleStage.SeedStore || (i.SeedRemainingAmount is > 0 && !i.SeedRemainingUncertain)),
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
        Guid? currentUserId,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        string lang,
        CancellationToken cancellationToken)
    {
        var stockDetail = await SeedStockReads.GetDetailAsync(stockId, db, showCosts, cancellationToken);
        if (stockDetail is null) return null;

        var data = await LoadDataAsync(stockId, null, showCosts, db, store, clock, cancellationToken);
        var purchase = stockDetail.Item.PurchaseLineId is { } lid ? data.PurchaseLines.GetValueOrDefault(lid) : null;
        var safeStockItem = RedactSeedStock(stockDetail.Item, purchase, showCosts);
        var safeStockDetail = stockDetail with { Item = safeStockItem };

        var batches = data.Batches.Where(b => b.SeedStockId == stockId && data.ActiveBatchIds.Contains(b.Id)).OrderBy(b => b.CreatedAt).ToList();
        var summary = BuildSeedStockSummary(stockDetail.Item, batches, data, showCosts);
        var (batchDtos, containers) = await BuildDetailBatchesAndContainersAsync(batches, stockDetail.Item, data, showCosts, db, store, cancellationToken);
        var timeline = await LifecycleTimelineBuilder.BuildAsync(summary, safeStockDetail, stockDetail.Item.PurchaseLineId, batches, containers, data, showCosts, currentUserId, db, cancellationToken, lang);

        return new LifecycleDetail(summary, focusedBatchId, safeStockItem, batchDtos, containers, timeline);
    }

    private static async Task<LifecycleDetail?> BuildBatchDetailAsync(
        Guid batchId,
        bool showCosts,
        Guid? currentUserId,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        string lang,
        CancellationToken cancellationToken)
    {
        var data = await LoadDataAsync(null, batchId, showCosts, db, store, clock, cancellationToken);
        var batch = data.Batches.Find(b => b.Id == batchId);
        if (batch is null) return null;

        var summary = BuildBatchSummary(batch, data, showCosts);
        var (batchDtos, containers) = await BuildDetailBatchesAndContainersAsync([batch], null, data, showCosts, db, store, cancellationToken);
        var timeline = await LifecycleTimelineBuilder.BuildAsync(summary, null, batch.PurchaseLineId, [batch], containers, data, showCosts, currentUserId, db, cancellationToken, lang);

        return new LifecycleDetail(summary, batch.Id, null, batchDtos, containers, timeline);
    }

    private static async Task<(List<LifecycleBatch> Batches, List<LifecycleContainer> Containers)> BuildDetailBatchesAndContainersAsync(
        List<Batch> batches,
        SeedStockReads.SeedStockResponse? parentStock,
        OverviewData data,
        bool showCosts,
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
        var rough = containerIds.Count == 0 ? [] : await store.RoughlyCountedAsync(containerIds, cancellationToken);
        var places = await PlacePaths.LoadAsync(db, cancellationToken);
        var potSizes = await db.PotSizes.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.Name, cancellationToken);
        var batchById = batches.ToDictionary(b => b.Id);

        var containerDtos = stockRows
            .Where(r => containersById.ContainsKey(r.ContainerId))
            .Select(row => MapContainer(
                row,
                containersById[row.ContainerId],
                batchById[row.BatchId],
                placements.GetValueOrDefault(row.ContainerId),
                data.StagesByContainer.GetValueOrDefault(row.ContainerId),
                places,
                potSizes,
                rough.Contains((row.ContainerId, row.BatchId))))
            .OrderBy(c => c.LabelCode, StringComparer.Ordinal)
            .ToList();

        var batchDtos = batches.Select(b => MapBatch(b, parentStock, data, showCosts)).ToList();
        return (batchDtos, containerDtos);
    }

    private static LifecycleContainer MapContainer(
        ContainerStock row,
        Container container,
        Batch batch,
        ContainerPlacement? placement,
        ProductionEndpoints.StageReached? stage,
        Dictionary<Guid, string> places,
        Dictionary<Guid, string> potSizes,
        bool rough) => new(
            row.ContainerId,
            container.LabelCode,
            container.Kind,
            row.BatchId,
            batch.TraceabilityCode,
            row.Quantity,
            row.NotCounted,
            stage?.Stage,
            placement?.LocationId,
            placement?.LocationId is { } pid ? places.GetValueOrDefault(pid) : null,
            placement?.PotSizeId,
            placement?.PotSizeId is { } psid ? potSizes.GetValueOrDefault(psid) : null,
            rough,
            batch.Purpose);

    private static LifecycleBatch MapBatch(Batch batch, SeedStockReads.SeedStockResponse? parentStock, OverviewData data, bool showCosts)
    {
        var stockRows = data.StockByBatch.GetValueOrDefault(batch.Id) ?? [];
        var events = data.EventsByBatch.GetValueOrDefault(batch.Id);
        var plant = data.Plants.GetValueOrDefault(batch.PlantId);
        var purchaseLineId = batch.PurchaseLineId ?? parentStock?.PurchaseLineId;
        var purchase = purchaseLineId is { } lid ? data.PurchaseLines.GetValueOrDefault(lid) : null;
        var activePurchase = purchase is { IsVoided: false } ? purchase : null;
        var plantName = plant is null
            ? batch.TraceabilityCode
            : string.IsNullOrWhiteSpace(plant.Variety) ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'";

        var startDateUnknown = activePurchase is null && events?.StartDateUnknown == true;
        return new LifecycleBatch(
            batch.Id,
            batch.TraceabilityCode,
            batch.PlantId,
            plantName,
            batch.Source,
            startDateUnknown ? null : events?.FirstAt ?? batch.CreatedAt,
            batch.SeedStockUsed,
            batch.OriginCountry,
            RedactSourceReference(batch.SourceReference, purchase, parentStock?.SupplierDocumentRef, showCosts),
            batch.SowBy,
            batch.SupplierId,
            batch.SupplierId is { } sid ? data.Suppliers.GetValueOrDefault(sid) : null,
            activePurchase is not null,
            stockRows.Sum(r => r.Quantity),
            events?.Lost ?? 0,
            events?.Sold ?? 0,
            batch.SownAs,
            batch.SownAmount,
            batch.PacketShare,
            batch.PacketSays,
            events is { SownQuantity: > 0 } ? events.SownQuantity : null,
            batch.Purpose,
            startDateUnknown);
    }
}
