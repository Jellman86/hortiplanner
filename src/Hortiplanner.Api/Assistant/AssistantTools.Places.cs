using System.Globalization;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Climate;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Hortiplanner.Api.Reminders;
using Hortiplanner.Api.Settings;
using Hortiplanner.Api.Work;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Assistant;

/// <summary>One place and one plant, looked up by id: what a person asking from a place's or a plant's page means.</summary>
internal static partial class AssistantTools
{
    private const int RecentDays = 30;
    private const int MaxSpeciesText = 500;

    internal sealed record PlaceNode(Guid Id, string Name, LocationKind Kind, Guid? ParentId, string? LabelCode, DateTimeOffset? ArchivedAt);

    /// <summary>Loads all places and finds the target place together with itself and every descendant place inside it.</summary>
    internal static async Task<(PlaceNode? Here, HashSet<Guid> Within, List<PlaceNode> Places)> PlaceWithDescendantsAsync(
        Guid id,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var places = await db.Locations.AsNoTracking()
            .Select(place => new PlaceNode(place.Id, place.Name, place.Kind, place.ParentId, place.LabelCode, place.ArchivedAt))
            .ToListAsync(cancellationToken);

        var here = places.Find(place => place.Id == id);
        if (here is null)
        {
            return (null, [], places);
        }

        var within = new HashSet<Guid> { id };

        // Everything inside it, however deep, each place once.
        for (var added = true; added;)
        {
            added = false;

            foreach (var place in places.Where(place => place.ParentId is { } parent && within.Contains(parent) && !within.Contains(place.Id)))
            {
                within.Add(place.Id);
                added = true;
            }
        }

        return (here, within, places);
    }

