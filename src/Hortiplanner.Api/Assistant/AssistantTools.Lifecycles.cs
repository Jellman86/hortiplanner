using System.Globalization;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using static Hortiplanner.Api.Production.LifecycleModels;

namespace Hortiplanner.Api.Assistant;

/// <summary>Unified plant lifecycle pipeline and single-crop timeline tools (always stripping staff actor names).</summary>
internal static partial class AssistantTools
{
    private static async Task<object> LifecyclesAsync(JsonNode? arguments, ToolContext context)
    {
        if (Id(arguments, "id") is { } id)
        {
            var kind = Text(arguments, "kind") ?? "seed-stock";
            return await LifecycleDetailAsync(kind, id, context);
        }

        var query = Text(arguments, "query");
        var stage = Text(arguments, "stage");
        var gapsOnly = Flag(arguments, "gaps_only") ?? false;
        var includeFinished = Flag(arguments, "include_finished") ?? false;

        var items = await LifecycleEndpoints.ListForAsync(
            showCosts: context.ShareBusinessData,
            context.Db,
            context.Store,
            context.Clock,
            query,
            stage,
            gapsOnly,
            includeFinished,
            context.Cancellation);

        var rows = items.Take(MostRows).Select(summary =>
        {
            context.Saw("lifecycle", $"{summary.Kind}/{summary.Id}", LifecycleTitle(summary));
            return ShapeLifecycleSummary(summary, context);
        }).ToList();

        return new
        {
            count = items.Count,
            shown = rows.Count,
            lifecycles = rows,
        };
    }

    private static async Task<object> LifecycleDetailAsync(string kind, Guid id, ToolContext context)
    {
        var (invalidKind, detail) = await LifecycleEndpoints.GetDetailForAsync(
            kind,
            id,
            showCosts: context.ShareBusinessData,
            currentUserId: null,
            context.Db,
            context.Store,
            context.Clock,
            context.Cancellation);

        if (invalidKind)
        {
            return new { problem = "Lifecycle kind must be 'seed-stock' or 'batch'." };
        }

        if (detail is null)
        {
            return new { problem = "There's no such crop." };
        }

        var summary = detail.Summary;
        context.Saw("lifecycle", $"{summary.Kind}/{summary.Id}", LifecycleTitle(summary));

        return new
        {
            summary = ShapeLifecycleSummary(summary, context),
            batches = ShapeLifecycleBatches(detail.Batches),
            containers = detail.Containers.Select(container => new
            {
                tray = container.LabelCode,
                kind = FormatContainerKind(container.Kind),
                batch = container.TraceabilityCode,
                purpose = FormatBatchPurpose(container.Purpose),
                quantity = container.NotCounted ? (int?)null : container.Quantity,
                notCounted = container.NotCounted,
                rough = container.Rough,
                stage = container.Stage?.ToString(),
                place = container.LocationName,
                pot = container.PotSizeName,
            }).ToList(),
            timeline = ShapeLifecycleTimeline(detail.Timeline, context),
        };
    }

    private static List<object> ShapeLifecycleBatches(IReadOnlyList<LifecycleBatch> batches) =>
        batches.Select(batch => (object)new
        {
            batchId = batch.BatchId,
            code = batch.TraceabilityCode,
            plant = batch.PlantName,
            purpose = FormatBatchPurpose(batch.Purpose),
            source = batch.Source.ToString(),
            startedAt = batch.StartedAt?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            startDateUnknown = batch.StartDateUnknown ? true : (bool?)null,
            sown = FormatBatchSown(batch),
            seedStockUsed = batch.SeedStockUsed,
            originCountry = batch.OriginCountry,
            lot = batch.SourceReference,
            sowBy = batch.SowBy?.ToString("yyyy-MM", CultureInfo.InvariantCulture),
            supplier = batch.SupplierName,
            hasPurchaseLink = batch.HasPurchaseLink,
            growingNow = batch.GrowingNow,
            lostTotal = batch.LostTotal,
            soldTotal = batch.SoldTotal,
        }).ToList();

    private static string? FormatBatchSown(LifecycleBatch batch) =>
        batch.SownQuantity is { } qty and > 0
            ? $"{qty} seeds"
            : DescribeSeedSown(true, SeedSown.For(true, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays));

