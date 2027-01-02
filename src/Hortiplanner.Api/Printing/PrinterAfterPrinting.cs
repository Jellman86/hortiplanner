namespace Hortiplanner.Api.Printing;

/// <summary>What the printer does with the roll once a label has printed.</summary>
internal enum PrinterAfterPrinting
{
    /// <summary>Feeds on to the tear bar, then pulls the next label back to the print head before it prints again.</summary>
    StopAtTearBar,

    /// <summary>Stops where it is. Nothing is pulled back, so labels too short to be pulled back reliably still feed.</summary>
    DontPullBack,
}
