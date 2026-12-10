using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Lookup;

/// <summary>Photos of pot sizes and places, as many as people want to add.</summary>
internal static class CataloguePhotoEndpoints
{
    public static void MapCataloguePhotoEndpoints(this IEndpointRouteBuilder app)
    {
        var photos = app.MapGroup("/api/catalogue-photos");
        photos.MapPost("/{entry}/{id:guid}", AddAsync).Produces<PhotoAdded>(StatusCodes.Status201Created);
        photos.MapGet("/{id:guid}", GetAsync);
        photos.MapDelete("/{id:guid}", RemoveAsync).RequireAuthorization(AccountServices.OwnerPolicy);
    }

    private static async Task<bool> EntryExistsAsync(CataloguePhotoEntry entry, Guid id, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        entry == CataloguePhotoEntry.PotSize
            ? await db.PotSizes.AnyAsync(size => size.Id == id, cancellationToken)
            : await db.Locations.AnyAsync(location => location.Id == id, cancellationToken);

    private static async Task<IResult> AddAsync(
        CataloguePhotoEntry entry,
        Guid id,
        HttpRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!await EntryExistsAsync(entry, id, db, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        var (image, refusal) = await ImageContent.ReadAsync(request.Body, cancellationToken);

        if (image is null)
        {
            return TypedResults.StatusCode(refusal);
        }

        var photo = new CatalogueEntryPhoto
        {
            Entry = entry,
            EntryId = id,
            ContentType = image.ContentType,
            Content = image.Content,
            UploadedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
        };

        // Checked again under a shared lock once the photo has arrived: a place deleted while it uploaded must not be
        // left with a photo nobody can reach. Deleting a place locks its row first, so one of the two waits.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        if (entry == CataloguePhotoEntry.Location)
        {
            await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM locations WHERE id = {0} FOR SHARE", [id], cancellationToken);
        }

        if (!await EntryExistsAsync(entry, id, db, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        db.CatalogueEntryPhotos.Add(photo);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/catalogue-photos/{photo.Id}", new PhotoAdded(photo.Id));
    }

    /// <summary>The photo, or a smaller copy of it for a list or a card's background.</summary>
    private static async Task<IResult> GetAsync(Guid id, PictureSize? size, HttpContext context, HortiplannerDbContext db, PictureSizes sizes, CancellationToken cancellationToken) =>
        !PictureSizes.IsKnown(size) ? TypedResults.BadRequest()
        : await db.CatalogueEntryPhotos.AnyAsync(photo => photo.Id == id, cancellationToken)
            ? await sizes.ServeAsync(
                context,
                $"catalogue-{id}",
                size,
                permanent: true,
                token => db.CatalogueEntryPhotos.AsNoTracking().Where(photo => photo.Id == id).Select(photo => new ImageFile(photo.Content, photo.ContentType)).FirstOrDefaultAsync(token),
                cancellationToken)
            : TypedResults.NotFound();

    private static async Task<IResult> RemoveAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.CatalogueEntryPhotos.FirstOrDefaultAsync(photo => photo.Id == id, cancellationToken) is not { } photo)
        {
            return TypedResults.NotFound();
        }

        db.CatalogueEntryPhotos.Remove(photo);
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    internal sealed record PhotoAdded(Guid Id);
}
