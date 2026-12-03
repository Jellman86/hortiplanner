namespace Hortiplanner.Api.Buying;

/// <summary>
/// Reads the item tables of an invoice. Each table starts at a row of headings, and its rows are read column by column,
/// using where each heading sits across the page. A row with money in it is an item; the lines of text around it, where
/// a long description wraps, belong to the nearest item.
/// </summary>
internal static class InvoiceTable
{
    private const int MostLines = 200;

    /// <summary>The items read from every table, the discounts written as lines, and the rows that were used.</summary>
    internal sealed record Result(List<ReadLine> Lines, List<InvoiceDiscount> Discounts, HashSet<TextRow> Used, int? FirstHeading);

    private sealed record Cells(TextRow Row, InvoiceColumns Columns, Dictionary<InvoiceColumn, List<TextWord>> Words)
    {
        public string Text(ColumnKind kind) =>
            Columns.Of(kind) is { } column && Words.TryGetValue(column, out var words) ? TextRow.TextOf(words) : string.Empty;

        public decimal? Money(ColumnKind kind) => InvoiceAmounts.Money(Text(kind).Replace("£ ", "£", StringComparison.Ordinal));

        public bool HasMoney => Money(ColumnKind.Net) is not null || Money(ColumnKind.UnitPrice) is not null;

        public string Description => Text(ColumnKind.Description);
    }

    public static Result Read(IReadOnlyList<TextRow> rows)
    {
        var result = new Result([], [], [], null);
        InvoiceColumns? columns = null;
        var table = new List<Cells>();
        int? firstHeading = null;

        for (var index = 0; index < rows.Count; index++)
        {
            var row = rows[index];

            if (InvoiceColumns.FromHeadings(row) is { } headings)
            {
                Finish(table, result);
                columns = headings;
                firstHeading ??= index;
                result.Used.Add(row);
                continue;
            }

            if (columns is null)
            {
                continue;
            }

            var cells = new Cells(row, columns, columns.Assign(row));

            if (EndsItems(cells))
            {
                Finish(table, result);
                columns = null;
                continue;
            }

            table.Add(cells);
        }

        Finish(table, result);
        return result with { FirstHeading = firstHeading };
    }

    /// <summary>A row of totals, with no description or quantity of its own, ends the items.</summary>
    private static bool EndsItems(Cells cells)
    {
        var quantity = InvoiceAmounts.Quantity(cells.Text(ColumnKind.Quantity));
        var description = cells.Description;

        return quantity is null
            && (description.Length == 0 ? InvoiceLabels.StartsTotals(cells.Row.Text) && cells.Row.Words.Any(word => InvoiceAmounts.Money(word.Text) is not null)
                : InvoiceLabels.StartsTotals(description) && !InvoiceLabels.IsCarriage(description) && !InvoiceLabels.IsDiscount(description));
    }

    /// <summary>Turns one table's rows into items, giving each line of wrapped text to the item it belongs to.</summary>
    private static void Finish(List<Cells> table, Result result)
    {
        var anchors = table.Where(cells => cells.HasMoney && !InvoiceLabels.IsCarriedOver(cells.Row.Text)).ToList();

        if (anchors.Count > 0)
        {
            var bands = anchors.ToDictionary(anchor => anchor, anchor => new List<Cells> { anchor });
            var texts = table.Where(cells => !cells.HasMoney && IsWords(cells.Description)).ToList();

            // Descriptions that start above the first item's figures are centred on them; otherwise they hang below.
            var centred = texts.Any(text => text.Row.Page == anchors[0].Row.Page && text.Row.Y > anchors[0].Row.Y);

            foreach (var text in texts)
            {
                if ((centred ? Nearest(text, anchors) : Above(text, anchors, bands)) is { } anchor)
                {
                    bands[anchor].Add(text);
                }
            }

            foreach (var anchor in anchors)
            {
                Add(bands[anchor], result);
            }
        }

        table.Clear();
    }

