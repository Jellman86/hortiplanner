using System.Security.Claims;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Lookup;

internal static class SeedStockPhotoEndpoints
{
    internal sealed record PacketPhoto(Guid Id, bool IsMain, DateTimeOffset CreatedAt, bool CanRemove);

    public static void MapSeedStockPhotos(this IEndpointRouteBuilder app)
    {
        const string photos = "/api/seed-stock/{id:guid}/photos";
        const string photo = "/api/seed-stock-photos/{id:guid}";
        app.MapGet(photos, ListAsync);
        app.MapPost(photos, AddAsync)
            .Produces<PacketPhoto>(201).Produces(400).Produces(404).Produces(409).Produces(413).Produces(415);
        app.MapGet(photo, GetAsync).Produces<byte[]>(200, "image/jpeg", "image/png", "image/webp")
            .Produces(304).Produces(400).Produces(404);
        app.MapPut(photo + "/main", MakeMainAsync).Produces(204).Produces(404);
        app.MapDelete(photo, RemoveAsync).Produces(204).Produces(403).Produces(404);
    }

    private static async Task<List<PacketPhoto>> ListAsync(Guid id, ClaimsPrincipal user, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var photos = await db.SeedStockPhotos.Where(photo => photo.SeedStockId == id)
            .OrderByDescending(photo => photo.IsMain).ThenBy(photo => photo.CreatedAt).ThenBy(photo => photo.Id)
            .Select(photo => new { photo.Id, photo.IsMain, photo.CreatedAt, photo.UploadedBy }).ToListAsync(cancellationToken);
        return photos.ConvertAll(photo => new PacketPhoto(photo.Id, photo.IsMain, photo.CreatedAt, PhotoEndpoints.MayRemove(user, photo.UploadedBy)));
    }

    private static async Task<IResult> AddAsync(Guid id, Guid photoId, Stream body, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        if (photoId == Guid.Empty)
        {
            return TypedResults.BadRequest();
        }

        var (image, refusal) = await ImageContent.ReadAsync(body, cancellationToken);
        if (image is null)
        {
            return TypedResults.StatusCode(refusal);
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(photoId, cancellationToken);
        if (!await LockSeedStockAsync(id, db, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        var url = $"/api/seed-stock-photos/{photoId}";
        var photos = await ListAsync(id, user, db, cancellationToken);
        if (photos.Find(photo => photo.Id == photoId) is { } saved)
        {
            return TypedResults.Created(url, saved);
        }

        if (photos.Count >= PlantPhotoEndpoints.MostPhotos || await db.SeedStockPhotos.AnyAsync(photo => photo.Id == photoId, cancellationToken))
        {
            return TypedResults.Conflict();
        }

        var photo = new SeedStockPhoto
        {
            Id = photoId,
            SeedStockId = id,
            IsMain = photos.Count == 0,
            ContentType = image.ContentType,
            Content = image.Content,
            UploadedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
        };
        db.SeedStockPhotos.Add(photo);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created(url, new PacketPhoto(photo.Id, photo.IsMain, photo.CreatedAt, true));
    }

    private static async Task<bool> LockSeedStockAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        await db.Database.SqlQuery<Guid>($"SELECT id AS \"Value\" FROM seed_stock WHERE id = {id} FOR UPDATE").ToListAsync(cancellationToken) is [_];

    private static async Task<IResult> GetAsync(Guid id, PictureSize? size, HttpContext context, HortiplannerDbContext db, PictureSizes sizes, CancellationToken cancellationToken)
    {
        if (!PictureSizes.IsKnown(size))
        {
            return TypedResults.BadRequest();
        }

        if (!await db.SeedStockPhotos.AnyAsync(photo => photo.Id == id, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        return await sizes.ServeAsync(context, $"packet-{id}", size, permanent: true,
            token => db.SeedStockPhotos.Where(photo => photo.Id == id).Select(photo => new ImageFile(photo.Content, photo.ContentType)).FirstOrDefaultAsync(token),
            cancellationToken);
    }

    private static async Task<IResult> MakeMainAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.SeedStockPhotos.AsNoTracking().Where(photo => photo.Id == id).Select(photo => (Guid?)photo.SeedStockId).FirstOrDefaultAsync(cancellationToken) is not { } stockId)
        {
            return TypedResults.NotFound();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockSeedStockAsync(stockId, db, cancellationToken);

        // The old main is cleared before the new one is set, so the database never sees two.
        await db.SeedStockPhotos.Where(photo => photo.SeedStockId == stockId && photo.IsMain && photo.Id != id).ExecuteUpdateAsync(set => set.SetProperty(photo => photo.IsMain, false), cancellationToken);
        var changed = await db.SeedStockPhotos.Where(photo => photo.Id == id && photo.SeedStockId == stockId).ExecuteUpdateAsync(set => set.SetProperty(photo => photo.IsMain, true), cancellationToken);

        if (changed == 0)
        {
            return TypedResults.NotFound();
        }

        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>Removes a photo. If it was the main picture, the oldest of the others takes its place.</summary>
    private static async Task<IResult> RemoveAsync(Guid id, ClaimsPrincipal user, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.SeedStockPhotos.AsNoTracking().Where(photo => photo.Id == id).Select(photo => new { photo.SeedStockId, photo.UploadedBy }).FirstOrDefaultAsync(cancellationToken) is not { } found)
        {
            return TypedResults.NotFound();
        }

        if (!PhotoEndpoints.MayRemove(user, found.UploadedBy))
        {
            return TypedResults.Forbid();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockSeedStockAsync(found.SeedStockId, db, cancellationToken);

        if (await db.SeedStockPhotos.Where(photo => photo.Id == id && photo.SeedStockId == found.SeedStockId && photo.UploadedBy == found.UploadedBy).ExecuteDeleteAsync(cancellationToken) == 0)
        {
            return TypedResults.NotFound();
        }

        if (!await db.SeedStockPhotos.AnyAsync(photo => photo.SeedStockId == found.SeedStockId && photo.IsMain, cancellationToken)
            && await db.SeedStockPhotos.Where(photo => photo.SeedStockId == found.SeedStockId).OrderBy(photo => photo.CreatedAt).ThenBy(photo => photo.Id).Select(photo => (Guid?)photo.Id).FirstOrDefaultAsync(cancellationToken) is { } next)
        {
            await db.SeedStockPhotos.Where(photo => photo.Id == next).ExecuteUpdateAsync(set => set.SetProperty(photo => photo.IsMain, true), cancellationToken);
        }

        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }
}
