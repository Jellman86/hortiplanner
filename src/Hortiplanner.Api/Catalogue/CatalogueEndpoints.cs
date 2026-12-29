using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Lookup;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Production;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Catalogue;

/// <summary>Anyone signed in can read the lists and add to them. Changing or archiving entries is for the owner.</summary>
internal static class CatalogueEndpoints
{
    public static void MapCatalogueEndpoints(this IEndpointRouteBuilder app)
    {
        var plants = app.MapGroup("/api/plants");
        plants.MapGet("/", ListPlantsAsync);
        plants.MapPost("/", AddPlantAsync).Produces<EntryCreated>(StatusCodes.Status201Created);
        plants.MapPut("/{id:guid}", UpdatePlantAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        plants.MapPatch("/{id:guid}/compliance", UpdateComplianceAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        plants.MapPost("/confirm-xylella", ConfirmXylellaAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<ConfirmXylellaResponse>();
        plants.MapPost("/auto-check-xylella", AutoCheckXylellaAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<AutoCheckXylellaResponse>();
        plants.MapPost("/enrich-botanical", EnrichBotanicalAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<EnrichBotanicalResponse>();
        MapArchiving<Plant>(plants);

        var potSizes = app.MapGroup("/api/pot-sizes");
        potSizes.MapGet("/", ListPotSizesAsync);
        potSizes.MapPost("/", AddPotSizeAsync).Produces<EntryCreated>(StatusCodes.Status201Created);
        potSizes.MapPut("/{id:guid}", UpdatePotSizeAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        potSizes.MapPut("/{id:guid}/quantity", SetPotQuantityAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        MapArchiving<PotSize>(potSizes);

        var suppliers = app.MapGroup("/api/suppliers");
        suppliers.MapGet("/", ListSuppliersAsync);
        suppliers.MapPost("/", AddSupplierAsync).Produces<EntryCreated>(StatusCodes.Status201Created);
        suppliers.MapPut("/{id:guid}", UpdateSupplierAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        suppliers.MapPut("/{id:guid}/registrations", UpdateRegistrationsAsync);
        suppliers.MapGet("/{id:guid}/logo", GetSupplierLogoAsync);
        suppliers.MapPut("/{id:guid}/logo", SaveSupplierLogoAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        suppliers.MapDelete("/{id:guid}/logo", RemoveSupplierLogoAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        MapArchiving<Supplier>(suppliers);

        var locations = app.MapGroup("/api/locations");
        locations.MapGet("/", ListLocationsAsync);
        locations.MapPost("/", AddLocationAsync).Produces<PlaceEndpoints.PlaceInUse>(409).Produces<EntryCreated>(StatusCodes.Status201Created);
        locations.MapPut("/{id:guid}", RenameLocationAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        MapArchiving<Location>(locations);
    }

    private static void MapArchiving<T>(RouteGroupBuilder group)
        where T : class, IArchivable
    {
        group.MapPost("/{id:guid}/archive", (Guid id, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken) =>
            SetArchivedAsync<T>(id, DateTimeOffset.UtcNow, db, store, cancellationToken))
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<ArchiveRefused>(StatusCodes.Status409Conflict);

        group.MapPost("/{id:guid}/restore", (Guid id, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken) =>
            SetArchivedAsync<T>(id, archivedAt: null, db, store, cancellationToken)).RequireAuthorization(AccountServices.OwnerPolicy);
    }

    private static async Task<IResult> SetArchivedAsync<T>(Guid id, DateTimeOffset? archivedAt, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
        where T : class, IArchivable
    {
        await using var transaction = typeof(T) == typeof(Location)
            ? await db.Database.BeginTransactionAsync(cancellationToken) : null;
        if (transaction is not null)
        {
            await PlaceEndpoints.LockHierarchyAsync(db, cancellationToken);
        }

        if (await db.Set<T>().FindAsync([id], cancellationToken) is not { } entry)
        {
            return TypedResults.NotFound();
        }

        if (archivedAt is not null && entry is Location && await WhyPlaceIsInUseAsync(id, db, store, cancellationToken) is { } refused)
        {
            return TypedResults.Conflict(refused);
        }

        if (archivedAt is null && entry is Location { ParentId: { } parentId }
            && !await PlaceEndpoints.IsUsableParentAsync(parentId, db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        entry.ArchivedAt = archivedAt;
        var result = await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
        if (transaction is not null && result is NoContent)
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    /// <summary>Saves, turning the database's refusals into answers a screen can act on.</summary>
    private static async Task<IResult> SaveAsync(HortiplannerDbContext db, IResult success, CancellationToken cancellationToken)
    {
        try
        {
            await db.SaveChangesAsync(cancellationToken);
            return success;
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return TypedResults.Conflict();
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.CheckViolation or PostgresErrorCodes.ForeignKeyViolation,
        })
        {
            return TypedResults.BadRequest();
        }
    }

    private static Created<EntryCreated> CreatedEntry(string path, Guid id) => TypedResults.Created($"{path}/{id}", new EntryCreated(id));

    internal static Task<List<PlantResponse>> ListPlantsAsync(HortiplannerDbContext db, bool includeArchived = false, CancellationToken cancellationToken = default) =>
        QueryPlantsAsync(db, includeArchived, plantId: null, cancellationToken);

    internal static async Task<PlantResponse?> GetPlantAsync(HortiplannerDbContext db, Guid plantId, CancellationToken cancellationToken = default) =>
        (await QueryPlantsAsync(db, includeArchived: true, plantId, cancellationToken)).FirstOrDefault();

    private static async Task<List<PlantResponse>> QueryPlantsAsync(HortiplannerDbContext db, bool includeArchived, Guid? plantId, CancellationToken cancellationToken)
    {
        var lastUsedByPlant = plantId is null
            ? await db.EventLines
                .AsNoTracking()
                .Join(db.Batches.AsNoTracking(), line => line.BatchId, batch => batch.Id, (line, batch) => new { batch.PlantId, line.EventId })
                .Join(db.Events.AsNoTracking(), row => row.EventId, e => e.Id, (row, e) => new { row.PlantId, e.OccurredAt })
                .GroupBy(row => row.PlantId)
                .Select(group => new { PlantId = group.Key, LastUsed = group.Max(row => row.OccurredAt) })
                .ToDictionaryAsync(row => row.PlantId, row => row.LastUsed, cancellationToken)
            : [];

        var plants = await db.Plants
            .AsNoTracking()
            .Where(plant => (plantId == null || plant.Id == plantId.Value) && (includeArchived || plant.ArchivedAt == null))
            .OrderBy(plant => plant.CommonName)
            .ThenBy(plant => plant.Variety)
            .Select(plant => new PlantResponse(
                plant.Id,
                plant.CommonName,
                plant.Variety,
                plant.BotanicalName,
                plant.Category,
                plant.Position,
                plant.Watering,
                plant.Hardiness,
                plant.XylellaHost,
                plant.ProtectedVariety,
                plant.VatBand,
                plant.ArchivedAt != null,
                plant.Prices.Select(price => new PlantPriceDto(price.PotSizeId, price.Price)).ToList(),
                db.PlantPhotos.Any(photo => photo.PlantId == plant.Id)
                    || (!plant.HideSpeciesPhoto && db.Species.Any(species => species.Id == plant.SpeciesId && species.PhotoUrl != null))))
            .ToListAsync(cancellationToken);

        return plantId is null
            ? [.. plants
                .OrderByDescending(plant => lastUsedByPlant.ContainsKey(plant.Id))
                .ThenByDescending(plant => lastUsedByPlant.TryGetValue(plant.Id, out var at) ? at : DateTimeOffset.MinValue)]
            : plants;
    }

    private static bool IsValid(PlantRequest request) =>
        Clean(request.CommonName) is not null
        && (request.VatBand is null || Enum.IsDefined(request.VatBand.Value))
        && (request.Prices ?? []).Select(price => price.PotSizeId).Distinct().Count() == (request.Prices ?? []).Count;

    private static void Apply(PlantRequest request, Plant plant)
    {
        plant.CommonName = request.CommonName.Trim();
        plant.Variety = Clean(request.Variety);
        plant.BotanicalName = Clean(request.BotanicalName);
        plant.Category = Clean(request.Category);
        plant.Position = Clean(request.Position);
        plant.Watering = Clean(request.Watering);
        plant.Hardiness = Clean(request.Hardiness);
        plant.XylellaHost = request.XylellaHost;
        plant.ProtectedVariety = request.ProtectedVariety;

        // Left as it was when a request doesn't say, as an older app's won't.
        plant.VatBand = request.VatBand ?? plant.VatBand;

        var prices = request.Prices ?? [];

        foreach (var removed in plant.Prices.Where(price => !prices.Any(p => p.PotSizeId == price.PotSizeId)).ToList())
        {
            plant.Prices.Remove(removed);
        }

        foreach (var price in prices)
        {
            if (plant.Prices.FirstOrDefault(existing => existing.PotSizeId == price.PotSizeId) is { } existing)
            {
                existing.Price = price.Price;
            }
            else
            {
                plant.Prices.Add(new PlantPrice { PotSizeId = price.PotSizeId, Price = price.Price });
            }
        }
    }

    /// <summary>Anyone can add a plant, but its VAT rate is the owner's to choose: a plant someone else adds is standard rate.</summary>
    private static async Task<IResult> AddPlantAsync(PlantRequest request, ClaimsPrincipal user, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!IsValid(request))
        {
            return TypedResults.BadRequest();
        }

        var plant = new Plant { CommonName = request.CommonName };
        Apply(AccountServices.IsOwner(user) ? request : request with { VatBand = null }, plant);
        await BotanicalNameEnricher.TryFillFromSavedSpeciesAsync(plant, db, cancellationToken);
        if (plant.XylellaHost is null)
        {
            plant.XylellaHost = XylellaHostRules.TryDetermineHost(plant.BotanicalName);
        }
        db.Plants.Add(plant);
        return await SaveAsync(db, CreatedEntry("/api/plants", plant.Id), cancellationToken);
    }

    private static async Task<IResult> UpdatePlantAsync(Guid id, PlantRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!IsValid(request))
        {
            return TypedResults.BadRequest();
        }

        if (await db.Plants.Include(plant => plant.Prices).FirstOrDefaultAsync(plant => plant.Id == id, cancellationToken) is not { } plant)
        {
            return TypedResults.NotFound();
        }

        var wasUnchecked = plant.XylellaHost is null;
        Apply(request, plant);
        if (wasUnchecked && plant.XylellaHost is null)
        {
            plant.XylellaHost = XylellaHostRules.TryDetermineHost(plant.BotanicalName);
        }

        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    private static async Task<IResult> UpdateComplianceAsync(
        Guid id,
        PlantComplianceRequest request,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!request.SetBotanicalName && !request.SetXylellaHost)
        {
            return TypedResults.BadRequest();
        }

        string? cleanedBotanical = null;
        if (request.SetBotanicalName)
        {
            cleanedBotanical = Clean(request.BotanicalName);
            if (cleanedBotanical is null || !PassportParts.Botanical(cleanedBotanical))
            {
                return TypedResults.BadRequest();
            }
        }

        if (await db.Plants.FirstOrDefaultAsync(plant => plant.Id == id, cancellationToken) is not { } plant)
        {
            return TypedResults.NotFound();
        }

        if (request.SetBotanicalName)
        {
            plant.BotanicalName = cleanedBotanical;
        }

        if (request.SetXylellaHost)
        {
            plant.XylellaHost = request.XylellaHost;
        }
        else if (request.SetBotanicalName && plant.XylellaHost is null)
        {
            plant.XylellaHost = XylellaHostRules.TryDetermineHost(plant.BotanicalName);
        }

        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    private static async Task<IResult> AutoCheckXylellaAsync(
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var uncheckedPlants = await db.Plants
            .Where(plant => plant.ArchivedAt == null && plant.XylellaHost == null)
            .ToListAsync(cancellationToken);

        var speciesByCommonName = await LoadUniqueSavedSpeciesByCommonNameAsync(uncheckedPlants, db, cancellationToken);
        var updatedCount = 0;
        var hostCount = 0;
        var nonHostCount = 0;

        foreach (var plant in uncheckedPlants)
        {
            FillBotanicalFromSavedSpecies(plant, speciesByCommonName);
            if (XylellaHostRules.TryDetermineHost(plant.BotanicalName) is not { } determined)
            {
                continue;
            }

            plant.XylellaHost = determined;
            updatedCount += 1;
            if (determined)
            {
                hostCount += 1;
            }
            else
            {
                nonHostCount += 1;
            }
        }

        if (db.ChangeTracker.HasChanges())
        {
            await db.SaveChangesAsync(cancellationToken);
        }

        return TypedResults.Ok(new AutoCheckXylellaResponse(updatedCount, hostCount, nonHostCount, uncheckedPlants.Count - updatedCount));
    }

    private static async Task<Dictionary<string, Species>> LoadUniqueSavedSpeciesByCommonNameAsync(
        List<Plant> uncheckedPlants,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var patterns = uncheckedPlants
            .Where(plant => string.IsNullOrWhiteSpace(plant.BotanicalName) && plant.SpeciesId is null)
            .Select(plant => plant.CommonName.Trim())
            .Where(name => name.Length > 0)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Select(SpeciesEndpoints.EscapeLike)
            .ToList();

        if (patterns.Count == 0)
        {
            return new(StringComparer.OrdinalIgnoreCase);
        }

        var rows = await db.Species
            .AsNoTracking()
            .Where(species => species.Rank != "genus"
                && species.CommonName != null
                && patterns.Any(pattern => EF.Functions.ILike(species.CommonName!.Trim(), pattern, SpeciesEndpoints.Escape)))
            .ToListAsync(cancellationToken);

        return rows
            .GroupBy(species => species.CommonName!.Trim(), StringComparer.OrdinalIgnoreCase)
            .Where(group => group.Count() == 1)
            .ToDictionary(group => group.Key, group => group.First(), StringComparer.OrdinalIgnoreCase);
    }

    private static void FillBotanicalFromSavedSpecies(Plant plant, Dictionary<string, Species> speciesByCommonName)
    {
        if (string.IsNullOrWhiteSpace(plant.BotanicalName)
            && plant.SpeciesId is null
            && speciesByCommonName.TryGetValue(plant.CommonName.Trim(), out var match))
        {
            plant.SpeciesId = match.Id;
            plant.BotanicalName = SpeciesEndpoints.BotanicalNameFor(match);
        }
    }

    private static async Task<IResult> ConfirmXylellaAsync(
        ConfirmXylellaRequest request,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (request.PlantIds is null || request.PlantIds.Count == 0 || request.PlantIds.Count > 500)
        {
            return TypedResults.BadRequest();
        }

        var ids = request.PlantIds.Distinct().ToArray();
        var plants = await db.Plants
            .Where(plant => plant.ArchivedAt == null && ids.Contains(plant.Id))
            .ToListAsync(cancellationToken);

        var updated = 0;
        foreach (var plant in plants)
        {
            if (plant.XylellaHost != request.XylellaHost)
            {
                plant.XylellaHost = request.XylellaHost;
                updated += 1;
            }
        }

        if (updated > 0)
        {
            await db.SaveChangesAsync(cancellationToken);
        }

        return TypedResults.Ok(new ConfirmXylellaResponse(updated));
    }

    private static async Task<IResult> EnrichBotanicalAsync(
        HortiplannerDbContext db,
        SpeciesSources sources,
        IConfiguration configuration,
        TimeProvider clock,
        CancellationToken cancellationToken,
        EnrichBotanicalRequest? request = null) =>
        TypedResults.Ok(await BotanicalNameEnricher.EnrichAsync(request?.PlantIds, db, sources, configuration, clock, cancellationToken));

    internal static async Task<List<PotSizeResponse>> ListPotSizesAsync(HortiplannerDbContext db, bool includeArchived = false, CancellationToken cancellationToken = default)
    {
        var used = await InputEndpoints.BalancesAsync(true, db, cancellationToken);
        var lastUsedBySize = await db.Events
            .AsNoTracking()
            .Where(e => e.PotSizeId != null)
            .GroupBy(e => e.PotSizeId!.Value)
            .Select(group => new { PotSizeId = group.Key, LastUsed = group.Max(e => e.OccurredAt) })
            .ToDictionaryAsync(row => row.PotSizeId, row => row.LastUsed, cancellationToken);
        var rows = await db.PotSizes
            .AsNoTracking()
            .Where(size => includeArchived || size.ArchivedAt == null)
            .OrderBy(size => size.Name)
            .Select(size => new
            {
                Size = size,
                Delivered = db.PurchaseLines.Where(l => l.StockPotSizeId == size.Id && l.PotCountId == size.CountId)
                    .Sum(l => (long?)l.PotsReceived) ?? 0,
                Photos = db.CatalogueEntryPhotos.Where(photo => photo.Entry == CataloguePhotoEntry.PotSize && photo.EntryId == size.Id).OrderBy(photo => photo.Id).Select(photo => photo.Id).ToList(),
            })
            .ToListAsync(cancellationToken);
        return [.. rows
            .OrderByDescending(row => lastUsedBySize.ContainsKey(row.Size.Id))
            .ThenByDescending(row => lastUsedBySize.TryGetValue(row.Size.Id, out var at) ? at : DateTimeOffset.MinValue)
            .Select(row =>
            {
                var size = row.Size;
                var balance = InputEndpoints.Remaining(size.QuantityInStock + row.Delivered, used.GetValueOrDefault((size.Id, size.CountId)));
                return new PotSizeResponse(size.Id, size.Name, size.ArchivedAt != null, (int?)balance.Quantity, row.Photos, balance.Estimated, balance.NeedsCount && (size.QuantityInStock != null || row.Delivered > 0));
            })];
    }

    private static async Task<IResult> SetPotQuantityAsync(Guid id, PotQuantityRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (request.Quantity is < 0)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        if (await db.PotSizes.FromSql($"SELECT * FROM pot_sizes WHERE id = {id} FOR UPDATE").SingleOrDefaultAsync(cancellationToken) is not { } size)
        {
            return TypedResults.NotFound();
        }

        size.CountId = Guid.CreateVersion7();
        size.QuantityInStock = request.Quantity;
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> AddPotSizeAsync(PotSizeRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (Clean(request.Name) is not { } name || request.QuantityInStock is < 0)
        {
            return TypedResults.BadRequest();
        }

        var size = new PotSize { Name = name, QuantityInStock = request.QuantityInStock };
        db.PotSizes.Add(size);
        return await SaveAsync(db, CreatedEntry("/api/pot-sizes", size.Id), cancellationToken);
    }

    private static async Task<IResult> UpdatePotSizeAsync(Guid id, NameRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (Clean(request.Name) is not { } name)
        {
            return TypedResults.BadRequest();
        }

        if (await db.PotSizes.FindAsync([id], cancellationToken) is not { } size)
        {
            return TypedResults.NotFound();
        }

        size.Name = name;
        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    internal const int LargestSupplierLogo = 2 * 1024 * 1024;

    /// <summary>Contact details and spend totals belong to the owner; staff need just names, logos and registrations.</summary>
    private static async Task<List<SupplierResponse>> ListSuppliersAsync(ClaimsPrincipal user, HortiplannerDbContext db, bool includeArchived = false, CancellationToken cancellationToken = default)
    {
        var isOwner = user.IsInRole(AccountServices.OwnerRole) && user.FindFirst(AccountServices.BenchSessionClaim) is null;
        var suppliers = await ListAllSuppliersAsync(db, includeArchived, includeSpend: isOwner, cancellationToken);
        return isOwner
            ? suppliers
            : suppliers.ConvertAll(supplier => supplier with
            {
                ContactName = null,
                Phone = null,
                Email = null,
                Address = null,
                AccountReference = null,
                Notes = null,
                PurchaseCount = 0,
                LastPurchaseOn = null,
                TotalSpend = null,
            });
    }

    internal static async Task<List<SupplierResponse>> ListAllSuppliersAsync(HortiplannerDbContext db, bool includeArchived, bool includeSpend, CancellationToken cancellationToken, Guid? supplierId = null)
    {
        var lastUsedBySupplier = supplierId is null
            ? await db.Batches
                .AsNoTracking()
                .Where(b => b.SupplierId != null)
                .GroupBy(b => b.SupplierId!.Value)
                .Select(group => new { SupplierId = group.Key, LastUsed = group.Max(b => b.CreatedAt) })
                .ToDictionaryAsync(row => row.SupplierId, row => row.LastUsed, cancellationToken)
            : [];

        var suppliers = await db.Suppliers
            .AsNoTracking()
            .Where(supplier => (supplierId == null || supplier.Id == supplierId.Value) && (includeArchived || supplier.ArchivedAt == null))
            .OrderBy(supplier => supplier.Name)
            .ToListAsync(cancellationToken);

        if (supplierId is null)
        {
            suppliers = [.. suppliers
                .OrderByDescending(supplier => lastUsedBySupplier.ContainsKey(supplier.Id))
                .ThenByDescending(supplier => lastUsedBySupplier.TryGetValue(supplier.Id, out var at) ? at : DateTimeOffset.MinValue)];
        }

        var logos = (await db.SupplierLogos
            .AsNoTracking()
            .Where(logo => supplierId == null || logo.SupplierId == supplierId.Value)
            .Select(logo => logo.SupplierId)
            .ToListAsync(cancellationToken)).ToHashSet();

        var stats = includeSpend ? await LoadSupplierSpendStatsAsync(db, supplierId, cancellationToken) : [];

        return suppliers.ConvertAll(supplier =>
        {
            var hasStats = stats.TryGetValue(supplier.Id, out var spend);
            return new SupplierResponse(
                supplier.Id,
                supplier.Name,
                supplier.ContactName,
                supplier.Phone,
                supplier.Email,
                supplier.Address,
                supplier.AccountReference,
                supplier.Supplies,
                supplier.TypicalLeadTimeDays,
                supplier.PassportRegistrationNumber,
                supplier.OtherRegistrations,
                supplier.Notes,
                supplier.ArchivedAt != null,
                logos.Contains(supplier.Id),
                hasStats ? spend.Count : 0,
                hasStats ? spend.LastOn : null,
                hasStats ? spend.Total : (includeSpend ? 0m : null));
        });
    }

    private static async Task<Dictionary<Guid, (int Count, DateOnly? LastOn, decimal Total)>> LoadSupplierSpendStatsAsync(
        HortiplannerDbContext db,
        Guid? supplierId,
        CancellationToken cancellationToken)
    {
        // Lines not for the nursery count only when the nursery says they should, as in the money figures.
        var countAll = await db.NurserySettings.AsNoTracking().Select(settings => settings.CountNotForNurserySpending).FirstOrDefaultAsync(cancellationToken);
        var purchaseRows = await db.Purchases
            .AsNoTracking()
            .Where(purchase => purchase.VoidedAt == null && (supplierId == null || purchase.SupplierId == supplierId.Value))
            .Select(purchase => new
            {
                purchase.SupplierId,
                purchase.PurchasedOn,
                Total = purchase.Lines.Where(line => countAll || !line.NotForNursery).Sum(line => line.NetCost + line.Vat),
            })
            .ToListAsync(cancellationToken);

        return purchaseRows
            .GroupBy(row => row.SupplierId)
            .ToDictionary(
                group => group.Key,
                group => (group.Count(), (DateOnly?)group.Max(row => row.PurchasedOn), group.Sum(row => row.Total)));
    }

    internal static string? DetectLogoContentType(ReadOnlySpan<byte> content)
    {
        if (content.StartsWith<byte>([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))
        {
            return "image/png";
        }

        if (content.StartsWith<byte>([0xFF, 0xD8, 0xFF]))
        {
            return "image/jpeg";
        }

        if (content.Length >= 12 && content.StartsWith("RIFF"u8) && content.Slice(8, 4).SequenceEqual("WEBP"u8))
        {
            return "image/webp";
        }

        return null;
    }

    private static async Task<IResult> GetSupplierLogoAsync(Guid id, HttpContext context, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.SupplierLogos.AsNoTracking().FirstOrDefaultAsync(logo => logo.SupplierId == id, cancellationToken) is not { } logo)
        {
            return TypedResults.NotFound();
        }

        context.Response.Headers.XContentTypeOptions = "nosniff";
        context.Response.Headers.CacheControl = "private, no-cache";
        return TypedResults.File(logo.Content, logo.ContentType);
    }

    internal readonly record struct LogoSaveOutcome(int StatusCode, string? DetectedContentType);

    internal static async Task<LogoSaveOutcome> SaveSupplierLogoBytesAsync(
        Guid id,
        byte[] content,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (content.Length == 0)
        {
            return new LogoSaveOutcome(StatusCodes.Status400BadRequest, null);
        }

        if (content.Length > LargestSupplierLogo)
        {
            return new LogoSaveOutcome(StatusCodes.Status413PayloadTooLarge, null);
        }

        if (DetectLogoContentType(content) is not { } contentType)
        {
            return new LogoSaveOutcome(StatusCodes.Status415UnsupportedMediaType, null);
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var locked = await db.Database
            .SqlQuery<Guid>($"SELECT id AS \"Value\" FROM suppliers WHERE id = {id} FOR UPDATE")
            .ToListAsync(cancellationToken);
        if (locked.Count == 0)
        {
            return new LogoSaveOutcome(StatusCodes.Status404NotFound, null);
        }

        var existing = await db.SupplierLogos.FindAsync([id], cancellationToken);
        if (existing is null)
        {
            db.SupplierLogos.Add(new SupplierLogo
            {
                SupplierId = id,
                ContentType = contentType,
                Content = content,
                UpdatedAt = DateTimeOffset.UtcNow,
            });
        }
        else
        {
            existing.ContentType = contentType;
            existing.Content = content;
            existing.UpdatedAt = DateTimeOffset.UtcNow;
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return new LogoSaveOutcome(StatusCodes.Status204NoContent, contentType);
    }

    private static async Task<IResult> SaveSupplierLogoAsync(Guid id, HttpRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!await db.Suppliers.AnyAsync(supplier => supplier.Id == id, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        using var body = new MemoryStream();
        var buffer = new byte[81920];
        int read;
        while ((read = await request.Body.ReadAsync(buffer, cancellationToken)) > 0)
        {
            body.Write(buffer, 0, read);
            if (body.Length > LargestSupplierLogo)
            {
                return TypedResults.StatusCode(StatusCodes.Status413PayloadTooLarge);
            }
        }

        var outcome = await SaveSupplierLogoBytesAsync(id, body.ToArray(), db, cancellationToken);
        return outcome.StatusCode switch
        {
            StatusCodes.Status204NoContent => TypedResults.NoContent(),
            StatusCodes.Status404NotFound => TypedResults.NotFound(),
            StatusCodes.Status400BadRequest => TypedResults.BadRequest(),
            var status => TypedResults.StatusCode(status),
        };
    }

    private static async Task<IResult> RemoveSupplierLogoAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!await db.Suppliers.AnyAsync(supplier => supplier.Id == id, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        if (await db.SupplierLogos.FindAsync([id], cancellationToken) is { } existing)
        {
            db.SupplierLogos.Remove(existing);
            await db.SaveChangesAsync(cancellationToken);
        }

        return TypedResults.NoContent();
    }

    private static void Apply(SupplierRequest request, Supplier supplier)
    {
        supplier.Name = request.Name.Trim();
        supplier.ContactName = Clean(request.ContactName);
        supplier.Phone = Clean(request.Phone);
        supplier.Email = Clean(request.Email);
        supplier.Address = Clean(request.Address);
        supplier.AccountReference = Clean(request.AccountReference);
        supplier.Supplies = Clean(request.Supplies);
        supplier.TypicalLeadTimeDays = request.TypicalLeadTimeDays;
        supplier.PassportRegistrationNumber = Clean(request.PassportRegistrationNumber);
        // An app from before other registrations existed sends none at all: leave them as they are. Today's app
        // sends an empty string to clear them.
        if (request.OtherRegistrations is not null)
        {
            supplier.OtherRegistrations = Clean(request.OtherRegistrations);
        }

        supplier.Notes = Clean(request.Notes);
    }

    private static async Task<IResult> AddSupplierAsync(SupplierRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (Clean(request.Name) is null)
        {
            return TypedResults.BadRequest();
        }

        var supplier = new Supplier { Name = request.Name };
        Apply(request, supplier);
        db.Suppliers.Add(supplier);
        return await SaveAsync(db, CreatedEntry("/api/suppliers", supplier.Id), cancellationToken);
    }

    private static async Task<IResult> UpdateSupplierAsync(Guid id, SupplierRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (Clean(request.Name) is null)
        {
            return TypedResults.BadRequest();
        }

        if (await db.Suppliers.FindAsync([id], cancellationToken) is not { } supplier)
        {
            return TypedResults.NotFound();
        }

        Apply(request, supplier);
        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    /// <summary>
    /// A supplier's registration numbers, which anyone recording work may need to add from a packet or a passport.
    /// Contact details stay the owner's to change. Every change is kept, like any other catalogue change.
    /// </summary>
    private static async Task<IResult> UpdateRegistrationsAsync(Guid id, SupplierRegistrationsRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if ((request.PassportRegistrationNumber?.Length ?? 0) > 100 || (request.OtherRegistrations?.Length ?? 0) > 500)
        {
            return TypedResults.BadRequest();
        }

        if (await db.Suppliers.FindAsync([id], cancellationToken) is not { } supplier)
        {
            return TypedResults.NotFound();
        }

        supplier.PassportRegistrationNumber = Clean(request.PassportRegistrationNumber);
        supplier.OtherRegistrations = Clean(request.OtherRegistrations);
        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    internal static async Task<List<LocationResponse>> ListLocationsAsync(HortiplannerDbContext db, bool includeArchived = false, CancellationToken cancellationToken = default)
    {
        var paths = await PlacePaths.LoadAsync(db, cancellationToken);
        var lastUsedByLocation = await db.Events
            .AsNoTracking()
            .Where(e => e.LocationId != null)
            .GroupBy(e => e.LocationId!.Value)
            .Select(group => new { LocationId = group.Key, LastUsed = group.Max(e => e.OccurredAt) })
            .ToDictionaryAsync(row => row.LocationId, row => row.LastUsed, cancellationToken);

        var places = await db.Locations
            .AsNoTracking()
            .Where(location => includeArchived || location.ArchivedAt == null)
            .OrderBy(location => location.Name)
            .Select(location => new LocationResponse(
                location.Id,
                location.Name,
                location.Kind,
                location.ParentId,
                location.ArchivedAt != null,
                db.CatalogueEntryPhotos.Where(photo => photo.Entry == CataloguePhotoEntry.Location && photo.EntryId == location.Id).OrderBy(photo => photo.Id).Select(photo => photo.Id).ToList(),
                location.Name,
                location.LabelCode,
                null)
            {
                AskablePhotoIds = db.CatalogueEntryPhotos.Where(photo => photo.Entry == CataloguePhotoEntry.Location && photo.EntryId == location.Id && photo.Content.Length <= AssistantEndpoints.LargestImage).OrderBy(photo => photo.Id).Select(photo => photo.Id).ToList(),
            })
            .ToListAsync(cancellationToken);

        return [.. places
            .Select(place => place with
            {
                Path = paths.GetValueOrDefault(place.Id) ?? place.Name,
                LastUsedAt = lastUsedByLocation.TryGetValue(place.Id, out var at) ? at : null,
            })
            .OrderByDescending(place => place.LastUsedAt != null)
            .ThenByDescending(place => place.LastUsedAt)];
    }

    /// <summary>Only a site stands alone.</summary>
    private static bool IsAllowedParent(LocationKind kind, LocationKind? parent) =>
        kind == LocationKind.Site ? parent is null : parent is not null;

    /// <summary>A place still holding trays, or other places, can't stop being used, or they would be left nowhere.</summary>
    /// <summary>How many trays with plants in them stand directly in this place now.</summary>
    internal static async Task<int> TraysStandingInAsync(Guid id, EventStore store, CancellationToken cancellationToken)
    {
        var containerIds = (await store.GetStockAsync(cancellationToken)).Select(row => row.ContainerId).Distinct().ToList();
        return (await store.GetPlacementsAsync(containerIds, cancellationToken)).Values.Count(placement => placement.LocationId == id);
    }

    private static async Task<ArchiveRefused?> WhyPlaceIsInUseAsync(Guid id, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var active = await SeedStockAccounting.ActiveAtLocationAsync(id, db, cancellationToken);
        if (active > 0)
        {
            return new ArchiveRefused("HasSeedStock", active);
        }

        var places = await db.Locations.CountAsync(location => location.ParentId == id && location.ArchivedAt == null, cancellationToken);

        if (places > 0)
        {
            return new ArchiveRefused("HasPlaces", places);
        }

        var trays = await TraysStandingInAsync(id, store, cancellationToken);
        if (trays > 0)
        {
            return new ArchiveRefused("HasTrays", trays);
        }

        return null;
    }

    private static async Task<IResult> AddLocationAsync(LocationRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (Clean(request.Name) is not { } name)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await PlaceEndpoints.LockHierarchyAsync(db, cancellationToken);

        var parentKind = request.ParentId is { } parentId
            ? await db.Locations.Where(parent => parent.Id == parentId && parent.ArchivedAt == null).Select(parent => (LocationKind?)parent.Kind).FirstOrDefaultAsync(cancellationToken)
            : null;

        if (PlaceEndpoints.ParentProblem(request.Kind, parentKind) is { } problem)
        {
            return TypedResults.Conflict(new PlaceEndpoints.PlaceInUse(problem));
        }

        if (!IsAllowedParent(request.Kind, parentKind) || (request.ParentId is not null && parentKind is null))
        {
            return TypedResults.BadRequest();
        }

        var location = new Location { Name = name, Kind = request.Kind, ParentId = request.ParentId };
        db.Locations.Add(location);
        var result = await SaveAsync(db, CreatedEntry("/api/locations", location.Id), cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return result;
    }

    private static async Task<IResult> RenameLocationAsync(Guid id, NameRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (Clean(request.Name) is not { } name)
        {
            return TypedResults.BadRequest();
        }

        if (await db.Locations.FindAsync([id], cancellationToken) is not { } location)
        {
            return TypedResults.NotFound();
        }

        location.Name = name;
        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    internal sealed record EntryCreated(Guid Id);

    internal sealed record NameRequest(string Name);

    internal sealed record PotSizeRequest(string Name, int? QuantityInStock);

    internal sealed record PotQuantityRequest(int? Quantity);

    internal sealed record ArchiveRefused(string Problem, int Count);

    internal sealed record PotSizeResponse(Guid Id, string Name, bool Archived, int? QuantityInStock, IReadOnlyList<Guid> PhotoIds, bool Estimated = false, bool NeedsCount = false);

    internal sealed record PlantPriceDto(Guid PotSizeId, decimal Price);

    internal sealed record PlantRequest(
        string CommonName,
        string? Variety,
        string? BotanicalName,
        string? Category,
        string? Position,
        string? Watering,
        string? Hardiness,
        bool? XylellaHost,
        bool ProtectedVariety,
        IReadOnlyList<PlantPriceDto>? Prices,
        VatBand? VatBand = null);

    internal sealed record PlantComplianceRequest(
        string? BotanicalName = null,
        bool SetBotanicalName = false,
        bool? XylellaHost = null,
        bool SetXylellaHost = false);

    internal sealed record ConfirmXylellaRequest(IReadOnlyList<Guid> PlantIds, bool XylellaHost);

    internal sealed record ConfirmXylellaResponse(int UpdatedCount);

    internal sealed record AutoCheckXylellaResponse(int UpdatedCount, int HostCount, int NonHostCount, int RemainingUncheckedCount);

    internal sealed record EnrichBotanicalRequest(IReadOnlyList<Guid>? PlantIds = null);

    internal sealed record EnrichedBotanicalItem(
        Guid PlantId,
        string PlantName,
        string? PreviousBotanicalName,
        string BotanicalName,
        string Method);

    internal sealed record EnrichBotanicalResponse(
        int UpdatedCount,
        int RemainingCount,
        IReadOnlyList<EnrichedBotanicalItem> Updated);

    internal sealed record PlantResponse(
        Guid Id,
        string CommonName,
        string? Variety,
        string? BotanicalName,
        string? Category,
        string? Position,
        string? Watering,
        string? Hardiness,
        bool? XylellaHost,
        bool ProtectedVariety,
        VatBand VatBand,
        bool Archived,
        IReadOnlyList<PlantPriceDto> Prices,
        bool HasPhoto);

    internal sealed record SupplierRequest(
        string Name,
        string? ContactName,
        string? Phone,
        string? Email,
        string? Address,
        string? AccountReference,
        string? Supplies,
        int? TypicalLeadTimeDays,
        string? PassportRegistrationNumber,
        string? Notes,
        string? OtherRegistrations = null);

    internal sealed record SupplierRegistrationsRequest(string? PassportRegistrationNumber, string? OtherRegistrations);

    internal sealed record SupplierResponse(
        Guid Id,
        string Name,
        string? ContactName,
        string? Phone,
        string? Email,
        string? Address,
        string? AccountReference,
        string? Supplies,
        int? TypicalLeadTimeDays,
        string? PassportRegistrationNumber,
        string? OtherRegistrations,
        string? Notes,
        bool Archived,
        bool HasLogo = false,
        int PurchaseCount = 0,
        DateOnly? LastPurchaseOn = null,
        decimal? TotalSpend = null);

    internal sealed record LocationRequest(string Name, LocationKind Kind, Guid? ParentId);

    /// <param name="Path">The name with the places it sits in, such as "Greenhouse 2, Bench A".</param>
    /// <param name="LastUsedAt">When work last named this place, so lists can put the places in use first.</param>
    internal sealed record LocationResponse(Guid Id, string Name, LocationKind Kind, Guid? ParentId, bool Archived, IReadOnlyList<Guid> PhotoIds, string Path, string LabelCode, DateTimeOffset? LastUsedAt)
    {
        /// <summary>The place's photos small enough to hand to Ask Hortiplanner.</summary>
        public IReadOnlyList<Guid> AskablePhotoIds { get; init; } = [];
    }
}
