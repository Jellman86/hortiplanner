using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Catalogue;

/// <summary>Arranging places: moving one into another, and adding a row of them at once.</summary>
internal static class PlaceEndpoints
{
    private const int MostAtOnce = 50;

    public static void MapPlaceEndpoints(this IEndpointRouteBuilder app)
    {
        var places = app.MapGroup("/api/locations").RequireAuthorization(AccountServices.OwnerPolicy);
        places.MapPut("/{id:guid}/parent", MoveAsync).Produces(204).Produces(400).Produces(404).Produces<PlaceInUse>(409);
        places.MapPost("/several", AddSeveralAsync).Produces<PlaceInUse>(409).Produces<PlacesCreated>(StatusCodes.Status201Created);
        places.MapPut("/{id:guid}/kind", ChangeKindAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces<PlaceInUse>(StatusCodes.Status409Conflict);
        places.MapDelete("/{id:guid}", DeleteAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound)
            .Produces<PlaceInUse>(StatusCodes.Status409Conflict);
    }

    /// <summary>Puts a place inside another, as long as that wouldn't put it inside itself.</summary>
    private static async Task<IResult> MoveAsync(Guid id, MovePlaceRequest request, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockHierarchyAsync(db, cancellationToken);
        if (await db.Locations.FindAsync([id], cancellationToken) is not { } place)
        {
            return TypedResults.NotFound();
        }

        if (place.Kind == LocationKind.Site || request.ParentId == id || !await IsUsableParentAsync(request.ParentId, db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        if (await IsInsideAsync(request.ParentId, id, db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        if (await ParentProblemAsync(place.Kind, request.ParentId, db, cancellationToken) is { } problem)
        {
            return TypedResults.Conflict(new PlaceInUse(problem));
        }

        place.ParentId = request.ParentId;
        await RememberChangeAsync(place, db, clock, cancellationToken);
        var result = await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return result;
    }

    /// <summary>
    /// Corrects what sort of place it is, such as a greenhouse added as a bench. Its label number, what's inside it and
    /// its history stay as they are. Only a site stands on its own, so becoming a site lifts it out of its parent, and a
    /// site becoming anything else needs a place to sit in.
    /// </summary>
    private static async Task<IResult> ChangeKindAsync(Guid id, ChangePlaceKindRequest request, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockHierarchyAsync(db, cancellationToken);

        if (await db.Locations.FindAsync([id], cancellationToken) is not { } place)
        {
            return TypedResults.NotFound();
        }

        if (request.Kind == LocationKind.Site)
        {
            // Trays never stand on a site, so they'd be stuck where nothing can move them back.
            if (place.Kind != LocationKind.Site && await CatalogueEndpoints.TraysStandingInAsync(id, store, cancellationToken) > 0)
            {
                return TypedResults.Conflict(new PlaceInUse("HasTrays"));
            }

            place.ParentId = null;
        }
        else if (place.Kind == LocationKind.Site || place.ParentId is null)
        {
            if (request.ParentId is not { } parentId
                || parentId == id
                || !await IsUsableParentAsync(parentId, db, cancellationToken)
                || await IsInsideAsync(parentId, id, db, cancellationToken))
            {
                return TypedResults.BadRequest();
            }

            place.ParentId = parentId;
        }

        if (await KindProblemAsync(place, request.Kind, db, store, cancellationToken) is { } problem)
        {
            return TypedResults.Conflict(new PlaceInUse(problem));
        }

        place.Kind = request.Kind;
        await RememberChangeAsync(place, db, clock, cancellationToken);
        var result = await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return result;
    }

    /// <summary>
    /// Removes a place added by mistake. Only one nothing has ever used: no places inside it (even ones no longer used),
    /// no work recorded there, and no sensors, mother plants or jobs. A place that has been used is kept for the
    /// records, and is marked no longer used instead.
    /// </summary>
    private static async Task<IResult> DeleteAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        // The same lock as moving and changing kind, so nothing is put inside it while it goes.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockHierarchyAsync(db, cancellationToken);

        // Photo uploads lock this row, since their entry reference is shared by several kinds of catalogue entry.
        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM locations WHERE id = {0} FOR UPDATE", [id], cancellationToken);

        if (await db.Locations.FindAsync([id], cancellationToken) is not { } place)
        {
            return TypedResults.NotFound();
        }

        var reason = await db.Locations.AnyAsync(inside => inside.ParentId == id, cancellationToken)
            || await db.LocationChanges.AnyAsync(change => change.PreviousParentId == id, cancellationToken) ? "HasPlaces"
            : await db.Events.AnyAsync(e => e.LocationId == id, cancellationToken) ? "HasWork"
            : await db.Sensors.AnyAsync(sensor => sensor.LocationId == id, cancellationToken)
                || await db.SensorReadings.AnyAsync(reading => reading.LocationId == id, cancellationToken) ? "HasSensors"
            : await db.MotherPlants.AnyAsync(mother => mother.LocationId == id, cancellationToken)
                || await db.Jobs.AnyAsync(job => job.LocationId == id, cancellationToken) ? "HasRecords"
            : null;

        if (reason is not null)
        {
            return TypedResults.Conflict(new PlaceInUse(reason));
        }

        try
        {
            await db.CatalogueEntryPhotos
                .Where(photo => photo.Entry == CataloguePhotoEntry.Location && photo.EntryId == id)
                .ExecuteDeleteAsync(cancellationToken);
            db.Locations.Remove(place);
            await db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return TypedResults.NoContent();
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            // Something was recorded there in the meantime: keep it.
            return TypedResults.Conflict(new PlaceInUse("JustUsed"));
        }
    }

    /// <summary>Adds numbered places in one go, such as Bench 1 to Bench 12. All are added, or none.</summary>
    private static async Task<IResult> AddSeveralAsync(AddPlacesRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var prefix = request.Prefix.Trim();
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockHierarchyAsync(db, cancellationToken);

        if (prefix.Length == 0
            || request.Kind == LocationKind.Site
            || request.From < 0
            || request.To < request.From
            || request.To - request.From >= MostAtOnce
            || !await IsUsableParentAsync(request.ParentId, db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        if (await ParentProblemAsync(request.Kind, request.ParentId, db, cancellationToken) is { } problem)
        {
            return TypedResults.Conflict(new PlaceInUse(problem));
        }

        var added = Enumerable.Range(request.From, request.To - request.From + 1)
            .Select(number => new Location { Name = $"{prefix} {number}", Kind = request.Kind, ParentId = request.ParentId })
            .ToList();

        db.Locations.AddRange(added);
        var result = await SaveAsync(
            db,
            TypedResults.Created("/api/locations", new PlacesCreated(added.ConvertAll(place => place.Id))),
            cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return result;
    }

    internal static string? ParentProblem(LocationKind kind, LocationKind? parent)
    {
        var seedParent = parent is LocationKind.SeedStore or LocationKind.SeedBox;
        return kind == LocationKind.SeedBox && !seedParent ? "BoxNeedsSeedStore"
            : kind != LocationKind.SeedBox && seedParent ? "OnlySeedBoxes" : null;
    }

    private static async Task<string?> ParentProblemAsync(LocationKind kind, Guid parentId, HortiplannerDbContext db, CancellationToken token) =>
        ParentProblem(kind, await db.Locations.Where(p => p.Id == parentId).Select(p => p.Kind).SingleAsync(token));

    private static async Task<string?> KindProblemAsync(Location place, LocationKind kind, HortiplannerDbContext db, EventStore store, CancellationToken token)
    {
        if (place.ParentId is { } parent && await ParentProblemAsync(kind, parent, db, token) is { } problem)
        {
            return problem;
        }

        var children = await db.Locations.Where(p => p.ParentId == place.Id).Select(p => p.Kind).Distinct().ToListAsync(token);
        if (children.Any(child => ParentProblem(child, kind) != null))
        {
            return children.Contains(LocationKind.SeedBox) ? "HasSeedBoxes" : "HasOtherPlaces";
        }

        if (kind is not (LocationKind.SeedStore or LocationKind.SeedBox))
        {
            return null;
        }

        return await CatalogueEndpoints.TraysStandingInAsync(place.Id, store, token) > 0 ? "HasTrays"
            : await db.MotherPlants.AnyAsync(m => m.LocationId == place.Id && m.ArchivedAt == null, token) ? "HasMotherPlants"
            : await db.Sensors.AnyAsync(s => s.LocationId == place.Id && s.ArchivedAt == null, token) ? "HasSensors"
            : await db.Jobs.AnyAsync(j => j.LocationId == place.Id && j.ArchivedAt == null, token) ? "HasJobs" : null;
    }

    // Shared with archiving and incompatible with the lock held while work changes where stock stands.
    internal static Task LockHierarchyAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Database.ExecuteSqlRawAsync("LOCK TABLE locations IN SHARE ROW EXCLUSIVE MODE", cancellationToken);

    private static async Task RememberChangeAsync(Location place, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var entry = db.Entry(place);
        var previousKind = entry.Property(item => item.Kind).OriginalValue;
        var previousParent = entry.Property(item => item.ParentId).OriginalValue;
        if (place.Kind == previousKind && place.ParentId == previousParent)
        {
            return;
        }

        var at = clock.GetUtcNow();
        var latest = await db.LocationChanges.Where(change => change.LocationId == place.Id)
            .MaxAsync(change => (DateTimeOffset?)change.EffectiveAt, cancellationToken);
        if (latest is { } previous && at < previous)
        {
            at = previous;
        }

        db.LocationChanges.Add(new LocationChange
        {
            LocationId = place.Id,
            EffectiveAt = at,
            PreviousKind = previousKind,
            PreviousParentId = previousParent,
        });
    }

    internal static Task<bool> IsUsableParentAsync(Guid parentId, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Locations.AnyAsync(parent => parent.Id == parentId && parent.ArchivedAt == null, cancellationToken);

    /// <summary>Whether a place is the other place or sits somewhere inside it.</summary>
    private static async Task<bool> IsInsideAsync(Guid placeId, Guid containerId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var parents = await db.Locations.AsNoTracking().ToDictionaryAsync(place => place.Id, place => place.ParentId, cancellationToken);
        Guid? current = placeId;

        var seen = new HashSet<Guid>();
        while (current is { } id)
        {
            if (id == containerId || !seen.Add(id) || !parents.ContainsKey(id))
            {
                return true;
            }

            current = parents.GetValueOrDefault(id);
        }

        return false;
    }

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
    }

    internal sealed record MovePlaceRequest(Guid ParentId);

    internal sealed record AddPlacesRequest(LocationKind Kind, Guid ParentId, string Prefix, int From, int To);

    internal sealed record PlacesCreated(IReadOnlyList<Guid> Ids);

    internal sealed record ChangePlaceKindRequest(LocationKind Kind, Guid? ParentId);

    internal sealed record PlaceInUse(string Problem);
}
