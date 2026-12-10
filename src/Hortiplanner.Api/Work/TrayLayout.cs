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
}
