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
        List<Batch> batches,
        List<LifecycleContainer> containers,
        OverviewData data,
        bool showCosts,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var items = new List<LifecycleTimelineItem>();
        AddGapItem(items, summary, batches);
        AddPurchaseItem(items, summary, stockDetail, batches, data, showCosts);
        AddSeedStockItems(items, stockDetail, showCosts);
        await AddWorkEventItemsAsync(items, batches, containers, db, cancellationToken);
        await AddCostItemsAsync(items, batches, showCosts, db, cancellationToken);
        await AddPassportItemsAsync(items, batches, stockDetail, db, cancellationToken);

        return items
            .OrderBy(item => item.Kind == LifecycleTimelineKind.ProvenanceGap ? 0 : 1)
            .ThenBy(item => item.OccurredAt)
            .ThenBy(item => item.Id, StringComparer.Ordinal)
            .ToList();
    }

    private static void AddGapItem(List<LifecycleTimelineItem> items, LifecycleSummary summary, List<Batch> batches)
    {
        if (!summary.HasProvenanceGap)
        {
            return;
        }

        var headline = summary.ProvenanceGapReason switch
        {
            "MissingPlant" => "Seed stock is not matched to a plant yet",
            "MissingOrigin" => "Country of origin is missing for plant passports",
            _ => "No supplier invoice or seed lot linked yet",
        };
        var editKind = string.Equals(summary.ProvenanceGapReason, "MissingPlant", StringComparison.Ordinal)
            ? "edit-seed-stock"
            : string.Equals(summary.Kind, "seed-stock", StringComparison.Ordinal) ? "link-seed-stock" : "link-source";

        items.Add(new LifecycleTimelineItem(
            "gap-origin",
            LifecycleTimelineKind.ProvenanceGap,
            summary.StartedAt,
            "Provenance gap",
            headline,
            "Needed for passport",
            "Complete this provenance link so UK Plant Passport traceability is unbroken.",
            null,
            batches.Count == 1 ? batches[0].Id : null,
            batches.Count == 1 ? batches[0].TraceabilityCode : null,
            null,
            null,
            null,
            null,
            null,
            null,
            editKind,
            []));
    }

    private static void AddPurchaseItem(
        List<LifecycleTimelineItem> items,
        LifecycleSummary summary,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        List<Batch> batches,
        OverviewData data,
        bool showCosts)
    {
        var lineId = stockDetail?.Item.PurchaseLineId ?? (batches.Count == 1 ? batches[0].PurchaseLineId : null);
        if (lineId is not { } lid || !data.PurchaseLines.TryGetValue(lid, out var purchase))
        {
            return;
        }

        var purchasedAt = new DateTimeOffset(purchase.PurchasedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var delta = showCosts ? FormatMoney(purchase.NetCost + purchase.Vat) : "Linked invoice";
        var detail = showCosts
            ? $"Invoice {purchase.Reference ?? "recorded"} · Net {FormatMoney(purchase.NetCost)} + VAT {FormatMoney(purchase.Vat)}"
            : "Linked supplier purchase recorded";
        var headline = string.IsNullOrWhiteSpace(summary.SupplierName)
            ? "Bought on supplier invoice"
            : $"Bought from {summary.SupplierName}";

        items.Add(new LifecycleTimelineItem(
            $"purchase-{purchase.PurchaseId}",
            LifecycleTimelineKind.Purchase,
            purchasedAt,
            "Purchase invoice",
            headline,
            delta,
            detail,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            showCosts ? purchase.NetCost : null,
            showCosts ? "open-purchase" : null,
            []));
    }

    private static void AddSeedStockItems(
        List<LifecycleTimelineItem> items,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        bool showCosts)
    {
        if (stockDetail is null)
        {
            return;
        }

        var s = stockDetail.Item;
        var parts = new List<string>();
        if (!string.IsNullOrWhiteSpace(s.LocationName)) parts.Add($"Stored in {s.LocationName}");
        if (!string.IsNullOrWhiteSpace(s.SourceReference)) parts.Add($"Lot {s.SourceReference}");
        if (s.SowBy is { } sowBy) parts.Add($"Sow by {sowBy:MMM yyyy}");
        if (s.SeedsPerPacket is { } perPkt) parts.Add($"{perPkt} seeds/packet");

        items.Add(new LifecycleTimelineItem(
            $"seed-stock-{s.Id}",
            LifecycleTimelineKind.SeedStock,
            s.CreatedAt,
            "Seed store",
            $"Logged {s.InitialAmount:0.##} {FormatSeedUnit(s.Unit, s.InitialAmount)} into seed stock",
            $"{s.RemainingAmount:0.##} {FormatSeedUnit(s.Unit, s.RemainingAmount)} left",
            parts.Count > 0 ? string.Join(" · ", parts) : s.Description,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            showCosts ? s.NetCost : null,
            "edit-seed-stock",
            []));

        foreach (var adj in stockDetail.Adjustments)
        {
            items.Add(new LifecycleTimelineItem(
                $"seed-adj-{adj.Id}",
                LifecycleTimelineKind.SeedAdjustment,
                adj.RecordedAt,
                "Seed adjustment",
                adj.Kind.ToString(),
                adj.Amount is { } amt ? $"{amt:0.##} {FormatSeedUnit(s.Unit, amt)}" : null,
                adj.Note,
                adj.RecordedBy,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                "edit-seed-stock",
                []));
        }
    }

    private sealed record StandingLine(Guid EventId, Guid BatchId, Guid ContainerId, int QuantityChange);

    private sealed record EventLookups(
        Dictionary<Guid, Batch> Batches,
        Dictionary<Guid, string> Actors,
        Dictionary<Guid, string> ContainerLabels,
        Dictionary<Guid, string> Places,
        Dictionary<Guid, string> PotSizes,
        ILookup<Guid, StandingLine> LinesByEvent,
        Dictionary<Guid, LifecycleContainer> LiveContainers);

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

        var lookups = await LoadEventLookupsAsync(batches, standingLines, events, touchedContainerIds, liveContainers, db, cancellationToken);
        foreach (var ev in events)
        {
            items.Add(MapWorkEvent(ev, batches[0], lookups));
        }
    }

    private static async Task<EventLookups> LoadEventLookupsAsync(
        List<Batch> batches,
        List<StandingLine> standingLines,
        List<Event> events,
        List<Guid> touchedContainerIds,
        List<LifecycleContainer> liveContainers,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var actorIds = events.Select(e => e.RecordedBy).Distinct().ToList();
        var actors = await db.Users.AsNoTracking()
            .Where(u => actorIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.UserName ?? "Staff", cancellationToken);
        var allContainerIds = touchedContainerIds.Concat(events.Select(e => e.ContainerId).OfType<Guid>()).Distinct().ToList();
        var labels = await db.Containers.AsNoTracking()
            .Where(c => allContainerIds.Contains(c.Id))
            .ToDictionaryAsync(c => c.Id, c => c.LabelCode, cancellationToken);
        var places = await PlacePaths.LoadAsync(db, cancellationToken);
        var potSizes = await db.PotSizes.AsNoTracking().ToDictionaryAsync(p => p.Id, p => p.Name, cancellationToken);

        return new EventLookups(
            batches.ToDictionary(b => b.Id),
            actors,
            labels,
            places,
            potSizes,
            standingLines.ToLookup(l => l.EventId),
            liveContainers.ToDictionary(c => c.ContainerId));
    }

    private static LifecycleTimelineItem MapWorkEvent(Event ev, Batch fallbackBatch, EventLookups lookups)
    {
        var evLines = lookups.LinesByEvent[ev.Id].ToList();
        var primaryBatchId = evLines.FirstOrDefault()?.BatchId ?? fallbackBatch.Id;
        var batch = lookups.Batches.GetValueOrDefault(primaryBatchId) ?? fallbackBatch;
        var primaryContainerId = ev.ContainerId ?? evLines.FirstOrDefault()?.ContainerId;
        var primaryLabel = primaryContainerId is { } cid ? lookups.ContainerLabels.GetValueOrDefault(cid) : null;
        var qty = evLines.Sum(l => l.QuantityChange);
        var locationName = ev.LocationId is { } lid ? lookups.Places.GetValueOrDefault(lid) : null;
        var potSizeName = ev.PotSizeId is { } pid ? lookups.PotSizes.GetValueOrDefault(pid) : null;

        var branches = evLines
            .Where(l => l.QuantityChange > 0)
            .Select(l => new LifecycleBranchChip(
                l.ContainerId,
                lookups.ContainerLabels.GetValueOrDefault(l.ContainerId) ?? "Tray",
                lookups.LiveContainers.TryGetValue(l.ContainerId, out var live) ? live.Quantity : l.QuantityChange,
                lookups.LiveContainers.TryGetValue(l.ContainerId, out var livePot) ? livePot.PotSizeName : potSizeName,
                lookups.LiveContainers.TryGetValue(l.ContainerId, out var liveLoc) ? liveLoc.LocationName : locationName))
            .ToList();

        var (stageLabel, headline, delta) = DescribeWorkEvent(ev.Type, qty, primaryLabel, locationName, potSizeName, batch.TraceabilityCode);
        var details = new List<string> { $"Batch {batch.TraceabilityCode}" };
        if (!string.IsNullOrWhiteSpace(primaryLabel)) details.Add($"Container {primaryLabel}");
        if (!string.IsNullOrWhiteSpace(locationName)) details.Add(locationName);
        if (!string.IsNullOrWhiteSpace(potSizeName)) details.Add(potSizeName);

        var editKind = ev.Type switch
        {
            EventType.Sown or EventType.Received or EventType.CuttingsTaken => "edit-batch",
            EventType.Germinated or EventType.PottedOn or EventType.PrickedOut or EventType.StockCounted or EventType.Lost or EventType.Moved or EventType.Ready => "count-container",
            _ => null,
        };

        return new LifecycleTimelineItem(
            $"event-{ev.Id}",
            LifecycleTimelineKind.WorkEvent,
            ev.OccurredAt,
            stageLabel,
            headline,
            delta,
            string.Join(" · ", details),
            lookups.Actors.GetValueOrDefault(ev.RecordedBy),
            batch.Id,
            batch.TraceabilityCode,
            primaryContainerId,
            primaryLabel,
            ev.Id,
            ev.Type,
            qty == 0 ? null : qty,
            null,
            editKind,
            branches.Count > 1 ? branches : []);
    }

    private static (string StageLabel, string Headline, string? Delta) DescribeWorkEvent(
        EventType type,
        int qty,
        string? label,
        string? location,
        string? potSize,
        string batchCode) => type switch
        {
            EventType.Sown => ("Sown", $"Sown into {label ?? batchCode}", qty > 0 ? $"{qty} seeds" : "Sown"),
            EventType.Received => ("Arrived", $"Received {Math.Abs(qty)} plants into {label ?? batchCode}", qty > 0 ? $"+{qty} plants" : null),
            EventType.CuttingsTaken => ("Cuttings", $"Took {Math.Abs(qty)} cuttings into {label ?? batchCode}", qty > 0 ? $"+{qty} cuttings" : null),
            EventType.Germinated => ("Germinated", $"Germination counted: {Math.Abs(qty)} seedlings", qty > 0 ? $"{qty} emerged" : null),
            EventType.PrickedOut => ("Pricked out", $"Pricked out {Math.Abs(qty)} seedlings", qty != 0 ? $"{Math.Abs(qty)} moved" : null),
            EventType.PottedOn => ("Potted on", potSize is not null ? $"Potted on into {potSize}" : "Potted on", qty != 0 ? $"{Math.Abs(qty)} potted" : null),
            EventType.Moved => ("Moved", location is not null ? $"Moved {label ?? "container"} to {location}" : $"Moved {label ?? "container"}", null),
            EventType.Lost => ("Loss", $"Recorded loss of {Math.Abs(qty)} plants", qty != 0 ? $"-{Math.Abs(qty)} lost" : null),
            EventType.Split => ("Split", $"Split container {label ?? batchCode}", null),
            EventType.Sold => ("Sold", $"Sold {Math.Abs(qty)} plants", qty != 0 ? $"-{Math.Abs(qty)} sold" : null),
            EventType.StockCounted => ("Counted", $"Stock count adjusted ({(qty >= 0 ? "+" : "")}{qty})", qty != 0 ? $"{(qty >= 0 ? "+" : "")}{qty}" : "Checked"),
            EventType.Treated => ("Treated", $"Treatment applied to {label ?? batchCode}", null),
            EventType.Examined => ("Health check", $"Plant health check on {label ?? batchCode}", null),
            EventType.Ready => ("Ready to sell", $"Marked {label ?? batchCode} ready for sale", null),
            EventType.Note => ("Note", $"Note recorded on {label ?? batchCode}", null),
            _ => ("Work", $"Updated {label ?? batchCode}", null),
        };

    private static async Task AddCostItemsAsync(
        List<LifecycleTimelineItem> items,
        List<Batch> batches,
        bool showCosts,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!showCosts || batches.Count == 0)
        {
            return;
        }

        var batchIds = batches.Select(b => b.Id).ToList();
        var batchById = batches.ToDictionary(b => b.Id);
        var costs = await BatchCostings.Standing(db.BatchCosts.AsNoTracking().Where(c => batchIds.Contains(c.BatchId)))
            .Where(c => c.Answer == CostAnswer.Amount && c.NetCost != null)
            .OrderBy(c => c.OccurredAt)
            .ToListAsync(cancellationToken);

        foreach (var cost in costs)
        {
            var batch = batchById[cost.BatchId];
            items.Add(new LifecycleTimelineItem(
                $"cost-{cost.Id}",
                LifecycleTimelineKind.BatchCost,
                cost.OccurredAt,
                "Cost",
                string.IsNullOrWhiteSpace(cost.Note) ? $"{cost.Kind} cost recorded" : cost.Note,
                FormatMoney(cost.NetCost!.Value),
                $"Batch {batch.TraceabilityCode} · Net {FormatMoney(cost.NetCost.Value)}",
                null,
                batch.Id,
                batch.TraceabilityCode,
                null,
                null,
                null,
                null,
                null,
                cost.NetCost,
                "add-cost",
                []));
        }
    }

    private static async Task AddPassportItemsAsync(
        List<LifecycleTimelineItem> items,
        List<Batch> batches,
        SeedStockReads.SeedStockDetailResponse? stockDetail,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (batches.Count > 0)
        {
            var batchIds = batches.Select(b => b.Id).ToList();
            var batchById = batches.ToDictionary(b => b.Id);
            var issued = await db.IssuedPassports.AsNoTracking()
                .Where(p => batchIds.Contains(p.BatchId))
                .OrderBy(p => p.CreatedAt)
                .ToListAsync(cancellationToken);

            foreach (var passport in issued)
            {
                var batch = batchById[passport.BatchId];
                items.Add(new LifecycleTimelineItem(
                    $"passport-issued-{passport.Id}",
                    LifecycleTimelineKind.PassportIssued,
                    new DateTimeOffset(passport.IssuedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero),
                    "UK Plant Passport",
                    $"Issued passport for {passport.Quantity} plants to {passport.IssuedTo}",
                    $"{passport.PartB} · {passport.PartC}",
                    $"Part A {passport.PartA} · Origin {passport.PartD}",
                    null,
                    batch.Id,
                    batch.TraceabilityCode,
                    passport.ContainerId,
                    null,
                    null,
                    null,
                    passport.Quantity,
                    null,
                    null,
                    []));
            }
        }

        if (stockDetail is not null)
        {
            foreach (var passport in stockDetail.Passports)
            {
                items.Add(new LifecycleTimelineItem(
                    $"passport-received-{passport.Id}",
                    LifecycleTimelineKind.PassportReceived,
                    new DateTimeOffset(passport.ReceivedOn.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero),
                    "Supplier passport",
                    $"Received passport for {passport.PartA}",
                    $"{passport.PartB} · {passport.PartD}",
                    string.IsNullOrWhiteSpace(passport.PartC) ? passport.Status.ToString() : $"Lot {passport.PartC} · {passport.Status}",
                    null,
                    null,
                    null,
                    null,
                    null,
                    null,
                    null,
                    null,
                    null,
                    null,
                    []));
            }
        }
    }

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
