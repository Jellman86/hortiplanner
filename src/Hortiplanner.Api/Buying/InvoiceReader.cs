using System.Globalization;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Suggests a purchase from a supplier's PDF invoice: its reference, date, supplier and item lines. Only the text in the
/// PDF is read, nothing is sent anywhere, and a person checks everything before saving. The item table is read column by
/// column from its headings; when no headings can be found, lines that end in an amount are picked out one by one.
/// </summary>
internal static partial class InvoiceReader
{
    private const int MatchTimeout = TextPattern.TimeLimit;
    private const int MostLines = 200;

    /// <summary>Reads the invoice. <paramref name="ownName"/> is the nursery's name, so it's never taken as the supplier.</summary>
    public static InvoiceReading Read(byte[] pdf, string? ownName = null) => Read(InvoiceText.Rows(pdf), ownName);

    public static InvoiceReading Read(IReadOnlyList<TextRow> rows, string? ownName)
    {
        var table = InvoiceTable.Read(rows);
        var summary = table.Lines.Count == 0 ? ReadOrderSummary(rows) : null;
        var found = table.Lines.Count > 0 || (summary is { Lines.Count: > 0 });
        var lines = table.Lines.Count > 0
            ? table.Lines
            : summary is { Lines.Count: > 0 }
                ? summary.Lines
                : [.. rows.Select(ItemOf).OfType<ReadLine>().Take(MostLines)];
        var rest = table.Lines.Count > 0
            ? rows.Where(row => !table.Used.Contains(row))
            : summary is { Lines.Count: > 0 }
                ? rows.Where(row => !summary.Used.Contains(row))
                : rows.Where(row => ItemOf(row) is null);

        return new InvoiceReading(
            InvoiceHeaderReader.Reference(rows),
            InvoiceHeaderReader.Date(rows),
            InvoiceSupplierReader.Read(rows, table.FirstHeading ?? summary?.FirstHeading, ownName),
            lines,
            InvoiceTotalsReader.Read(rest.ToList()),
            table.Discounts,
            found)
        {
            Text = string.Join('\n', rows.Select(row => row.Text)),
        };
    }

    private sealed record SummaryResult(List<ReadLine> Lines, HashSet<TextRow> Used, int? FirstHeading);

    private sealed record SummaryCandidate(int Page, string Description, int? Quantity, decimal Amount, bool HasExplicitQty, List<TextRow> Rows);

    /// <summary>
    /// Reads unheaded order-summary lists (such as Shopify confirmation emails) where each item ends with "× qty"
    /// and a line price sits either at the end of the line or vertically centred between wrapped description lines.
    /// </summary>
    private static SummaryResult? ReadOrderSummary(IReadOnlyList<TextRow> rows)
    {
        var (headingIndex, bodyRows) = FindOrderSummaryBody(rows);
        if (bodyRows.Count == 0)
        {
            return null;
        }

        var items = CollectSummaryCandidates(bodyRows);
        if (!items.Any(item => item.HasExplicitQty))
        {
            return null;
        }

        var used = new HashSet<TextRow>();
        if (headingIndex >= 0)
        {
            used.Add(rows[headingIndex]);
        }

        var lines = BuildSummaryLines(items, used);
        return lines.Count > 0 ? new SummaryResult(lines, used, headingIndex >= 0 ? headingIndex : null) : null;
    }

    private static (int HeadingIndex, List<TextRow> BodyRows) FindOrderSummaryBody(IReadOnlyList<TextRow> rows)
    {
        var headingIndex = -1;
        for (var i = 0; i < rows.Count; i++)
        {
            if (OrderSummaryHeadingPattern().IsMatch(rows[i].Text.Trim()))
            {
                headingIndex = i;
                break;
            }
        }

        var startIndex = headingIndex >= 0 ? headingIndex + 1 : 0;
        var multiplyCount = rows.Skip(startIndex).Count(row => UnicodeMultiplyQuantityPattern().IsMatch(row.Text));
        if (headingIndex >= 0 && multiplyCount == 0)
        {
            multiplyCount = rows.Skip(startIndex).Count(row => MultiplyQuantityPattern().IsMatch(row.Text));
        }

        if (multiplyCount == 0 || (headingIndex < 0 && multiplyCount < 2))
        {
            return (-1, []);
        }

        var bodyRows = new List<TextRow>();
        for (var i = startIndex; i < rows.Count; i++)
        {
            var row = rows[i];
            if (bodyRows.Count > 0 && InvoiceLabels.StartsTotals(row.Text) && InvoiceAmounts.LastMoney(row.Words) is not null)
            {
                break;
            }
            if (CustomerSectionPattern().IsMatch(row.Text.Trim()))
            {
                break;
            }
            bodyRows.Add(row);
        }

        return (headingIndex, bodyRows);
    }

