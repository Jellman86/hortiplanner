namespace Hortiplanner.Api.Buying;

/// <summary>Reads the figures printed below the items by their labels, such as "Sub-total", "VAT" and "Total".</summary>
internal static class InvoiceTotalsReader
{
    private const int LongestLabel = 6;

    private sealed record Figure(InvoiceLabels.TotalKind Kind, string Label, decimal Amount, TextRow Row);

    public static PrintedTotals Read(IEnumerable<TextRow> rows)
    {
        var figures = rows.Select(FigureOf).OfType<Figure>().ToList();
        decimal? Last(InvoiceLabels.TotalKind kind) => figures.LastOrDefault(figure => figure.Kind == kind)?.Amount;

        var carriage = figures.LastOrDefault(figure => figure.Kind == InvoiceLabels.TotalKind.Carriage);
        var discount = figures.LastOrDefault(figure => figure.Kind == InvoiceLabels.TotalKind.Discount);

        return new PrintedTotals
        {
            Net = Last(InvoiceLabels.TotalKind.Net),
            Vat = Vat(figures),
            Total = Last(InvoiceLabels.TotalKind.Total),
            Discount = discount is null ? PercentOnly(rows) : new InvoiceDiscount(Math.Abs(discount.Amount), InvoiceAmounts.Percent(discount.Label)),
            LoyaltyCredit = -Last(InvoiceLabels.TotalKind.LoyaltyCredit),
            Carriage = carriage?.Amount,
            CarriageLabel = carriage?.Label,
        };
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
