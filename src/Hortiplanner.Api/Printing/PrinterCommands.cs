using System.Globalization;
using System.Text;

namespace Hortiplanner.Api.Printing;

internal static class PrinterCommands
{
    /// <summary>Maximum absolute Y offset in mm supported by ZPL ^LT (-120..120 dots) at the given DPI.</summary>
    internal static decimal MaxVerticalOffsetMm(PrinterLanguage language, int dotsPerInch) => language == PrinterLanguage.Zpl
        ? Math.Floor(120m * 25.4m / dotsPerInch * 2m) / 2m
        : 25m;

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

    /// <summary>Sends the printer's native media and ribbon sensor calibration command, applying configured sensor mode first.</summary>
    public static byte[] Calibrate(PrinterLanguage language, PrinterJobOptions? options = null)
    {
        options ??= PrinterJobOptions.Default;
        if (language == PrinterLanguage.Zpl)
        {
            var setup = new StringBuilder();
            if (options.PrintMethod is { } method)
            {
                setup.Append(method == PrinterPrintMethod.DirectThermal ? "^MTD" : "^MTT");
            }

            if (options.MediaType is { } media)
            {
                setup.Append(ZplMediaCommand(media));
            }

            var prefix = setup.Length > 0 ? $"^XA{setup}^XZ\r\n" : string.Empty;
            return Encoding.ASCII.GetBytes($"{prefix}~JC\r\n");
        }

        if (language == PrinterLanguage.Tspl)
        {
            return Encoding.ASCII.GetBytes(options.MediaType == PrinterMediaType.BlackMark ? "BLINEDETECT\r\n" : "GAPDETECT\r\n");
        }

        throw new ArgumentOutOfRangeException(nameof(language));
    }

    /// <summary>Asks the printer how it is, and for its model, firmware and dots per inch too unless only its state is wanted.</summary>
    public static PrinterQuery Status(PrinterLanguage language, bool stateOnly = false) => (language, stateOnly) switch
    {
        // ~HS answers in three frames, and ~HI in one.
        (PrinterLanguage.Zpl, true) => new PrinterQuery(Encoding.ASCII.GetBytes("~HS\r\n"), Frames: 3),
        (PrinterLanguage.Zpl, false) => new PrinterQuery(Encoding.ASCII.GetBytes("~HI\r\n~HS\r\n"), Frames: 4),
        (PrinterLanguage.Tspl, true) => new PrinterQuery(Encoding.ASCII.GetBytes(TsplStatus), Frames: 0),
        (PrinterLanguage.Tspl, false) => new PrinterQuery(Encoding.ASCII.GetBytes(TsplStatus + TsplIdentity), Frames: 1),
        _ => throw new ArgumentOutOfRangeException(nameof(language)),
    };

    /// <summary>Answered with one byte straight away, even while the printer is stopped or printing.</summary>
    private const string TsplStatus = "\u001b!?";

    private const string TsplIdentity =
        "OUT CHR$(2);GETSETTING$(\"SYSTEM\",\"INFORMATION\",\"MODEL\");\",\";GETSETTING$(\"SYSTEM\",\"INFORMATION\",\"VERSION\");\",\";GETSETTING$(\"SYSTEM\",\"INFORMATION\",\"DPI\");CHR$(3)\r\n";

    /// <summary>Returns the printer's native immediate control or diagnostic command, or null if unsupported on that language.</summary>
    public static byte[]? ControlAction(PrinterLanguage language, PrinterAction action, int dotsPerInch, PrinterJobOptions options) =>
        (language, action) switch
        {
            (PrinterLanguage.Zpl, PrinterAction.Pause) => Encoding.ASCII.GetBytes("~PP\r\n"),
            (PrinterLanguage.Zpl, PrinterAction.Resume) => Encoding.ASCII.GetBytes("~PS\r\n"),
            (PrinterLanguage.Zpl, PrinterAction.CancelQueue) => Encoding.ASCII.GetBytes("~JA\r\n"),
            (PrinterLanguage.Zpl, PrinterAction.FeedLabel) => Encoding.ASCII.GetBytes("~PH\r\n"),
            (PrinterLanguage.Zpl, PrinterAction.Restart) => Encoding.ASCII.GetBytes("~JR\r\n"),
            (PrinterLanguage.Tspl, PrinterAction.Pause) => Encoding.ASCII.GetBytes("\u001b!P"),
            (PrinterLanguage.Tspl, PrinterAction.Resume) => Encoding.ASCII.GetBytes("\u001b!O"),
            (PrinterLanguage.Tspl, PrinterAction.CancelQueue) => Encoding.ASCII.GetBytes("\u001b!."),
            (PrinterLanguage.Tspl, PrinterAction.FeedLabel) => Encoding.ASCII.GetBytes("\u001b!F"),
            (PrinterLanguage.Tspl, PrinterAction.Restart) => Encoding.ASCII.GetBytes("\u001b!R"),
            (PrinterLanguage.Zpl, PrinterAction.PrintConfig) => Encoding.ASCII.GetBytes("~WC\r\n"),
            (PrinterLanguage.Tspl, PrinterAction.PrintConfig) => Encoding.ASCII.GetBytes("SELFTEST\r\n"),
            (PrinterLanguage.Zpl, PrinterAction.SaveDefaults) => ZplSaveDefaults(dotsPerInch, options),
            _ => null,
        };

