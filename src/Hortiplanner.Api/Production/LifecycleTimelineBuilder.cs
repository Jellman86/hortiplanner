using System.Globalization;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Production.LifecycleModels;

namespace Hortiplanner.Api.Production;

/// <summary>Builds the chronological event timeline for one seed-stock or standalone-batch lifecycle.</summary>
internal static class LifecycleTimelineBuilder
{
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
        var items = new List<LifecycleTimelineItem>();
        AddGapItem(items, summary, stockDetail, batches);
        AddPurchaseItem(items, summary, purchaseLineId, data, showCosts);
        AddSeedStockItems(items, summary, stockDetail, data, showCosts);
        await AddWorkEventItemsAsync(items, batches, containers, db, cancellationToken);
        AddCostItems(items, batches, data, showCosts);
        await AddPassportItemsAsync(items, batches, stockDetail, showCosts, currentUserId, db, cancellationToken);

        return items
            .OrderBy(item => TimelineGroupOrder(item.Kind))
            .ThenBy(item => item.OccurredAt)
            .ThenBy(item => KindOrder(item.Kind))
            .ThenBy(item => item.Id, StringComparer.Ordinal)
            .ToList();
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
            []));
    }

    private static void AddSeedStockItems(
        List<LifecycleTimelineItem> items,
        LifecycleSummary summary,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        OverviewData data,
        bool showCosts)
    {
        if (stockDetail is null) return;

        var s = stockDetail.Item;
        var parts = new List<string>();
        if (!string.IsNullOrWhiteSpace(s.LocationName)) parts.Add($"Stored in {s.LocationName}");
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
        items.Add(new LifecycleTimelineItem(
            $"seed-stock-{s.Id}", LifecycleTimelineKind.SeedStock, LifecycleSegment.Office, occurredAt,
            "Seed store",
            $"Logged {s.InitialAmount:0.##} {FormatSeedUnit(s.Unit, s.InitialAmount)} into seed stock",
            FormatSeedStockDelta(s),
            parts.Count > 0 ? string.Join(" · ", parts) : s.Description,
            null, null, null, [], null, null, null, null, null, showCosts ? s.NetCost : null,
            "edit-seed-stock", inlineAction, []));

        foreach (var adj in stockDetail.Adjustments)
        {
            var (title, adjDelta) = FormatSeedAdjustment(adj, s.Unit);
            items.Add(new LifecycleTimelineItem(
                $"seed-adj-{adj.Id}", LifecycleTimelineKind.SeedAdjustment, LifecycleSegment.Office, adj.RecordedAt,
                "Seed adjustment", title, adjDelta,
                adj.Note, adj.RecordedBy, null, null, [], null, null, null, null, null, null,
                "edit-seed-stock", null, []));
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

    private static (string Title, string? Delta) FormatSeedAdjustment(SeedStockReads.SeedStockAdjustmentItem adj, SeedStockUnit unit)
    {
        var title = adj.Kind switch
        {
            SeedStockAdjustmentKind.Finish => "Seed packet marked finished",
            SeedStockAdjustmentKind.Discard => "Remaining seed discarded",
            SeedStockAdjustmentKind.Confirm => "Confirmed remaining seed balance",
            _ => "Seed stock balance adjusted",
        };
        var delta = adj.Kind == SeedStockAdjustmentKind.Confirm && adj.Amount is { } confirmedAmt
            ? $"{confirmedAmt:0.##} {FormatSeedUnit(unit, confirmedAmt)} left"
            : adj.Amount is { } amt
                ? $"{amt:0.##} {FormatSeedUnit(unit, amt)}"
                : null;
        return (title, delta);
    }

    private sealed record StandingLine(Guid EventId, Guid BatchId, Guid ContainerId, int QuantityChange);

    private sealed record OriginalMeta(EventType Type, DateTimeOffset OccurredAt);

    private sealed record EventLookups(
        Dictionary<Guid, Batch> Batches,
        Dictionary<Guid, string> Actors,
        Dictionary<Guid, string> ContainerLabels,
        Dictionary<Guid, string> Places,
        Dictionary<Guid, string> PotSizes,
        ILookup<Guid, StandingLine> LinesByEvent,
        ILookup<Guid, (DateTimeOffset EffectiveAt, Guid BatchId)> ContainerHistory,
        Dictionary<(Guid ContainerId, Guid BatchId), LifecycleContainer> LiveByPair,
        Dictionary<Guid, LifecycleContainer> LiveByContainer,
        Dictionary<Guid, OriginalMeta> Originals,
        Dictionary<Guid, EventStore.CountDetails> LinkedGerminationCounts);

    private static async Task AddWorkEventItemsAsync(
        List<LifecycleTimelineItem> items,
        List<Batch> batches,
        List<LifecycleContainer> liveContainers,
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

        var (lookups, absorbedCountEvents) = await LoadEventLookupsAsync(batches, standingLines, events, touchedContainerIds, liveContainers, db, cancellationToken);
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
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var actorIds = events.Select(e => e.RecordedBy).Distinct().ToList();
        var actors = actorIds.Count == 0
            ? []
            : await db.Users.AsNoTracking().Where(u => actorIds.Contains(u.Id)).ToDictionaryAsync(u => u.Id, u => u.UserName ?? "Staff", cancellationToken);
        var allContainerIds = touchedContainerIds.Concat(events.Select(e => e.ContainerId).OfType<Guid>()).Distinct().ToList();
        var labels = allContainerIds.Count == 0
            ? []
            : await db.Containers.AsNoTracking().Where(c => allContainerIds.Contains(c.Id)).ToDictionaryAsync(c => c.Id, c => c.LabelCode, cancellationToken);
        var places = await PlacePaths.LoadAsync(db, cancellationToken);
        var potSizes = await db.PotSizes.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.Name, cancellationToken);

        var correctedIds = events.Select(e => e.CorrectsEventId).OfType<Guid>().Distinct().ToArray();
        var originals = correctedIds.Length == 0
            ? []
            : await db.Events.AsNoTracking()
                .Where(e => correctedIds.Contains(e.Id))
                .Select(e => new { e.Id, Meta = new OriginalMeta(e.Type, e.OccurredAt) })
                .ToDictionaryAsync(e => e.Id, e => e.Meta, cancellationToken);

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
            new EventLookups(batches.ToDictionary(b => b.Id), actors, labels, places, potSizes, standingLines.ToLookup(l => l.EventId), containerHistory, liveByPair, liveByContainer, originals, linkedCounts),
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
        var potSizeName = ev.PotSizeId is { } pid ? lookups.PotSizes.GetValueOrDefault(pid) : null;
        var (stageLabel, headline, delta, extraDetail) = DescribeWorkEvent(effectiveType, displayQty, primaryLabel, locationName, potSizeName, batch, ev.Payload);
        var isLive = primaryContainerId is { } liveCid
            && lookups.LiveByPair.TryGetValue((liveCid, batch.Id), out var live)
            && (live.Quantity > 0 || live.NotCounted);
        var editKind = effectiveType switch
        {
            EventType.Sown or EventType.Received or EventType.CuttingsTaken => "edit-batch",
            EventType.Germinated or EventType.PottedOn or EventType.PrickedOut or EventType.StockCounted or EventType.Lost or EventType.Moved or EventType.Ready when isLive => "count-container",
            _ => null,
        };

        return new LifecycleTimelineItem(
            $"event-{ev.Id}",
            LifecycleTimelineKind.WorkEvent,
            effectiveType == EventType.Sold ? LifecycleSegment.Office : LifecycleSegment.Growing,
            effectiveAt,
            stageLabel,
            headline,
            delta,
            string.Join(" · ", BuildEventDetailParts(batchIds, batch, primaryLabel, locationName, potSizeName, extraDetail, lookups.Batches)),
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
            BuildBranchChips(effectiveType, evLines, lookups, potSizeName, locationName));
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
        string? extraDetail,
        Dictionary<Guid, Batch> batches)
    {
        var codes = batchIds.Select(id => batches.GetValueOrDefault(id)?.TraceabilityCode).OfType<string>().Distinct(StringComparer.Ordinal).ToList();
        var details = new List<string> { codes.Count > 1 ? $"Batches {string.Join(", ", codes)}" : $"Batch {primaryBatch.TraceabilityCode}" };
        if (!string.IsNullOrWhiteSpace(primaryLabel)) details.Add($"Container {primaryLabel}");
        if (!string.IsNullOrWhiteSpace(locationName)) details.Add(locationName);
        if (!string.IsNullOrWhiteSpace(potSizeName)) details.Add(potSizeName);
        if (!string.IsNullOrWhiteSpace(extraDetail)) details.Add(extraDetail);
        return details;
    }

    private static (string StageLabel, string Headline, string? Delta, string? ExtraDetail) DescribeWorkEvent(
        EventType type,
        int qty,
        string? label,
        string? location,
        string? potSize,
        Batch batch,
        string payload)
    {
        var batchCode = batch.TraceabilityCode;
        var extra = type is EventType.PrickedOut or EventType.PottedOn
            && (EventStore.IsUncountedSource(payload) || EventStore.IsUncountedRemaining(payload))
                ? "Rest of source tray left uncounted"
                : null;

        return type switch
        {
            EventType.Sown => DescribeSownEvent(qty, label, batch),
            EventType.Received => ("Arrived", $"Received {Math.Abs(qty)} plants into {label ?? batchCode}", qty > 0 ? $"+{qty} plants" : null, null),
            EventType.CuttingsTaken => ("Cuttings", $"Took {Math.Abs(qty)} cuttings into {label ?? batchCode}", qty > 0 ? $"+{qty} cuttings" : null, null),
            EventType.Germinated => ("Germinated", qty > 0 ? $"Germinated: {qty} seedlings" : $"Germination recorded on {label ?? batchCode}", qty > 0 ? $"{qty} emerged" : null, null),
            EventType.PrickedOut => ("Pricked out", qty > 0 ? $"Pricked out {qty} seedlings" : $"Pricked out {label ?? batchCode}", qty > 0 ? $"{qty} moved" : null, extra),
            EventType.PottedOn => ("Potted on", potSize is not null ? $"Potted on into {potSize}" : "Potted on", qty > 0 ? $"{qty} potted" : null, extra),
            EventType.Moved => ("Moved", location is not null ? $"Moved {label ?? "container"} to {location}" : $"Moved {label ?? "container"}", null, null),
            EventType.Lost => ("Loss", qty != 0 ? $"Recorded loss of {Math.Abs(qty)} plants" : $"Recorded loss on {label ?? batchCode}", qty != 0 ? $"-{Math.Abs(qty)} lost" : null, null),
            EventType.Split => ("Split", qty > 0 ? $"Split {qty} plants from {label ?? batchCode}" : $"Split container {label ?? batchCode}", qty > 0 ? $"{qty} moved" : null, null),
            EventType.Sold when qty > 0 => ("Credit note", $"Credited {qty} plants back to stock", $"+{qty} returned", null),
            EventType.Sold => ("Sold", $"Sold {Math.Abs(qty)} plants", qty != 0 ? $"-{Math.Abs(qty)} sold" : null, null),
            EventType.StockCounted when EventStore.IsRough(payload) => ("Counted", $"Rough count adjusted ({(qty >= 0 ? "+" : "")}{qty})", qty != 0 ? $"~{(qty >= 0 ? "+" : "")}{qty}" : "Rough count", null),
            EventType.StockCounted => ("Counted", $"Stock count adjusted ({(qty >= 0 ? "+" : "")}{qty})", qty != 0 ? $"{(qty >= 0 ? "+" : "")}{qty}" : "Checked", null),
            EventType.Treated => ("Treated", $"Treatment applied to {label ?? batchCode}", null, null),
            EventType.Examined => ("Health check", $"Plant health check on {label ?? batchCode}", null, null),
            EventType.Ready => ("Ready to sell", $"Marked {label ?? batchCode} ready for sale", null, null),
            EventType.Note => ("Note", $"Note recorded on {label ?? batchCode}", null, null),
            _ => ("Work", $"Updated {label ?? batchCode}", null, null),
        };
    }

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

    private static string FormatMoney(decimal amount) =>
        string.Create(CultureInfo.InvariantCulture, $"£{amount:0.00}");

    private static string FormatSeedUnit(SeedStockUnit unit, decimal amount) => unit switch
    {
        SeedStockUnit.Packets => amount == 1m ? "packet" : "packets",
        SeedStockUnit.Grams => "g",
        SeedStockUnit.Seeds => amount == 1m ? "seed" : "seeds",
        _ => unit.ToString().ToLowerInvariant(),
    };
}