    private static List<object> ShapeLifecycleTimeline(IReadOnlyList<LifecycleTimelineItem> items, ToolContext context)
    {
        var passportsOn = !context.FeaturesOff.Contains(NurseryFeature.Passports);
        return items
            .Where(item => (context.ShareBusinessData || item.Kind is not LifecycleTimelineKind.BatchCost)
                && (passportsOn || item.Kind is not (LifecycleTimelineKind.PassportIssued or LifecycleTimelineKind.PassportReceived)))
            .Take(MostRows)
            .Select(item => (object)new
            {
                occurredAt = item.OccurredAt.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                stage = item.StageLabel,
                headline = item.Headline,
                delta = item.Delta,
                packetProgress = item.PacketProgress,
                stockBalanceAfter = item.StockBalanceAfter,
                detail = !context.ShareBusinessData && item.Kind == LifecycleTimelineKind.Purchase
                    ? "Linked supplier invoice recorded"
                    : item.Detail,
                batch = item.TraceabilityCode,
                tray = item.ContainerLabel,
                place = item.LocationMedia?.LocationPath,
                costAmount = context.ShareBusinessData ? item.CostAmount : null,
                actionNeeded = item.ActionNeeded,
            })
            .ToList();
    }

    private static object ShapeLifecycleSummary(LifecycleSummary summary, ToolContext context)
    {
        var passportsOn = !context.FeaturesOff.Contains(NurseryFeature.Passports);
        SeedStockAccounting.SeedStockStatus? seedStatus = Enum.TryParse<SeedStockAccounting.SeedStockStatus>(summary.SeedStatus, out var parsedStatus)
            ? parsedStatus
            : null;
        var remainingSummary = summary.SeedRemainingAmount is { } rem
            && Enum.TryParse<Data.SeedStockUnit>(summary.SeedUnit, out var unit)
            ? FormatSeedRemaining(seedStatus, rem, unit, summary.SeedRemainingUncertain)
            : null;

        return new
        {
            kind = summary.Kind,
            id = summary.Id,
            title = LifecycleTitle(summary),
            botanicalName = summary.BotanicalName,
            stage = summary.Stage.ToString(),
            purpose = summary.Purpose is { } purpose ? FormatBatchPurpose(purpose) : null,
            source = summary.Source?.ToString(),
            ownSavedSeed = summary.OwnSavedSeed,
            parentBatchId = summary.ParentBatchId,
            parentBatchCode = summary.ParentBatchCode,
            supplier = summary.SupplierName,
            lot = summary.SourceReference,
            originCountry = summary.OriginCountry,
            sowBy = summary.SowBy?.ToString("yyyy-MM", CultureInfo.InvariantCulture),
            hasPurchaseLink = summary.HasPurchaseLink,
            hasProvenanceGap = summary.HasProvenanceGap,
            provenanceGapReason = summary.ProvenanceGapReason,
            passportReady = passportsOn ? summary.PassportReady : (bool?)null,
            needsSeedPassport = passportsOn ? summary.NeedsSeedPassport : (bool?)null,
            isFinished = summary.IsFinished,
            seedRemaining = summary.SeedRemainingAmount,
            seedRemainingUncertain = summary.SeedRemainingUncertain,
            seedRemainingSummary = remainingSummary,
            seedUnit = summary.SeedUnit,
            batchCount = summary.BatchCount,
            containerCount = summary.ContainerCount,
            growingNow = summary.GrowingNow,
            germinatedTotal = summary.GerminatedTotal,
            lostTotal = summary.LostTotal,
            soldTotal = summary.SoldTotal,
            notCounted = summary.NotCounted,
            trays = summary.ContainerLabels,
            growingIn = summary.Places?.Select(place => new { place = place.Path, trays = place.Trays }),
            onPlantHealthHold = passportsOn ? summary.OnPlantHealthHold : (bool?)null,
            batches = summary.TraceabilityCodes,
            startedAt = summary.StartedAt?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            startDateUnknown = summary.StartDateUnknown ? true : (bool?)null,
            latestActivityAt = summary.LatestActivityAt.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            // Financial fields strictly withheld unless ShareBusinessData is active.
            purchaseId = context.ShareBusinessData ? summary.PurchaseId : null,
            purchaseReference = context.ShareBusinessData ? summary.PurchaseReference : null,
            purchasedOn = context.ShareBusinessData ? summary.PurchasedOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")) : null,
            totalCost = context.ShareBusinessData ? summary.TotalCost : null,
            unitCost = context.ShareBusinessData ? summary.UnitCost : null,
        };
    }

    private static string LifecycleTitle(LifecycleSummary summary) =>
        string.IsNullOrWhiteSpace(summary.Variety) ? summary.Title : $"{summary.Title} '{summary.Variety}'";

    private static bool? Flag(JsonNode? arguments, string name) =>
        arguments?[name] is JsonValue value && value.TryGetValue<bool>(out var flag) ? flag : null;
}