    /// <summary>Returns five stepped darkness levels centred on the current setting so resin heat can be tuned in one sweep.</summary>
    public static int[] DarknessSweepLevels(PrinterLanguage language, int? currentDarkness)
    {
        var max = PrinterDarkness.Max(language);
        var centre = Math.Clamp(currentDarkness ?? (language == PrinterLanguage.Tspl ? 10 : 20), 4, max - 4);
        int[] offsets = [-4, -2, 0, 2, 4];
        return offsets.Select(delta => Math.Clamp(centre + delta, 0, max)).Distinct().Order().ToArray();
    }

    private static byte[] ZplSaveDefaults(int dotsPerInch, PrinterJobOptions options)
    {
        var command = new StringBuilder();
        if (options.Darkness is { } darkness)
        {
            command.Append(CultureInfo.InvariantCulture, $"~SD{Math.Clamp(darkness, 0, 30):00}\n");
        }

        command.Append("^XA");
        AppendZplProfile(command, dotsPerInch, options);
        command.Append("^JUS^XZ\r\n");
        return Encoding.ASCII.GetBytes(command.ToString());
    }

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
        if (options.PrintMethod is { } method)
        {
            command.Append(method == PrinterPrintMethod.DirectThermal ? "^MTD" : "^MTT");
        }

        if (options.MediaType is { } media)
        {
            command.Append(ZplMediaCommand(media));
        }

        if (options.SpeedIps is { } speed)
        {
            command.Append(CultureInfo.InvariantCulture, $"^PR{Math.Clamp(speed, 1, 12)}");
        }

        if (options.AfterPrinting is { } afterPrinting)
        {
            // Rewind is the print mode without a backfeed, whether or not there's a rewinder to take the labels up.
            command.Append(afterPrinting == PrinterAfterPrinting.DontPullBack ? "^MMR" : "^MMT");
        }

        // In ZPL II, positive ^LS shifts left; negate OffsetXMm so positive OffsetXMm always moves right.
        // Always emit ^LS and ^LT (including 0) because Zebra retains both in printer RAM across jobs.
        var shiftX = Math.Clamp(-DotsFromMm(options.OffsetXMm, dotsPerInch), -9999, 9999);
        var shiftY = Math.Clamp(DotsFromMm(options.OffsetYMm, dotsPerInch), -120, 120);
        command.Append(CultureInfo.InvariantCulture, $"^LS{shiftX}^LT{shiftY}");
    }

    private static string ZplMediaCommand(PrinterMediaType media) => media switch
    {
        PrinterMediaType.BlackMark => "^MNM",
        PrinterMediaType.Continuous => "^MNN",
        _ => "^MNY",
    };

    /// <summary>TSPL's bitmap marks white dots, the opposite of ours, so each byte is flipped.</summary>
    private static byte[] Tspl(LabelBitmap label, int copies, int dotsPerInch, PrinterJobOptions options)
    {
        static string Millimetres(int dots, int dpi) =>
            (dots * 25.4 / dpi).ToString("0.#", CultureInfo.InvariantCulture);

        var gap = Math.Clamp(options.GapMm ?? 2m, 0m, 25m).ToString("0.##", CultureInfo.InvariantCulture);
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

        if (options.AfterPrinting is { } afterPrinting)
        {
            header.Append(afterPrinting == PrinterAfterPrinting.DontPullBack ? "SET TEAR OFF\r\n" : "SET TEAR ON\r\n");
        }

        // Always emit SHIFT (including 0) because TSPL retains SHIFT across subsequent jobs.
        var shiftY = DotsFromMm(options.OffsetYMm, dotsPerInch);
        header.Append(CultureInfo.InvariantCulture, $"SHIFT {shiftY}\r\n");

        var bitmapX = DotsFromMm(options.OffsetXMm, dotsPerInch);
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
