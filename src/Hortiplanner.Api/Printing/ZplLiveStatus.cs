namespace Hortiplanner.Api.Printing;

internal sealed record ZplLiveStatus(
    bool PaperOut,
    bool Paused,
    bool HeadOpen,
    bool RibbonOut,
    bool BufferFull,
    bool HeadTooHot,
    bool HeadTooCold,
    bool ThermalTransferMode,
    int FormatsInBuffer,
    int LabelLengthDots);
