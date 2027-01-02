namespace Hortiplanner.Api.Printing;

/// <summary>A question for a printer, and how to tell when it has finished answering.</summary>
/// <param name="Frames">How many replies ending in ETX to wait for. 0 means the first thing it says is the whole answer.</param>
internal sealed record PrinterQuery(byte[] Command, int Frames);
