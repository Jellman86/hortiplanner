using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Catalogue;

/// <summary>
/// Each place named with the places it sits in, such as "Greenhouse 2, Bench A", because two greenhouses
/// can each have a Bench A. The site is left out unless the place is the site, as most nurseries have one.
/// </summary>
internal static class PlacePaths
{
    internal static async Task<HashSet<Guid>> WithinAsync(Guid id, HortiplannerDbContext db, CancellationToken token)
    {
        var places = await db.Locations.Where(p => p.ParentId != null).Select(p => new { p.Id, p.ParentId }).ToListAsync(token);
        return Within(id, places.Select(p => (p.Id, p.ParentId)));
    }

    internal static HashSet<Guid> Within(Guid id, IEnumerable<(Guid Id, Guid? ParentId)> places)
    {
        var children = places.ToLookup(p => p.ParentId, p => p.Id);
        var found = new HashSet<Guid> { id };
        var waiting = new Queue<Guid>();
        waiting.Enqueue(id);
        while (waiting.TryDequeue(out var parent))
        {
            foreach (var child in children[parent].Where(found.Add))
            {
                waiting.Enqueue(child);
            }
        }

        return found;
    }

    public static async Task<Dictionary<Guid, string>> LoadAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var places = await db.Locations
            .AsNoTracking()
            .Select(place => new Place(place.Id, place.Name, place.Kind, place.ParentId))
            .ToDictionaryAsync(place => place.Id, cancellationToken);

        return places.Values.ToDictionary(place => place.Id, place => PathOf(place, places));
    }

    private static string PathOf(Place place, Dictionary<Guid, Place> places)
    {
        var names = new List<string> { place.Name };
        var current = place;
        var visited = new HashSet<Guid> { place.Id };

        while (current.ParentId is { } parentId && places.TryGetValue(parentId, out var parent) && visited.Add(parentId))
        {
            if (parent.Kind != LocationKind.Site)
            {
                names.Add(parent.Name);
            }

            current = parent;
        }

        names.Reverse();
        return string.Join(", ", names);
    }

    private sealed record Place(Guid Id, string Name, LocationKind Kind, Guid? ParentId);
}
