using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Climate;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Production;
using Hortiplanner.Api.Reminders;
using Hortiplanner.Api.Work;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Assistant;

/// <summary>
/// What Ask Hortiplanner can look up in the nursery's records. Every tool only reads, and operational tools never
/// return staff names, customers or money unless the owner has opted into sharing business data. Each records what it
/// looked at, so the answer can link to it.
/// </summary>
internal static partial class AssistantTools
{
    private const int MostRows = 80;

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    /// <summary>The tools, as OpenRouter's function definitions, less those this person may not use.</summary>
    public static JsonArray Definitions(ToolContext context)
    {
        var all = JsonNode.Parse(DefinitionsJson)!.AsArray();
        var keep = new JsonArray();

        foreach (var tool in all.ToList())
        {
            var name = tool!["function"]!["name"]!.GetValue<string>();
            if (!Allowed(name, context))
            {
                continue;
            }

            if (string.Equals(name, "plant_health", StringComparison.Ordinal) && !context.ShareBusinessData)
            {
                tool["function"]!["parameters"]!["properties"]!["scope"]!["enum"] =
                    new JsonArray("overview", "holds", "examinations", "received");
            }

            all.Remove(tool);
            keep.Add(tool);
        }

        return keep;
    }

    /// <summary>
    /// Feature toggles, earlier-conversation scope, and owner financial opt-in gate which tools and scopes are
    /// exposed to OpenRouter and executable at runtime.
    /// </summary>
    private static bool Allowed(string name, ToolContext context) => name switch
    {
        "climate" => !context.FeaturesOff.Contains(NurseryFeature.Climate),
        "jobs" => !context.FeaturesOff.Contains(NurseryFeature.Jobs),
        "mother_plants" => !context.FeaturesOff.Contains(NurseryFeature.MotherPlants),
        "plant_health" => !context.FeaturesOff.Contains(NurseryFeature.Passports),
        "my_earlier_conversations" => context.LooksBackFor is not null,
        "money_summary" => context.ShareBusinessData && (!context.FeaturesOff.Contains(NurseryFeature.TraySales)
            || !context.FeaturesOff.Contains(NurseryFeature.Invoices)
            || !context.FeaturesOff.Contains(NurseryFeature.Purchases)),
        "purchases" => context.ShareBusinessData && !context.FeaturesOff.Contains(NurseryFeature.Purchases),
        "invoices_summary" => context.ShareBusinessData && !context.FeaturesOff.Contains(NurseryFeature.Invoices),
        "costing_figures" => context.ShareBusinessData && !context.FeaturesOff.Contains(NurseryFeature.Costs),
        _ => true,
    };

    public static async Task<string> RunAsync(string name, JsonNode? arguments, ToolContext context)
    {
        if (!Allowed(name, context))
        {
            return JsonSerializer.Serialize(new { problem = $"{name} isn't available here." }, Json);
        }

        object result = name switch
        {
            "product_help" => ProductHelp(arguments, context),
            "places" => await PlacesAsync(context),
            "find_plants" => await FindPlantsAsync(Text(arguments, "query") ?? string.Empty, context),
            "plant" => Id(arguments, "plant_id") is { } plantId ? await PlantAsync(plantId, context) : new { problem = "Which plant? Give its id from find_plants." },
            "stock" => await StockAsync(arguments, context),
            "tray" => await TrayAsync(Text(arguments, "label") ?? string.Empty, context),
            "place" => Id(arguments, "place_id") is { } place ? await PlaceAsync(place, context) : new { problem = "Which place? Give its id from places." },
            "seed_stock" => await SeedStockAsync(arguments, context),
            "lifecycles" => await LifecyclesAsync(arguments, context),
            "mother_plants" => await MotherPlantsAsync(arguments, context),
            "plant_health" => await PlantHealthAsync(arguments, context),
            "suppliers" => await SuppliersAsync(arguments, context),
            "growing_figures" => await GrowingFiguresAsync(arguments, context),
            "nursery_status" => await NurseryStatusAsync(context),
            "losses" => await LossesAsync(Days(arguments, 30), context),
            "treatments" => await TreatmentsAsync(Days(arguments, 30), context),
            "climate" => await ClimateAsync(Id(arguments, "place_id"), Days(arguments, 7), context),
            "needs_a_look" => await NeedsALookAsync(context),
            "jobs" => await JobsAsync(context),
            "my_earlier_conversations" => await EarlierAsync(Text(arguments, "query") ?? string.Empty, context),
            "money_summary" => await MoneySummaryAsync(arguments, context),
            "purchases" => await PurchasesAsync(arguments, context),
            "invoices_summary" => await InvoicesSummaryAsync(arguments, context),
            "costing_figures" => await CostingFiguresAsync(arguments, context),
            _ => new { problem = $"There's no tool called {name}." },
        };

        return JsonSerializer.Serialize(result, Json);
    }

