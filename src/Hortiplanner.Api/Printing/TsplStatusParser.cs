using System.Globalization;

namespace Hortiplanner.Api.Printing;

/// <summary>
/// Parses what a TSPL printer answers: one byte for how it is, then its model, firmware and dots per inch between STX and
/// ETX. Older copies of TSPL answer only the first, and a one-way bridge answers neither.
/// </summary>
internal static class TsplStatusParser
{
    private const char Stx = '\x02';
    private const char Etx = '\x03';

    public static (PrinterIdentity? Identity, PrinterLiveStatus? Status) Parse(string raw)
    {
        // The status byte can be the same as STX, so the frame is the last STX that has text after it.
        var end = raw.LastIndexOf(Etx);
        var start = end > 0 ? raw.LastIndexOf(Stx, end) : -1;
        var framed = start >= 0 && end > start + 1;
        var identity = framed ? ParseIdentity(raw[(start + 1)..end].Split(',')) : null;
        return (identity, raw.Length > 0 && !(framed && start == 0) ? ParseStatus(raw[0]) : null);
    }

    private static PrinterIdentity? ParseIdentity(string[] fields)
    {
        if (fields.Length < 3 || fields[0].Trim().Length == 0)
        {
            return null;
        }

        int? dotsPerInch = int.TryParse(fields[2].Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out var dpi) ? dpi : null;
        return new PrinterIdentity(fields[0].Trim(), fields[1].Trim(), dotsPerInch, string.Empty);
    }

    private static PrinterLiveStatus ParseStatus(char status) => new(
        PaperOut: Has(status, 0x04),
        Paused: Has(status, 0x10),
        HeadOpen: Has(status, 0x01),
        RibbonOut: Has(status, 0x08),
        Jammed: Has(status, 0x02),
        Printing: Has(status, 0x20),
        OtherFault: Has(status, 0x80));

    private static bool Has(char status, int flag) => (status & flag) != 0;
}
