using System.Globalization;
using System.Text.Json;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Work;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Production.LifecycleModels;

namespace Hortiplanner.Api.Production;

/// <summary>Builds the chronological event timeline for one seed-stock or standalone-batch lifecycle.</summary>
internal static class LifecycleTimelineBuilder
{
    private const double MinGeoScaleCos = 0.1;

    internal static async Task<List<LifecycleTimelineItem>> BuildAsync(
        LifecycleSummary summary,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        Guid? purchaseLineId,
        List<Batch> batches,
        List<LifecycleContainer> containers,
        OverviewData data,
        bool showCosts,
        Guid? currentUserId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken,
        string lang = AppLanguage.English)
    {
        var locationMedia = data.PlaceMedia ?? await LocationMediaResolver.LoadAsync(data.PlacesMapEnabled, db, cancellationToken);
        var items = new List<LifecycleTimelineItem>();
        AddGapItem(items, summary, stockDetail, batches, lang);
        AddPurchaseItem(items, summary, purchaseLineId, data, showCosts, lang);
        AddSeedStockItems(items, summary, stockDetail, data, showCosts, locationMedia, lang);
        await AddWorkEventItemsAsync(items, batches, containers, locationMedia, db, lang, cancellationToken);
        await AddInputsAsync(items, batches, showCosts, currentUserId, db, lang, cancellationToken);
        AddCostItems(items, batches, data, showCosts, lang);
        await AddPassportItemsAsync(items, batches, stockDetail, showCosts, currentUserId, db, lang, cancellationToken);

        var ordered = items
            .OrderBy(item => TimelineGroupOrder(item.Kind))
            .ThenBy(item => item.OccurredAt)
            .ThenBy(item => KindOrder(item.Kind))
            .ThenBy(item => item.Id, StringComparer.Ordinal)
            .ToList();

        return ApplySeedStockLedger(ordered, stockDetail, batches, lang);
    }

    private static async Task AddInputsAsync(List<LifecycleTimelineItem> items, List<Batch> batches, bool owner, Guid? userId,
        HortiplannerDbContext db, string lang, CancellationToken token)
    {
        if (batches.Count == 0) return;
        var ids = batches.Select(b => b.Id).ToArray();
        var buying = owner && await db.IsOnAsync(NurseryFeature.Purchases, token);
        var uses = await db.InputUses.AsNoTracking()
            .Where(u => ids.Contains(u.BatchId) && u.UndoneAt == null)
            .Select(u => new
            {
                Use = u,
                Actor = db.Users.Where(p => p.Id == u.RecordedBy).Select(p => p.UserName).FirstOrDefault(),
                Purchase = buying ? (from c in db.Consumables
                                     join l in db.PurchaseLines on c.PurchaseLineId equals l.Id
                                     where c.Id == u.ConsumableId
                                     select (Guid?)l.PurchaseId).FirstOrDefault() : null,
            }).ToListAsync(token);
        foreach (var row in uses)
        {
            var use = row.Use;
            var batch = batches.Single(b => b.Id == use.BatchId);
            var unit = use.PotSizeId != null && use.Quantity == 1 ? ServerText.Get(lang, "units.pot") : use.Unit;
            var amount = use.Quantity is { } quantity
                ? ServerText.Format(
                    lang,
                    use.Estimated ? "timeline.input.amountEstimated" : "timeline.input.amountExact",
                    ("amount", AppLanguage.FormatQuantity(quantity, lang, "0.###")),
                    ("unit", unit))
                : ServerText.Get(lang, "timeline.input.amountUnknown");
            items.Add(new LifecycleTimelineItem(
                $"input-{use.Id}", LifecycleTimelineKind.Input, LifecycleSegment.Growing, use.UsedAt,
                ServerText.Get(lang, "timeline.input.stage"), use.Name, amount,
                ServerText.Format(lang, "timeline.batchCode", ("code", batch.TraceabilityCode)), row.Actor,
                batch.Id, batch.TraceabilityCode, [batch.Id], null, null, null, null, null, null,
                row.Purchase.HasValue ? "open-purchase" : null, null, [],
                CanUndo: owner || userId == use.RecordedBy, PurchaseId: row.Purchase, InputUseId: use.Id));
        }
    }

    private static int TimelineGroupOrder(LifecycleTimelineKind kind) => kind switch
    {
        LifecycleTimelineKind.ProvenanceGap => 0,
        LifecycleTimelineKind.Purchase or LifecycleTimelineKind.PassportReceived => 1,
        LifecycleTimelineKind.SeedStock => 2,
        _ => 3,
    };

    private static int KindOrder(LifecycleTimelineKind kind) => kind switch
    {
        LifecycleTimelineKind.ProvenanceGap => 0,
        LifecycleTimelineKind.Purchase => 1,
        LifecycleTimelineKind.PassportReceived => 2,
        LifecycleTimelineKind.SeedStock => 3,
        LifecycleTimelineKind.SeedAdjustment => 4,
        LifecycleTimelineKind.WorkEvent => 5,
        LifecycleTimelineKind.BatchCost => 6,
        LifecycleTimelineKind.Sale => 7,
        LifecycleTimelineKind.PassportIssued => 8,
        _ => 9,
    };

    private static void AddGapItem(
        List<LifecycleTimelineItem> items,
        LifecycleSummary summary,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        List<Batch> batches,
        string lang)
    {
        if (!summary.HasProvenanceGap)
        {
            return;
        }

        // Plant-match and origin gaps on seed stock belong inline on the Seed store card, never above the Purchase invoice.
        if (stockDetail is not null
            && (string.Equals(summary.ProvenanceGapReason, "MissingPlant", StringComparison.Ordinal)
                || string.Equals(summary.ProvenanceGapReason, "MissingOrigin", StringComparison.Ordinal)))
        {
            return;
        }

        var headline = ServerText.Get(lang, summary.ProvenanceGapReason switch
        {
            "MissingPlant" => "timeline.gap.missingPlant",
            "MissingOrigin" => "timeline.gap.missingOrigin",
            "MissingInvoice" => "timeline.gap.missingInvoice",
            _ => "timeline.gap.missingOther",
        });
        var detail = ServerText.Get(lang, string.Equals(summary.ProvenanceGapReason, "MissingInvoice", StringComparison.Ordinal)
            ? summary.Source == BatchSource.SeedLot
                ? "timeline.gap.detailSeedInvoice"
                : "timeline.gap.detailBoughtInInvoice"
            : "timeline.gap.detailOther");
        var editKind = string.Equals(summary.ProvenanceGapReason, "MissingPlant", StringComparison.Ordinal)
            ? "edit-seed-stock"
            : string.Equals(summary.Kind, "seed-stock", StringComparison.Ordinal) ? "link-seed-stock" : "link-source";
        var batchIds = batches.Select(b => b.Id).ToList();

        items.Add(new LifecycleTimelineItem(
            "gap-origin",
            LifecycleTimelineKind.ProvenanceGap,
            LifecycleSegment.Office,
            summary.StartedAt ?? summary.LatestActivityAt,
            ServerText.Get(lang, "timeline.gap.stage"),
            headline,
            ServerText.Get(lang, "timeline.gap.delta"),
            detail,
            null,
            batches.Count == 1 ? batches[0].Id : null,
            batches.Count == 1 ? batches[0].TraceabilityCode : null,
            batchIds,
            null,
            null,
            null,
            null,
            null,
            null,
            editKind,
            summary.ProvenanceGapReason,
            []));
    }

