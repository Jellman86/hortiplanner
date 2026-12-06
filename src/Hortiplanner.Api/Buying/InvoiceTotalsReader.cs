namespace Hortiplanner.Api.Buying;

/// <summary>Reads the figures printed below the items by their labels, such as "Sub-total", "VAT" and "Total".</summary>
internal static class InvoiceTotalsReader
{
    private const int LongestLabel = 6;

    private sealed record Figure(InvoiceLabels.TotalKind Kind, string Label, decimal Amount, TextRow Row);

    public static PrintedTotals Read(IEnumerable<TextRow> rows)
    {
        var rowList = rows.ToList();
        var figures = rowList.Select(FigureOf).OfType<Figure>().ToList();
        var existingKinds = figures.Select(figure => figure.Kind).ToHashSet();
        figures.AddRange(HorizontalTotals(rowList).Where(figure => !existingKinds.Contains(figure.Kind)));

        decimal? Last(InvoiceLabels.TotalKind kind) => figures.LastOrDefault(figure => figure.Kind == kind)?.Amount;

        var carriage = figures.LastOrDefault(figure => figure.Kind == InvoiceLabels.TotalKind.Carriage);
        var discount = figures.LastOrDefault(figure => figure.Kind == InvoiceLabels.TotalKind.Discount && figure.Amount != 0);

        return new PrintedTotals
        {
            Net = Last(InvoiceLabels.TotalKind.Net),
            Vat = Vat(figures),
            Total = Total(figures),
            Discount = discount is null ? PercentOnly(rowList) : new InvoiceDiscount(Math.Abs(discount.Amount), InvoiceAmounts.Percent(discount.Label)),
            LoyaltyCredit = -Last(InvoiceLabels.TotalKind.LoyaltyCredit),
            Carriage = carriage?.Amount,
            CarriageLabel = carriage?.Label,
        };
    }

    /// <summary>The invoice total: a zero "Remaining To Pay" or "Amount due" never overwrites an earlier positive total.</summary>
    private static decimal? Total(List<Figure> figures)
    {
        var totals = figures.Where(figure => figure.Kind == InvoiceLabels.TotalKind.Total).ToList();

        if (totals.Count == 0)
        {
            return null;
        }

        var last = totals[^1];

        if (last.Amount == 0 && InvoiceLabels.IsRemainingDue(last.Label) && totals.LastOrDefault(figure => figure.Amount > 0) is { } earlier)
        {
            return earlier.Amount;
        }

        return last.Amount;
    }

