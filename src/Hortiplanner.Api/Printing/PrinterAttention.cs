namespace Hortiplanner.Api.Printing;

/// <summary>Why labels sent to a printer are waiting inside it instead of coming out.</summary>
internal enum PrinterAttention
{
    HeadOpen,
    Jammed,
    OutOfLabels,
    OutOfRibbon,
    Paused,
}
