using UglyToad.PdfPig;
using UglyToad.PdfPig.Content;

namespace Hortiplanner.Api.Buying;

/// <summary>The text of a PDF as rows of words, page by page and top to bottom.</summary>
internal static class InvoiceText
{
    private const int MostPages = 10;
    private const double SameLine = 2.5;

    public static List<TextRow> Rows(byte[] pdf)
    {
        using var document = PdfDocument.Open(pdf);
        var rows = new List<TextRow>();
        var pages = new HashSet<string>(StringComparer.Ordinal);

        foreach (var pageRows in document.GetPages().Take(MostPages).Select(PageRows))
        {
            var text = string.Join('\n', pageRows.Select(row => row.Text));

            // Some PDFs repeat a whole page, such as a copy for the office, which would double every item.
            if (text.Length > 0 && pages.Add(text))
            {
                rows.AddRange(pageRows);
            }
        }

        return rows;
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

    /// <summary>Goes by the file's own first bytes, so a mislabelled file can't be treated as an invoice.</summary>
    internal static string? DetectContentType(ReadOnlySpan<byte> content)
    {
        if (content.StartsWith("%PDF-"u8))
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

    /// <summary>Soft hyphens, dashes, curly quotes and non-breaking spaces read as the plain characters they look like.</summary>
    internal static string Clean(string text) => text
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
