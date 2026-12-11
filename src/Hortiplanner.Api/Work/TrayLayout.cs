using System.Globalization;
using Hortiplanner.Api.Data;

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

    internal static int? CellsUsedFor(ContainerKind kind, int? cellsPerTray, int? exactQuantity) =>
        kind == ContainerKind.Tray && cellsPerTray is not null && exactQuantity is >= 1 and <= 100_000
            ? exactQuantity
            : null;

    /// <summary>How the trays were filled, including the original count when known. Null with no layout.</summary>
    internal static string? Describe(decimal? trays, int? cellsPerTray, int? cellsUsed)
    {
        if (trays is not { } count)
        {
            return null;
        }

        var whole = decimal.Floor(count);
        var half = count != whole;
        var amount = whole == 0 ? "half a" : whole.ToString("0", CultureInfo.InvariantCulture) + (half ? "½" : "");
        var kind = cellsPerTray is null ? "seed tray" : "module tray";
        var plural = count > 1 ? "s" : "";
        if (cellsPerTray is { } size && cellsUsed is { } used)
        {
            var unit = used == 1 ? "cell" : "cells";
            var usedText = used.ToString("N0", CultureInfo.GetCultureInfo("en-GB"));
            return FormattableString.Invariant($"{usedText} {unit} used in {amount} {kind}{plural} of {size}");
        }

        var cells = cellsPerTray is { } each ? $" of {each.ToString(CultureInfo.InvariantCulture)} cells" : "";
        return $"In {amount} {kind}{plural}{cells}";
    }
}
