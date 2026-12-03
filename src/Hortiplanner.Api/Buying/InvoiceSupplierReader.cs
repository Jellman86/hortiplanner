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
    private const int CustomerLines = 8;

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
        var heading = rows.Take(firstHeading ?? rows.Count).Where(row => row.Page == firstPage).ToList();
        var customer = CustomerBlocks(heading);

        foreach (var segment in heading.SelectMany(row => row.Segments()))
        {
            var text = TextRow.TextOf(segment).Trim();

            if (IsName(text) && !IsOwn(text, ownName) && !customer.Contains(segment[0]))
            {
                return text;
            }
        }

        return null;
    }

    /// <summary>
    /// The words of the customer's name and address: everything beside a label such as "Bill To:" or "Deliver To:", and
    /// the lines under it that sit across the same stretch of the page, until a gap.
    /// </summary>
    private static HashSet<TextWord> CustomerBlocks(List<TextRow> rows)
    {
        var words = new HashSet<TextWord>();

        for (var index = 0; index < rows.Count; index++)
        {
            var segments = rows[index].Segments();

            for (var at = 0; at < segments.Count; at++)
            {
                if (CustomerLabelPattern().Match(TextRow.TextOf(segments[at])) is not { Success: true })
                {
                    continue;
                }

                // The label's own segment, and the value beside it, if the next segment starts within a short way.
                var left = segments[at][0].Left - 10;
                var right = segments[at][^1].Right;
                segments[at].ToList().ForEach(word => words.Add(word));

                if (at + 1 < segments.Count && segments[at + 1][0].Left - right < 160)
                {
                    right = segments[at + 1][^1].Right;
                    segments[at + 1].ToList().ForEach(word => words.Add(word));
                }

                Below(rows, index, left, right + 10, words);
            }
        }

        return words;
    }

    private static void Below(List<TextRow> rows, int index, double left, double right, HashSet<TextWord> words)
    {
        var previous = rows[index];

        foreach (var row in rows.Skip(index + 1).Take(CustomerLines))
        {
            if (previous.Y - row.Y > 3 * row.Size)
            {
                return;
            }

            var inside = row.Segments().Where(segment => segment[^1].Right >= left && segment[0].Left <= right).ToList();

            if (inside.Count == 0)
            {
                continue;
            }

            inside.SelectMany(segment => segment).ToList().ForEach(word => words.Add(word));
            previous = row;
        }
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

    [GeneratedRegex(@"(?:bill(?:ed)?|invoice[ds]?|deliver(?:ed|y)?|ship(?:ped)?|sold|send|sent|post|charge)\s+to\b|^(?:to|for)\s*:?$|^customer(?:\s+(?:name|details|address))?\s*:|\b(?:invoice|delivery|billing|shipping|customer)\s+address\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CustomerLabelPattern();

    [GeneratedRegex(@"^(?<name>[A-Z][\w&'.\- ]{1,60}?)\s+is\s+a\s+trading\s+name\s+of\b", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex TradingNamePattern();

    [GeneratedRegex(@"^(?:(?:tax|sales|vat|pro-?\s?forma)\s+)?(?:invoice|order|order\s+confirmation|credit\s+note|delivery\s+note|statement|quotation|quote|receipt|remittance|purchase\s+order|confirmation)\b|^page\b|^(?:to|from|deliver|delivery|invoice|bill|ship|sold)\b|\b(?:street|road|rd|lane|ln|drive|avenue|close|way|park|estate|industrial|farm\s+lane|united\s+kingdom|england|scotland|wales)\b|www\.|https?:|\.(?:co\.uk|com|uk|org)\b|\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b|^(?:vat|tel|telephone|phone|fax|email|e-mail|company|registered|reg)\b|^thank|^dear\b|^hello\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NotANamePattern();
}
