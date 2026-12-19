using System.Globalization;
using System.Text.Json;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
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
        CancellationToken cancellationToken)
    {
        var locationMedia = await LocationMediaResolver.LoadAsync(data.PlacesMapEnabled, db, cancellationToken);
        var items = new List<LifecycleTimelineItem>();
        AddGapItem(items, summary, stockDetail, batches);
        AddPurchaseItem(items, summary, purchaseLineId, data, showCosts);
        AddSeedStockItems(items, summary, stockDetail, data, showCosts, locationMedia);
        await AddWorkEventItemsAsync(items, batches, containers, locationMedia, db, cancellationToken);
        await AddInputsAsync(items, batches, showCosts, currentUserId, db, cancellationToken);
        AddCostItems(items, batches, data, showCosts);
        await AddPassportItemsAsync(items, batches, stockDetail, showCosts, currentUserId, db, cancellationToken);

        var ordered = items
            .OrderBy(item => TimelineGroupOrder(item.Kind))
            .ThenBy(item => item.OccurredAt)
            .ThenBy(item => KindOrder(item.Kind))
            .ThenBy(item => item.Id, StringComparer.Ordinal)
            .ToList();

        return ApplySeedStockLedger(ordered, stockDetail, batches);
    }

    private static async Task AddInputsAsync(List<LifecycleTimelineItem> items, List<Batch> batches, bool owner, Guid? userId,
        HortiplannerDbContext db, CancellationToken token)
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
            var unit = use.PotSizeId != null && use.Quantity == 1 ? "pot" : use.Unit;
            var amount = use.Quantity is { } quantity
                ? $"{(use.Estimated ? "About " : string.Empty)}{quantity.ToString("0.###", CultureInfo.InvariantCulture)} {unit}"
                : "Amount unknown";
            items.Add(new LifecycleTimelineItem(
                $"input-{use.Id}", LifecycleTimelineKind.Input, LifecycleSegment.Growing, use.UsedAt,
                "Supplies used", use.Name, amount, $"Batch {batch.TraceabilityCode}", row.Actor,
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
        List<Batch> batches)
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

        var headline = summary.ProvenanceGapReason switch
        {
            "MissingPlant" => "Seed stock is not matched to a plant yet",
            "MissingOrigin" => "Country of origin is missing for plant passports",
            "MissingInvoice" => "No supplier invoice linked yet",
            _ => "No supplier invoice or seed lot linked yet",
        };
        var detail = string.Equals(summary.ProvenanceGapReason, "MissingInvoice", StringComparison.Ordinal)
            ? summary.Source == BatchSource.SeedLot
                ? "Link a supplier invoice or seed lot, or confirm this was own or leftover seed with no invoice."
                : "Link this bought-in batch to its supplier invoice so provenance and costs stay complete."
            : "Complete this provenance link so plant traceability stays unbroken.";
        var editKind = string.Equals(summary.ProvenanceGapReason, "MissingPlant", StringComparison.Ordinal)
            ? "edit-seed-stock"
            : string.Equals(summary.Kind, "seed-stock", StringComparison.Ordinal) ? "link-seed-stock" : "link-source";
        var batchIds = batches.Select(b => b.Id).ToList();

        items.Add(new LifecycleTimelineItem(
            "gap-origin",
            LifecycleTimelineKind.ProvenanceGap,
            LifecycleSegment.Office,
            summary.StartedAt,
            "Provenance gap",
            headline,
            "Missing link",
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
        bool showCosts)
    {
        if (purchaseLineId is not { } lid || !data.PurchaseLines.TryGetValue(lid, out var purchase) || purchase.IsVoided)
        {
            return;
        }

        var purchasedAt = new DateTimeOffset(purchase.PurchasedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var displayCost = data.VatRegistered ? purchase.NetCost : purchase.NetCost + purchase.Vat;
        var delta = showCosts ? FormatMoney(displayCost) : "Linked invoice";
        var detail = showCosts
            ? $"Invoice {purchase.Reference ?? "recorded"} · Net {FormatMoney(purchase.NetCost)} + VAT {FormatMoney(purchase.Vat)}"
            : "Linked supplier purchase recorded";
        var headline = string.IsNullOrWhiteSpace(summary.SupplierName)
            ? "Bought on supplier invoice"
            : $"Bought from {summary.SupplierName}";

        items.Add(new LifecycleTimelineItem(
            showCosts ? $"purchase-{purchase.PurchaseId}" : "purchase-origin",
            LifecycleTimelineKind.Purchase,
            LifecycleSegment.Office,
            purchasedAt,
            "Purchase invoice",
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
        LocationMediaResolver locationMedia)
    {
        if (stockDetail is null) return;

        var s = stockDetail.Item;
        var parts = new List<string>();
        var resolvedMedia = s.LocationId is { } locId ? locationMedia.Resolve(locId) : null;
        if (s.OwnSavedSeed) parts.Add(string.IsNullOrWhiteSpace(s.ParentBatchCode) ? "Own-saved seed" : $"Own-saved seed from batch {s.ParentBatchCode}");
        if (!string.IsNullOrWhiteSpace(s.LocationName)) parts.Add($"Stored in {resolvedMedia?.LocationPath ?? s.LocationName}");
        if (!string.IsNullOrWhiteSpace(s.SourceReference)) parts.Add($"Lot {s.SourceReference}");
        if (s.SowBy is { } sowBy) parts.Add($"Sow by {sowBy:MMM yyyy}");
        if (s.SeedsPerPacket is { } perPkt) parts.Add($"{perPkt} seeds/packet");
        var inlineAction = summary.HasProvenanceGap
            && (string.Equals(summary.ProvenanceGapReason, "MissingPlant", StringComparison.Ordinal)
                || string.Equals(summary.ProvenanceGapReason, "MissingOrigin", StringComparison.Ordinal))
                ? summary.ProvenanceGapReason
                : s.RemainingUncertain && s.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown
                    ? "UncertainBalance"
                    : null;

        var occurredAt = ResolveSeedStockOccurredAt(s, data);
        var headline = s.OwnSavedSeed
            ? $"Logged {s.InitialAmount:0.##} {FormatSeedUnit(s.Unit, s.InitialAmount)} of own-saved seed"
            : $"Logged {s.InitialAmount:0.##} {FormatSeedUnit(s.Unit, s.InitialAmount)} into seed stock";
        items.Add(new LifecycleTimelineItem(
            $"seed-stock-{s.Id}", LifecycleTimelineKind.SeedStock, LifecycleSegment.Office, occurredAt,
            "Seed store",
            headline,
            FormatSeedStockDelta(s),
            parts.Count > 0 ? string.Join(" · ", parts) : s.Description,
            null, null, null, [], null, null, null, null, null, showCosts ? s.NetCost : null,
            "edit-seed-stock", inlineAction, [],
            LocationMedia: resolvedMedia));

        foreach (var adj in stockDetail.Adjustments)
        {
            var (title, adjDelta) = FormatSeedAdjustment(adj, s.Unit, s.InitialAmount);
            items.Add(new LifecycleTimelineItem(
                $"seed-adj-{adj.Id}", LifecycleTimelineKind.SeedAdjustment, LifecycleSegment.Office, adj.RecordedAt,
                "Seed adjustment", title, adjDelta,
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

    private static string FormatSeedStockDelta(SeedStockReads.SeedStockResponse s) => s.Status switch
    {
        SeedStockAccounting.SeedStockStatus.Discarded => "Discarded",
        SeedStockAccounting.SeedStockStatus.UsedUp => "Finished",
        _ when !s.RemainingUncertain && s.RemainingAmount <= 0m => "Finished",
        _ when s.RemainingUncertain => s.Unit == SeedStockUnit.Packets ? "Check packet" : "Check balance",
        _ => $"{s.RemainingAmount:0.##} {FormatSeedUnit(s.Unit, s.RemainingAmount)} left",
    };

    private static (string Title, string? Delta) FormatSeedAdjustment(SeedStockReads.SeedStockAdjustmentItem adj, SeedStockUnit unit, decimal initialAmount)
    {
        var title = adj.Kind switch
        {
            SeedStockAdjustmentKind.Finish => initialAmount > 1m ? "Seed lot marked finished" : "Seed packet marked finished",
            SeedStockAdjustmentKind.Discard => "Remaining seed discarded",
            SeedStockAdjustmentKind.Confirm => "Confirmed remaining seed balance",
            _ => "Seed stock balance adjusted",
        };
        var delta = adj.Kind == SeedStockAdjustmentKind.Confirm && adj.Amount is { } confirmedAmt
            ? $"{confirmedAmt:0.##} {FormatSeedUnit(unit, confirmedAmt)} left"
            : adj.Amount is { } amt
                ? adj.Kind == SeedStockAdjustmentKind.Adjust
                    ? string.Create(CultureInfo.InvariantCulture, $"{(amt > 0 ? "+" : "-")}{Math.Abs(amt):0.##} {FormatSeedUnit(unit, Math.Abs(amt))}")
                    : $"{amt:0.##} {FormatSeedUnit(unit, amt)}"
                : null;
        return (title, delta);
    }

    private sealed record StandingLine(Guid EventId, Guid BatchId, Guid ContainerId, int QuantityChange);

    private sealed record OriginalMeta(EventType Type, DateTimeOffset OccurredAt);

    private sealed record EventLookups(
        Dictionary<Guid, Batch> Batches,
        Dictionary<Guid, string> Actors,
        Dictionary<Guid, string> ContainerLabels,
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
        var events = await db.Events.AsNoTracking()
            .Where(ev => !db.Events.Any(c => c.CorrectsEventId == ev.Id)
                && (lineEventIds.Contains(ev.Id) || (ev.ContainerId != null && touchedContainerIds.Contains(ev.ContainerId.Value) && !ev.Lines.Any())))
            .OrderBy(ev => ev.OccurredAt)
            .ThenBy(ev => ev.RecordedAt)
            .ToListAsync(cancellationToken);

        var (lookups, absorbedCountEvents) = await LoadEventLookupsAsync(batches, standingLines, events, touchedContainerIds, liveContainers, locationMedia, db, cancellationToken);
        foreach (var ev in events.Where(e => !absorbedCountEvents.Contains(e.Id)))
        {
            if (MapWorkEvent(ev, batches[0], lookups) is { } mapped)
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
        CancellationToken cancellationToken)
    {
        var actorIds = events.Select(e => e.RecordedBy).Distinct().ToList();
        var actors = actorIds.Count == 0
            ? []
            : await db.Users.AsNoTracking().Where(u => actorIds.Contains(u.Id)).ToDictionaryAsync(u => u.Id, u => u.UserName ?? "Staff", cancellationToken);
        var allContainerIds = touchedContainerIds.Concat(events.Select(e => e.ContainerId).OfType<Guid>()).Distinct().ToList();
        var containers = allContainerIds.Count == 0
            ? []
            : await db.Containers.AsNoTracking().Where(c => allContainerIds.Contains(c.Id))
                .Select(c => new { c.Id, c.LabelCode, c.Trays, c.CellsPerTray, c.CellsUsed }).ToListAsync(cancellationToken);
        var labels = containers.ToDictionary(c => c.Id, c => c.LabelCode);
        var layouts = containers.Where(c => c.Trays is not null).ToDictionary(c => c.Id, c => TrayLayout.Describe(c.Trays, c.CellsPerTray, c.CellsUsed)!);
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
            new EventLookups(batches.ToDictionary(b => b.Id), actors, labels, layouts, places, potSizes, standingLines.ToLookup(l => l.EventId), containerHistory, liveByPair, liveByContainer, originals, linkedCounts, passportExamIds, locationMedia),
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

    private static LifecycleTimelineItem? MapWorkEvent(Event ev, Batch fallbackBatch, EventLookups lookups)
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
        var (stageLabel, headline, delta, extraDetail, healthOutcome) = DescribeWorkEvent(effectiveType, displayQty, primaryLabel, locationName, potSizeName, batch, ev.Payload);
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
            string.Join(" · ", BuildEventDetailParts(batchIds, batch, primaryLabel, locationName, potSizeName, layout, extraDetail, lookups.Batches)),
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
            BuildBranchChips(effectiveType, evLines, lookups, potSizeName, locationName),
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
        string? locationName)
    {
        var positive = evLines
            .Where(l => l.QuantityChange > 0)
            .Select(l =>
            {
                var live = lookups.LiveByContainer.GetValueOrDefault(l.ContainerId);
                return new LifecycleBranchChip(
                    l.ContainerId,
                    lookups.ContainerLabels.GetValueOrDefault(l.ContainerId) ?? "Tray",
                    live?.Quantity ?? l.QuantityChange,
                    live?.PotSizeName ?? potSizeName,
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
        Dictionary<Guid, Batch> batches)
    {
        var codes = batchIds.Select(id => batches.GetValueOrDefault(id)?.TraceabilityCode).OfType<string>().Distinct(StringComparer.Ordinal).ToList();
        var details = new List<string> { codes.Count > 1 ? $"Batches {string.Join(", ", codes)}" : $"Batch {primaryBatch.TraceabilityCode}" };
        if (!string.IsNullOrWhiteSpace(primaryLabel)) details.Add($"Container {primaryLabel}");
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
        string payload)
    {
        var batchCode = batch.TraceabilityCode;
        var transferExtra = type is EventType.PrickedOut or EventType.PottedOn
            && (EventStore.IsUncountedSource(payload) || EventStore.IsUncountedRemaining(payload))
                ? "Rest of source tray left uncounted"
                : null;

        switch (type)
        {
            case EventType.Sown:
                var sown = DescribeSownEvent(qty, label, batch);
                return (sown.StageLabel, sown.Headline, sown.Delta, sown.ExtraDetail, null);
            case EventType.Received:
                return ("Arrived", $"Received {Math.Abs(qty)} plants into {label ?? batchCode}", qty > 0 ? $"+{qty} plants" : null, null, null);
            case EventType.CuttingsTaken:
                return ("Cuttings", $"Took {Math.Abs(qty)} cuttings into {label ?? batchCode}", qty > 0 ? $"+{qty} cuttings" : null, null, null);
            case EventType.Germinated:
                return ("Germinated", qty > 0 ? $"Germinated: {qty} seedlings" : $"Germination recorded on {label ?? batchCode}", qty > 0 ? $"{qty} emerged" : null, null, null);
            case EventType.PrickedOut:
                return ("Pricked out", qty > 0 ? $"Pricked out {qty} seedlings" : $"Pricked out {label ?? batchCode}", qty > 0 ? $"{qty} moved" : null, transferExtra, null);
            case EventType.PottedOn:
                return ("Potted on", potSize is not null ? $"Potted on into {potSize}" : "Potted on", qty > 0 ? $"{qty} potted" : null, transferExtra, null);
            case EventType.Moved:
                return ("Moved", location is not null ? $"Moved {label ?? "container"} to {location}" : $"Moved {label ?? "container"}", null, null, null);
            case EventType.Lost:
                var lossReason = FormatLossReason(ReadJsonText(payload, "reason"));
                return ("Loss", qty != 0 ? $"Recorded loss of {Math.Abs(qty)} plants" : $"Recorded loss on {label ?? batchCode}", qty != 0 ? $"-{Math.Abs(qty)} lost" : null, lossReason is null ? null : $"Reason: {lossReason}", null);
            case EventType.Split:
                return ("Split", qty > 0 ? $"Split {qty} plants from {label ?? batchCode}" : $"Split container {label ?? batchCode}", qty > 0 ? $"{qty} moved" : null, null, null);
            case EventType.Sold when qty > 0:
                return ("Credit note", $"Credited {qty} plants back to stock", $"+{qty} returned", null, null);
            case EventType.Sold:
                return ("Sold", $"Sold {Math.Abs(qty)} plants", qty != 0 ? $"-{Math.Abs(qty)} sold" : null, null, null);
            case EventType.StockCounted when EventStore.IsRough(payload):
                return ("Counted", $"Rough count adjusted ({(qty >= 0 ? "+" : "")}{qty})", qty != 0 ? $"~{(qty >= 0 ? "+" : "")}{qty}" : "Rough count", null, null);
            case EventType.StockCounted:
                return ("Counted", $"Stock count adjusted ({(qty >= 0 ? "+" : "")}{qty})", qty != 0 ? $"{(qty >= 0 ? "+" : "")}{qty}" : "Checked", null, null);
            case EventType.Treated:
                return DescribeTreatmentEvent(label, batchCode, payload);
            case EventType.Examined:
                return DescribeExaminationEvent(label, batchCode, payload);
            case EventType.Ready:
                return ("Ready to sell", $"Marked {label ?? batchCode} ready for sale", null, null, null);
            case EventType.Note:
                var noteText = ReadJsonText(payload, "note");
                return ("Note", $"Note recorded on {label ?? batchCode}", null, TrimNotePreview(noteText), null);
            default:
                return ("Work", $"Updated {label ?? batchCode}", null, null, null);
        }
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeTreatmentEvent(
        string? label,
        string batchCode,
        string payload)
    {
        var product = ReadJsonText(payload, "product");
        var dose = ReadJsonText(payload, "dose");
        var area = ReadJsonText(payload, "area");
        var treatedHeadline = string.IsNullOrWhiteSpace(product)
            ? $"Treatment applied to {label ?? batchCode}"
            : $"Treated {label ?? batchCode} with {product}";
        return ("Treated", treatedHeadline, dose, string.IsNullOrWhiteSpace(area) ? null : $"Area: {area}", null);
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail, string? HealthOutcome) DescribeExaminationEvent(
        string? label,
        string batchCode,
        string payload)
    {
        var health = ReadJsonText(payload, "plantHealth");
        var findings = ReadJsonText(payload, "findings");
        return health switch
        {
            "Suspected" => ("Health hold", $"Suspected pest or disease on {label ?? batchCode}", "On hold", findings, "Suspected"),
            "Released" => ("Hold cleared", $"Plant health hold cleared on {label ?? batchCode}", "Cleared", findings, "Released"),
            "Clear" => ("Health check", $"Plant health check clear on {label ?? batchCode}", "Clear", findings, "Clear"),
            "MinorProblem" => ("Health check", $"Minor plant health problem on {label ?? batchCode}", "Minor problem", findings, "MinorProblem"),
            _ => ("Health check", $"Plant health check on {label ?? batchCode}", null, findings, health),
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

    private static string? FormatLossReason(string? reason) => reason switch
    {
        null or "" => null,
        "FailedToGerminate" => "Failed to germinate",
        "DampingOff" => "Damping off",
        "Pest" => "Pest",
        "Disease" => "Disease",
        "Frost" => "Frost",
        "Other" => "Other",
        _ => reason,
    };

    private static string? TrimNotePreview(string? note) =>
        string.IsNullOrWhiteSpace(note) ? null
        : note.Length <= 240 ? note
        : string.Concat(note.AsSpan(0, 237), "...");

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail) DescribeSownEvent(int qty, string? label, Batch batch)
    {
        var headline = $"Sown into {label ?? batch.TraceabilityCode}";
        if (qty > 0)
        {
            return ("Sown", headline, $"{qty} seeds", null);
        }

        if (batch.SownAs == SownMeasure.About && batch.SownAmount is { } aboutCount)
        {
            return ("Sown", headline, string.Create(CultureInfo.InvariantCulture, $"About {aboutCount:0} seeds"), null);
        }

        if (batch.SownAs == SownMeasure.Grams && batch.SownAmount is { } grams)
        {
            return ("Sown", headline, string.Create(CultureInfo.InvariantCulture, $"{grams:0.###} g"), null);
        }

        if (batch.SownAs == SownMeasure.Packet)
        {
            var share = batch.PacketShare switch
            {
                PacketShare.Whole when batch.SownAmount is > 1m => string.Create(CultureInfo.InvariantCulture, $"{batch.SownAmount:0.###} whole packets"),
                PacketShare.Whole => "Whole packet",
                PacketShare.Half => "Half packet",
                _ => "Part packet",
            };
            if (!string.IsNullOrWhiteSpace(batch.PacketSays))
            {
                return batch.PacketSays.Length <= 40
                    ? ("Sown", headline, $"{share} ({batch.PacketSays})", null)
                    : ("Sown", headline, share, $"Packet says {batch.PacketSays}");
            }

            return ("Sown", headline, share, null);
        }

        return ("Sown", headline, "Sown", null);
    }

    private static void AddCostItems(
        List<LifecycleTimelineItem> items,
        List<Batch> batches,
        OverviewData data,
        bool showCosts)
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

            if (TryMakeSeedOriginItem(batch, costing) is { } originItem)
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
                var label = data.VatRegistered ? "Before VAT" : "With VAT";
                items.Add(new LifecycleTimelineItem(
                    $"cost-{cost.Id}",
                    LifecycleTimelineKind.BatchCost,
                    LifecycleSegment.Office,
                    cost.OccurredAt,
                    "Cost",
                    string.IsNullOrWhiteSpace(cost.Note) ? $"{cost.Kind} cost recorded" : cost.Note,
                    FormatMoney(amount),
                    $"Batch {batch.TraceabilityCode} · {label} {FormatMoney(amount)}",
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

    private static LifecycleTimelineItem? TryMakeSeedOriginItem(Batch batch, BatchCostings.BatchCosting costing)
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
            "Seed origin",
            isFree ? "Confirmed own or leftover seed" : "Recorded with no supplier invoice",
            isFree ? FormatMoney(0m) : "Cost unknown",
            isFree
                ? $"Batch {batch.TraceabilityCode} · Recorded with no supplier invoice"
                : $"Batch {batch.TraceabilityCode} · Excluded from cost and profit figures",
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
                var batch = batchById[passport.BatchId];
                var recipient = (showCosts || (currentUserId is { } uid && passport.IssuedBy == uid)) && !string.IsNullOrWhiteSpace(passport.IssuedTo)
                    ? passport.IssuedTo
                    : null;
                var headline = recipient is not null
                    ? $"Issued passport for {passport.Quantity} plants to {recipient}"
                    : $"Issued passport for {passport.Quantity} plants";

                items.Add(new LifecycleTimelineItem(
                    $"passport-issued-{passport.Id}",
                    LifecycleTimelineKind.PassportIssued,
                    LifecycleSegment.Office,
                    new DateTimeOffset(passport.IssuedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero),
                    "UK Plant Passport",
                    headline,
                    $"{passport.PartB} · {passport.PartC}",
                    $"Part A {passport.PartA} · Origin {passport.PartD}",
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
                    []));
            }
        }

        await AddReceivedPassportItemsAsync(items, batchIds, batchById, stockDetail, db, cancellationToken);
    }

    private static async Task AddReceivedPassportItemsAsync(
        List<LifecycleTimelineItem> items,
        List<Guid> batchIds,
        Dictionary<Guid, Batch> batchById,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var seen = new HashSet<Guid>();
        if (stockDetail is not null)
        {
            foreach (var passport in stockDetail.Passports)
            {
                seen.Add(passport.Id);
                items.Add(MakeReceivedPassportItem(passport.Id, passport.ReceivedOn, passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.Status.ToString(), null, null));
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
            items.Add(MakeReceivedPassportItem(passport.Id, passport.ReceivedOn, passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.Status.ToString(), batch?.Id, batch?.TraceabilityCode));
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
        string? batchCode) => new(
            $"passport-received-{id}",
            LifecycleTimelineKind.PassportReceived,
            LifecycleSegment.Office,
            new DateTimeOffset(receivedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero),
            "Supplier passport",
            $"Received passport for {partA}",
            $"{partB} · {partD}",
            string.IsNullOrWhiteSpace(partC) ? status : $"Lot {partC} · {status}",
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
        List<Batch> batches)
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
                    StockBalanceAfter = string.Create(CultureInfo.InvariantCulture, $"Started with {s.InitialAmount:0.##} {FormatSeedUnit(s.Unit, s.InitialAmount)}"),
                });
                continue;
            }

            if (item.Kind == LifecycleTimelineKind.WorkEvent
                && item.EventType == EventType.Sown
                && item.BatchId is { } bid
                && seedBatches.TryGetValue(bid, out var batch))
            {
                result.Add(ApplySownLedger(item, s, batch, ref running, ref cumulativeUsed));
                continue;
            }

            if (item.Kind == LifecycleTimelineKind.SeedAdjustment && adjustmentsById.TryGetValue(item.Id, out var adj))
            {
                result.Add(ApplyAdjustmentLedger(item, s.Unit, adj, ref running));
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
        ref decimal cumulativeUsed)
    {
        if (batch.SeedStockUsed is { } used and > 0m)
        {
            var prevUsed = cumulativeUsed;
            cumulativeUsed = decimal.Round(cumulativeUsed + used, 3);
            running = Math.Max(0m, decimal.Round(running - used, 3));
            return item with
            {
                PacketProgress = BuildPacketProgress(stock.Unit, stock.InitialAmount, prevUsed, used, cumulativeUsed),
                StockBalanceAfter = FormatRemainingAfter(stock.Unit, running),
            };
        }

        var action = stock.RemainingUncertain && stock.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown
            ? "UncertainBalance"
            : null;
        return item with
        {
            IsUnmeasuredSowing = true,
            StockBalanceAfter = "Usage unmeasured",
            ActionNeeded = item.ActionNeeded ?? action,
        };
    }

    private static LifecycleTimelineItem ApplyAdjustmentLedger(
        LifecycleTimelineItem item,
        SeedStockUnit unit,
        SeedStockReads.SeedStockAdjustmentItem adj,
        ref decimal running)
    {
        switch (adj.Kind)
        {
            case SeedStockAdjustmentKind.Confirm when adj.Amount is { } confirmedAmt:
                running = Math.Max(0m, decimal.Round(confirmedAmt, 3));
                return item with { StockBalanceAfter = FormatRemainingAfter(unit, running) };
            case SeedStockAdjustmentKind.Adjust when adj.Amount is { } deltaAmt:
                running = Math.Max(0m, decimal.Round(running + deltaAmt, 3));
                return item with { StockBalanceAfter = FormatRemainingAfter(unit, running) };
            case SeedStockAdjustmentKind.Finish:
                running = 0m;
                return item with { StockBalanceAfter = "Finished" };
            case SeedStockAdjustmentKind.Discard:
                running = 0m;
                return item with { StockBalanceAfter = "Discarded" };
            default:
                return item;
        }
    }

    private static string? BuildPacketProgress(
        SeedStockUnit unit,
        decimal initialAmount,
        decimal prevUsed,
        decimal used,
        decimal cumulativeUsed)
    {
        if (unit != SeedStockUnit.Packets || initialAmount <= 1m)
        {
            return null;
        }

        if (used == 1m && decimal.Truncate(prevUsed) == prevUsed)
        {
            return string.Create(CultureInfo.InvariantCulture, $"Packet {(int)prevUsed + 1} of {initialAmount:0.##}");
        }

        if (used > 1m && decimal.Truncate(used) == used && decimal.Truncate(prevUsed) == prevUsed)
        {
            return string.Create(CultureInfo.InvariantCulture, $"Packets {(int)prevUsed + 1} to {(int)cumulativeUsed} of {initialAmount:0.##}");
        }

        return string.Create(CultureInfo.InvariantCulture, $"{used:0.##} of {initialAmount:0.##} packets");
    }

    private static string FormatRemainingAfter(SeedStockUnit unit, decimal remaining) =>
        remaining <= 0m
            ? "0 left (used up)"
            : string.Create(CultureInfo.InvariantCulture, $"{remaining:0.##} {FormatSeedUnit(unit, remaining)} left");

    private static string FormatMoney(decimal amount) =>
        string.Create(CultureInfo.InvariantCulture, $"£{amount:0.00}");

    private static string FormatSeedUnit(SeedStockUnit unit, decimal amount) => unit switch
    {
        SeedStockUnit.Packets => amount == 1m ? "packet" : "packets",
        SeedStockUnit.Grams => "g",
        SeedStockUnit.Seeds => amount == 1m ? "seed" : "seeds",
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

        /// <summary>The place's full path, such as "Croft View, Polytunnel 1, Bench 3", or null if it isn't a live place.</summary>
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
