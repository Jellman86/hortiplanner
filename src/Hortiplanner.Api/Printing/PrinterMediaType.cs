namespace Hortiplanner.Api.Printing;

/// <summary>How the printer finds where one label ends and the next begins.</summary>
internal enum PrinterMediaType
{
    Gap,
    BlackMark,
    Continuous,
}
