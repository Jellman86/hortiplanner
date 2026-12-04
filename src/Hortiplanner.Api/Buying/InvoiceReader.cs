using System.Globalization;
using System.Text.RegularExpressions;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Suggests a purchase from a supplier's PDF invoice: its reference, date, supplier and item lines. Only the text in the
/// PDF is read, nothing is sent anywhere, and a person checks everything before saving. The item table is read column by
/// column from its headings; when no headings can be found, lines that end in an amount are picked out one by one.
/// </summary>
internal static partial class InvoiceReader
{
    private const int MatchTimeout = 500;
    private const int MostLines = 200;

    /// <summary>Reads the invoice. <paramref name="ownName"/> is the nursery's name, so it's never taken as the supplier.</summary>
    public static InvoiceReading Read(byte[] pdf, string? ownName = null) => Read(InvoiceText.Rows(pdf), ownName);

    public static InvoiceReading Read(IReadOnlyList<TextRow> rows, string? ownName)
    {
        var table = InvoiceTable.Read(rows);
        var found = table.Lines.Count > 0;
        var lines = found ? table.Lines : [.. rows.Select(ItemOf).OfType<ReadLine>().Take(MostLines)];
        var rest = found ? rows.Where(row => !table.Used.Contains(row)) : rows.Where(row => ItemOf(row) is null);

        return new InvoiceReading(
            InvoiceHeaderReader.Reference(rows),
            InvoiceHeaderReader.Date(rows),
            InvoiceSupplierReader.Read(rows, table.FirstHeading, ownName),
            lines,
            InvoiceTotalsReader.Read(rest.ToList()),
            table.Discounts,
            found)
        {
            Text = string.Join('\n', rows.Select(row => row.Text)),
        };
    }

    /// <summary>Without a table: a line with words, a quantity and a final amount, that isn't a total.</summary>
    private static ReadLine? ItemOf(TextRow row)
    {
        if (NotAnItemPattern().IsMatch(row.Text) || row.Words.Count < 2)
        {
            return null;
        }

        // The amount must end the line, read whole and with its sign by the same parser as a table, so "1,234.56" or
        // "1234.56" is never cut short and "-20.00" stays a credit.
        var (amount, start) = EndingAmount(row.Words);

        if (amount is not { } net)
        {
            return null;
        }

        var tokens = row.Words.Take(start).Select(word => word.Text).ToList();
        var description = string.Join(' ', tokens.Where(token => token.Any(char.IsLetter)));
        var quantity = tokens.Select(token => int.TryParse(token, NumberStyles.None, CultureInfo.InvariantCulture, out var number) ? number : (int?)null).FirstOrDefault(number => number is > 0 and < 100_000);

        if (description.Length < 2 || quantity is null)
        {
            return null;
        }

        return new ReadLine(description, quantity, null, net) { IsCarriage = InvoiceLabels.IsCarriage(description) };
    }

    /// <summary>The amount that ends a row, taking in a £ or minus written as words of their own just before it.</summary>
    private static (decimal? Amount, int Start) EndingAmount(IReadOnlyList<TextWord> words)
    {
        // A credit can be marked by "CR" or a minus written after the amount, as a word of its own.
        var last = words[^1].Text is "CR" or "cr" or "Cr" or "-" && words.Count > 2 ? words.Count - 2 : words.Count - 1;
        var start = last;

        while (start > 0 && last - start < 2 && words[start - 1].Text is "-" or "£" or "-£")
        {
            start--;
        }

        return InvoiceAmounts.Money(TextRow.TextOf(words.Skip(start)), wholeAllowed: false) is { } amount
            ? (amount, start)
            : (null, words.Count);
    }

    [GeneratedRegex(@"\b(?:sub-?total|total|vat|balance|amount due|paid|payment|discount)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NotAnItemPattern();
}
