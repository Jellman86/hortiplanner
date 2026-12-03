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
        var line = row.Text;

        if (NotAnItemPattern().IsMatch(line) || AmountAtEndPattern().Match(line) is not { Success: true } amount)
        {
            return null;
        }

        var tokens = line[..amount.Index].Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var description = string.Join(' ', tokens.Where(token => token.Any(char.IsLetter)));
        var quantity = tokens.Select(token => int.TryParse(token, NumberStyles.None, CultureInfo.InvariantCulture, out var number) ? number : (int?)null).FirstOrDefault(number => number is > 0 and < 100_000);

        if (description.Length < 2 || quantity is null)
        {
            return null;
        }

        var net = decimal.Parse(amount.Groups["amount"].Value.Replace(",", string.Empty, StringComparison.Ordinal), NumberStyles.Number, CultureInfo.InvariantCulture);
        return new ReadLine(description, quantity, null, net) { IsCarriage = InvoiceLabels.IsCarriage(description) };
    }

    [GeneratedRegex(@"£?\s*(?<amount>\d{1,3}(?:,\d{3}){0,7}\.\d{2})\s*$", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex AmountAtEndPattern();

    [GeneratedRegex(@"\b(?:sub-?total|total|vat|balance|amount due|paid|payment|discount)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NotAnItemPattern();
}
