using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Data;

internal static class WorkPlaces
{
    // Compatible with other work, but not with archiving a place or changing its kind.
    internal static Task LockAsync(HortiplannerDbContext db, CancellationToken token) =>
        db.Database.ExecuteSqlRawAsync("LOCK TABLE locations IN ROW EXCLUSIVE MODE", token);

    internal static Task<bool> IsUsableAsync(Guid id, HortiplannerDbContext db, CancellationToken token) =>
        db.Locations.AnyAsync(place => place.Id == id && place.ArchivedAt == null
            && place.Kind != LocationKind.SeedStore && place.Kind != LocationKind.SeedBox, token);
}
