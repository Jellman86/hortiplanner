using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Data;

/// <summary>
/// Shared chronological rules for event streams: a replacement stands for the original kind of work at its original
/// time, and live container state, placements, tray history and place figures all share one tie-break order.
/// </summary>
internal static class EventHistory
{
    internal const int RankRow = 0;
    internal const int RankAbsorbed = 1;
    internal const int RankMove = 2;

    internal sealed record OriginalMeta(EventType Type, DateTimeOffset OccurredAt);

    internal static int KindRank(EventType effectiveType) =>
        effectiveType == EventType.Moved ? RankMove : RankRow;

    /// <summary>
    /// Ascending chronological comparison: effective time, then kind rank (regular work before absorbed count
    /// adjustments before moves at the same instant), then server record time, then event identifier.
    /// </summary>
    internal static int Compare(
        DateTimeOffset aAt, int aRank, DateTimeOffset aRecordedAt, Guid aId,
        DateTimeOffset bAt, int bRank, DateTimeOffset bRecordedAt, Guid bId)
    {
        var byAt = aAt.CompareTo(bAt);
        if (byAt != 0)
        {
            return byAt;
        }

        var byRank = aRank.CompareTo(bRank);
        if (byRank != 0)
        {
            return byRank;
        }

        var byRecordedAt = aRecordedAt.CompareTo(bRecordedAt);
        return byRecordedAt != 0 ? byRecordedAt : aId.CompareTo(bId);
    }

    internal static (EventType Type, DateTimeOffset OccurredAt) ResolveEffective(
        EventType type,
        Guid? correctsEventId,
        DateTimeOffset occurredAt,
        Dictionary<Guid, OriginalMeta> originals) =>
        type == EventType.Corrected && correctsEventId is { } cid && originals.TryGetValue(cid, out var orig)
            ? (orig.Type, orig.OccurredAt)
            : (type, occurredAt);

    public static async Task<Dictionary<Guid, OriginalMeta>> ResolveOriginalsAsync(
        Guid[] seedIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var resolved = new Dictionary<Guid, OriginalMeta>();
        var raw = new Dictionary<Guid, (EventType Type, DateTimeOffset OccurredAt, Guid? CorrectsEventId)>();
        var frontier = seedIds;
        while (frontier.Length > 0)
        {
            var rows = await db.Events.AsNoTracking()
                .Where(e => frontier.Contains(e.Id))
                .Select(e => new { e.Id, e.Type, e.OccurredAt, e.CorrectsEventId })
                .ToListAsync(cancellationToken);
            var next = new List<Guid>();
            foreach (var r in rows)
            {
                raw[r.Id] = (r.Type, r.OccurredAt, r.CorrectsEventId);
                if (r.Type == EventType.Corrected && r.CorrectsEventId is { } parent && !raw.ContainsKey(parent))
                {
                    next.Add(parent);
                }
            }

            frontier = [.. next.Distinct()];
        }

        foreach (var id in seedIds)
        {
            var curId = id;
            var seen = new HashSet<Guid>();
            while (raw.TryGetValue(curId, out var node))
            {
                if (node.Type != EventType.Corrected || node.CorrectsEventId is not { } parent || !seen.Add(curId))
                {
                    resolved[id] = new OriginalMeta(node.Type, node.OccurredAt);
                    break;
                }

                curId = parent;
            }
        }

        return resolved;
    }

    public static async Task<(EventType Type, DateTimeOffset At)> ResolveAsync(Event work, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var seen = new HashSet<Guid>();
        while (work.Type == EventType.Corrected && work.CorrectsEventId is { } original && seen.Add(original))
        {
            work = await db.Events.AsNoTracking().SingleAsync(e => e.Id == original, cancellationToken);
        }
        return (work.Type, work.OccurredAt);
    }
}
