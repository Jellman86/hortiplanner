using System.Globalization;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Production.SeedStockAccounting;
using static Hortiplanner.Api.Production.SeedStockReads;

namespace Hortiplanner.Api.Assistant;

/// <summary>Seed store tools: held packets, seeds and grams, uncertain balances, checking alerts and sown batches.</summary>
internal static partial class AssistantTools
{
    private static string SeedDisplayName(SeedStockResponse item) =>
        string.IsNullOrEmpty(item.PlantName) ? item.Description : item.PlantName;

    private static async Task<object> SeedStockAsync(JsonNode? arguments, ToolContext context)
    {
        if (Id(arguments, "seed_stock_id") is { } seedStockId)
        {
            return await SeedStockDetailAsync(seedStockId, context);
        }

        var query = Text(arguments, "query");
        var filter = (Text(arguments, "filter") ?? "in_stock").ToLowerInvariant();
        var locationId = Id(arguments, "location_id");
        var plantId = Id(arguments, "plant_id");

        HashSet<Guid>? allowedLocations = null;
        if (locationId is { } placeId)
        {
            var (here, within, _) = await PlaceWithDescendantsAsync(placeId, context.Db, context.Cancellation);
            if (here is null)
            {
                return new { problem = "There's no such place." };
            }

            allowedLocations = within;
        }

        var dbQuery = context.Db.SeedStock.AsNoTracking().AsQueryable();
        if (plantId is { } pid)
        {
            dbQuery = dbQuery.Where(item => item.PlantId == pid);
        }

        if (allowedLocations is not null)
        {
            dbQuery = dbQuery.Where(item => item.LocationId != null && allowedLocations.Contains(item.LocationId.Value));
        }

        var rawItems = await dbQuery
            .OrderByDescending(item => item.CreatedAt)
            .ThenBy(item => item.Description)
            .ToListAsync(context.Cancellation);

        var shaped = await ShapeAsync(rawItems, context.Db, showCosts: context.ShareBusinessData, context.Cancellation);
        var refs = await LoadSeedStockPurchaseRefsAsync(shaped, context);
        var today = LocalToday(context.Clock);
        var stillGrowing = await SeedStillGrowingAsync(context);
        var filtered = shaped.Where(item => MatchesSeedFilter(item, filter, today, context, stillGrowing))
            .Where(item => string.IsNullOrEmpty(query) || MatchesSeedQuery(item, query, RedactSeedSourceRef(item, refs, context.ShareBusinessData)))
            .ToList();

        var rows = filtered.Take(MostRows).Select(item =>
        {
            context.Saw("seed-stock", item.Id.ToString(), SeedDisplayName(item));
            return ShapeSeedSummary(item, refs, today, context, stillGrowing);
        }).ToList();

        return new
        {
            filter,
            count = filtered.Count,
            shown = rows.Count,
            items = rows,
        };
    }

    private static async Task<object> SeedStockDetailAsync(Guid id, ToolContext context)
    {
        var detail = await GetDetailAsync(id, context.Db, showCosts: context.ShareBusinessData, context.Cancellation);
        if (detail is null)
        {
            return new { problem = "There's no such Seed store packet." };
        }

        var item = detail.Item;
        context.Saw("seed-stock", item.Id.ToString(), item.PlantName ?? item.Description);
        var refs = await LoadSeedStockPurchaseRefsAsync([item], context);
        var today = LocalToday(context.Clock);

        return new
        {
            item = ShapeSeedSummary(item, refs, today, context, await SeedStillGrowingAsync(context)),
            packetPhotoCount = await context.Db.SeedStockPhotos.CountAsync(photo => photo.SeedStockId == id, context.Cancellation),
            packetSays = item.PacketSays,
            seedsPerPacket = item.SeedsPerPacket,
            notes = item.Notes,
            initialAmount = item.InitialAmount,
            usedAmount = item.UsedAmount,
            batches = detail.Batches.Select(batch => new
            {
                batchId = batch.BatchId,
                batch = batch.TraceabilityCode,
                plant = batch.PlantName,
                used = batch.Used,
                sownAt = batch.SownAt?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            }).ToList(),
            // Never return RecordedBy staff names.
            adjustments = detail.Adjustments.Select(adj => new
            {
                kind = adj.Kind.ToString(),
                amount = adj.Amount,
                note = adj.Note,
                recordedAt = adj.RecordedAt.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            }).ToList(),
            passports = context.FeaturesOff.Contains(NurseryFeature.Passports)
                ? null
                : detail.Passports.Select(passport => new
                {
                    status = passport.Status.ToString(),
                    receivedOn = passport.ReceivedOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                    passport.PartA,
                    passport.PartB,
                    passport.PartC,
                    passport.PartD,
                    passport.PartE,
                }).ToList(),
        };
    }

