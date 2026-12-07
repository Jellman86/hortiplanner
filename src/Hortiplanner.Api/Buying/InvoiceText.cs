using UglyToad.PdfPig;
using UglyToad.PdfPig.Content;

namespace Hortiplanner.Api.Buying;

/// <summary>The text of a PDF as rows of words, page by page and top to bottom.</summary>
internal static class InvoiceText
{
    private const int MostPages = 10;
    private const double SameLine = 2.5;
    private const double Inch = 72;
    private const double SmallestScanShare = 0.12;
    private const double ScanAreaShare = 0.12;
    private const double StripsAreaShare = 0.20;
    internal const int MinimumTextLayerWords = 25;

    public static List<TextRow> Rows(byte[] pdf) => Read(pdf, findScans: false).Rows;

    /// <summary>A scanned page can sit alongside pages with their own text in the same document.</summary>
    internal static (List<TextRow> Rows, List<int> ScannedPages) Read(byte[] pdf, bool findScans = true)
    {
        var start = PdfHeaderOffset(pdf);
        var trimmed = start > 0 ? pdf[start..] : pdf;
        using var document = PdfDocument.Open(trimmed);
        var rows = new List<TextRow>();
        var scans = new List<int>();

        foreach (var page in document.GetPages().Take(MostPages))
        {
            var pageRows = PageRows(page);

            if (findScans && pageRows.Sum(row => row.Words.Count) < MinimumTextLayerWords && HasPageImage(page))
            {
                scans.Add(page.Number);
            }

            rows.AddRange(pageRows);
        }

        return (DistinctPages(rows), scans);
    }

    /// <summary>Some PDFs repeat a whole page, such as a copy for the office.</summary>
    internal static List<TextRow> DistinctPages(IEnumerable<TextRow> rows)
    {
        var seen = new HashSet<string>(StringComparer.Ordinal);
        return [.. rows.GroupBy(row => row.Page).OrderBy(page => page.Key)
            .Where(page => seen.Add(string.Join('\n', page.Select(row => row.Text))))
            .SelectMany(page => page)];
    }

    /// <summary>
    /// Distinguishes a scan, whether it fills the page or is set into it, such as a receipt or a strip of a delivery note,
    /// from a logo, a signature or a ruled line. Judged by where each image sits on the page, not by its pixels.
    /// </summary>
    private static bool HasPageImage(Page page)
    {
        if (page.Width <= 0 || page.Height <= 0)
        {
            return false;
        }

        var pageArea = page.Width * page.Height;
        var boxes = page.GetImages()
            .Select(image => (
                Left: Math.Max(0, image.BoundingBox.Left),
                Right: Math.Min(page.Width, image.BoundingBox.Right),
                Bottom: Math.Max(0, image.BoundingBox.Bottom),
                Top: Math.Min(page.Height, image.BoundingBox.Top)))
            .Where(box => box.Right - box.Left >= Inch && box.Top - box.Bottom >= Inch
                && Math.Min((box.Right - box.Left) / page.Width, (box.Top - box.Bottom) / page.Height) >= SmallestScanShare)
            .ToList();

        if (boxes.Count == 0)
        {
            return false;
        }

        if (boxes.Any(box => (box.Right - box.Left) * (box.Top - box.Bottom) >= ScanAreaShare * pageArea))
        {
            return true;
        }

        // A scan in strips: together they cover a fair part of the page, across a good stretch of it.
        var covered = Math.Min(pageArea, boxes.Sum(box => (box.Right - box.Left) * (box.Top - box.Bottom)));
        var across = (boxes.Max(box => box.Right) - boxes.Min(box => box.Left)) / page.Width;
        var down = (boxes.Max(box => box.Top) - boxes.Min(box => box.Bottom)) / page.Height;
        return covered >= StripsAreaShare * pageArea && Math.Max(across, down) >= 0.35 && Math.Min(across, down) >= 0.15;
    }

    private static List<TextRow> PageRows(Page page)
    {
        var rows = new List<(double Y, List<TextWord> Words)>();
        var words = page.GetWords()
            .Where(word => IsOnPage(word, page))
            .Select(word => new TextWord(Clean(word.Text), word.BoundingBox.Left, word.BoundingBox.Right, word.BoundingBox.Bottom, SizeOf(word)))
            .Where(word => word.Text.Length > 0)
            .OrderByDescending(word => word.Bottom);

        foreach (var word in words)
        {
            var row = rows.FirstOrDefault(entry => Math.Abs(entry.Y - word.Bottom) < SameLine);

            if (row.Words is null)
            {
                rows.Add((word.Bottom, [word]));
            }
            else
            {
                row.Words.Add(word);
            }
        }

        return rows.Select(row => new TextRow(page.Number, row.Y, row.Words.OrderBy(word => word.Left).ToList())).ToList();
    }

    /// <summary>Text drawn outside the page can't be seen, and some PDFs keep a hidden copy of the page there.</summary>
    private static bool IsOnPage(Word word, Page page)
    {
        var middleX = (word.BoundingBox.Left + word.BoundingBox.Right) / 2;
        var middleY = (word.BoundingBox.Bottom + word.BoundingBox.Top) / 2;
        return middleX >= 0 && middleX <= page.Width && middleY >= 0 && middleY <= page.Height;
    }

    private static double SizeOf(Word word)
    {
        var size = word.Letters.Count == 0 ? 0 : word.Letters.Max(letter => letter.PointSize);
        return size > 0 ? size : Math.Max(word.BoundingBox.Height * 1.4, 1);
    }

    /// <summary>PDFs may have a small amount of leading whitespace or a BOM before "%PDF-" within the first 1024 bytes.</summary>
    internal static int PdfHeaderOffset(ReadOnlySpan<byte> content)
    {
        var window = content[..Math.Min(content.Length, 1024)];
        return window.IndexOf("%PDF-"u8);
    }

    /// <summary>Goes by the file's own first bytes, so a mislabelled file can't be treated as an invoice.</summary>
    internal static string? DetectContentType(ReadOnlySpan<byte> content)
    {
        if (PdfHeaderOffset(content) >= 0)
        {
            return "application/pdf";
        }

        if (content.StartsWith<byte>([0xFF, 0xD8, 0xFF]))
        {
            return "image/jpeg";
        }

        if (content.StartsWith<byte>([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))
        {
            return "image/png";
        }

        if (content.Length >= 12 && content[..4].SequenceEqual("RIFF"u8) && content[8..12].SequenceEqual("WEBP"u8))
        {
            return "image/webp";
        }

        return null;
    }

    /// <summary>Soft hyphens, dashes, curly quotes, ligatures and non-breaking spaces read as the plain characters they look like.</summary>
    internal static string Clean(string text) => text
        .Replace("\uFB00", "ff", StringComparison.Ordinal)
        .Replace("\uFB01", "fi", StringComparison.Ordinal)
        .Replace("\uFB02", "fl", StringComparison.Ordinal)
        .Replace("\uFB03", "ffi", StringComparison.Ordinal)
        .Replace("\uFB04", "ffl", StringComparison.Ordinal)
        .Replace('\u00AD', '-')
        .Replace('\u2010', '-')
        .Replace('\u2011', '-')
        .Replace('\u2013', '-')
        .Replace('\u2014', '-')
        .Replace('\u2212', '-')
        .Replace('\u2018', '\'')
        .Replace('\u2019', '\'')
        .Replace('\u201C', '"')
        .Replace('\u201D', '"')
        .Replace('\u00A0', ' ')
        .Trim();
}