    /// <summary>Horizontal 2-row totals blocks where labels sit directly above their amounts.</summary>
    private static List<Figure> HorizontalTotals(List<TextRow> rows)
    {
        var found = new List<Figure>();

        for (var index = 0; index + 1 < rows.Count; index++)
        {
            var headerRow = rows[index];
            var valueRow = rows[index + 1];

            if (valueRow.Page != headerRow.Page || headerRow.Y <= valueRow.Y || headerRow.Y - valueRow.Y > 3.0 * Math.Max(headerRow.Size, valueRow.Size))
            {
                continue;
            }

            if (headerRow.Words.Any(word => InvoiceAmounts.Money(word.Text, wholeAllowed: false) is not null)
                || InvoiceLabels.IsPaymentTableHeading(headerRow.Text)
                || headerRow.Text.Contains("rate", StringComparison.OrdinalIgnoreCase)
                || headerRow.Text.Contains("vat code", StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            var headings = InvoiceColumns.Phrases(headerRow)
                .Select(phrase => (Label: TextRow.TextOf(phrase), Kind: InvoiceLabels.KindOf(TextRow.TextOf(phrase)), Left: phrase[0].Left, Right: phrase[^1].Right))
                .Where(heading => heading.Kind != InvoiceLabels.TotalKind.None)
                .ToList();

            if (headings.Count < 2 || !headings.Exists(heading => heading.Kind is InvoiceLabels.TotalKind.Net or InvoiceLabels.TotalKind.Vat or InvoiceLabels.TotalKind.Total))
            {
                continue;
            }

            var amounts = ReadRowAmounts(valueRow);
            if (amounts.Count < 2)
            {
                continue;
            }

            MatchHorizontalAmounts(headings, amounts, valueRow, found);
        }

        return found;
    }

    private static List<(decimal Amount, double Left, double Right)> ReadRowAmounts(TextRow row)
    {
        var result = new List<(decimal Amount, double Left, double Right)>();

        for (var index = 0; index < row.Words.Count; index++)
        {
            var word = row.Words[index];
            var text = word.Text;
            var left = word.Left;

            if (text is "-" or "£" or "-£" && index + 1 < row.Words.Count)
            {
                text += row.Words[index + 1].Text;
                index++;
                word = row.Words[index];
            }

            if (InvoiceAmounts.Money(text, wholeAllowed: false) is { } amount)
            {
                result.Add((amount, left, word.Right));
            }
        }

        return result;
    }

    private static void MatchHorizontalAmounts(
        List<(string Label, InvoiceLabels.TotalKind Kind, double Left, double Right)> headings,
        List<(decimal Amount, double Left, double Right)> amounts,
        TextRow valueRow,
        List<Figure> found)
    {
        var used = new HashSet<int>();

        foreach (var heading in headings)
        {
            var center = (heading.Left + heading.Right) / 2;
            var bestIndex = -1;
            var bestScore = double.MaxValue;

            for (var index = 0; index < amounts.Count; index++)
            {
                if (used.Contains(index))
                {
                    continue;
                }

                var amount = amounts[index];
                var overlap = Math.Min(amount.Right, heading.Right) - Math.Max(amount.Left, heading.Left);
                var distance = Math.Abs(((amount.Left + amount.Right) / 2) - center);
                var score = overlap > 0 ? -overlap : distance + 100;

                if ((overlap > -25 || distance <= 45) && score < bestScore)
                {
                    bestScore = score;
                    bestIndex = index;
                }
            }

            if (bestIndex >= 0)
            {
                used.Add(bestIndex);
                found.Add(new Figure(heading.Kind, heading.Label, amounts[bestIndex].Amount, valueRow));
            }
        }
    }

    /// <summary>The VAT: a "Total VAT" when there is one, or else every VAT figure added up, one for each rate.</summary>
    private static decimal? Vat(List<Figure> figures)
    {
        var vat = figures.Where(figure => figure.Kind == InvoiceLabels.TotalKind.Vat).ToList();

        if (vat.Count == 0)
        {
            return null;
        }

        var total = vat.LastOrDefault(figure => figure.Label.Contains("total", StringComparison.OrdinalIgnoreCase));
        return total?.Amount ?? vat.DistinctBy(figure => figure.Label, StringComparer.OrdinalIgnoreCase).Sum(figure => figure.Amount);
    }

    /// <summary>A discount given only as a percentage, such as "Discount 10%", with no amount beside it.</summary>
    private static InvoiceDiscount? PercentOnly(IEnumerable<TextRow> rows) =>
        rows.Select(row => row.Text)
            .Where(text => InvoiceLabels.KindOf(text) == InvoiceLabels.TotalKind.Discount && text.Split(' ').Length <= LongestLabel)
            .Select(text => InvoiceAmounts.Percent(text))
            .Where(percent => percent is > 0 and < 100)
            .Select(percent => new InvoiceDiscount(null, percent))
            .LastOrDefault();

    /// <summary>The figure at the end of a row and the short label just before it.</summary>
    private static Figure? FigureOf(TextRow row)
    {
        if (InvoiceAmounts.LastMoney(row.Words) is not { } money || money.Index == 0)
        {
            return null;
        }

        // The label sits just before the figure, often some way to its left in a column of its own, and as far as the
        // start of the line when nothing else is on it.
        var start = money.Index - 1;

        while (start > 0 && row.Words[start].Left - row.Words[start - 1].Right <= 1.5 * row.Size)
        {
            start--;
        }

        if (start > 0 && row.Words[money.Index].Left - row.Words[money.Index - 1].Right > 12 * row.Size)
        {
            return null;
        }

        var label = TextRow.TextOf(row.Words.Skip(start).Take(money.Index - start));

        if (money.Index - start > LongestLabel)
        {
            return null;
        }

        var kind = InvoiceLabels.KindOf(label);

        // An invoice can also show the value of points earned in brackets. Only a signed deduction is a credit.
        if (kind == InvoiceLabels.TotalKind.LoyaltyCredit && (!money.HasMinus || money.Amount >= 0))
        {
            return null;
        }

        return kind == InvoiceLabels.TotalKind.None ? null : new Figure(kind, label, money.Amount, row);
    }
}