    /// <summary>Packets with plants growing now, which still need a received passport after all their seed is sown.</summary>
    private static async Task<HashSet<Guid>> SeedStillGrowingAsync(ToolContext context) =>
        context.FeaturesOff.Contains(NurseryFeature.Passports)
            ? []
            : await Passports.MissingSeedPassports.StillGrowingAsync(await context.Store.GetStockAsync(context.Cancellation), context.Db, context.Cancellation);

    private static bool MatchesSeedFilter(SeedStockResponse item, string filter, DateOnly today, ToolContext context, HashSet<Guid> stillGrowing)
    {
        var active = item.Status is SeedStockStatus.Held or SeedStockStatus.PartlySown;
        return filter switch
        {
            "needs_checking" or "needs-checking" => SeedCheckingReasons(item, today, context, stillGrowing).Count > 0,
            "finished" => !active,
            "all" => true,
            _ => active,
        };
    }

    private static bool MatchesSeedQuery(SeedStockResponse item, string query, string? safeSourceRef) =>
        ContainsIgnoreCase(item.PlantName, query)
        || ContainsIgnoreCase(item.BotanicalName, query)
        || ContainsIgnoreCase(item.Description, query)
        || ContainsIgnoreCase(item.SupplierName, query)
        || ContainsIgnoreCase(item.LocationName, query)
        || ContainsIgnoreCase(item.LocationPath, query)
        || ContainsIgnoreCase(safeSourceRef, query)
        || ContainsIgnoreCase(item.Notes, query);

    private static bool ContainsIgnoreCase(string? source, string term) =>
        source is not null && source.Contains(term, StringComparison.OrdinalIgnoreCase);

    internal static async Task<Dictionary<Guid, IReadOnlyList<string>>> LoadSeedStockPurchaseRefsAsync(
        IEnumerable<SeedStockResponse> items,
        ToolContext context)
    {
        if (context.ShareBusinessData)
        {
            return [];
        }

        var lineIds = items.Select(item => item.PurchaseLineId).OfType<Guid>().Distinct().ToList();
        var result = new Dictionary<Guid, IReadOnlyList<string>>();

        foreach (var lineId in lineIds)
        {
            result[lineId] = await LifecycleEndpoints.LoadPurchaseHistoryReferencesAsync(lineId, context.Db, context.Cancellation);
        }

        return result;
    }

