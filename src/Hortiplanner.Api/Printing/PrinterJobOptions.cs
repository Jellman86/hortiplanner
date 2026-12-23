namespace Hortiplanner.Api.Printing;

/// <summary>Per-job printer hardware settings applied when encoding ZPL or TSPL commands.</summary>
internal sealed record PrinterJobOptions(
    PrinterPrintMethod PrintMethod = PrinterPrintMethod.ThermalTransfer,
    PrinterMediaType MediaType = PrinterMediaType.Gap,
    decimal GapMm = 2m,
    int? Darkness = null,
    int? SpeedIps = null,
    decimal OffsetXMm = 0m,
    decimal OffsetYMm = 0m,
    int Rotation = 0)
{
    public static PrinterJobOptions Default { get; } = new();
}
