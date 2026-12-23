using System.Globalization;
using System.Text;

namespace Hortiplanner.Api.Printing;

internal static class PrinterCommands
{
    /// <summary>The label as one picture, then how many copies, so the printer does the repeating.</summary>
    public static byte[] For(PrinterLanguage language, LabelBitmap label, int copies, int dotsPerInch) =>
        For(language, label, copies, dotsPerInch, PrinterJobOptions.Default);

    /// <summary>Encodes a label bitmap with hardware profile settings (media sensing, print method, darkness, speed, offsets, rotation).</summary>
    public static byte[] For(PrinterLanguage language, LabelBitmap label, int copies, int dotsPerInch, PrinterJobOptions options)
    {
        var oriented = label.Rotate(options.Rotation);
        return language switch
        {
            PrinterLanguage.Zpl => Zpl(oriented, copies, dotsPerInch, options),
            PrinterLanguage.Tspl => Tspl(oriented, copies, dotsPerInch, options),
            _ => throw new ArgumentOutOfRangeException(nameof(language)),
        };
    }

    /// <summary>Sends the printer's native media and ribbon sensor calibration command.</summary>
    public static byte[] Calibrate(PrinterLanguage language) => language switch
    {
        PrinterLanguage.Zpl => Encoding.ASCII.GetBytes("~JC\r\n"),
        PrinterLanguage.Tspl => Encoding.ASCII.GetBytes("GAPDETECT\r\n"),
        _ => throw new ArgumentOutOfRangeException(nameof(language)),
    };

    private static byte[] Zpl(LabelBitmap label, int copies, int dotsPerInch, PrinterJobOptions options)
    {
        // Zebra limits both byte counts in ^GF to 99,999. Keep complete rows in each
        // field and position them on the same label, with one copy count for the job.
        const int maxFieldBytes = 99_999;
        var rowsPerField = maxFieldBytes / label.BytesPerRow;
        if (rowsPerField == 0)
        {
            throw new ArgumentException("A label row exceeds the ZPL graphic field limit.", nameof(label));
        }

        var command = new StringBuilder();
        if (options.Darkness is { } darkness)
        {
            command.Append(CultureInfo.InvariantCulture, $"~SD{Math.Clamp(darkness, 0, 30):00}\n");
        }

        command.Append(CultureInfo.InvariantCulture, $"^XA^PW{label.Width}^LL{label.Height}^LH0,0");
        AppendZplProfile(command, dotsPerInch, options);

        for (var row = 0; row < label.Height; row += rowsPerField)
        {
            var count = Math.Min(rowsPerField, label.Height - row) * label.BytesPerRow;
            command.Append(CultureInfo.InvariantCulture, $"^FO0,{row}^GFA,{count},{count},{label.BytesPerRow},")
                .Append(Convert.ToHexString(label.Dots, row * label.BytesPerRow, count))
                .Append("^FS");
        }

        command.Append(CultureInfo.InvariantCulture, $"^PQ{copies}^XZ");
        return Encoding.ASCII.GetBytes(command.ToString());
    }

    private static void AppendZplProfile(StringBuilder command, int dotsPerInch, PrinterJobOptions options)
    {
        command.Append(options.PrintMethod == PrinterPrintMethod.DirectThermal ? "^MTD" : "^MTT");
        command.Append(options.MediaType switch
        {
            PrinterMediaType.BlackMark => "^MNM",
            PrinterMediaType.Continuous => "^MNN",
            _ => "^MNY",
        });

        if (options.SpeedIps is { } speed)
        {
            command.Append(CultureInfo.InvariantCulture, $"^PR{Math.Clamp(speed, 1, 12)}");
        }

        var shiftX = DotsFromMm(options.OffsetXMm, dotsPerInch);
        if (shiftX != 0)
        {
            command.Append(CultureInfo.InvariantCulture, $"^LS{Math.Clamp(shiftX, -9999, 9999)}");
        }

        var shiftY = DotsFromMm(options.OffsetYMm, dotsPerInch);
        if (shiftY != 0)
        {
            command.Append(CultureInfo.InvariantCulture, $"^LT{Math.Clamp(shiftY, -120, 120)}");
        }
    }

    /// <summary>TSPL's bitmap marks white dots, the opposite of ours, so each byte is flipped.</summary>
    private static byte[] Tspl(LabelBitmap label, int copies, int dotsPerInch, PrinterJobOptions options)
    {
        static string Millimetres(int dots, int dpi) =>
            (dots * 25.4 / dpi).ToString("0.#", CultureInfo.InvariantCulture);

        var gap = Math.Clamp(options.GapMm, 0m, 25m).ToString("0.##", CultureInfo.InvariantCulture);
        var mediaLine = options.MediaType switch
        {
            PrinterMediaType.BlackMark => $"BLINE {gap} mm,0 mm\r\n",
            PrinterMediaType.Continuous => "GAP 0 mm,0 mm\r\n",
            _ => $"GAP {gap} mm,0 mm\r\n",
        };

        var header = new StringBuilder()
            .Append(CultureInfo.InvariantCulture, $"SIZE {Millimetres(label.Width, dotsPerInch)} mm,{Millimetres(label.Height, dotsPerInch)} mm\r\n")
            .Append(mediaLine);

        if (options.Darkness is { } darkness)
        {
            header.Append(CultureInfo.InvariantCulture, $"DENSITY {Math.Clamp(darkness, 0, 15)}\r\n");
        }

        if (options.SpeedIps is { } speed)
        {
            header.Append(CultureInfo.InvariantCulture, $"SPEED {Math.Clamp(speed, 1, 12)}\r\n");
        }

        var shiftY = DotsFromMm(options.OffsetYMm, dotsPerInch);
        if (shiftY != 0)
        {
            header.Append(CultureInfo.InvariantCulture, $"SHIFT {shiftY}\r\n");
        }

        var bitmapX = Math.Max(0, DotsFromMm(options.OffsetXMm, dotsPerInch));
        header.Append(CultureInfo.InvariantCulture, $"DIRECTION 1\r\nCLS\r\nBITMAP {bitmapX},0,{label.BytesPerRow},{label.Height},0,");

        using var command = new MemoryStream();
        command.Write(Encoding.ASCII.GetBytes(header.ToString()));

        foreach (var dots in label.Dots)
        {
            command.WriteByte((byte)~dots);
        }

        command.Write(Encoding.ASCII.GetBytes(string.Create(CultureInfo.InvariantCulture, $"\r\nPRINT 1,{copies}\r\n")));
        return command.ToArray();
    }

    private static int DotsFromMm(decimal millimetres, int dotsPerInch) =>
        (int)Math.Round(millimetres * dotsPerInch / 25.4m, MidpointRounding.AwayFromZero);
}