    internal static string? RedactSeedSourceRef(
        SeedStockResponse item,
        Dictionary<Guid, IReadOnlyList<string>> purchaseRefs,
        bool shareBusinessData)
    {
        if (shareBusinessData || string.IsNullOrWhiteSpace(item.SourceReference))
        {
            return item.SourceReference;
        }

        var trimmed = item.SourceReference.Trim();
        if (!string.IsNullOrWhiteSpace(item.SupplierDocumentRef)
            && string.Equals(trimmed, item.SupplierDocumentRef.Trim(), StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        if (item.PurchaseLineId is { } lineId
            && purchaseRefs.TryGetValue(lineId, out var refs)
            && refs.Any(reference => string.Equals(trimmed, reference, StringComparison.OrdinalIgnoreCase)))
        {
            return null;
        }

        return item.SourceReference;
    }

    internal static List<string> SeedCheckingReasons(SeedStockResponse item, DateOnly today, ToolContext context, HashSet<Guid>? stillGrowing = null)
    {
        var needsPassport = !context.FeaturesOff.Contains(NurseryFeature.Passports) && Passports.MissingSeedPassports.Applies(item, stillGrowing ?? []);
        if (item.Status is not (SeedStockStatus.Held or SeedStockStatus.PartlySown))
        {
            return needsPassport ? ["Needs a passport"] : [];
        }

        var reasons = new List<string>();
        if (item.PlantId is null)
        {
            reasons.Add("No plant linked");
        }

        if (needsPassport)
        {
            reasons.Add("Needs a passport");
        }

        if (item.SowBy is { } sowBy)
        {
            if (sowBy < today)
            {
                reasons.Add("Past sow-by");
            }
            else if (sowBy <= today.AddDays(30))
            {
                reasons.Add("Sow-by soon");
            }
        }

        if (item.RemainingUncertain)
        {
            reasons.Add("Check how much is left");
        }

        return reasons;
    }

    internal static object ShapeSeedSummary(
        SeedStockResponse item,
        Dictionary<Guid, IReadOnlyList<string>> purchaseRefs,
        DateOnly today,
        ToolContext context,
        HashSet<Guid>? stillGrowing = null)
    {
        var reasons = SeedCheckingReasons(item, today, context, stillGrowing);
        var lot = RedactSeedSourceRef(item, purchaseRefs, context.ShareBusinessData);
        var remainingDisplay = FormatSeedRemaining(item.Status, item.RemainingAmount, item.Unit, item.RemainingUncertain);

        return new
        {
            id = item.Id,
            plantId = item.PlantId,
            plant = item.PlantName,
            botanicalName = item.BotanicalName,
            description = item.Description,
            supplier = item.SupplierName,
            item.LocationId,
            location = item.LocationName,
            picture = item.Picture is { } picture ? new { source = picture.Source.ToString(), picture.PhotoId } : null,
            item.LocationPath,
            status = item.Status.ToString(),
            setAside = item.SetAside,
            unit = item.Unit.ToString(),
            initialAmount = item.InitialAmount,
            usedAmount = item.UsedAmount,
            remainingAmount = item.RemainingAmount,
            remainingUncertain = item.RemainingUncertain,
            remainingDisplay,
            batchCount = item.BatchCount,
            lot,
            sowBy = item.SowBy?.ToString("yyyy-MM", CultureInfo.InvariantCulture),
            originCountry = string.IsNullOrWhiteSpace(item.OriginCountry) ? null : item.OriginCountry,
            ownSavedSeed = item.OwnSavedSeed,
            parentBatchId = item.ParentBatchId,
            parentBatchCode = item.ParentBatchCode,
            passportRequirement = context.FeaturesOff.Contains(NurseryFeature.Passports) ? null : item.PassportRequirement.ToString(),
            hasValidPassport = context.FeaturesOff.Contains(NurseryFeature.Passports) ? (bool?)null : item.HasValidPassport,
            needsCheckingReasons = reasons,
            // Business / financial fields strictly present only when ShareBusinessData is active.
            purchaseId = context.ShareBusinessData ? item.PurchaseId : null,
            purchaseLineQuantity = context.ShareBusinessData ? item.PurchaseLineQuantity : null,
            supplierDocumentRef = context.ShareBusinessData ? item.SupplierDocumentRef : null,
            netCost = context.ShareBusinessData ? item.NetCost : null,
            vat = context.ShareBusinessData ? item.Vat : null,
            costAnswer = context.ShareBusinessData ? item.CostAnswer?.ToString() : null,
            acquiredOn = context.ShareBusinessData ? item.AcquiredOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")) : null,
        };
    }

    internal static string FormatSeedRemaining(SeedStockStatus? status, decimal amount, SeedStockUnit unit, bool uncertain)
    {
        if (status == SeedStockStatus.Discarded)
        {
            return "0 (discarded)";
        }

        if (status == SeedStockStatus.UsedUp || (!uncertain && amount <= 0m))
        {
            return "0 (finished)";
        }

        var number = amount.ToString("0.###", CultureInfo.InvariantCulture);
        var unitWord = unit switch
        {
            SeedStockUnit.Packets => amount == 1m ? "packet" : "packets",
            SeedStockUnit.Seeds => amount == 1m ? "seed" : "seeds",
            SeedStockUnit.Grams => "g",
            _ => unit.ToString().ToLowerInvariant(),
        };
        return uncertain
            ? $"balance not checked (up to {number} {unitWord} before unmeasured sowing)"
            : $"{number} {unitWord} left";
    }
}
