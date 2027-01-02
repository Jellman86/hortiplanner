namespace Hortiplanner.Api.Printing;

/// <summary>How a printer says it is at this moment, whichever language it was asked in.</summary>
/// <param name="ThermalTransferMode">Whether it's set to use a ribbon. Null when the printer's language doesn't say.</param>
internal sealed record PrinterLiveStatus(
    bool PaperOut,
    bool Paused,
    bool HeadOpen,
    bool RibbonOut,
    bool BufferFull = false,
    bool HeadTooHot = false,
    bool HeadTooCold = false,
    bool? ThermalTransferMode = null,
    int FormatsInBuffer = 0,
    int LabelLengthDots = 0,
    bool Jammed = false,
    bool Printing = false,
    bool OtherFault = false)
{
    /// <summary>What someone has to put right before anything will print, or null if nothing is in the way.</summary>
    public PrinterAttention? Attention => this switch
    {
        { HeadOpen: true } => PrinterAttention.HeadOpen,
        { Jammed: true } => PrinterAttention.Jammed,
        { PaperOut: true } => PrinterAttention.OutOfLabels,
        { RibbonOut: true } => PrinterAttention.OutOfRibbon,
        { Paused: true } => PrinterAttention.Paused,
        _ => null,
    };
}