    private static bool IsWords(string description) =>
        description.Length > 0 && !InvoiceLabels.IsLongNumber(description) && !InvoiceLabels.IsCarriedOver(description) && !InvoiceLabels.StartsTotals(description);

    /// <summary>The item whose figures are closest, on the same page.</summary>
    private static Cells? Nearest(Cells text, List<Cells> anchors) =>
        anchors
            .Where(anchor => anchor.Row.Page == text.Row.Page && Math.Abs(anchor.Row.Y - text.Row.Y) <= 3 * text.Row.Size)
            .OrderBy(anchor => Math.Abs(anchor.Row.Y - text.Row.Y))
            .ThenByDescending(anchor => anchor.Row.Y)
            .FirstOrDefault();

    /// <summary>The item just above, when the text follows straight on from it.</summary>
    private static Cells? Above(Cells text, List<Cells> anchors, Dictionary<Cells, List<Cells>> bands)
    {
        var anchor = anchors.LastOrDefault(anchor => anchor.Row.Page == text.Row.Page && anchor.Row.Y > text.Row.Y);

        if (anchor is null)
        {
            return null;
        }

        var lowest = bands[anchor].Min(cells => cells.Row.Y);
        return lowest - text.Row.Y <= 1.9 * text.Row.Size ? anchor : null;
    }

    /// <summary>One item from its row of figures and the lines of description around it.</summary>
    private static void Add(List<Cells> band, Result result)
    {
        var rows = band.OrderBy(cells => cells.Row.Page).ThenByDescending(cells => cells.Row.Y).ToList();
        var anchor = band[0];
        var description = string.Join(' ', rows.Select(cells => cells.Description).Where(text => text.Length > 0)).Trim();
        string First(ColumnKind kind) => rows.Select(cells => cells.Text(kind)).FirstOrDefault(text => text.Length > 0) ?? string.Empty;

        if (description.Length == 0)
        {
            return;
        }

        if (InvoiceLabels.IsDiscount(description))
        {
            var amount = anchor.Money(ColumnKind.Net) ?? anchor.Money(ColumnKind.UnitPrice);
            result.Discounts.Add(new InvoiceDiscount(amount is null ? null : Math.Abs(amount.Value), InvoiceAmounts.Percent(anchor.Row.Text)));
            band.ForEach(cells => result.Used.Add(cells.Row));
            return;
        }

        if (result.Lines.Count >= MostLines)
        {
            return;
        }

        var discountText = First(ColumnKind.Discount);
        var discountColumn = anchor.Columns.Of(ColumnKind.Discount);
        var percent = InvoiceAmounts.Percent(discountText) ?? (discountColumn?.Percent == true ? InvoiceAmounts.Number(discountText) : null);
        var amountOff = percent is null ? InvoiceAmounts.Money(discountText.Replace("£ ", "£", StringComparison.Ordinal)) : null;

        result.Lines.Add(new ReadLine(description, InvoiceAmounts.Quantity(First(ColumnKind.Quantity)), anchor.Money(ColumnKind.UnitPrice), anchor.Money(ColumnKind.Net))
        {
            PriceBare = anchor.Columns.Of(ColumnKind.UnitPrice)?.Bare == true,
            Discount = percent ?? (amountOff is null ? null : Math.Abs(amountOff.Value)),
            DiscountPercent = percent is not null,
            DiscountUnclear = percent is null && amountOff is not null && !discountText.Contains('£', StringComparison.Ordinal),
            VatText = First(ColumnKind.Vat) is { Length: > 0 } vat ? vat : null,
            VatAmount = InvoiceAmounts.Money(First(ColumnKind.VatAmount)),
            IsCarriage = anchor.Columns.IsCharges || InvoiceLabels.IsCarriage(description),
        });
        band.ForEach(cells => result.Used.Add(cells.Row));
    }
}