    /// <summary>
    /// A place with everything growing in it and in the places inside it, seed stock stored there, mother plants kept
    /// there, its climate and jobs while those are on, and the last month's losses and treatments on trays standing
    /// there now. Never who did the work, and never where the place is on the map.
    /// </summary>
    internal static async Task<object> PlaceAsync(Guid id, ToolContext context)
    {
        var (here, within, places) = await PlaceWithDescendantsAsync(id, context.Db, context.Cancellation);

        if (here is null)
        {
            return new { problem = "There's no such place." };
        }

        var byId = places.ToDictionary(place => place.Id);
        var path = new List<string> { here.Name };
        for (var at = here.ParentId; at is { } parentId && byId.TryGetValue(parentId, out var parent) && path.Count < 12; at = parent.ParentId)
        {
            path.Insert(0, parent.Name);
        }

        context.Saw("place", id.ToString(), here.Name);
        var rows = (await context.ProductionAsync())
            .Where(row => row.LocationId is { } at && within.Contains(at))
            .ToList();
        var trays = await TraysLastInAsync(within, context);
        var seedHere = await SeedStockInPlacesAsync(within, context);
        var mothersHere = context.FeaturesOff.Contains(NurseryFeature.MotherPlants)
            ? null
            : await MotherPlantsInPlacesAsync(within, context);

        return new
        {
            place = here.Name,
            kind = here.Kind.ToString(),
            label = here.LabelCode,
            within = string.Join(", ", path),
            noLongerUsed = here.ArchivedAt is not null,
            placesInside = places
                .Where(place => place.ParentId == id && place.ArchivedAt == null)
                .OrderBy(place => place.Name, StringComparer.OrdinalIgnoreCase)
                .Select(place => new { id = place.Id, name = place.Name, kind = place.Kind.ToString() }),
            growing = StockRows(rows, context, note: false),
            seedStock = seedHere,
            motherPlants = mothersHere,
            climate = context.FeaturesOff.Contains(NurseryFeature.Climate) ? null : await PlaceClimateAsync(within, id, context),
            jobs = context.FeaturesOff.Contains(NurseryFeature.Jobs)
                ? null
                : (await JobEndpoints.ListAsync(context.Db, context.Clock, context.Cancellation))
                    .Where(job => job.LocationId is { } at && within.Contains(at))
                    .Take(MostRows)
                    .Select(job => new { job.Title, job.Notes, job.EveryDays, nextDue = job.NextDue.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")), place = job.LocationName, job.Due, job.DaysLate }),
            recentLosses = await RecentWorkAsync(EventType.Lost, trays, context, payload => new { reason = Field(payload, "reason"), all = EventStore.LostAll(payload) }),
            recentTreatments = await RecentWorkAsync(EventType.Treated, trays, context, payload => new { product = Field(payload, "product"), dose = Field(payload, "dose"), area = Field(payload, "area") }),
        };
    }

    private static async Task<object> SeedStockInPlacesAsync(HashSet<Guid> within, ToolContext context)
    {
        var items = await context.Db.SeedStock.AsNoTracking()
            .Where(item => item.LocationId != null && within.Contains(item.LocationId.Value))
            .OrderBy(item => item.Description)
            .ToListAsync(context.Cancellation);
        if (items.Count == 0)
        {
            return Array.Empty<object>();
        }

        var shaped = (await SeedStockReads.ShapeAsync(items, context.Db, showCosts: context.ShareBusinessData, context.Cancellation))
            .Where(item => item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
            .Take(MostRows)
            .ToList();
        var today = LocalToday(context.Clock);
        var refs = await LoadSeedStockPurchaseRefsAsync(shaped, context);
        return shaped.ConvertAll(item => ShapeSeedSummary(item, refs, today, context));
    }

    private static async Task<object> MotherPlantsInPlacesAsync(HashSet<Guid> within, ToolContext context)
    {
        var rows = await context.Db.MotherPlants.AsNoTracking()
            .Where(mother => mother.ArchivedAt == null && mother.LocationId != null && within.Contains(mother.LocationId.Value))
            .Join(context.Db.Plants.AsNoTracking(), mother => mother.PlantId, plant => plant.Id, (mother, plant) => new
            {
                mother.Id,
                mother.Name,
                plant.CommonName,
                plant.Variety,
                mother.Notes,
            })
            .OrderBy(row => row.CommonName)
            .ThenBy(row => row.Name)
            .Take(MostRows)
            .ToListAsync(context.Cancellation);

        return rows.ConvertAll(row => new
        {
            id = row.Id,
            name = row.Name,
            plant = PlantName(row.CommonName, row.Variety),
            notes = row.Notes,
        });
    }

    /// <summary>
    /// Every tray whose last place is here or inside, including trays since lost entirely, so a question about what was
    /// lost here sees the worst of it.
    /// </summary>
    private static async Task<HashSet<Guid>> TraysLastInAsync(HashSet<Guid> within, ToolContext context)
    {
        var ever = await context.Db.Events.AsNoTracking()
            .Where(item => item.ContainerId != null && item.LocationId != null && within.Contains(item.LocationId.Value))
            .Select(item => item.ContainerId!.Value)
            .Distinct()
            .ToListAsync(context.Cancellation);
        var placed = await context.Store.GetPlacementsAsync(ever, context.Cancellation);

        return [.. placed.Where(entry => entry.Value.LocationId is { } at && within.Contains(at)).Select(entry => entry.Key)];
    }

    /// <summary>The latest reading and today's range for the place and each place inside it, and a week of the place's own days.</summary>
    private static async Task<object> PlaceClimateAsync(HashSet<Guid> within, Guid id, ToolContext context)
    {
        var staleBefore = context.Clock.GetUtcNow().AddHours(-1);

        return new
        {
            now = (await ClimateEndpoints.ListAsync(context.Db, context.Clock, context.Cancellation))
                .Where(item => within.Contains(item.LocationId))
                .Take(MostRows)
                .Select(item => new
                {
                    place = item.Place,
                    latest = item.Latest,
                    today = item.Today,
                    silentOverAnHour = item.Latest is null || item.Latest.TakenAt < staleBefore,
                }),
            // Only the place's own sensor: places inside it with sensors of their own are in "now".
            lastWeekHere = await ClimateAsync(id, 7, context),
        };
    }

    private static async Task<object> RecentWorkAsync(EventType type, HashSet<Guid> trays, ToolContext context, Func<string, object> describe)
    {
        var since = context.Clock.GetUtcNow().AddDays(-RecentDays);
        var work = await context.Db.Events.AsNoTracking()
            .Where(item => item.Type == type
                && item.ContainerId != null
                && trays.Contains(item.ContainerId.Value)
                && item.OccurredAt >= since
                && !context.Db.Events.Any(undo => undo.CorrectsEventId == item.Id))
            .OrderByDescending(item => item.OccurredAt)
            .Take(MostRows)
            .Select(item => new
            {
                item.OccurredAt,
                item.Payload,
                Tray = context.Db.Containers.Where(tray => tray.Id == item.ContainerId).Select(tray => tray.LabelCode).FirstOrDefault(),
                Change = item.Lines.Sum(line => line.QuantityChange),
            })
            .ToListAsync(context.Cancellation);

        return work.Select(item => new
        {
            when = item.OccurredAt.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            tray = item.Tray,
            change = item.Change,
            details = describe(item.Payload),
        });
    }

    /// <summary>One of the nursery's plants by id, with its care notes, family/genus, held seed stock, and how many are growing.</summary>
    internal static async Task<object> PlantAsync(Guid id, ToolContext context)
    {
        if (await context.Db.Plants.AsNoTracking().FirstOrDefaultAsync(plant => plant.Id == id, context.Cancellation) is not { } plant)
        {
            return new { problem = "There's no such plant." };
        }

        context.Saw("plant", plant.Id.ToString(), PlantName(plant.CommonName, plant.Variety));
        var rows = (await context.ProductionAsync()).Where(row => row.PlantId == id).ToList();
        var (family, genus) = await FamilyAndGenusAsync(plant.SpeciesId, context);

        // Growing notes without AddedBy: staff names never go to the model.
        var notes = await context.Db.PlantNotes.AsNoTracking()
            .Where(note => note.PlantId == id)
            .OrderByDescending(note => note.CreatedAt)
            .Take(25)
            .Select(note => new { note.Text, note.CreatedAt })
            .ToListAsync(context.Cancellation);

        var species = plant.SpeciesId is { } sid
            ? await context.Db.SpeciesDetails.AsNoTracking().FirstOrDefaultAsync(details => details.SpeciesId == sid, context.Cancellation)
            : null;
        var activeSeed = await ActiveSeedForPlantAsync(id, context);
        var prices = context.ShareBusinessData ? await PlantPricesAsync(id, context) : null;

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
            protectedVariety = plant.ProtectedVariety,
            noLongerGrown = plant.ArchivedAt is not null,
            family,
            genus,
            notes = notes.ConvertAll(note => new { text = note.Text, addedOn = note.CreatedAt.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")) }),
            speciesReference = ShapeSpeciesDetails(species),
            seedStock = activeSeed,
            growing = StockRows(rows, context, note: false),
            vatBand = context.ShareBusinessData ? plant.VatBand.ToString() : null,
            prices,
        };
    }

    private static object? ShapeSpeciesDetails(SpeciesDetails? species) =>
        species is null
            ? null
            : new
            {
                species.Family,
                species.NativeToUk,
                description = ClipText(species.Description, MaxSpeciesText),
                growingText = ClipText(species.GrowingText, MaxSpeciesText),
                species.SuggestedPosition,
                species.SuggestedWatering,
                species.SuggestedHardiness,
            };

    private static async Task<List<object>> ActiveSeedForPlantAsync(Guid plantId, ToolContext context)
    {
        var seedRows = await context.Db.SeedStock.AsNoTracking()
            .Where(item => item.PlantId == plantId)
            .OrderByDescending(item => item.CreatedAt)
            .ToListAsync(context.Cancellation);
        var activeSeed = (await SeedStockReads.ShapeAsync(seedRows, context.Db, showCosts: context.ShareBusinessData, context.Cancellation))
            .Where(item => item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
            .Take(20)
            .ToList();
        var today = LocalToday(context.Clock);
        var seedRefs = await LoadSeedStockPurchaseRefsAsync(activeSeed, context);
        return activeSeed.ConvertAll(item => ShapeSeedSummary(item, seedRefs, today, context));
    }

    private static async Task<object> PlantPricesAsync(Guid plantId, ToolContext context) =>
        await context.Db.PlantPrices.AsNoTracking()
            .Where(price => price.PlantId == plantId)
            .Join(context.Db.PotSizes.AsNoTracking(), price => price.PotSizeId, pot => pot.Id, (price, pot) => new { potSize = pot.Name, price = price.Price })
            .OrderBy(row => row.potSize)
            .ToListAsync(context.Cancellation);

    /// <summary>The plant's family and genus from its kept family tree, if it has one; never an outside call.</summary>
    private static async Task<(object? Family, object? Genus)> FamilyAndGenusAsync(Guid? speciesId, ToolContext context)
    {
        var at = speciesId is { } id ? await context.Db.Species.Where(species => species.Id == id).Select(species => species.TaxonId).FirstOrDefaultAsync(context.Cancellation) : null;
        object? family = null;
        object? genus = null;

        for (var steps = 0; at is { } current && steps < 12; steps++)
        {
            if (await context.Db.Taxa.AsNoTracking().FirstOrDefaultAsync(taxon => taxon.Id == current, context.Cancellation) is not { } taxon)
            {
                break;
            }

            if (string.Equals(taxon.Rank, "genus", StringComparison.Ordinal))
            {
                genus = new { scientificName = taxon.ScientificName, commonName = taxon.CommonName };
            }
            else if (string.Equals(taxon.Rank, "family", StringComparison.Ordinal))
            {
                family = new { scientificName = taxon.ScientificName, commonName = taxon.CommonName };
                break;
            }

            at = taxon.ParentId;
        }

        return (family, genus);
    }

    /// <summary>
    /// Trays as the tools describe them, with totals, at most <see cref="MostRows"/> of them. Noted as sources only when
    /// asked for: a place or a plant asked about is the source, not every tray in it.
    /// </summary>
    private static object StockRows(List<ProductionEndpoints.ProductionRow> rows, ToolContext context, bool note = true)
    {
        var now = context.Clock.GetUtcNow();

        return new
        {
            trays = rows.Select(row => row.ContainerId).Distinct().Count(),
            plants = rows.Sum(row => row.Quantity),
            notCountedTrays = rows.Where(row => row.NotCounted).Select(row => row.ContainerId).Distinct().Count(),
            rows = rows.Take(MostRows).Select(row =>
            {
                if (note)
                {
                    context.Saw("tray", row.LabelCode, $"{row.LabelCode} {PlantName(row.CommonName, row.Variety)}");
                }

                return new
                {
                    tray = row.LabelCode,
                    containerKind = FormatContainerKind(row.ContainerKind),
                    plant = PlantName(row.CommonName, row.Variety),
                    botanicalName = row.BotanicalName,
                    supplier = row.SupplierName,
                    batch = row.TraceabilityCode,
                    purpose = FormatBatchPurpose(row.Purpose),
                    quantity = row.NotCounted ? (int?)null : row.Quantity,
                    sown = DescribeSeedSown(row.NotCounted, row.Sown),
                    stage = row.Stage?.ToString(),
                    daysAtStage = row.StageSince is { } since ? (int)(now - since).TotalDays : (int?)null,
                    place = row.LocationName,
                    pot = row.PotSizeName,
                    laidOut = TrayLayout.Describe(row.Trays, row.CellsPerTray, row.CellsUsed),
                };
            }).ToList(),
            shown = Math.Min(rows.Count, MostRows),
        };
    }

    private static string? DescribeSeedSown(bool notCounted, SeedSown? sown)
    {
        if (!notCounted || sown is null)
        {
            return null;
        }

        return sown.SownAs switch
        {
            SownMeasure.Counted when sown.SownAmount is { } n => $"{n:0} seeds",
            SownMeasure.About when sown.SownAmount is { } n => $"about {n:0} seeds",
            SownMeasure.Grams when sown.SownAmount is { } g => $"{g:0.##} g",
            SownMeasure.Packet => FormatPacketShare(sown),
            SownMeasure.Unknown => "amount unknown",
            _ => null,
        };
    }

    private static string FormatPacketShare(SeedSown sown)
    {
        var share = sown.PacketShare switch
        {
            PacketShare.Whole => sown.SownAmount is > 1m ? $"{sown.SownAmount:0.###} whole packets" : "whole packet",
            PacketShare.Half => "half packet",
            PacketShare.Part => "part packet",
            _ => "packet",
        };
        return string.IsNullOrWhiteSpace(sown.PacketSays) ? share : $"{share} ({sown.PacketSays})";
    }

    private static string? ClipText(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var trimmed = value.Trim();
        if (trimmed.Length <= maxLength)
        {
            return trimmed;
        }

        var cut = trimmed[..maxLength];
        var space = cut.LastIndexOf(' ');
        return $"{(space > maxLength / 2 ? cut[..space] : cut).TrimEnd()}...";
    }

    private static DateOnly LocalToday(TimeProvider clock) =>
        DateOnly.FromDateTime(clock.GetLocalNow().DateTime);

    private static Guid? Id(JsonNode? arguments, string name) => Guid.TryParse(Text(arguments, name), out var id) ? id : null;
}