    private static string? Text(JsonNode? arguments, string name) =>
        arguments?[name] is JsonValue value && value.TryGetValue<string>(out var text) && !string.IsNullOrWhiteSpace(text) ? text.Trim() : null;

    private static int Days(JsonNode? arguments, int fallback) =>
        arguments?["days"] is JsonValue value && value.TryGetValue<int>(out var days) ? Math.Clamp(days, 1, 365) : fallback;

    private static async Task<object> PlacesAsync(ToolContext context)
    {
        var places = await context.Db.Locations.AsNoTracking().Where(place => place.ArchivedAt == null)
            .Select(place => new { place.Id, place.Name, place.Kind, place.ParentId, place.LabelCode })
            .ToListAsync(context.Cancellation);

        // Listing every place isn't looking at any one of them, so none is noted as a source.
        return places.ConvertAll(place => new { id = place.Id, name = place.Name, kind = place.Kind.ToString(), insideId = place.ParentId, label = place.LabelCode });
    }

    private static async Task<object> FindPlantsAsync(string query, ToolContext context)
    {
        // The search is taken literally: a backslash, % and _ mean themselves.
        var literal = query
            .Replace(@"\", @"\\", StringComparison.Ordinal)
            .Replace("%", @"\%", StringComparison.Ordinal)
            .Replace("_", @"\_", StringComparison.Ordinal);
        var pattern = $"%{literal}%";
        var plants = await context.Db.Plants.AsNoTracking()
            .Where(plant => plant.ArchivedAt == null
                && (EF.Functions.ILike(plant.CommonName, pattern)
                    || (plant.Variety != null && EF.Functions.ILike(plant.Variety, pattern))
                    || (plant.BotanicalName != null && EF.Functions.ILike(plant.BotanicalName, pattern))))
            .Take(20)
            .ToListAsync(context.Cancellation);
        var stock = await context.ProductionAsync();

        return plants.ConvertAll(plant =>
        {
            context.Saw("plant", plant.Id.ToString(), PlantName(plant.CommonName, plant.Variety));
            var rows = stock.Where(row => row.PlantId == plant.Id).ToList();
            return new
            {
                id = plant.Id,
                name = PlantName(plant.CommonName, plant.Variety),
                botanicalName = plant.BotanicalName,
                plant.Category,
                plant.Position,
                plant.Watering,
                plant.Hardiness,
                xylellaHost = plant.XylellaHost,
                traysGrowing = rows.Select(row => row.ContainerId).Distinct().Count(),
                plantsGrowing = rows.Sum(row => row.Quantity),
            };
        });
    }

    private static async Task<object> StockAsync(JsonNode? arguments, ToolContext context)
    {
        var rows = await context.ProductionAsync();
        var stage = Text(arguments, "stage");
        var place = Id(arguments, "place_id");
        var plant = Id(arguments, "plant_id");
        HashSet<Guid>? places = null;

        if (place is { } placeId)
        {
            var (_, within, _) = await PlaceWithDescendantsAsync(placeId, context.Db, context.Cancellation);
            places = within;
        }

        var matching = rows
            .Where(row => stage is null || string.Equals(row.Stage?.ToString(), stage, StringComparison.OrdinalIgnoreCase))
            .Where(row => places is null || (row.LocationId is { } at && places.Contains(at)))
            .Where(row => plant is null || row.PlantId == plant)
            .ToList();

        return StockRows(matching, context);
    }

    private static async Task<object> TrayAsync(string label, ToolContext context)
    {
        // Label codes are kept in capitals, such as C000012.
        var code = label.Trim().ToUpperInvariant();
        var container = await context.Db.Containers.AsNoTracking()
            .FirstOrDefaultAsync(item => item.LabelCode == code, context.Cancellation);

        if (container is null)
        {
            return new { problem = $"No tray labelled {label}." };
        }

        context.Saw("tray", container.LabelCode, $"Tray {container.LabelCode}");
        var rows = (await context.ProductionAsync())
            .Where(row => row.ContainerId == container.Id)
            .ToList();
        var history = await ContainerHistoryEndpoints.HistoryAsync(container.Id, context.Db, context.Cancellation);
        var provenance = await LoadTrayProvenanceAsync(rows.Select(row => row.BatchId).Distinct().ToList(), context);

        bool? onPlantHealthHold = null;
        if (!context.FeaturesOff.Contains(NurseryFeature.Passports))
        {
            var holds = await PlantHealth.HoldsAsync(context.Db, context.Cancellation);
            onPlantHealthHold = await PlantHealth.CoversAsync(holds, container.Id, [.. provenance.Batches.Keys], context.Db, context.Cancellation);
        }

        return new
        {
            tray = container.LabelCode,
            containerKind = FormatContainerKind(container.Kind),
            laidOut = TrayLayout.Describe(container.Trays, container.CellsPerTray, container.CellsUsed),
            onPlantHealthHold,
            holds = ShapeTrayHolds(rows, provenance, context.ShareBusinessData),
            // Who did the work is left out: it's about the plants, not the people.
            // A sale's price and VAT are money, only included when owner financial sharing is on.
            history = history.Where(entry => !entry.Undone).Take(MostRows).Select(entry =>
            {
                var startDateUnknown = ProductionEndpoints.IsStartDateUnknown(entry.Details);
                return new
                {
                    what = startDateUnknown ? "RecordedAlreadyGrowing" : entry.Type.ToString(),
                    when = startDateUnknown ? null : entry.OccurredAt.ToString("d MMM yyyy HH:mm", CultureInfo.GetCultureInfo("en-GB")),
                    recordedOn = startDateUnknown ? entry.OccurredAt.ToString("d MMM yyyy HH:mm", CultureInfo.GetCultureInfo("en-GB")) : null,
                    startDateUnknown = startDateUnknown ? true : (bool?)null,
                    quantity = entry.Quantity,
                    place = entry.LocationName,
                    pot = entry.PotSizeName,
                    details = entry.Type == EventType.Sold && !context.ShareBusinessData ? null : WorkWithoutPeople.Describe(entry.Details),
                };
            }),
        };
    }

    private sealed record TrayProvenance(
        Dictionary<Guid, Batch> Batches,
        Dictionary<Guid, string> SupplierNames,
        Dictionary<Guid, string> MotherNames,
        Dictionary<Guid, (string? SupplierDocRef, Guid? PurchaseLineId)> SeedMeta,
        Dictionary<Guid, IReadOnlyList<string>> PurchaseRefs);

    private static async Task<TrayProvenance> LoadTrayProvenanceAsync(List<Guid> batchIds, ToolContext context)
    {
        var batches = batchIds.Count == 0
            ? []
            : await context.Db.Batches.AsNoTracking().Where(batch => batchIds.Contains(batch.Id)).ToDictionaryAsync(batch => batch.Id, context.Cancellation);
        var supplierIds = batches.Values.Select(batch => batch.SupplierId).OfType<Guid>().Distinct().ToList();
        var supplierNames = supplierIds.Count == 0
            ? []
            : await context.Db.Suppliers.AsNoTracking().Where(s => supplierIds.Contains(s.Id)).ToDictionaryAsync(s => s.Id, s => s.Name, context.Cancellation);
        var motherIds = batches.Values.Select(batch => batch.MotherPlantId).OfType<Guid>().Distinct().ToList();
        var motherNames = motherIds.Count == 0
            ? []
            : await context.Db.MotherPlants.AsNoTracking().Where(m => motherIds.Contains(m.Id)).ToDictionaryAsync(m => m.Id, m => m.Name, context.Cancellation);
        var seedIds = batches.Values.Select(batch => batch.SeedStockId).OfType<Guid>().Distinct().ToList();
        var seedMeta = seedIds.Count == 0 || context.ShareBusinessData
            ? []
            : await context.Db.SeedStock.AsNoTracking()
                .Where(stock => seedIds.Contains(stock.Id))
                .Select(stock => new { stock.Id, stock.SupplierDocumentRef, stock.PurchaseLineId })
                .ToDictionaryAsync(stock => stock.Id, stock => (stock.SupplierDocumentRef, stock.PurchaseLineId), context.Cancellation);

        var purchaseRefs = new Dictionary<Guid, IReadOnlyList<string>>();
        if (!context.ShareBusinessData)
        {
            foreach (var lineId in batches.Values.Select(b => b.PurchaseLineId).OfType<Guid>().Concat(seedMeta.Values.Select(s => s.PurchaseLineId).OfType<Guid>()).Distinct())
            {
                purchaseRefs[lineId] = await LifecycleEndpoints.LoadPurchaseHistoryReferencesAsync(lineId, context.Db, context.Cancellation);
            }
        }

        return new TrayProvenance(batches, supplierNames, motherNames, seedMeta, purchaseRefs);
    }

    private static List<object> ShapeTrayHolds(List<ProductionEndpoints.ProductionRow> rows, TrayProvenance provenance, bool shareBusinessData) =>
        rows.ConvertAll<object>(row =>
        {
            provenance.Batches.TryGetValue(row.BatchId, out var batch);
            var seedInfo = batch?.SeedStockId is { } ssId && provenance.SeedMeta.TryGetValue(ssId, out var sm) ? sm : (null, null);
            var safeLot = RedactBatchSourceRef(batch, seedInfo, provenance.PurchaseRefs, shareBusinessData);
            var mother = batch?.MotherPlantId is { } mpId && provenance.MotherNames.TryGetValue(mpId, out var motherName)
                ? motherName
                : batch?.MotherPlant;

            return new
            {
                plant = PlantName(row.CommonName, row.Variety),
                botanicalName = row.BotanicalName,
                batch = row.TraceabilityCode,
                purpose = FormatBatchPurpose(row.Purpose),
                source = batch?.Source.ToString(),
                supplier = batch?.SupplierId is { } supId && provenance.SupplierNames.TryGetValue(supId, out var supName) ? supName : row.SupplierName,
                lot = safeLot,
                sowBy = batch?.SowBy?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                originCountry = batch?.OriginCountry,
                motherPlant = mother,
                seedStockId = batch?.SeedStockId,
                quantity = row.NotCounted ? (int?)null : row.Quantity,
                sown = DescribeSeedSown(row.NotCounted, row.Sown),
                stage = row.Stage?.ToString(),
                since = row.StageSince?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                place = row.LocationName,
                pot = row.PotSizeName,
            };
        });

    private static string? RedactBatchSourceRef(
        Batch? batch,
        (string? SupplierDocRef, Guid? PurchaseLineId) seedStock,
        Dictionary<Guid, IReadOnlyList<string>> purchaseRefs,
        bool shareBusinessData)
    {
        if (batch is null || shareBusinessData || string.IsNullOrWhiteSpace(batch.SourceReference))
        {
            return batch?.SourceReference;
        }

        var trimmed = batch.SourceReference.Trim();
        if (!string.IsNullOrWhiteSpace(seedStock.SupplierDocRef)
            && string.Equals(trimmed, seedStock.SupplierDocRef.Trim(), StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        var lineId = batch.PurchaseLineId ?? seedStock.PurchaseLineId;
        if (lineId is { } id
            && purchaseRefs.TryGetValue(id, out var refs)
            && refs.Any(reference => string.Equals(trimmed, reference, StringComparison.OrdinalIgnoreCase)))
        {
            return null;
        }

        return batch.SourceReference;
    }

    private static async Task<object> LossesAsync(int days, ToolContext context) =>
        await WorkOfTypeAsync(EventType.Lost, days, context, LossDetails);

    private static async Task<object> TreatmentsAsync(int days, ToolContext context) =>
        await WorkOfTypeAsync(EventType.Treated, days, context, TreatmentDetails);

    private static object LossDetails(string payload, IReadOnlyList<string> _) => new
    {
        reason = Field(payload, "reason"),
        all = EventStore.LostAll(payload),
    };

    private static object TreatmentDetails(string payload, IReadOnlyList<string> plants) => new
    {
        product = Field(payload, "product"),
        mappNumber = Field(payload, "mappNumber"),
        dose = Field(payload, "dose"),
        area = Field(payload, "area"),
        crops = plants,
        inspectorInstruction = InspectorInstructionDetails(payload),
    };

    private static async Task<object> WorkOfTypeAsync(EventType type, int days, ToolContext context, Func<string, IReadOnlyList<string>, object> describe)
    {
        var since = context.Clock.GetUtcNow().AddDays(-days);
        var work = await context.Db.Events.AsNoTracking()
            .Where(item => item.Type == type && item.OccurredAt >= since && !context.Db.Events.Any(undo => undo.CorrectsEventId == item.Id))
            .OrderByDescending(item => item.OccurredAt)
            .Take(MostRows)
            .Select(item => new
            {
                item.Id,
                item.ContainerId,
                item.OccurredAt,
                item.Payload,
                Tray = context.Db.Containers.Where(tray => tray.Id == item.ContainerId).Select(tray => tray.LabelCode).FirstOrDefault(),
                Lines = item.Lines.Select(line => new
                {
                    line.QuantityChange,
                    Plant = context.Db.Batches.Where(batch => batch.Id == line.BatchId)
                        .Select(batch => context.Db.Plants.Where(plant => plant.Id == batch.PlantId).Select(plant => plant.CommonName + (plant.Variety == null ? string.Empty : " '" + plant.Variety + "'")).FirstOrDefault())
                        .FirstOrDefault(),
                }),
            })
            .ToListAsync(context.Cancellation);

        var treated = type == EventType.Treated
            ? await TreatedPlants.NamesAsync([.. work.Select(item => new TreatedPlants.Treatment(item.Id, item.ContainerId, item.OccurredAt, item.Payload))], context.Db, context.Cancellation)
            : [];

        return new
        {
            days,
            count = work.Count,
            work = work.Select(item =>
            {
                if (!string.IsNullOrWhiteSpace(item.Tray))
                {
                    context.Saw("tray", item.Tray, $"Tray {item.Tray}");
                }

                return new
                {
                    when = item.OccurredAt.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                    tray = item.Tray,
                    details = describe(item.Payload, treated.GetValueOrDefault(item.Id, [])),
                    plants = item.Lines.Select(line => new { plant = line.Plant, change = line.QuantityChange }),
                };
            }).ToList(),
        };
    }

    private static string? Field(string payload, string name)
    {
        using var document = JsonDocument.Parse(payload);
        return document.RootElement.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;
    }

    private static object? InspectorInstructionDetails(string payload)
    {
        using var document = JsonDocument.Parse(payload);
        if (!document.RootElement.TryGetProperty("inspectorInstruction", out var instr) || instr.ValueKind != JsonValueKind.Object)
        {
            return null;
        }

        static string? Prop(JsonElement el, string name) =>
            el.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(value.GetString()) ? value.GetString()!.Trim() : null;

        // Never return the inspector's name: people's names don't go to the model.
        var instructedOn = Prop(instr, "instructedOn");
        var note = Prop(instr, "note");
        return instructedOn is null && note is null ? null : new { instructedOn, note };
    }

    private static async Task<object> ClimateAsync(Guid? place, int days, ToolContext context)
    {
        days = Math.Clamp(days, 1, 31);

        if (place is null)
        {
            var staleBefore = context.Clock.GetUtcNow().AddHours(-1);
            return (await ClimateEndpoints.ListAsync(context.Db, context.Clock, context.Cancellation))
                .Select(item => new
                {
                    placeId = item.LocationId,
                    place = item.Place,
                    latest = item.Latest,
                    today = item.Today,
                    silentOverAnHour = item.Latest is null || item.Latest.TakenAt < staleBefore,
                });
        }

        var since = context.Clock.GetUtcNow().AddDays(-days);
        var zone = context.Clock.LocalTimeZone;
        var readings = await context.Db.SensorReadings.AsNoTracking()
            .Where(reading => reading.LocationId == place && reading.TakenAt >= since)
            .Select(reading => new { reading.TakenAt, reading.Temperature, reading.Humidity })
            .ToListAsync(context.Cancellation);

        return readings
            .GroupBy(reading => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(reading.TakenAt, zone).DateTime))
            .OrderBy(day => day.Key)
            .Select(day =>
            {
                var avgHumidity = day.Average(reading => reading.Humidity);
                return new
                {
                    day = day.Key.ToString("d MMM", CultureInfo.GetCultureInfo("en-GB")),
                    lowest = day.Min(reading => reading.Temperature),
                    highest = day.Max(reading => reading.Temperature),
                    humidity = avgHumidity is { } value ? Math.Round(value, 1) : (decimal?)null,
                };
            });
    }

    // The asker's own list, filtering out money/invoice/cost alerts unless the owner turned business data sharing on.
    private static async Task<object> NeedsALookAsync(ToolContext context) =>
        (await AlertEndpoints.ListAsync(context.Db, context.Store, context.Clock, context.IsOwner, context.Cancellation))
            .Where(alert => context.ShareBusinessData
                || (!string.Equals(alert.Kind, "InvoicesOverdue", StringComparison.Ordinal)
                    && !string.Equals(alert.Kind, "BatchesNoCost", StringComparison.Ordinal)))
            .Select(alert => new { kind = alert.Kind, title = alert.Title, why = alert.Why, count = alert.Count, level = alert.Level });

    private static async Task<object> JobsAsync(ToolContext context) =>
        (await JobEndpoints.ListAsync(context.Db, context.Clock, context.IsOwner, context.Cancellation))
            .Select(job => ShapeJob(job, context.IsOwner));

    private static object ShapeJob(JobEndpoints.JobSummary job, bool isOwner) => isOwner
        ? new
        {
            job.Title,
            job.Notes,
            job.EveryDays,
            job.YearlyMonth,
            job.YearlyDay,
            job.OwnerOnly,
            nextDue = job.NextDue.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            place = job.LocationName,
            job.Due,
            job.DaysLate,
        }
        : new
        {
            job.Title,
            job.Notes,
            job.EveryDays,
            job.YearlyMonth,
            job.YearlyDay,
            nextDue = job.NextDue.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            place = job.LocationName,
            job.Due,
            job.DaysLate,
        };

    private static string PlantName(string commonName, string? variety) => variety is null ? commonName : $"{commonName} '{variety}'";

    internal static string FormatContainerKind(ContainerKind kind) => kind switch
    {
        ContainerKind.Tray => "Tray",
        ContainerKind.PotGroup => "Group of pots",
        ContainerKind.BenchLot => "Loose group on a bench",
        ContainerKind.GardenBed => "Garden bed",
        _ => kind.ToString(),
    };

    internal static string FormatBatchPurpose(BatchPurpose purpose) => purpose switch
    {
        BatchPurpose.ForSale => "For sale",
        BatchPurpose.DisplayOrSeedSaving => "Display or seed saving",
        BatchPurpose.PersonalUse => "Personal use",
        _ => purpose.ToString(),
    };

    private const string DefinitionsJson = """
        [
          {"type":"function","function":{"name":"product_help","description":"Search Hortiplanner's own built-in documentation for how features, screens, workflows, the Ask Hortiplanner panel, plant passports, seed store, production lifecycles, money, settings or API/MCP work.","parameters":{"type":"object","properties":{"query":{"type":"string","description":"Keywords describing what the user wants to know how to do, e.g. 'start something new', 'plant health check wizard' or 'print plant passport'."},"topic":{"type":"string","enum":["overview","daily-work","choosing-a-language","running-the-nursery","ask","assistant","passports","purchases-and-seed-stock","printing-and-costs","selling-and-money","configuration","backups-and-updates"],"description":"Optional guide to focus the search: daily-work is for everyone, choosing-a-language covers changing screen and assistant languages, running-the-nursery covers places, jobs, staff and the bell, and selling-and-money covers trade invoices, takings and figures."}},"required":["query"]}}},
          {"type":"function","function":{"name":"places","description":"Every place in the nursery: sites, greenhouses, polytunnels, benches, beds, with which place each sits in.","parameters":{"type":"object","properties":{}}}},
          {"type":"function","function":{"name":"find_plants","description":"Find the nursery's plants by common name, variety or botanical name, with their care notes and how many are growing.","parameters":{"type":"object","properties":{"query":{"type":"string","description":"Part of a name, such as 'lavender'."}},"required":["query"]}}},
          {"type":"function","function":{"name":"plant","description":"Full operational profile of one plant by id from find_plants: care notes, family and genus, Seed store packets held, and everything growing now.","parameters":{"type":"object","properties":{"plant_id":{"type":"string"}},"required":["plant_id"]}}},
          {"type":"function","function":{"name":"stock","description":"What is growing now: containers (trays, groups of pots, loose groups on a bench and garden beds) with their plant, botanical name, supplier, batch, purpose (For sale, Display or seed saving, or Personal use), quantity (null if not counted yet), sown estimate, stage, days at that stage, place and pot. Passing a parent place_id includes all places inside it.","parameters":{"type":"object","properties":{"stage":{"type":"string","enum":["Sown","Cuttings","BoughtIn","Germinated","PrickedOut","PottedOn","Ready"]},"place_id":{"type":"string"},"plant_id":{"type":"string"}}}}},
          {"type":"function","function":{"name":"tray","description":"One container (tray, group of pots, loose group on a bench or garden bed) by its label code, such as C000012: what kind it is, how many seed or module trays were filled and, for module trays, the cells per tray and the exact number used when filled if known, what it holds with batch purpose, plant health hold status, where the batch came from, and everything recorded on it. Each size made by Prick out or Pot on has its own label after Done. Sizes still on the form are not visible here.","parameters":{"type":"object","properties":{"label":{"type":"string"}},"required":["label"]}}},
          {"type":"function","function":{"name":"place","description":"One place by its id from places: what it is, its place label code and full path, the places inside it, everything growing there and in the places inside it, Seed store packets stored there, mother plants kept there, its climate and jobs, and the last month's losses and treatments on trays standing there now.","parameters":{"type":"object","properties":{"place_id":{"type":"string"}},"required":["place_id"]}}},
          {"type":"function","function":{"name":"seed_stock","description":"The place filter includes all nested seed boxes and seed stores. Seed packets and seed lots held before sowing: picture source, starting, used and remaining quantities, sow-by date, germination checks, origin, storage place, own-saved seed flag and parent batch code, and passport status. Pass seed_stock_id for full detail including sown batches and history.","parameters":{"type":"object","properties":{"seed_stock_id":{"type":"string"},"query":{"type":"string","description":"Part of plant name, supplier, lot ref, storage path or packet description."},"filter":{"type":"string","enum":["in_stock","needs_checking","finished","all"]},"location_id":{"type":"string"},"plant_id":{"type":"string"}}}}},
          {"type":"function","function":{"name":"lifecycles","description":"Unified crop records linking Seed store packets (including own-saved seed and parent batches), sown batches with their purpose, propagation, growing stages and missing details or compliance gaps. Use stage for current step. soldTotal counts sales so far, including partial sales. Uncounted trays cannot be treated as empty. Pass id and kind for the full chronological timeline of one crop, including optional supply use. Never infer exact consumption from an estimate or a missing quantity.","parameters":{"type":"object","properties":{"id":{"type":"string"},"kind":{"type":"string","enum":["seed-stock","batch"]},"query":{"type":"string"},"stage":{"type":"string"},"gaps_only":{"type":"boolean"},"include_finished":{"type":"boolean"}}}}},
          {"type":"function","function":{"name":"mother_plants","description":"Stock mother plants and how many cuttings batches have been taken from each.","parameters":{"type":"object","properties":{"plant_id":{"type":"string"},"query":{"type":"string"},"include_archived":{"type":"boolean"}}}}},
          {"type":"function","function":{"name":"plant_health","description":"Plant health holds, examination findings (including kind such as Routine, Passport, HoldPlaced, HoldCleared, HoldMistake or AphaReported), registration status and plant passport records.","parameters":{"type":"object","properties":{"scope":{"type":"string","enum":["overview","holds","examinations","received","issued","consignments"]},"days":{"type":"integer","minimum":1,"maximum":1095}}}}},
          {"type":"function","function":{"name":"suppliers","description":"Seed, plug and sundries suppliers with lead times, plant passport registration numbers and active stock counts (contact details included only when financial sharing is turned on).","parameters":{"type":"object","properties":{"supplier_id":{"type":"string"},"query":{"type":"string"},"include_archived":{"type":"boolean"}}}}},
          {"type":"function","function":{"name":"growing_figures","description":"Production counts (started, lost, counted adjustments, sold, growingNow and alive) and germination or survival rates per plant, supplier, place (arrived, lostThere and adjusted based on where trays stood at the time, counting returning plants once) and local start month (zero prices or costs; supplier, place and month rows each include adjusted). Survival counts plants still growing or sold divided by started plus any positive stock count adjustments, staying between 0% and 100%.","parameters":{"type":"object","properties":{"query":{"type":"string","description":"Optional plant name filter."}}}}},
          {"type":"function","function":{"name":"nursery_status","description":"Which features are turned on, available pot and consumable stock with estimates and items needing a count, and for the owner backup health and plant passport registration status.","parameters":{"type":"object","properties":{}}}},
          {"type":"function","function":{"name":"losses","description":"Plants lost over the last so many days, with reason, whether the whole tray was lost, tray and plant.","parameters":{"type":"object","properties":{"days":{"type":"integer","minimum":1,"maximum":365}}}}},
          {"type":"function","function":{"name":"treatments","description":"Treatments recorded over the last so many days: product, MAPP number, dose, area treated, crops, any APHA inspector instruction, tray and plants.","parameters":{"type":"object","properties":{"days":{"type":"integer","minimum":1,"maximum":365}}}}},
          {"type":"function","function":{"name":"climate","description":"Temperature and humidity from the nursery's sensors. Without a place: every place's latest reading, today's range and whether the sensor has been silent over an hour. With a place: each local day's lowest and highest temperature and average humidity.","parameters":{"type":"object","properties":{"place_id":{"type":"string"},"days":{"type":"integer","minimum":1,"maximum":31}}}}},
          {"type":"function","function":{"name":"needs_a_look","description":"What needs attention now. Prioritise frost and urgent plant health alerts, then overdue jobs. Includes jobs due, seed sow-by or balance checks, seedlings not counted, and for the owner plant health holds (including sibling and descendant trays), missing plant health registration number or plant health checks, missing received passports for bought-in plants and regulated seeds, batches missing where they came from, botanical names, Xylella checks, trays ready a long time, late jobs, renewals and backups.","parameters":{"type":"object","properties":{}}}},
          {"type":"function","function":{"name":"my_earlier_conversations","description":"Look through this person's own earlier conversations with you for some words, when they refer to something from before that isn't in this conversation. Returns short parts of what was said, with the conversation's title and date.","parameters":{"type":"object","properties":{"query":{"type":"string","description":"A few words to look for, such as 'vine weevil lavender'."}},"required":["query"]}}},
          {"type":"function","function":{"name":"jobs","description":"The nursery's repeating jobs (by days or fixed yearly calendar date), with when each is next due. Owner-only jobs are included only for the owner. Put the most overdue first as on Record work.","parameters":{"type":"object","properties":{}}}},
          {"type":"function","function":{"name":"money_summary","description":"Income and spending by trade invoice, credit note, till and supplier invoice date, plus rolling 12-month income and UK VAT threshold level when not VAT registered. Never describe the running difference as cash flow or profit. Balances due are current gross amounts across all periods. Sales recorded from trays are not in it (costing_figures has those), nor are other costs added to batches. Till takings never say how much VAT is in them, so they still include it when vat_mode is ex. Purchase lines marked not for the nursery are left out of spending unless the nursery counts them; notForNurseryLeftOut says how much was left out. Owner opt-in only.","parameters":{"type":"object","properties":{"period":{"type":"string","enum":["12m","tax-year","year","all"]},"vat_mode":{"type":"string","enum":["ex","inc"]}}}}},
          {"type":"function","function":{"name":"purchases","description":"Supplier invoices: supplier, date, payment status, totals and lines. Lines marked notForNursery were bought for personal or family use, never become stock, and are left out of spending figures unless the nursery counts them. Voided invoices show who voided them and why. Pass purchase_id for full invoice detail. Owner opt-in only.","parameters":{"type":"object","properties":{"purchase_id":{"type":"string"},"supplier_query":{"type":"string"},"unpaid_only":{"type":"boolean"},"include_voided":{"type":"boolean"}}}}},
          {"type":"function","function":{"name":"invoices_summary","description":"Trade customer invoices and credit notes: unpaid and overdue totals, top overdue accounts. Owner opt-in only.","parameters":{"type":"object","properties":{"unpaid_only":{"type":"boolean"},"overdue_only":{"type":"boolean"}}}}},
          {"type":"function","function":{"name":"costing_figures","description":"Batch costings, unit costs, margin versus catalogue price and batches missing a recorded cost. Owner opt-in only.","parameters":{"type":"object","properties":{"missing_only":{"type":"boolean"},"started_in":{"type":"string","enum":["this_year","last_year","all"]}}}}}
        ]
        """;
}
