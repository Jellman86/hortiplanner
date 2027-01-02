using System.Globalization;

namespace Hortiplanner.Api.Printing;

/// <summary>
/// Parses Zebra ZPL II two-way host responses: ~HI (Host Identification) and ~HS (Host Status Return).
/// Tolerates missing frames or extra whitespace so bridges that answer only partially still work cleanly.
/// </summary>
internal static class ZplStatusParser
{
    private const char Stx = '\x02';
    private const char Etx = '\x03';

    public static (PrinterIdentity? Identity, PrinterLiveStatus? Status) Parse(string raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return (null, null);
        }

        var frames = ExtractFrames(raw);
        if (frames.Count == 0)
        {
            return (null, null);
        }

        PrinterIdentity? identity = null;
        string[]? statusLine1 = null;
        string[]? statusLine2 = null;

        foreach (var frame in frames)
        {
            var fields = frame.Split(',');
            if (statusLine1 is null && fields.Length >= 12 && IsNumericField(fields[0]))
            {
                statusLine1 = fields;
            }
            else if (statusLine1 is not null && statusLine2 is null && fields.Length >= 11 && IsNumericField(fields[0]))
            {
                statusLine2 = fields;
            }
            else if (identity is null && fields.Length >= 3 && !IsNumericField(fields[0]))
            {
                identity = ParseIdentity(fields);
            }
        }

        var status = statusLine1 is not null && statusLine2 is not null
            ? ParseStatus(statusLine1, statusLine2)
            : null;
        return (identity, status);
    }

    private static List<string> ExtractFrames(string raw)
    {
        var frames = new List<string>();
        var cursor = 0;
        while (cursor < raw.Length)
        {
            var start = raw.IndexOf(Stx, cursor);
            if (start < 0)
            {
                break;
            }

            var end = raw.IndexOf(Etx, start + 1);
            if (end < 0)
            {
                break;
            }

            var content = raw[(start + 1)..end].Trim();
            if (content.Length > 0)
            {
                frames.Add(content);
            }

            cursor = end + 1;
        }

        return frames;
    }

    private static PrinterIdentity ParseIdentity(string[] fields)
    {
        var model = fields[0].Trim();
        var firmware = fields[1].Trim();
        // Dots per millimetre. A Zebra says "8", and a Brother that copies it says "8.0".
        int? dpi = decimal.TryParse(fields[2].Trim(), NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out var dpmm)
            ? dpmm switch
            {
                6 => 152,
                8 => 203,
                12 => 300,
                24 => 600,
                _ => null,
            }
            : null;
        var memory = fields.Length >= 4 ? fields[3].Trim() : string.Empty;
        return new PrinterIdentity(model, firmware, dpi, memory);
    }

    private static PrinterLiveStatus ParseStatus(string[] line1, string[] line2) => new(
        PaperOut: Flag(line1[1]),
        Paused: Flag(line1[2]),
        HeadOpen: Flag(line2[2]),
        RibbonOut: Flag(line2[3]),
        BufferFull: Flag(line1[5]),
        HeadTooHot: Flag(line1[10]),
        HeadTooCold: Flag(line1[11]),
        ThermalTransferMode: Flag(line2[4]),
        FormatsInBuffer: ParseInt(line1[4]),
        LabelLengthDots: ParseInt(line1[3]));

    private static bool IsNumericField(string value)
    {
        var trimmed = value.Trim();
        return trimmed.Length > 0 && trimmed.All(char.IsAsciiDigit);
    }

    private static bool Flag(string value) => string.Equals(value.Trim(), "1", StringComparison.Ordinal);

    private static int ParseInt(string value) =>
        int.TryParse(value.Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out var parsed) ? parsed : 0;
}
