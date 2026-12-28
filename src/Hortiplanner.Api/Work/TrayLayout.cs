using System.Globalization;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Work;

/// <summary>How a tray was laid out when it was filled: how many seed or module trays, and the cells in each module tray.</summary>
internal static class TrayLayout
{
    internal const decimal FewestTrays = 0.5m;
    internal const decimal MostTrays = 99m;
    internal const int FewestCells = 2;
    internal const int MostCells = 1000;

    /// <summary>Only a tray has a layout; trays come in halves, and a cell size needs trays to go with it.</summary>
    internal static bool IsValid(ContainerKind kind, decimal? trays, int? cellsPerTray) => trays switch
    {
        null => cellsPerTray is null,
        { } count => kind == ContainerKind.Tray
            && count is >= FewestTrays and <= MostTrays
            && count * 2 == decimal.Floor(count * 2)
            && cellsPerTray is null or (>= FewestCells and <= MostCells),
    };

    /// <summary>
    /// The cells an exact count fills in module trays: one plant to a cell, so never more than the trays hold. A count
    /// that can't fit, such as seed sown several to a cell, says nothing about the cells.
    /// </summary>
    internal static int? CellsUsedFor(ContainerKind kind, decimal? trays, int? cellsPerTray, int? exactQuantity) =>
        kind == ContainerKind.Tray && trays is { } count && cellsPerTray is { } size
            && exactQuantity is >= 1 and <= 100_000 && exactQuantity <= decimal.Floor(count * size)
            ? exactQuantity
            : null;

    private static readonly EventType[] Fills = [EventType.Sown, EventType.Received, EventType.CuttingsTaken, EventType.PrickedOut, EventType.PottedOn];

    /// <summary>
    /// When the work that filled module trays is corrected or re-recorded, the cells used follow the new count, and are
    /// forgotten when the work is undone. Saved with the caller's changes.
    /// </summary>
    internal static async Task FollowCorrectionAsync(HortiplannerDbContext db, Event original, IEnumerable<EventLine> replacement, CancellationToken cancellationToken)
    {
        if (!Fills.Contains(original.Type))
        {
            return;
        }

        var filled = original.Lines.Where(line => line.QuantityChange > 0)
            .GroupBy(line => line.ContainerId)
            .ToDictionary(group => group.Key, group => group.Sum(line => line.QuantityChange));
        var ids = filled.Keys.ToArray();
        var trays = await db.Containers.Where(c => ids.Contains(c.Id) && c.CellsUsed != null).ToListAsync(cancellationToken);
        var now = replacement.Where(line => line.QuantityChange > 0)
            .GroupBy(line => line.ContainerId)
            .ToDictionary(group => group.Key, group => group.Sum(line => line.QuantityChange));

        // Only a tray this work filled: its cells used are the count the work put in.
        foreach (var tray in trays.Where(tray => tray.CellsUsed == filled[tray.Id]))
        {
            tray.CellsUsed = CellsUsedFor(tray.Kind, tray.Trays, tray.CellsPerTray, now.TryGetValue(tray.Id, out var count) ? count : null);
        }
    }

    /// <summary>How the trays were filled, including the original count when known. Null with no layout.</summary>
    internal static string? Describe(decimal? trays, int? cellsPerTray, int? cellsUsed, string lang = AppLanguage.English)
    {
        if (trays is not { } count)
        {
            return null;
        }

        var whole = decimal.Floor(count);
        var half = count != whole;
        var traysText = FormatTrayPhrase(count, whole, half, cellsPerTray, lang);

        if (cellsPerTray is not null && cellsUsed is { } used)
        {
            return ServerText.Plural(
                lang,
                "trayLayout.cellsUsedIn",
                used,
                ("used", AppLanguage.FormatGroupedInt(used, lang)),
                ("trays", traysText));
        }

        return ServerText.Format(
            lang,
            cellsPerTray is not null ? "trayLayout.inLayoutCells" : "trayLayout.inLayout",
            ("trays", traysText));
    }

    private static string FormatTrayPhrase(decimal count, decimal whole, bool half, int? cellsPerTray, string lang)
    {
        if (whole == 0)
        {
            return cellsPerTray is { } halfCells
                ? ServerText.Format(lang, "trayLayout.halfModuleTray", ("cells", halfCells.ToString(CultureInfo.InvariantCulture)))
                : ServerText.Get(lang, "trayLayout.halfSeedTray");
        }

        var amount = whole.ToString("0", CultureInfo.InvariantCulture) + (half ? "½" : string.Empty);
        if (cellsPerTray is { } size)
        {
            return ServerText.PluralDecimal(
                lang,
                "trayLayout.moduleTrays",
                count,
                "0.##",
                ("amount", amount),
                ("cells", size.ToString(CultureInfo.InvariantCulture)));
        }

        return ServerText.PluralDecimal(lang, "trayLayout.seedTrays", count, "0.##", ("amount", amount));
    }
}