    private static void AddPurchaseItem(
        List<LifecycleTimelineItem> items,
        LifecycleSummary summary,
        Guid? purchaseLineId,
        OverviewData data,
        bool showCosts,
        string lang)
    {
        if (purchaseLineId is not { } lid || !data.PurchaseLines.TryGetValue(lid, out var purchase) || purchase.IsVoided)
        {
            return;
        }

        var purchasedAt = new DateTimeOffset(purchase.PurchasedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var displayCost = data.VatRegistered ? purchase.NetCost : purchase.NetCost + purchase.Vat;
        var delta = showCosts ? FormatMoney(displayCost, lang) : ServerText.Get(lang, "timeline.purchase.deltaLinked");
        var detail = showCosts
            ? ServerText.Format(lang, "timeline.purchase.detailWithCosts",
                ("reference", purchase.Reference ?? ServerText.Get(lang, "timeline.purchase.referenceFallback")),
                ("net", FormatMoney(purchase.NetCost, lang)),
                ("vat", FormatMoney(purchase.Vat, lang)))
            : ServerText.Get(lang, "timeline.purchase.detailNoCosts");
        var headline = string.IsNullOrWhiteSpace(summary.SupplierName)
            ? ServerText.Get(lang, "timeline.purchase.headlineBare")
            : ServerText.Format(lang, "timeline.purchase.headlineFrom", ("supplier", summary.SupplierName));

        items.Add(new LifecycleTimelineItem(
            showCosts ? $"purchase-{purchase.PurchaseId}" : "purchase-origin",
            LifecycleTimelineKind.Purchase,
            LifecycleSegment.Office,
            purchasedAt,
            ServerText.Get(lang, "timeline.purchase.stage"),
            headline,
            delta,
            detail,
            null,
            null,
            null,
            [],
            null,
            null,
            null,
            null,
            null,
            showCosts ? displayCost : null,
            showCosts ? "open-purchase" : null,
            null,
            [],
            PurchaseId: showCosts ? purchase.PurchaseId : null,
            ReceiptId: showCosts ? purchase.FirstReceiptId : null));
    }

    private static void AddSeedStockItems(
        List<LifecycleTimelineItem> items,
        LifecycleSummary summary,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        OverviewData data,
        bool showCosts,
        LocationMediaResolver locationMedia,
        string lang)
    {
        if (stockDetail is null) return;

        var s = stockDetail.Item;
        var parts = new List<string>();
        var resolvedMedia = s.LocationId is { } locId ? locationMedia.Resolve(locId) : null;
        if (s.OwnSavedSeed)
        {
            parts.Add(string.IsNullOrWhiteSpace(s.ParentBatchCode)
                ? ServerText.Get(lang, "timeline.seedStock.ownSavedBare")
                : ServerText.Format(lang, "timeline.seedStock.ownSavedFrom", ("code", s.ParentBatchCode)));
        }

        if (!string.IsNullOrWhiteSpace(s.LocationName)) parts.Add(ServerText.Format(lang, "timeline.seedStock.storedIn", ("place", resolvedMedia?.LocationPath ?? s.LocationName)));
        if (!string.IsNullOrWhiteSpace(s.SourceReference)) parts.Add(ServerText.Format(lang, "timeline.seedStock.lot", ("reference", s.SourceReference)));
        if (s.SowBy is { } sowBy) parts.Add(ServerText.Format(lang, "timeline.seedStock.sowBy", ("monthYear", AppLanguage.FormatMonthYear(sowBy, lang))));
        if (s.SeedsPerPacket is { } perPkt) parts.Add(ServerText.Plural(lang, "timeline.seedStock.seedsPerPacket", perPkt));
        var inlineAction = summary.HasProvenanceGap
            && (string.Equals(summary.ProvenanceGapReason, "MissingPlant", StringComparison.Ordinal)
                || string.Equals(summary.ProvenanceGapReason, "MissingOrigin", StringComparison.Ordinal))
                ? summary.ProvenanceGapReason
                : s.RemainingUncertain && s.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown
                    ? "UncertainBalance"
                    : null;

        var occurredAt = ResolveSeedStockOccurredAt(s, data);
        var headline = ServerText.Format(
            lang,
            s.OwnSavedSeed ? "timeline.seedStock.headlineOwnSaved" : "timeline.seedStock.headlineBought",
            ("amount", AppLanguage.FormatQuantity(s.InitialAmount, lang)),
            ("unit", FormatSeedUnit(s.Unit, s.InitialAmount, lang)));
        items.Add(new LifecycleTimelineItem(
            $"seed-stock-{s.Id}", LifecycleTimelineKind.SeedStock, LifecycleSegment.Office, occurredAt,
            ServerText.Get(lang, "timeline.seedStock.stage"),
            headline,
            FormatSeedStockDelta(s, lang),
            parts.Count > 0 ? string.Join(" · ", parts) : s.Description,
            null, null, null, [], null, null, null, null, null, showCosts ? s.NetCost : null,
            "edit-seed-stock", inlineAction, [],
            LocationMedia: resolvedMedia));

        foreach (var adj in stockDetail.Adjustments)
        {
            var (title, adjDelta) = FormatSeedAdjustment(adj, s.Unit, s.InitialAmount, lang);
            items.Add(new LifecycleTimelineItem(
                $"seed-adj-{adj.Id}", LifecycleTimelineKind.SeedAdjustment, LifecycleSegment.Office, adj.RecordedAt,
                ServerText.Get(lang, "timeline.seedAdj.stage"), title, adjDelta,
                adj.Note, adj.RecordedBy, null, null, [], null, null, null, null, null, null,
                null, null, [],
                AdjustmentKind: adj.Kind));
        }
    }

    private static DateTimeOffset ResolveSeedStockOccurredAt(SeedStockReads.SeedStockResponse s, OverviewData data)
    {
        if (s.PurchaseLineId is { } lid && data.PurchaseLines.TryGetValue(lid, out var purchase) && !purchase.IsVoided)
        {
            var purchasedAt = new DateTimeOffset(purchase.PurchasedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
            if (purchasedAt < s.CreatedAt)
            {
                return purchasedAt;
            }
        }

        return s.CreatedAt;
    }

    private static string FormatSeedStockDelta(SeedStockReads.SeedStockResponse s, string lang) => s.Status switch
    {
        SeedStockAccounting.SeedStockStatus.Discarded => ServerText.Get(lang, "timeline.seedStock.deltaDiscarded"),
        SeedStockAccounting.SeedStockStatus.UsedUp => ServerText.Get(lang, "timeline.seedStock.deltaFinished"),
        _ when !s.RemainingUncertain && s.RemainingAmount <= 0m => ServerText.Get(lang, "timeline.seedStock.deltaFinished"),
        _ when s.RemainingUncertain => ServerText.Get(lang, s.Unit == SeedStockUnit.Packets ? "timeline.seedStock.deltaCheckPacket" : "timeline.seedStock.deltaCheckBalance"),
        _ => ServerText.Format(lang, "timeline.seedStock.deltaLeft",
            ("amount", AppLanguage.FormatQuantity(s.RemainingAmount, lang)),
            ("unit", FormatSeedUnit(s.Unit, s.RemainingAmount, lang))),
    };

    private static (string Title, string? Delta) FormatSeedAdjustment(SeedStockReads.SeedStockAdjustmentItem adj, SeedStockUnit unit, decimal initialAmount, string lang)
    {
        var title = ServerText.Get(lang, adj.Kind switch
        {
            SeedStockAdjustmentKind.Finish => initialAmount > 1m ? "timeline.seedAdj.finishLot" : "timeline.seedAdj.finishPacket",
            SeedStockAdjustmentKind.Discard => "timeline.seedAdj.discard",
            SeedStockAdjustmentKind.Confirm => "timeline.seedAdj.confirm",
            _ => "timeline.seedAdj.adjust",
        });
        var delta = adj.Kind == SeedStockAdjustmentKind.Confirm && adj.Amount is { } confirmedAmt
            ? ServerText.Format(lang, "timeline.seedStock.deltaLeft",
                ("amount", AppLanguage.FormatQuantity(confirmedAmt, lang)),
                ("unit", FormatSeedUnit(unit, confirmedAmt, lang)))
            : adj.Amount is { } amt
                ? adj.Kind == SeedStockAdjustmentKind.Adjust
                    ? ServerText.Format(lang, "timeline.seedAdj.amountWithUnit",
                        ("amount", AppLanguage.FormatSignedQuantity(amt, lang)),
                        ("unit", FormatSeedUnit(unit, Math.Abs(amt), lang)))
                    : ServerText.Format(lang, "timeline.seedAdj.amountWithUnit",
                        ("amount", AppLanguage.FormatQuantity(amt, lang)),
                        ("unit", FormatSeedUnit(unit, amt, lang)))
                : null;
        return (title, delta);
    }

    private sealed record StandingLine(Guid EventId, Guid BatchId, Guid ContainerId, int QuantityChange);

    private sealed record OriginalMeta(EventType Type, DateTimeOffset OccurredAt);

    private sealed record EventLookups(
        Dictionary<Guid, Batch> Batches,
        Dictionary<Guid, string> Actors,
        Dictionary<Guid, string> ContainerLabels,
        Dictionary<Guid, ContainerKind> ContainerKinds,
        Dictionary<Guid, string> ContainerLayouts,
        Dictionary<Guid, string> Places,
        Dictionary<Guid, string> PotSizes,
        ILookup<Guid, StandingLine> LinesByEvent,
        ILookup<Guid, (DateTimeOffset EffectiveAt, Guid BatchId)> ContainerHistory,
        Dictionary<(Guid ContainerId, Guid BatchId), LifecycleContainer> LiveByPair,
        Dictionary<Guid, LifecycleContainer> LiveByContainer,
        Dictionary<Guid, OriginalMeta> Originals,
        Dictionary<Guid, EventStore.CountDetails> LinkedGerminationCounts,
        HashSet<Guid> PassportExamEventIds,
        LocationMediaResolver Media);

    private static async Task AddWorkEventItemsAsync(
        List<LifecycleTimelineItem> items,
        List<Batch> batches,
        List<LifecycleContainer> liveContainers,
        LocationMediaResolver locationMedia,
        HortiplannerDbContext db,
        string lang,
        CancellationToken cancellationToken)
    {
        if (batches.Count == 0)
        {
            return;
        }

        var batchIds = batches.Select(b => b.Id).ToList();
        var standingLines = await db.EventLines.AsNoTracking()
            .Where(line => batchIds.Contains(line.BatchId) && !db.Events.Any(c => c.CorrectsEventId == line.EventId))
            .Select(line => new StandingLine(line.EventId, line.BatchId, line.ContainerId, line.QuantityChange))
            .ToListAsync(cancellationToken);

        var lineEventIds = standingLines.Select(l => l.EventId).Distinct().ToList();
        var touchedContainerIds = standingLines.Select(l => l.ContainerId).Distinct().ToList();
        var standing = db.Events.AsNoTracking().Where(ev => !db.Events.Any(c => c.CorrectsEventId == ev.Id));
        var lineEvents = standing.Where(ev => lineEventIds.Contains(ev.Id));
        var containerEvents = standing.Where(ev => ev.ContainerId != null && touchedContainerIds.Contains(ev.ContainerId.Value) && !ev.Lines.Any());
        var events = await lineEvents
            .Union(containerEvents)
            .OrderBy(ev => ev.OccurredAt)
            .ThenBy(ev => ev.RecordedAt)
            .ToListAsync(cancellationToken);

        var (lookups, absorbedCountEvents) = await LoadEventLookupsAsync(batches, standingLines, events, touchedContainerIds, liveContainers, locationMedia, db, lang, cancellationToken);
        foreach (var ev in events.Where(e => !absorbedCountEvents.Contains(e.Id)))
        {
            if (MapWorkEvent(ev, batches[0], lookups, lang) is { } mapped)
            {
                items.Add(mapped);
            }
        }
    }

    private static async Task<(EventLookups Lookups, HashSet<Guid> AbsorbedCountEvents)> LoadEventLookupsAsync(
        List<Batch> batches,
        List<StandingLine> standingLines,
        List<Event> events,
        List<Guid> touchedContainerIds,
        List<LifecycleContainer> liveContainers,
        LocationMediaResolver locationMedia,
        HortiplannerDbContext db,
        string lang,
        CancellationToken cancellationToken)
    {
        var actorIds = events.Select(e => e.RecordedBy).Distinct().ToList();
        var staffLabel = ServerText.Get(lang, "common.staff");
        var actors = actorIds.Count == 0
            ? []
            : await db.Users.AsNoTracking().Where(u => actorIds.Contains(u.Id)).ToDictionaryAsync(u => u.Id, u => u.UserName ?? staffLabel, cancellationToken);
        var allContainerIds = touchedContainerIds.Concat(events.Select(e => e.ContainerId).OfType<Guid>()).Distinct().ToList();
        var containers = allContainerIds.Count == 0
            ? []
            : await db.Containers.AsNoTracking().Where(c => allContainerIds.Contains(c.Id))
                .Select(c => new { c.Id, c.LabelCode, c.Kind, c.Trays, c.CellsPerTray, c.CellsUsed }).ToListAsync(cancellationToken);
        var labels = containers.ToDictionary(c => c.Id, c => c.LabelCode);
        var kinds = containers.ToDictionary(c => c.Id, c => c.Kind);
        var layouts = containers.Where(c => c.Trays is not null).ToDictionary(c => c.Id, c => TrayLayout.Describe(c.Trays, c.CellsPerTray, c.CellsUsed, lang)!);
        var places = await PlacePaths.LoadAsync(db, cancellationToken);
        var potSizes = await db.PotSizes.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.Name, cancellationToken);

        var correctedIds = events.Select(e => e.CorrectsEventId).OfType<Guid>().Distinct().ToArray();
        var originals = correctedIds.Length == 0
            ? []
            : await db.Events.AsNoTracking()
                .Where(e => correctedIds.Contains(e.Id))
                .Select(e => new { e.Id, Meta = new OriginalMeta(e.Type, e.OccurredAt) })
                .ToDictionaryAsync(e => e.Id, e => e.Meta, cancellationToken);

        var batchIdList = batches.Select(b => b.Id).ToList();
        var passportExamIds = batchIdList.Count == 0
            ? []
            : (await db.IssuedPassports.AsNoTracking()
                .Where(p => batchIdList.Contains(p.BatchId))
                .Select(p => p.ExaminationEventId)
                .ToListAsync(cancellationToken)).ToHashSet();

        var (linkedCounts, absorbed) = ResolveLinkedGerminationCounts(events);
        var eventTimeById = events.ToDictionary(
            e => e.Id,
            e => e.Type == EventType.Corrected && e.CorrectsEventId is { } cid && originals.TryGetValue(cid, out var o) ? o.OccurredAt : e.OccurredAt);
        var containerHistory = standingLines
            .Select(l => (l.ContainerId, EffectiveAt: eventTimeById.GetValueOrDefault(l.EventId, DateTimeOffset.MinValue), l.BatchId))
            .ToLookup(x => x.ContainerId, x => (x.EffectiveAt, x.BatchId));
        var liveByPair = liveContainers.ToDictionary(c => (c.ContainerId, c.BatchId));
        var liveByContainer = liveContainers.GroupBy(c => c.ContainerId).ToDictionary(g => g.Key, g => g.First());

        return (
            new EventLookups(batches.ToDictionary(b => b.Id), actors, labels, kinds, layouts, places, potSizes, standingLines.ToLookup(l => l.EventId), containerHistory, liveByPair, liveByContainer, originals, linkedCounts, passportExamIds, locationMedia),
            absorbed);
    }

    private static (Dictionary<Guid, EventStore.CountDetails> LinkedCounts, HashSet<Guid> Absorbed) ResolveLinkedGerminationCounts(List<Event> events)
    {
        var eventsById = events.ToDictionary(e => e.Id);
        var linked = new Dictionary<Guid, EventStore.CountDetails>();
        var absorbed = new HashSet<Guid>();
        var matches = events
            .Where(e => e.Type == EventType.Germinated)
            .Select(ev => (ev.Id, CountId: LifecycleEndpoints.TryReadCountEventId(ev.Payload)))
            .Where(pair => pair.CountId is not null)
            .Select(pair => (pair.Id, CountId: pair.CountId!.Value, Details: eventsById.TryGetValue(pair.CountId.Value, out var countEvent) ? EventStore.CountOf(countEvent.Payload) : null))
            .Where(match => match.Details is not null);
        foreach (var match in matches)
        {
            linked[match.Id] = match.Details!;
            absorbed.Add(match.CountId);
        }

        return (linked, absorbed);
    }

    private static LifecycleTimelineItem? MapWorkEvent(Event ev, Batch fallbackBatch, EventLookups lookups, string lang)
    {
        var evLines = lookups.LinesByEvent[ev.Id].ToList();
        var original = ev.Type == EventType.Corrected && ev.CorrectsEventId is { } cid ? lookups.Originals.GetValueOrDefault(cid) : null;
        if (ev.Type == EventType.Corrected && evLines.Count == 0 && ev.LocationId is null) return null;

        var effectiveType = original?.Type ?? ev.Type;
        var effectiveAt = original?.OccurredAt ?? ev.OccurredAt;
        var linkedCount = lookups.LinkedGerminationCounts.GetValueOrDefault(ev.Id);
        var (batch, batchIds) = ResolveEventBatches(ev.ContainerId, effectiveAt, evLines, linkedCount, fallbackBatch, lookups);
        var primaryContainerId = ev.ContainerId ?? evLines.FirstOrDefault()?.ContainerId;
        var primaryLabel = primaryContainerId is { } cId ? lookups.ContainerLabels.GetValueOrDefault(cId) : null;
        var displayQty = ComputeDisplayQuantity(effectiveType, evLines, linkedCount);
        var locationName = ev.LocationId is { } lid ? lookups.Places.GetValueOrDefault(lid) : null;
        var locationMedia = ev.LocationId is { } mediaLid ? lookups.Media.Resolve(mediaLid) : null;
        var potSizeName = ev.PotSizeId is { } pid ? lookups.PotSizes.GetValueOrDefault(pid) : null;
        var (stageLabel, headline, delta, extraDetail, healthOutcome) = DescribeWorkEvent(effectiveType, displayQty, primaryLabel, locationName, potSizeName, batch, ev.Payload, lang);
        // Work that fills a new tray says how it was laid out.
        var layout = effectiveType is EventType.Sown or EventType.Received or EventType.CuttingsTaken or EventType.PottedOn or EventType.PrickedOut
            && ev.ContainerId is { } filled
                ? lookups.ContainerLayouts.GetValueOrDefault(filled)
                : null;
        var isLive = primaryContainerId is { } liveCid
            && lookups.LiveByPair.TryGetValue((liveCid, batch.Id), out var live)
            && (live.Quantity > 0 || live.NotCounted);
        var editKind = effectiveType switch
        {
            EventType.Sown or EventType.Received or EventType.CuttingsTaken => "edit-batch",
            EventType.Germinated or EventType.PottedOn or EventType.PrickedOut or EventType.StockCounted or EventType.Lost or EventType.Moved or EventType.Ready when isLive => "count-container",
            _ => null,
        };
        var canUndo = ev.Type != EventType.Corrected
            && !PlantHealth.IsRecordedExamination(ev)
            && !lookups.PassportExamEventIds.Contains(ev.Id)
            && (effectiveType != EventType.Sold || WorkEndpoints.IsTraySale(ev.Payload));

        return new LifecycleTimelineItem(
            $"event-{ev.Id}",
            LifecycleTimelineKind.WorkEvent,
            effectiveType == EventType.Sold ? LifecycleSegment.Office : LifecycleSegment.Growing,
            effectiveAt,
            stageLabel,
            headline,
            delta,
            string.Join(" · ", BuildEventDetailParts(batchIds, batch, primaryLabel, locationName, potSizeName, layout, extraDetail, lookups.Batches, lang)),
            lookups.Actors.GetValueOrDefault(ev.RecordedBy),
            batch.Id,
            batch.TraceabilityCode,
            batchIds,
            primaryContainerId,
            primaryLabel,
            ev.Id,
            effectiveType,
            displayQty == 0 ? null : displayQty,
            null,
            editKind,
            null,
            BuildBranchChips(effectiveType, evLines, lookups, potSizeName, locationName, lang),
            HealthOutcome: healthOutcome,
            CanUndo: canUndo,
            LocationMedia: locationMedia);
    }

    private static (Batch Primary, List<Guid> BatchIds) ResolveEventBatches(
        Guid? containerId,
        DateTimeOffset effectiveAt,
        List<StandingLine> evLines,
        EventStore.CountDetails? linkedCount,
        Batch fallbackBatch,
        EventLookups lookups)
    {
        var batchIds = evLines.Select(l => l.BatchId).Distinct().ToList();
        if (batchIds.Count == 0 && linkedCount is not null && lookups.Batches.ContainsKey(linkedCount.BatchId))
        {
            batchIds.Add(linkedCount.BatchId);
        }

        if (batchIds.Count == 0 && containerId is { } cid)
        {
            var history = lookups.ContainerHistory[cid].ToList();
            batchIds = history
                .Where(h => h.EffectiveAt <= effectiveAt)
                .Select(h => h.BatchId)
                .Distinct()
                .ToList();
            if (batchIds.Count == 0)
            {
                batchIds = history.Select(h => h.BatchId).Distinct().ToList();
            }
        }

        var primaryBatchId = batchIds.FirstOrDefault() != Guid.Empty ? batchIds[0] : fallbackBatch.Id;
        var batch = lookups.Batches.GetValueOrDefault(primaryBatchId) ?? fallbackBatch;
        if (batchIds.Count == 0)
        {
            batchIds.Add(batch.Id);
        }

        return (batch, batchIds);
    }

    private static int ComputeDisplayQuantity(EventType effectiveType, List<StandingLine> evLines, EventStore.CountDetails? linkedCount) =>
        effectiveType switch
        {
            EventType.Germinated => linkedCount?.Counted ?? evLines.Where(l => l.QuantityChange > 0).Sum(l => l.QuantityChange),
            EventType.PrickedOut or EventType.PottedOn or EventType.Split => evLines.Where(l => l.QuantityChange > 0).Sum(l => l.QuantityChange),
            _ => evLines.Sum(l => l.QuantityChange),
        };

    private static List<LifecycleBranchChip> BuildBranchChips(
        EventType effectiveType,
        List<StandingLine> evLines,
        EventLookups lookups,
        string? potSizeName,
        string? locationName,
        string lang)
    {
        var fallbackTray = ServerText.Get(lang, "common.tray");
        var positive = evLines
            .Where(l => l.QuantityChange > 0)
            .Select(l =>
            {
                var live = lookups.LiveByContainer.GetValueOrDefault(l.ContainerId);
                var isTray = lookups.ContainerKinds.GetValueOrDefault(l.ContainerId) == ContainerKind.Tray;
                return new LifecycleBranchChip(
                    l.ContainerId,
                    lookups.ContainerLabels.GetValueOrDefault(l.ContainerId) ?? fallbackTray,
                    live?.Quantity ?? l.QuantityChange,
                    isTray ? null : live is not null ? live.PotSizeName : potSizeName,
                    live?.LocationName ?? locationName);
            })
            .ToList();

        var isTransfer = effectiveType is EventType.PrickedOut or EventType.PottedOn or EventType.Split;
        return positive.Count > 1 || (isTransfer && positive.Count > 0) ? positive : [];
    }

    private static List<string> BuildEventDetailParts(
        List<Guid> batchIds,
        Batch primaryBatch,
        string? primaryLabel,
        string? locationName,
        string? potSizeName,
        string? layout,
        string? extraDetail,
        Dictionary<Guid, Batch> batches,
        string lang)
    {
        var codes = batchIds.Select(id => batches.GetValueOrDefault(id)?.TraceabilityCode).OfType<string>().Distinct(StringComparer.Ordinal).ToList();
        var details = new List<string>
        {
            codes.Count > 1
                ? ServerText.Format(lang, "timeline.batchesCodes", ("codes", string.Join(", ", codes)))
                : ServerText.Format(lang, "timeline.batchCode", ("code", primaryBatch.TraceabilityCode)),
        };
        if (!string.IsNullOrWhiteSpace(primaryLabel)) details.Add(ServerText.Format(lang, "timeline.containerCode", ("label", primaryLabel)));
        if (!string.IsNullOrWhiteSpace(locationName)) details.Add(locationName);
        if (!string.IsNullOrWhiteSpace(potSizeName)) details.Add(potSizeName);
        if (layout is not null) details.Add(layout);
        if (!string.IsNullOrWhiteSpace(extraDetail)) details.Add(extraDetail);
        return details;
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeWorkEvent(
        EventType type,
        int qty,
        string? label,
        string? location,
        string? potSize,
        Batch batch,
        string payload,
        string lang)
    {
        var target = label ?? batch.TraceabilityCode;
        var transferExtra = type is EventType.PrickedOut or EventType.PottedOn
            && (EventStore.IsUncountedSource(payload) || EventStore.IsUncountedRemaining(payload))
                ? ServerText.Get(lang, "timeline.event.uncountedRest")
                : null;

        if (ProductionEndpoints.IsStartDateUnknown(payload))
        {
            var absQty = Math.Abs(qty);
            var alreadyStage = ServerText.Get(lang, "timeline.event.alreadyGrowingStage");
            var alreadyDetail = ServerText.Get(lang, "timeline.event.startDateUnknown");
            var alreadyDelta = qty > 0 ? ServerText.Plural(lang, "timeline.event.arrivedDelta", qty) : null;
            return type switch
            {
                EventType.Sown => (alreadyStage, ServerText.Plural(lang, "timeline.event.alreadyGrowingSeedHeadline", absQty, ("target", target)), alreadyDelta, alreadyDetail, null),
                EventType.Received => (alreadyStage, ServerText.Plural(lang, "timeline.event.alreadyGrowingBoughtHeadline", absQty, ("target", target)), alreadyDelta, alreadyDetail, null),
                EventType.CuttingsTaken => (alreadyStage, ServerText.Plural(lang, "timeline.event.alreadyGrowingCuttingsHeadline", absQty, ("target", target)), alreadyDelta, alreadyDetail, null),
                _ => (alreadyStage, ServerText.Plural(lang, "timeline.event.alreadyGrowingHeadline", absQty, ("target", target)), alreadyDelta, alreadyDetail, null),
            };
        }

        return type switch
        {
            EventType.Sown => DescribeSownWorkEvent(qty, label, batch, lang),
            EventType.Received or EventType.CuttingsTaken or EventType.Germinated or EventType.PrickedOut or EventType.PottedOn or EventType.Moved =>
                DescribePropagationOrMoveEvent(type, qty, label, target, location, potSize, transferExtra, payload, lang),
            EventType.Treated => DescribeTreatmentEvent(label, batch.TraceabilityCode, payload, lang),
            EventType.Examined => DescribeExaminationEvent(label, batch.TraceabilityCode, payload, lang),
            _ => DescribeStockOrCareEvent(type, qty, target, payload, lang),
        };
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeSownWorkEvent(
        int qty, string? label, Batch batch, string lang)
    {
        var sown = DescribeSownEvent(qty, label, batch, lang);
        return (sown.StageLabel, sown.Headline, sown.Delta, sown.ExtraDetail, null);
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribePropagationOrMoveEvent(
        EventType type, int qty, string? label, string target, string? location, string? potSize, string? transferExtra, string payload, string lang) => type switch
        {
            EventType.Received => (
                ServerText.Get(lang, "timeline.event.arrivedStage"),
                ServerText.Plural(lang, "timeline.event.arrivedHeadline", Math.Abs(qty), ("target", target)),
                qty > 0 ? ServerText.Plural(lang, "timeline.event.arrivedDelta", qty) : null, null, null),
            EventType.CuttingsTaken => (
                ServerText.Get(lang, "timeline.event.cuttingsStage"),
                ServerText.Plural(lang, "timeline.event.cuttingsHeadline", Math.Abs(qty), ("target", target)),
                qty > 0 ? ServerText.Plural(lang, "timeline.event.cuttingsDelta", qty) : null, null, null),
            EventType.Germinated => (
                ServerText.Get(lang, "timeline.event.germinatedStage"),
                qty > 0 ? ServerText.Plural(lang, "timeline.event.germinatedHeadlineQty", qty) : ServerText.Format(lang, "timeline.event.germinatedHeadlineBare", ("target", target)),
                qty > 0 ? ServerText.Format(lang, "timeline.event.germinatedDelta", ("qty", qty)) : null, null, null),
            EventType.PrickedOut => (
                ServerText.Get(lang, "timeline.event.prickedOutStage"),
                qty > 0 ? ServerText.Plural(lang, "timeline.event.prickedOutHeadlineQty", qty) : ServerText.Format(lang, "timeline.event.prickedOutHeadlineBare", ("target", target)),
                qty > 0 ? ServerText.Format(lang, "timeline.event.movedDelta", ("qty", qty)) : null, transferExtra, null),
            EventType.PottedOn => (
                ServerText.Get(lang, "timeline.event.pottedOnStage"),
                potSize is not null ? ServerText.Format(lang, "timeline.event.pottedOnHeadlineInto", ("potSize", potSize)) : ServerText.Get(lang, "timeline.event.pottedOnHeadlineBare"),
                qty > 0 ? ServerText.Format(lang, "timeline.event.pottedOnDelta", ("qty", qty)) : null, transferExtra, null),
            _ => DescribeMovedEvent(label, location, payload, lang),
        };

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeMovedEvent(
        string? label, string? location, string payload, string lang)
    {
        var movedTarget = label ?? ServerText.Get(lang, "timeline.event.containerFallback");
        var headline = location is not null
            ? ServerText.Format(lang, "timeline.event.movedHeadlineTo", ("target", movedTarget), ("location", location))
            : ServerText.Format(lang, "timeline.event.movedHeadlineBare", ("target", movedTarget));
        return (ServerText.Get(lang, "timeline.event.movedStage"), headline, null, FormatInspectorInstruction(payload, lang), null);
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeStockOrCareEvent(
        EventType type, int qty, string target, string payload, string lang)
    {
        var signedQty = $"{(qty >= 0 ? "+" : string.Empty)}{qty}";
        return type switch
        {
            EventType.Lost => DescribeLossEvent(qty, target, payload, lang),
            EventType.Split => (
                ServerText.Get(lang, "timeline.event.splitStage"),
                qty > 0 ? ServerText.Plural(lang, "timeline.event.splitHeadlineQty", qty, ("target", target)) : ServerText.Format(lang, "timeline.event.splitHeadlineBare", ("target", target)),
                qty > 0 ? ServerText.Format(lang, "timeline.event.movedDelta", ("qty", qty)) : null, null, null),
            EventType.Sold when qty > 0 => (
                ServerText.Get(lang, "timeline.event.creditStage"),
                ServerText.Plural(lang, "timeline.event.creditHeadline", qty),
                ServerText.Format(lang, "timeline.event.creditDelta", ("qty", qty)), null, null),
            EventType.Sold => (
                ServerText.Get(lang, "timeline.event.soldStage"),
                ServerText.Plural(lang, "timeline.event.soldHeadline", Math.Abs(qty)),
                qty != 0 ? ServerText.Format(lang, "timeline.event.soldDelta", ("qty", Math.Abs(qty))) : null, null, null),
            EventType.StockCounted when EventStore.IsRough(payload) => (
                ServerText.Get(lang, "timeline.event.countedStage"),
                ServerText.Format(lang, "timeline.event.roughCountHeadline", ("delta", signedQty)),
                qty != 0 ? $"~{signedQty}" : ServerText.Get(lang, "timeline.event.roughCountDeltaZero"), null, null),
            EventType.StockCounted => (
                ServerText.Get(lang, "timeline.event.countedStage"),
                ServerText.Format(lang, "timeline.event.stockCountHeadline", ("delta", signedQty)),
                qty != 0 ? signedQty : ServerText.Get(lang, "timeline.event.stockCountDeltaZero"), null, null),
            EventType.Ready => (
                ServerText.Get(lang, "timeline.event.readyStage"),
                ServerText.Format(lang, "timeline.event.readyHeadline", ("target", target)), null, null, null),
            EventType.Note => (
                ServerText.Get(lang, "timeline.event.noteStage"),
                ServerText.Format(lang, "timeline.event.noteHeadline", ("target", target)), null, TrimNotePreview(ReadJsonText(payload, "note")), null),
            _ => (
                ServerText.Get(lang, "timeline.event.workStage"),
                ServerText.Format(lang, "timeline.event.workHeadline", ("target", target)), null, null, null),
        };
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeLossEvent(
        int qty, string target, string payload, string lang)
    {
        var lossReason = FormatLossReason(ReadJsonText(payload, "reason"), lang);
        return (
            ServerText.Get(lang, "timeline.event.lossStage"),
            qty != 0 ? ServerText.Plural(lang, "timeline.event.lossHeadlineQty", Math.Abs(qty)) : ServerText.Format(lang, "timeline.event.lossHeadlineBare", ("target", target)),
            qty != 0 ? ServerText.Format(lang, "timeline.event.lossDelta", ("qty", Math.Abs(qty))) : null,
            lossReason is null ? null : ServerText.Format(lang, "timeline.event.lossReasonDetail", ("reason", lossReason)),
            null);
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeTreatmentEvent(
        string? label,
        string batchCode,
        string payload,
        string lang)
    {
        var product = ReadJsonText(payload, "product");
        var dose = ReadJsonText(payload, "dose");
        var area = ReadJsonText(payload, "area");
        var mapp = ReadJsonText(payload, "mappNumber");
        var target = label ?? batchCode;
        var treatedHeadline = string.IsNullOrWhiteSpace(product)
            ? ServerText.Format(lang, "timeline.event.treatedHeadlineBare", ("target", target))
            : ServerText.Format(lang, "timeline.event.treatedHeadlineWith", ("target", target), ("product", product));
        var parts = new List<string>();
        if (!string.IsNullOrWhiteSpace(mapp)) parts.Add($"MAPP {mapp}");
        if (!string.IsNullOrWhiteSpace(area)) parts.Add(ServerText.Format(lang, "timeline.event.treatedArea", ("area", area)));
        if (FormatInspectorInstruction(payload, lang) is { } instr) parts.Add(instr);
        return (
            ServerText.Get(lang, "timeline.event.treatedStage"),
            treatedHeadline,
            dose,
            parts.Count == 0 ? null : string.Join(" · ", parts),
            null);
    }

    private static string? FormatInspectorInstruction(string? payload, string lang)
    {
        if (string.IsNullOrWhiteSpace(payload))
        {
            return null;
        }

        try
        {
            using var doc = JsonDocument.Parse(payload);
            if (!doc.RootElement.TryGetProperty("inspectorInstruction", out var instr) || instr.ValueKind != JsonValueKind.Object)
            {
                return null;
            }

            static string? Prop(JsonElement el, string name) =>
                el.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(v.GetString()) ? v.GetString()!.Trim() : null;
            var who = Prop(instr, "who");
            var on = Prop(instr, "instructedOn") is { } day && DateOnly.TryParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var instructedOn)
                ? AppLanguage.FormatShortDate(instructedOn, lang)
                : null;
            var note = Prop(instr, "note");
            if (note is null)
            {
                return (who, on) switch
                {
                    (not null, not null) => ServerText.Format(lang, "timeline.inspector.whoAndOn", ("who", who), ("on", on)),
                    (not null, null) => ServerText.Format(lang, "timeline.inspector.who", ("who", who)),
                    (null, not null) => ServerText.Format(lang, "timeline.inspector.on", ("on", on)),
                    _ => null,
                };
            }

            return (who, on) switch
            {
                (not null, not null) => ServerText.Format(lang, "timeline.inspector.whoAndOnNote", ("who", who), ("on", on), ("note", note)),
                (not null, null) => ServerText.Format(lang, "timeline.inspector.whoNote", ("who", who), ("note", note)),
                (null, not null) => ServerText.Format(lang, "timeline.inspector.onNote", ("on", on), ("note", note)),
                _ => ServerText.Format(lang, "timeline.inspector.bareNote", ("note", note)),
            };
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeExaminationEvent(
        string? label,
        string batchCode,
        string payload,
        string lang)
    {
        var health = ReadJsonText(payload, "plantHealth");
        var findings = ReadJsonText(payload, "findings");
        var target = label ?? batchCode;
        return health switch
        {
            "Suspected" => (
                ServerText.Get(lang, "timeline.event.healthHoldStage"),
                ServerText.Format(lang, "timeline.event.healthHoldHeadline", ("target", target)),
                ServerText.Get(lang, "timeline.event.healthHoldDelta"),
                findings, "Suspected"),
            "Released" => (
                ServerText.Get(lang, "timeline.event.healthClearedStage"),
                ServerText.Format(lang, "timeline.event.healthClearedHeadline", ("target", target)),
                ServerText.Get(lang, "timeline.event.healthClearedDelta"),
                findings, "Released"),
            "Clear" => (
                ServerText.Get(lang, "timeline.event.healthCheckStage"),
                ServerText.Format(lang, "timeline.event.healthClearHeadline", ("target", target)),
                ServerText.Get(lang, "timeline.event.healthClearDelta"),
                findings, "Clear"),
            "MinorProblem" => (
                ServerText.Get(lang, "timeline.event.healthCheckStage"),
                ServerText.Format(lang, "timeline.event.healthMinorHeadline", ("target", target)),
                ServerText.Get(lang, "timeline.event.healthMinorDelta"),
                findings, "MinorProblem"),
            _ => (
                ServerText.Get(lang, "timeline.event.healthCheckStage"),
                ServerText.Format(lang, "timeline.event.healthBareHeadline", ("target", target)),
                null, findings, health),
        };
    }

    private static string? ReadJsonText(string? payload, string propertyName)
    {
        if (string.IsNullOrWhiteSpace(payload))
        {
            return null;
        }

        try
        {
            using var doc = JsonDocument.Parse(payload);
            return doc.RootElement.TryGetProperty(propertyName, out var value) && value.ValueKind == JsonValueKind.String
                ? value.GetString()?.Trim()
                : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private static string? FormatLossReason(string? reason, string lang) => reason switch
    {
        null or "" => null,
        "FailedToGerminate" => ServerText.Get(lang, "timeline.lossReason.FailedToGerminate"),
        "DampingOff" => ServerText.Get(lang, "timeline.lossReason.DampingOff"),
        "Pest" => ServerText.Get(lang, "timeline.lossReason.Pest"),
        "Disease" => ServerText.Get(lang, "timeline.lossReason.Disease"),
        "Frost" => ServerText.Get(lang, "timeline.lossReason.Frost"),
        "Other" => ServerText.Get(lang, "timeline.lossReason.Other"),
        _ => reason,
    };

    private static string? TrimNotePreview(string? note) =>
        string.IsNullOrWhiteSpace(note) ? null
        : note.Length <= 240 ? note
        : string.Concat(note.AsSpan(0, 237), "...");

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail) DescribeSownEvent(int qty, string? label, Batch batch, string lang)
    {
        var stage = ServerText.Get(lang, "timeline.sown.stage");
        var headline = ServerText.Format(lang, "timeline.sown.headline", ("target", label ?? batch.TraceabilityCode));
        if (qty > 0)
        {
            return (stage, headline, ServerText.Plural(lang, "timeline.sown.deltaSeeds", qty), null);
        }

        if (batch.SownAs == SownMeasure.About && batch.SownAmount is { } aboutCount)
        {
            return (stage, headline, ServerText.PluralDecimal(lang, "timeline.sown.deltaAboutSeeds", aboutCount, "0"), null);
        }

        if (batch.SownAs == SownMeasure.Grams && batch.SownAmount is { } grams)
        {
            return (stage, headline, ServerText.Format(lang, "timeline.sown.deltaGrams", ("amount", AppLanguage.FormatQuantity(grams, lang, "0.###"))), null);
        }

        if (batch.SownAs == SownMeasure.Packet)
        {
            var share = batch.PacketShare switch
            {
                PacketShare.Whole when batch.SownAmount is > 1m => ServerText.PluralDecimal(lang, "timeline.sown.wholePackets", batch.SownAmount.Value, "0.###"),
                PacketShare.Whole => ServerText.Get(lang, "timeline.sown.wholePacket"),
                PacketShare.Half => ServerText.Get(lang, "timeline.sown.halfPacket"),
                _ => ServerText.Get(lang, "timeline.sown.partPacket"),
            };
            if (!string.IsNullOrWhiteSpace(batch.PacketSays))
            {
                return batch.PacketSays.Length <= 40
                    ? (stage, headline, $"{share} ({batch.PacketSays})", null)
                    : (stage, headline, share, ServerText.Format(lang, "timeline.sown.packetSays", ("text", batch.PacketSays)));
            }

            return (stage, headline, share, null);
        }

        return (stage, headline, stage, null);
    }

    private static void AddCostItems(
        List<LifecycleTimelineItem> items,
        List<Batch> batches,
        OverviewData data,
        bool showCosts,
        string lang)
    {
        if (!showCosts || batches.Count == 0 || data.Costings is null)
        {
            return;
        }

        foreach (var batch in batches)
        {
            if (!data.Costings.Batches.TryGetValue(batch.Id, out var costing))
            {
                continue;
            }

            if (TryMakeSeedOriginItem(batch, costing, lang) is { } originItem)
            {
                items.Add(originItem);
            }

            var activeEntries = new List<BatchCostings.CostEntry>();
            if (costing.Material.Entry is { Answer: CostAnswer.Amount, Cost: not null } matEntry)
            {
                activeEntries.Add(matEntry);
            }

            activeEntries.AddRange(costing.Others);
            foreach (var cost in activeEntries)
            {
                var amount = data.VatRegistered ? cost.Cost!.BeforeVat : cost.Cost!.WithVat;
                var label = ServerText.Get(lang, data.VatRegistered ? "timeline.cost.beforeVat" : "timeline.cost.withVat");
                items.Add(new LifecycleTimelineItem(
                    $"cost-{cost.Id}",
                    LifecycleTimelineKind.BatchCost,
                    LifecycleSegment.Office,
                    cost.OccurredAt,
                    ServerText.Get(lang, "timeline.cost.stage"),
                    string.IsNullOrWhiteSpace(cost.Note)
                        ? ServerText.Format(lang, "timeline.cost.recorded", ("kind", cost.Kind))
                        : cost.Note,
                    FormatMoney(amount, lang),
                    ServerText.Format(lang, "timeline.cost.detail", ("code", batch.TraceabilityCode), ("vatLabel", label), ("amount", FormatMoney(amount, lang))),
                    cost.AddedBy,
                    batch.Id,
                    batch.TraceabilityCode,
                    [batch.Id],
                    null,
                    null,
                    null,
                    null,
                    null,
                    amount,
                    "add-cost",
                    null,
                    []));
            }
        }
    }

    private static LifecycleTimelineItem? TryMakeSeedOriginItem(Batch batch, BatchCostings.BatchCosting costing, string lang)
    {
        if (batch.Source != BatchSource.SeedLot
            || batch.PurchaseLineId is not null
            || batch.SeedStockId is not null
            || costing.Material.Purchase is not null
            || costing.Material.Entry is not { Answer: CostAnswer.Free or CostAnswer.NotKnown } entry)
        {
            return null;
        }

        var isFree = entry.Answer == CostAnswer.Free;
        return new LifecycleTimelineItem(
            $"cost-{entry.Id}",
            LifecycleTimelineKind.BatchCost,
            LifecycleSegment.Office,
            entry.OccurredAt,
            ServerText.Get(lang, "timeline.seedOrigin.stage"),
            ServerText.Get(lang, isFree ? "timeline.seedOrigin.ownSeed" : "timeline.seedOrigin.noInvoice"),
            isFree ? FormatMoney(0m, lang) : ServerText.Get(lang, "timeline.seedOrigin.costUnknown"),
            ServerText.Format(lang, isFree ? "timeline.seedOrigin.detailFree" : "timeline.seedOrigin.detailUnknown", ("code", batch.TraceabilityCode)),
            entry.AddedBy,
            batch.Id,
            batch.TraceabilityCode,
            [batch.Id],
            null,
            null,
            null,
            null,
            null,
            isFree ? 0m : (decimal?)null,
            null,
            null,
            []);
    }

    private static async Task AddPassportItemsAsync(
        List<LifecycleTimelineItem> items,
        List<Batch> batches,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        bool showCosts,
        Guid? currentUserId,
        HortiplannerDbContext db,
        string lang,
        CancellationToken cancellationToken)
    {
        var batchIds = batches.Select(b => b.Id).ToList();
        var batchById = batches.ToDictionary(b => b.Id);
        if (batchIds.Count > 0)
        {
            var issued = await db.IssuedPassports.AsNoTracking()
                .Where(p => batchIds.Contains(p.BatchId))
                .OrderBy(p => p.CreatedAt)
                .ToListAsync(cancellationToken);

            foreach (var passport in issued)
            {
                items.Add(MakeIssuedPassportItem(passport, batchById[passport.BatchId], showCosts, currentUserId, lang));
            }
        }

        await AddReceivedPassportItemsAsync(items, batchIds, batchById, stockDetail, db, lang, cancellationToken);
    }

    private static LifecycleTimelineItem MakeIssuedPassportItem(
        IssuedPassport passport, Batch batch, bool showCosts, Guid? currentUserId, string lang)
    {
        var recipient = (showCosts || (currentUserId is { } uid && passport.IssuedBy == uid)) && !string.IsNullOrWhiteSpace(passport.IssuedTo)
            ? passport.IssuedTo
            : null;
        var notUsed = passport.VoidedAt is not null;
        var headline = notUsed
            ? recipient is not null
                ? ServerText.Plural(lang, "timeline.passport.voidedHeadlineTo", passport.Quantity, ("recipient", recipient))
                : ServerText.Plural(lang, "timeline.passport.voidedHeadlineBare", passport.Quantity)
            : recipient is not null
                ? ServerText.Plural(lang, "timeline.passport.issuedHeadlineTo", passport.Quantity, ("recipient", recipient))
                : ServerText.Plural(lang, "timeline.passport.issuedHeadlineBare", passport.Quantity);
        var detail = notUsed
            ? passport.VoidedOn is { } voidedOn
                ? ServerText.Format(lang, "timeline.passport.voidedDetailDated", ("day", AppLanguage.FormatShortDate(voidedOn, lang)), ("reason", passport.VoidReason), ("partA", passport.PartA), ("partD", passport.PartD))
                : ServerText.Format(lang, "timeline.passport.voidedDetailBare", ("reason", passport.VoidReason), ("partA", passport.PartA), ("partD", passport.PartD))
            : ServerText.Format(lang, "timeline.passport.issuedDetail", ("partA", passport.PartA), ("partD", passport.PartD));

        return new LifecycleTimelineItem(
            $"passport-issued-{passport.Id}",
            LifecycleTimelineKind.PassportIssued,
            LifecycleSegment.Office,
            new DateTimeOffset(passport.IssuedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero),
            notUsed ? ServerText.Get(lang, "timeline.passport.voidedStage") : "UK Plant Passport",
            headline,
            $"{passport.PartB} · {passport.PartC}",
            detail,
            null,
            batch.Id,
            batch.TraceabilityCode,
            [batch.Id],
            passport.ContainerId,
            null,
            null,
            null,
            passport.Quantity,
            null,
            null,
            null,
            []);
    }

    private static async Task AddReceivedPassportItemsAsync(
        List<LifecycleTimelineItem> items,
        List<Guid> batchIds,
        Dictionary<Guid, Batch> batchById,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        HortiplannerDbContext db,
        string lang,
        CancellationToken cancellationToken)
    {
        var seen = new HashSet<Guid>();
        if (stockDetail is not null)
        {
            foreach (var passport in stockDetail.Passports)
            {
                seen.Add(passport.Id);
                items.Add(MakeReceivedPassportItem(passport.Id, passport.ReceivedOn, passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.Status.ToString(), null, null, lang));
            }
        }

        if (batchIds.Count == 0)
        {
            return;
        }

        var batchPassports = await db.Set<ReceivedPassport>().AsNoTracking()
            .Where(p => p.BatchId != null && batchIds.Contains(p.BatchId.Value))
            .OrderBy(p => p.ReceivedOn)
            .ThenBy(p => p.Id)
            .ToListAsync(cancellationToken);

        foreach (var passport in batchPassports)
        {
            if (!seen.Add(passport.Id)) continue;
            var batch = passport.BatchId is { } bid ? batchById.GetValueOrDefault(bid) : null;
            items.Add(MakeReceivedPassportItem(passport.Id, passport.ReceivedOn, passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.Status.ToString(), batch?.Id, batch?.TraceabilityCode, lang));
        }
    }

    private static LifecycleTimelineItem MakeReceivedPassportItem(
        Guid id,
        DateOnly receivedOn,
        string partA,
        string partB,
        string? partC,
        string partD,
        string status,
        Guid? batchId,
        string? batchCode,
        string lang) => new(
            $"passport-received-{id}",
            LifecycleTimelineKind.PassportReceived,
            LifecycleSegment.Office,
            new DateTimeOffset(receivedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero),
            ServerText.Get(lang, "timeline.passport.receivedStage"),
            ServerText.Format(lang, "timeline.passport.receivedHeadline", ("partA", partA)),
            $"{partB} · {partD}",
            string.IsNullOrWhiteSpace(partC) ? status : ServerText.Format(lang, "timeline.passport.receivedDetailLot", ("partC", partC), ("status", status)),
            null,
            batchId,
            batchCode,
            batchId is { } bid ? [bid] : [],
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            []);

    private static List<LifecycleTimelineItem> ApplySeedStockLedger(
        List<LifecycleTimelineItem> ordered,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        List<Batch> batches,
        string lang)
    {
        if (stockDetail is null)
        {
            return ordered;
        }

        var s = stockDetail.Item;
        var seedBatches = batches.ToDictionary(b => b.Id);
        var adjustmentsById = stockDetail.Adjustments.ToDictionary(a => $"seed-adj-{a.Id}", StringComparer.Ordinal);
        var running = s.InitialAmount;
        var cumulativeUsed = 0m;
        var result = new List<LifecycleTimelineItem>(ordered.Count);

        foreach (var item in ordered)
        {
            if (item.Kind == LifecycleTimelineKind.SeedStock)
            {
                result.Add(item with
                {
                    StockBalanceAfter = ServerText.Format(lang, "timeline.ledger.startedWith",
                        ("amount", AppLanguage.FormatQuantity(s.InitialAmount, lang)),
                        ("unit", FormatSeedUnit(s.Unit, s.InitialAmount, lang))),
                });
                continue;
            }

            if (item.Kind == LifecycleTimelineKind.WorkEvent
                && item.EventType == EventType.Sown
                && item.BatchId is { } bid
                && seedBatches.TryGetValue(bid, out var batch))
            {
                result.Add(ApplySownLedger(item, s, batch, ref running, ref cumulativeUsed, lang));
                continue;
            }

            if (item.Kind == LifecycleTimelineKind.SeedAdjustment && adjustmentsById.TryGetValue(item.Id, out var adj))
            {
                result.Add(ApplyAdjustmentLedger(item, s.Unit, adj, ref running, lang));
                continue;
            }

            result.Add(item);
        }

        return result;
    }

    private static LifecycleTimelineItem ApplySownLedger(
        LifecycleTimelineItem item,
        SeedStockReads.SeedStockResponse stock,
        Batch batch,
        ref decimal running,
        ref decimal cumulativeUsed,
        string lang)
    {
        if (batch.SeedStockUsed is { } used and > 0m)
        {
            var prevUsed = cumulativeUsed;
            cumulativeUsed = decimal.Round(cumulativeUsed + used, 3);
            running = Math.Max(0m, decimal.Round(running - used, 3));
            return item with
            {
                PacketProgress = BuildPacketProgress(stock.Unit, stock.InitialAmount, prevUsed, used, cumulativeUsed, lang),
                StockBalanceAfter = FormatRemainingAfter(stock.Unit, running, lang),
            };
        }

        var action = stock.RemainingUncertain && stock.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown
            ? "UncertainBalance"
            : null;
        return item with
        {
            IsUnmeasuredSowing = true,
            StockBalanceAfter = ServerText.Get(lang, "timeline.ledger.usageUnmeasured"),
            ActionNeeded = item.ActionNeeded ?? action,
        };
    }

    private static LifecycleTimelineItem ApplyAdjustmentLedger(
        LifecycleTimelineItem item,
        SeedStockUnit unit,
        SeedStockReads.SeedStockAdjustmentItem adj,
        ref decimal running,
        string lang)
    {
        switch (adj.Kind)
        {
            case SeedStockAdjustmentKind.Confirm when adj.Amount is { } confirmedAmt:
                running = Math.Max(0m, decimal.Round(confirmedAmt, 3));
                return item with { StockBalanceAfter = FormatRemainingAfter(unit, running, lang) };
            case SeedStockAdjustmentKind.Adjust when adj.Amount is { } deltaAmt:
                running = Math.Max(0m, decimal.Round(running + deltaAmt, 3));
                return item with { StockBalanceAfter = FormatRemainingAfter(unit, running, lang) };
            case SeedStockAdjustmentKind.Finish:
                running = 0m;
                return item with { StockBalanceAfter = ServerText.Get(lang, "timeline.seedStock.deltaFinished") };
            case SeedStockAdjustmentKind.Discard:
                running = 0m;
                return item with { StockBalanceAfter = ServerText.Get(lang, "timeline.seedStock.deltaDiscarded") };
            default:
                return item;
        }
    }

    private static string? BuildPacketProgress(
        SeedStockUnit unit,
        decimal initialAmount,
        decimal prevUsed,
        decimal used,
        decimal cumulativeUsed,
        string lang)
    {
        if (unit != SeedStockUnit.Packets || initialAmount <= 1m)
        {
            return null;
        }

        var totalText = AppLanguage.FormatQuantity(initialAmount, lang);
        if (used == 1m && decimal.Truncate(prevUsed) == prevUsed)
        {
            return ServerText.Format(lang, "timeline.ledger.packetSingle", ("index", (int)prevUsed + 1), ("total", totalText));
        }

        if (used > 1m && decimal.Truncate(used) == used && decimal.Truncate(prevUsed) == prevUsed)
        {
            return ServerText.Format(lang, "timeline.ledger.packetRange", ("from", (int)prevUsed + 1), ("to", (int)cumulativeUsed), ("total", totalText));
        }

        return ServerText.Format(lang, "timeline.ledger.packetFraction", ("used", AppLanguage.FormatQuantity(used, lang)), ("total", totalText));
    }

    private static string FormatRemainingAfter(SeedStockUnit unit, decimal remaining, string lang) =>
        remaining <= 0m
            ? ServerText.Get(lang, "timeline.ledger.usedUp")
            : ServerText.Format(lang, "timeline.seedStock.deltaLeft",
                ("amount", AppLanguage.FormatQuantity(remaining, lang)),
                ("unit", FormatSeedUnit(unit, remaining, lang)));

    private static string FormatMoney(decimal amount, string lang) => AppLanguage.FormatPounds(amount, lang);

    private static string FormatSeedUnit(SeedStockUnit unit, decimal amount, string lang) => unit switch
    {
        SeedStockUnit.Packets => ServerText.PluralDecimal(lang, "units.packet", amount),
        SeedStockUnit.Grams => ServerText.Get(lang, "units.grams"),
        SeedStockUnit.Seeds => ServerText.PluralDecimal(lang, "units.seed", amount),
        _ => unit.ToString().ToLowerInvariant(),
    };

    internal sealed class LocationMediaResolver
    {
        private const double CanvasWidth = 80.0;
        private const double CanvasHeight = 60.0;
        private const double CanvasPad = 5.0;

        private sealed record LocationRow(Guid Id, Guid? ParentId, string Name, LocationKind Kind, string? Outline, string? PictureOutline);

        private readonly Dictionary<Guid, LocationRow> byId;
        private readonly Dictionary<Guid, Guid> firstPhotoByLocation;
        private readonly bool placesMapEnabled;
        private readonly bool onPicture;
        private readonly Dictionary<Guid, TimelineLocationMedia?> cache = [];

        private LocationMediaResolver(
            Dictionary<Guid, LocationRow> byId,
            Dictionary<Guid, Guid> firstPhotoByLocation,
            bool placesMapEnabled,
            bool onPicture)
        {
            this.byId = byId;
            this.firstPhotoByLocation = firstPhotoByLocation;
            this.placesMapEnabled = placesMapEnabled;
            this.onPicture = onPicture;
        }

        internal static async Task<LocationMediaResolver> LoadAsync(
            bool placesMapEnabled,
            HortiplannerDbContext db,
            CancellationToken cancellationToken)
        {
            var rows = await db.Locations.AsNoTracking()
                .Where(l => l.ArchivedAt == null)
                .Select(l => new LocationRow(l.Id, l.ParentId, l.Name, l.Kind, l.Outline, l.PictureOutline))
                .ToListAsync(cancellationToken);

            var photos = await db.CatalogueEntryPhotos.AsNoTracking()
                .Where(p => p.Entry == CataloguePhotoEntry.Location)
                .OrderBy(p => p.Id)
                .Select(p => new { p.EntryId, p.Id })
                .ToListAsync(cancellationToken);

            var firstPhotos = photos
                .GroupBy(p => p.EntryId)
                .ToDictionary(g => g.Key, g => g.First().Id);

            var usePictureMap = false;
            if (placesMapEnabled)
            {
                var settings = await db.GetNurserySettingsAsync(cancellationToken);
                usePictureMap = settings.MapUsesPicture && await db.MapPictures.AsNoTracking().AnyAsync(cancellationToken);
            }

            return new LocationMediaResolver(rows.ToDictionary(r => r.Id), firstPhotos, placesMapEnabled, usePictureMap);
        }

        internal TimelineLocationMedia? Resolve(Guid locationId)
        {
            if (cache.TryGetValue(locationId, out var existing))
            {
                return existing;
            }

            if (!byId.TryGetValue(locationId, out var loc))
            {
                cache[locationId] = null;
                return null;
            }

            var path = BuildPath(locationId);
            var (photoId, photoFromParent, photoSourceName) = FindPhoto(locationId);
            var shapes = placesMapEnabled ? BuildMapShapes(loc) : [];
            var resolved = photoId is null && shapes.Count == 0 && string.Equals(path, loc.Name, StringComparison.Ordinal)
                ? null
                : new TimelineLocationMedia(loc.Id, loc.Name, path, loc.Kind, photoId, photoFromParent, onPicture, shapes, photoSourceName);

            cache[locationId] = resolved;
            return resolved;
        }

        /// <summary>The place's full path, such as "Example Nursery, Polytunnel 1, Bench 3", or null if it isn't a live place.</summary>
        internal string? PathOf(Guid locationId) => byId.ContainsKey(locationId) ? BuildPath(locationId) : null;

        internal string? NameOf(Guid locationId) => byId.TryGetValue(locationId, out var row) ? row.Name : null;

        private string BuildPath(Guid locationId)
        {
            var segments = new List<string>();
            var seen = new HashSet<Guid>();
            var current = (Guid?)locationId;
            while (current is { } id && seen.Add(id) && byId.TryGetValue(id, out var row))
            {
                segments.Add(row.Name);
                current = row.ParentId;
            }

            segments.Reverse();
            return string.Join(", ", segments);
        }

        private (Guid? PhotoId, bool FromParent, string? SourceName) FindPhoto(Guid locationId)
        {
            var seen = new HashSet<Guid>();
            var current = (Guid?)locationId;
            while (current is { } id && seen.Add(id) && byId.TryGetValue(id, out var row))
            {
                if (firstPhotoByLocation.TryGetValue(id, out var photoId))
                {
                    var fromParent = id != locationId;
                    return (photoId, fromParent, fromParent ? row.Name : null);
                }

                current = row.ParentId;
            }

            return (null, false, null);
        }

        private List<TimelineMapShape> BuildMapShapes(LocationRow target)
        {
            var mapped = LoadMappedOutlines();
            var highlightLoc = FindNearestMappedLocation(target.Id, mapped);
            if (highlightLoc is null)
            {
                return [];
            }

            var targetRaw = mapped[highlightLoc.Id].Raw;
            var cosLat = onPicture
                ? 1.0
                : Math.Max(MinGeoScaleCos, Math.Cos(targetRaw.Average(p => p[0]) * Math.PI / 180.0));

            var projected = ProjectSameSiteOutlines(mapped, highlightLoc, cosLat);
            return ScaleShapesToCanvas(projected, highlightLoc);
        }

        private Dictionary<Guid, (LocationRow Row, double[][] Raw)> LoadMappedOutlines() =>
            byId.Values
                .Select(row => (Row: row, Pts: TryParseOutline(onPicture ? row.PictureOutline : row.Outline)))
                .Where(item => item.Pts is not null)
                .ToDictionary(item => item.Row.Id, item => (item.Row, item.Pts!));

        private Dictionary<Guid, (LocationRow Row, (double X, double Y)[] Pts)> ProjectSameSiteOutlines(
            Dictionary<Guid, (LocationRow Row, double[][] Raw)> mapped,
            LocationRow highlightLoc,
            double cosLat)
        {
            var projected = new Dictionary<Guid, (LocationRow Row, (double X, double Y)[] Pts)>();
            var targetSite = RootSiteId(highlightLoc.Id);
            foreach (var (id, entry) in mapped)
            {
                if (targetSite is not null && RootSiteId(id) != targetSite)
                {
                    continue;
                }

                projected[id] = (entry.Row, entry.Raw.Select(p => Project(p, onPicture, cosLat)).ToArray());
            }

            return projected;
        }

        private static List<TimelineMapShape> ScaleShapesToCanvas(
            Dictionary<Guid, (LocationRow Row, (double X, double Y)[] Pts)> projected,
            LocationRow highlightLoc)
        {
            var focusIds = new HashSet<Guid> { highlightLoc.Id };
            if (highlightLoc.Kind is LocationKind.Bench or LocationKind.Bay or LocationKind.ColdFrame
                && highlightLoc.ParentId is { } pid
                && projected.ContainsKey(pid))
            {
                focusIds.Add(pid);
            }

            var focusPoints = focusIds.SelectMany(id => projected[id].Pts).ToList();
            var minX = focusPoints.Min(p => p.X);
            var maxX = focusPoints.Max(p => p.X);
            var minY = focusPoints.Min(p => p.Y);
            var maxY = focusPoints.Max(p => p.Y);
            var spanX = Math.Max(maxX - minX, 1e-6);
            var spanY = Math.Max(maxY - minY, 1e-6);
            var scale = Math.Min((CanvasWidth - (CanvasPad * 2)) / spanX, (CanvasHeight - (CanvasPad * 2)) / spanY);
            var midX = (minX + maxX) * 0.5;
            var midY = (minY + maxY) * 0.5;

            return projected.Values
                .OrderBy(item => item.Row.Id == highlightLoc.Id ? 2 : item.Row.Kind == LocationKind.Site ? 0 : 1)
                .ThenBy(item => item.Row.Name, StringComparer.Ordinal)
                .Select(item =>
                {
                    var scaled = item.Pts.Select(p => new[]
                    {
                        Math.Round((CanvasWidth * 0.5) + ((p.X - midX) * scale), 2),
                        Math.Round((CanvasHeight * 0.5) + ((p.Y - midY) * scale), 2),
                    }).ToArray();
                    return new TimelineMapShape(item.Row.Id, item.Row.Kind, item.Row.Id == highlightLoc.Id, scaled);
                })
                .ToList();
        }

        private LocationRow? FindNearestMappedLocation(Guid startId, Dictionary<Guid, (LocationRow Row, double[][] Raw)> mapped)
        {
            var seen = new HashSet<Guid>();
            var current = (Guid?)startId;
            while (current is { } id && seen.Add(id) && byId.TryGetValue(id, out var row))
            {
                if (mapped.ContainsKey(id))
                {
                    return row;
                }

                current = row.ParentId;
            }

            return null;
        }

        private Guid? RootSiteId(Guid startId)
        {
            var seen = new HashSet<Guid>();
            var current = (Guid?)startId;
            Guid? last = null;
            while (current is { } id && seen.Add(id) && byId.TryGetValue(id, out var row))
            {
                if (row.Kind == LocationKind.Site)
                {
                    return row.Id;
                }

                last = row.Id;
                current = row.ParentId;
            }

            return last;
        }

        private static (double X, double Y) Project(double[] pt, bool onPicture, double cosLat) =>
            onPicture ? (pt[1], pt[0]) : (pt[1] * cosLat, -pt[0]);

        private static double[][]? TryParseOutline(string? raw)
        {
            if (string.IsNullOrWhiteSpace(raw))
            {
                return null;
            }

            try
            {
                var pts = JsonSerializer.Deserialize<double[][]>(raw);
                return pts is { Length: >= 3 } && pts.All(p => p is { Length: >= 2 } && double.IsFinite(p[0]) && double.IsFinite(p[1]))
                    ? pts
                    : null;
            }
            catch (JsonException)
            {
                return null;
            }
        }
    }
}