    private static List<SummaryCandidate> CollectSummaryCandidates(List<TextRow> bodyRows)
    {
        var items = new List<SummaryCandidate>();
        for (var i = 0; i < bodyRows.Count; i++)
        {
            var row = bodyRows[i];
            var (amount, start) = EndingAmount(row.Words);
            if (amount is not { } lineAmount || lineAmount <= 0)
            {
                continue;
            }

            var candidate = start == 0
                ? ReadWrappedSummaryItem(bodyRows, i, lineAmount)
                : ReadSingleLineSummaryItem(row, start, lineAmount);
            if (candidate is not null)
            {
                items.Add(candidate);
            }
        }

        return items;
    }

    private static SummaryCandidate? ReadWrappedSummaryItem(List<TextRow> bodyRows, int index, decimal lineAmount)
    {
        var row = bodyRows[index];
        var above = AdjacentTextRows(bodyRows, index, step: -1);
        above.Reverse();
        var below = AdjacentTextRows(bodyRows, index, step: 1);
        var textRows = above.Concat(below).ToList();
        if (textRows.Count == 0)
        {
            return null;
        }

        var rawDesc = string.Join(' ', textRows.Select(r => r.Text.Trim()));
        if (NotAnItemPattern().IsMatch(rawDesc))
        {
            return null;
        }

        var (cleanDesc, qty, hasExplicit) = ExtractMultiplyQuantity(rawDesc);
        if (cleanDesc.Length < 2)
        {
            return null;
        }

        var band = new List<TextRow> { row };
        band.AddRange(textRows);
        return new SummaryCandidate(row.Page, cleanDesc, qty, lineAmount, hasExplicit, band);
    }

    private static List<TextRow> AdjacentTextRows(List<TextRow> bodyRows, int index, int step)
    {
        var anchor = bodyRows[index];
        var found = new List<TextRow>();
        for (var cursor = index + step; cursor >= 0 && cursor < bodyRows.Count; cursor += step)
        {
            var candidate = bodyRows[cursor];
            if (candidate.Page != anchor.Page || EndingAmount(candidate.Words).Amount is not null)
            {
                break;
            }

            var refY = found.Count == 0 ? anchor.Y : found[^1].Y;
            var gap = step < 0 ? candidate.Y - refY : refY - candidate.Y;
            if (gap > 2.5 * anchor.Size)
            {
                break;
            }

            found.Add(candidate);
        }

        return found;
    }

    private static SummaryCandidate? ReadSingleLineSummaryItem(TextRow row, int amountStart, decimal lineAmount)
    {
        var prefixText = TextRow.TextOf(row.Words.Take(amountStart)).Trim();
        if (NotAnItemPattern().IsMatch(prefixText))
        {
            return null;
        }

        var (cleanDesc, qty, hasExplicit) = ExtractMultiplyQuantity(prefixText);
        return hasExplicit && cleanDesc.Length >= 2
            ? new SummaryCandidate(row.Page, cleanDesc, qty, lineAmount, true, [row])
            : null;
    }

