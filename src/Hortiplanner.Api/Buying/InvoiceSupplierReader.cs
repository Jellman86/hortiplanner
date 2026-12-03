using System.Text;
using System.Text.RegularExpressions;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Works out who an invoice is from: a "trading name of" line when there is one, or else the first name in the letter
/// heading that isn't a title, a label, an address or the nursery itself.
/// </summary>
internal static partial class InvoiceSupplierReader
{
    private const int MatchTimeout = 500;
    private const int LongestName = 60;

    public static string? Read(IReadOnlyList<TextRow> rows, int? firstHeading, string? ownName)
    {
        foreach (var row in rows)
        {
            if (TradingNamePattern().Match(row.Text) is { Success: true } trading && !IsOwn(trading.Groups["name"].Value, ownName))
            {
                return trading.Groups["name"].Value.Trim();
            }
        }

        var firstPage = rows.Count == 0 ? 0 : rows[0].Page;
        var heading = rows.Take(firstHeading ?? rows.Count).Where(row => row.Page == firstPage);

        // The customer's name and address sit under a "To" label: those lines are passed over.
        var customerLefts = new List<double>();

        foreach (var segment in heading.SelectMany(row => row.Segments()))
        {
            var text = TextRow.TextOf(segment).Trim();

            if (CustomerLabelPattern().IsMatch(text))
            {
                customerLefts.Add(segment[0].Left);
            }
            else if (IsName(text) && !IsOwn(text, ownName) && !customerLefts.Exists(left => Math.Abs(left - segment[0].Left) < 20))
            {
                return text;
            }
        }

        return null;
    }

    /// <summary>A name in the normal way of writing it, to compare one with another.</summary>
    public static string Normalise(string name)
    {
        var text = new StringBuilder();

        foreach (var character in name.ToLowerInvariant().Replace("&", " and ", StringComparison.Ordinal))
        {
            text.Append(char.IsLetterOrDigit(character) ? character : ' ');
        }

        var words = text.ToString().Split(' ', StringSplitOptions.RemoveEmptyEntries).ToList();

        while (words.Count > 1 && words[^1] is "ltd" or "limited" or "plc" or "llp")
        {
            words.RemoveAt(words.Count - 1);
        }

        return string.Join(' ', words);
    }

    /// <summary>The nursery's own name, which is on the invoice as the customer.</summary>
    private static bool IsOwn(string text, string? ownName)
    {
        if (string.IsNullOrWhiteSpace(ownName))
        {
            return false;
        }

        var own = Normalise(ownName);
        var candidate = Normalise(text);
        return own.Length > 0 && candidate.Length > 0 && (candidate.Contains(own, StringComparison.Ordinal) || own.Contains(candidate, StringComparison.Ordinal));
    }

    private static bool IsName(string text) =>
        text.Length is >= 3 and <= LongestName
        && text.Any(char.IsLetter)
        && text.Count(char.IsDigit) * 3 < text.Length
        && !text.Contains(':', StringComparison.Ordinal)
        && !text.Contains('#', StringComparison.Ordinal)
        && !text.Contains('@', StringComparison.Ordinal)
        && !NotANamePattern().IsMatch(text);

    [GeneratedRegex(@"\bto\s*:?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CustomerLabelPattern();

    [GeneratedRegex(@"^(?<name>[A-Z][\w&'.\- ]{1,60}?)\s+is\s+a\s+trading\s+name\s+of\b", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex TradingNamePattern();

    [GeneratedRegex(@"^(?:(?:tax|sales|vat|pro-?\s?forma)\s+)?(?:invoice|order|order\s+confirmation|credit\s+note|delivery\s+note|statement|quotation|quote|receipt|remittance|purchase\s+order|confirmation)\b|^page\b|^(?:to|from|deliver|delivery|invoice|bill|ship|sold)\b|\b(?:street|road|rd|lane|ln|drive|avenue|close|way|park|estate|industrial|farm\s+lane|united\s+kingdom|england|scotland|wales)\b|www\.|https?:|\.(?:co\.uk|com|uk|org)\b|\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b|^(?:vat|tel|telephone|phone|fax|email|e-mail|company|registered|reg)\b|^thank|^dear\b|^hello\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NotANamePattern();
}
