namespace Hortiplanner.Api.Printing;

/// <summary>
/// Darkness on a printer's own scale. ZPL runs from 0 to 30 and TSPL from 0 to 15, so 20 on a Zebra is about as dark as
/// 10 on a TSC. Rolls are kept on the longer scale, so one roll suits either kind of printer.
/// </summary>
internal static class PrinterDarkness
{
    public static int Max(PrinterLanguage language) => language == PrinterLanguage.Tspl ? 15 : 30;

    public static int? FromRoll(PrinterLanguage language, int? darkness) =>
        language == PrinterLanguage.Tspl && darkness is { } value ? (value + 1) / 2 : darkness;

    public static int? ToRoll(PrinterLanguage language, int? darkness) =>
        language == PrinterLanguage.Tspl && darkness is { } value ? value * 2 : darkness;
}