    private static List<ReadLine> BuildSummaryLines(List<SummaryCandidate> items, HashSet<TextRow> used)
    {
        var lines = new List<ReadLine>();
        for (var i = 0; i < items.Count && lines.Count < MostLines; i++)
        {
            var item = items[i];
            foreach (var r in item.Rows)
            {
                used.Add(r);
            }

            // Drop clipped page-break duplicates where page P lacks "× qty" and page P+1 repeats it with "× qty".
            if (!item.HasExplicitQty
                && i + 1 < items.Count
                && items[i + 1].Page == item.Page + 1
                && items[i + 1].Amount == item.Amount
                && items[i + 1].Description.StartsWith(item.Description, StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            lines.Add(new ReadLine(item.Description, item.Quantity ?? 1, null, item.Amount)
            {
                IsCarriage = InvoiceLabels.IsCarriage(item.Description),
            });
        }

        return lines;
    }

    private static (string Description, int? Quantity, bool HasExplicitQty) ExtractMultiplyQuantity(string text)
    {
        var match = MultiplyQuantityPattern().Match(text);
        if (match.Success && int.TryParse(match.Groups["qty"].Value, NumberStyles.None, CultureInfo.InvariantCulture, out var qty) && qty is > 0 and < 100_000)
        {
            var cleaned = (text[..match.Index] + " " + text[(match.Index + match.Length)..]).Trim();
            cleaned = MultiSpacePattern().Replace(cleaned, " ").TrimEnd('-', '–', '—', ' ');
            return (cleaned, qty, true);
        }

        return (MultiSpacePattern().Replace(text, " ").Trim(), null, false);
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

        var prefix = TextRow.TextOf(row.Words.Take(start));
        if (UnicodeMultiplyQuantityPattern().IsMatch(prefix))
        {
            var (explicitDesc, explicitQty, hasExplicit) = ExtractMultiplyQuantity(prefix);
            if (hasExplicit && explicitDesc.Length >= 2)
            {
                return new ReadLine(explicitDesc, explicitQty, null, net) { IsCarriage = InvoiceLabels.IsCarriage(explicitDesc) };
            }
        }

        var tokens = row.Words.Take(start).Select(word => word.Text).ToList();
        var description = string.Join(' ', tokens.Where(token => token.Any(char.IsLetter)));
        var quantity = ExtractFallbackQuantity(tokens);

        if (description.Length < 2 || quantity is null)
        {
            return null;
        }

        return new ReadLine(description, quantity, null, net) { IsCarriage = InvoiceLabels.IsCarriage(description) };
    }

    /// <summary>Reads a quantity from fallback tokens, skipping 5+ digit leading SKU codes.</summary>
    private static int? ExtractFallbackQuantity(List<string> tokens)
    {
        for (var index = 0; index < tokens.Count; index++)
        {
            var token = tokens[index];

            // A 5+ digit leading number (or zero-padded code) at the start of a row is an item SKU, not a quantity.
            if (index == 0 && (token.Length >= 5 || (token.Length > 1 && token[0] == '0')))
            {
                continue;
            }

            if (int.TryParse(token, NumberStyles.None, CultureInfo.InvariantCulture, out var number) && number is > 0 and < 10_000)
            {
                return number;
            }
        }

        return null;
    }

    /// <summary>The amount that ends a row, skipping trailing VAT percentages and taking in a £ or minus just before it.</summary>
    private static (decimal? Amount, int Start) EndingAmount(IReadOnlyList<TextWord> words)
    {
        var end = words.Count - 1;

        // Skip trailing VAT percentage tokens such as "20.0%" or "20 %".
        if (end > 1 && words[end].Text.EndsWith('%') && InvoiceAmounts.Percent(words[end].Text) is not null)
        {
            end--;
        }
        else if (end > 2 && string.Equals(words[end].Text, "%", StringComparison.Ordinal) && InvoiceAmounts.Number(words[end - 1].Text) is not null)
        {
            end -= 2;
        }

        // A credit can be marked by "CR" or a minus written after the amount, as a word of its own.
        var last = end > 1 && words[end].Text is "CR" or "cr" or "Cr" or "-" ? end - 1 : end;
        var start = last;

        while (start > 0 && last - start < 2 && words[start - 1].Text is "-" or "£" or "-£")
        {
            start--;
        }

        var slice = words.Skip(start).Take(end - start + 1);
        return InvoiceAmounts.Money(TextRow.TextOf(slice), wholeAllowed: false) is { } amount
            ? (amount, start)
            : (null, words.Count);
    }

    [GeneratedRegex(@"\b(?:sub-?total|total|vat|balance|amount due|paid|payment|discount|you\s+saved)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NotAnItemPattern();

    [GeneratedRegex(@"^order\s+summary$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex OrderSummaryHeadingPattern();

    [GeneratedRegex(@"^(?:customer\s+information|shipping\s+address|billing\s+address)$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CustomerSectionPattern();

    [GeneratedRegex(@"(?:\s|^)×\s*(?<qty>\d{1,5})\s*$", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex UnicodeMultiplyQuantityPattern();

    [GeneratedRegex(@"(?:\s|^)[×x]\s*(?<qty>\d{1,5})\s*$", RegexOptions.IgnoreCase | RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex MultiplyQuantityPattern();

    [GeneratedRegex(@"\s{2,}", RegexOptions.None, MatchTimeout)]
    private static partial Regex MultiSpacePattern();
}
