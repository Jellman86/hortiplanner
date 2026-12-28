using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Reads the item tables of an invoice. Each table starts at a row of headings, and its rows are read column by column,
/// using where each heading sits across the page. A row with money in it is an item; the lines of text around it, where
/// a long description wraps, belong to the nearest item.
/// </summary>
internal static partial class InvoiceTable
{
    private const int MatchTimeout = TextPattern.TimeLimit;
    private const int MostLines = 200;
    private const int MostLabelWords = 5;

    /// <summary>The items read from every table, the discounts written as lines, and the rows that were used.</summary>
    internal sealed record Result(List<ReadLine> Lines, List<InvoiceDiscount> Discounts, HashSet<TextRow> Used, int? FirstHeading);

    private sealed record Cells(TextRow Row, InvoiceColumns Columns, Dictionary<InvoiceColumn, List<TextWord>> Words)
    {
        public string Text(ColumnKind kind) =>
            Columns.Of(kind) is { } column && Words.TryGetValue(column, out var words) ? TextRow.TextOf(words) : string.Empty;

        /// <summary>The amount in a column: up to four decimal places, rounded to pence except for a unit price.</summary>
        public decimal? Money(ColumnKind kind) =>
            InvoiceAmounts.Money(Text(kind).Replace("£ ", "£", StringComparison.Ordinal), places: 4, round: kind != ColumnKind.UnitPrice);

        public bool HasMoney => Money(ColumnKind.Net) is not null || Money(ColumnKind.UnitPrice) is not null;

        public bool HasMoneyText => Text(ColumnKind.Net).Length > 0 || Text(ColumnKind.UnitPrice).Length > 0;

        /// <summary>An item whose figures couldn't be read: it has a description and a quantity, unless it is a comment line.</summary>
        public bool IsUnpriced => !HasMoney && Description.Length > 0
            && InvoiceAmounts.Quantity(Text(ColumnKind.Quantity)) is not null
            && (HasMoneyText || !InvoiceLabels.IsCommentLine(Description));

        public bool IsComment => !HasMoney && !HasMoneyText && InvoiceLabels.IsCommentLine(Description);

        public bool IsItem => HasMoney || IsUnpriced;

        public string Description => Text(ColumnKind.Description);
    }

    public static Result Read(IReadOnlyList<TextRow> rows)
    {
        var result = new Result([], [], [], null);
        InvoiceColumns? columns = null;
        var table = new List<Cells>();
        int? firstHeading = null;
        var previousPage = -1;

        for (var index = 0; index < rows.Count; index++)
        {
            var row = rows[index];

            // When a new page repeats table headings, reset so the page letterhead and metadata are skipped.
            if (columns is not null && row.Page != previousPage && PageHasHeading(rows, index))
            {
                Finish(table, result);
                columns = null;
            }

            previousPage = row.Page;

            if (InvoiceColumns.FromHeadingRows(rows, index) is { } found)
            {
                Finish(table, result);
                columns = found.Columns;
                firstHeading ??= index;
                for (var offset = 0; offset < found.RowCount; offset++)
                {
                    result.Used.Add(rows[index + offset]);
                }

                index += found.RowCount - 1;
                continue;
            }

            if (columns is null)
            {
                continue;
            }

            if (InvoiceLabels.IsPageFooter(row.Text))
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

    private static bool PageHasHeading(IReadOnlyList<TextRow> rows, int start)
    {
        var page = rows[start].Page;

        for (var index = start; index < rows.Count && rows[index].Page == page; index++)
        {
            if (InvoiceColumns.FromHeadingRows(rows, index) is not null)
            {
                return true;
            }
        }

        return false;
    }

    /// <summary>A row of totals, VAT analysis or payment summary ends the items.</summary>
    private static bool EndsItems(Cells cells)
    {
        var quantity = InvoiceAmounts.Quantity(cells.Text(ColumnKind.Quantity));
        if (quantity is not null)
        {
            return false;
        }

        if (InvoiceLabels.IsSummaryBoundary(cells.Row.Text))
        {
            return true;
        }

        var description = cells.Description;
        if (description.Length == 0)
        {
            return InvoiceLabels.StartsTotals(cells.Row.Text) && cells.Row.Words.Any(word => InvoiceAmounts.Money(word.Text) is not null);
        }

        if (IsTotalsLabel(description))
        {
            return true;
        }

        return !InvoiceLabels.IsCarriage(description) && !InvoiceLabels.IsDiscount(description)
            && cells.Row.Segments().Any(segment =>
                InvoiceLabels.StartsTotals(TextRow.TextOf(segment)) && InvoiceAmounts.LastMoney(segment) is not null);
    }

    /// <summary>Turns one table's rows into items, giving each line of wrapped text to the item it belongs to.</summary>
    private static void Finish(List<Cells> table, Result result)
    {
        var anchors = table.Where(cells => cells.IsItem && !InvoiceLabels.IsCarriedOver(cells.Row.Text)).ToList();

        if (anchors.Count > 0)
        {
            var bands = anchors.ToDictionary(anchor => anchor, anchor => new List<Cells> { anchor });
            var texts = table.Where(cells => !cells.IsItem && !cells.IsComment && IsWords(cells.Description)).ToList();

            // Descriptions that start above the first item's figures are centred on them; otherwise they hang below.
            var centred = texts.Any(text => text.Row.Page == anchors[0].Row.Page && text.Row.Y > anchors[0].Row.Y);
            var hasUnlabelledItem = anchors.Exists(anchor => anchor.Description.Length == 0);

            foreach (var text in texts)
            {
                var anchor = ChooseAnchor(text, anchors, bands, centred, hasUnlabelledItem);

                if (anchor is not null)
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

    private static Cells? ChooseAnchor(Cells text, List<Cells> anchors, Dictionary<Cells, List<Cells>> bands, bool centred, bool hasUnlabelledItem)
    {
        // A short SKU/product code sitting above the next item belongs to that item below, never the item above.
        if (IsSkuLine(text.Description) && BelowAnchor(text, anchors) is { } below)
        {
            var above = anchors.LastOrDefault(anchor => anchor.Row.Page == text.Row.Page && anchor.Row.Y > text.Row.Y);
            if (above is null || (text.Row.Y - below.Row.Y) <= (above.Row.Y - text.Row.Y))
            {
                return below;
            }
        }

        var nearest = centred || hasUnlabelledItem ? Nearest(text, anchors) : null;
        return centred || nearest is { Description.Length: 0 } ? nearest : Above(text, anchors, bands);
    }

    private static bool IsSkuLine(string description)
    {
        var trimmed = description.Trim();
        if (!SkuLinePattern().IsMatch(trimmed))
        {
            return false;
        }

        var prefix = trimmed.Split([' ', '-'], StringSplitOptions.RemoveEmptyEntries)[0];
        return prefix is not ("TRAY" or "PACK" or "BOX" or "BAG" or "POT" or "LOT" or "GRADE" or "SIZE");
    }

    private static Cells? BelowAnchor(Cells text, List<Cells> anchors) =>
        anchors
            .Where(anchor => anchor.Row.Page == text.Row.Page && text.Row.Y > anchor.Row.Y && text.Row.Y - anchor.Row.Y <= 2.5 * text.Row.Size)
            .OrderByDescending(anchor => anchor.Row.Y)
            .FirstOrDefault();

    private static bool IsWords(string description) =>
        description.Length > 0 && !InvoiceLabels.IsLongNumber(description) && !InvoiceLabels.IsCarriedOver(description) && !IsTotalsLabel(description);

    /// <summary>A short label such as "Net", "Sub-total" or "VAT" in the description column, but not carriage or a discount.</summary>
    private static bool IsTotalsLabel(string description) =>
        description.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length <= MostLabelWords
        && InvoiceLabels.StartsTotals(description)
        && !InvoiceLabels.IsCarriage(description)
        && !InvoiceLabels.IsDiscount(description);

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
            AddDiscount(anchor, description, First, band, result);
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
        var (vatText, vatAmount) = ReadVat(First(ColumnKind.Vat), First(ColumnKind.VatAmount));

        result.Lines.Add(new ReadLine(description, InvoiceAmounts.Quantity(First(ColumnKind.Quantity)), anchor.Money(ColumnKind.UnitPrice), anchor.Money(ColumnKind.Net))
        {
            PriceBare = anchor.Columns.Of(ColumnKind.UnitPrice)?.Bare == true,
            Discount = percent ?? (amountOff is null ? null : Math.Abs(amountOff.Value)),
            DiscountPercent = percent is not null,
            DiscountUnclear = percent is null && amountOff is not null && !discountText.Contains('£', StringComparison.Ordinal),
            VatText = vatText,
            VatAmount = vatAmount,
            IsCarriage = anchor.Columns.IsCharges || InvoiceLabels.IsCarriage(description),
        });
        band.ForEach(cells => result.Used.Add(cells.Row));
    }

    private static void AddDiscount(Cells anchor, string description, Func<ColumnKind, string> first, List<Cells> band, Result result)
    {
        // A discount with an amount is a credit, kept with its VAT code; one given only as a percentage isn't.
        var amount = anchor.Money(ColumnKind.Net) ?? anchor.Money(ColumnKind.UnitPrice);

        if (amount is { } off && off != 0)
        {
            var creditVat = InvoiceAmounts.Money(first(ColumnKind.VatAmount));
            result.Lines.Add(new ReadLine(description, null, null, -Math.Abs(off))
            {
                VatText = first(ColumnKind.Vat) is { Length: > 0 } code ? code : null,
                VatAmount = creditVat is null ? null : -Math.Abs(creditVat.Value),
            });
        }
        else
        {
            result.Discounts.Add(new InvoiceDiscount(null, InvoiceAmounts.Percent(anchor.Row.Text)));
        }

        band.ForEach(cells => result.Used.Add(cells.Row));
    }

    private static (string? VatText, decimal? VatAmount) ReadVat(string rawVat, string rawVatAmount)
    {
        var vatAmount = InvoiceAmounts.Money(rawVatAmount.Replace("£ ", "£", StringComparison.Ordinal));
        var vatText = rawVat.Length > 0 ? rawVat : null;

        // A column headed simply "Tax" or "VAT" can hold a currency amount (e.g. "£0.00" or "0.00 GBP") rather than a rate.
        if (vatAmount is null && vatText is not null && (vatText.Contains('£', StringComparison.Ordinal) || vatText.Contains("GBP", StringComparison.OrdinalIgnoreCase))
            && InvoiceAmounts.Money(vatText.Replace("£ ", "£", StringComparison.Ordinal), wholeAllowed: false) is { } inlineAmount)
        {
            return (null, inlineAmount);
        }

        return (vatText, vatAmount);
    }

    [GeneratedRegex(@"^[A-Z]{2,5}(?:[\s\-]?\d{1,6}[A-Z]?)$", RegexOptions.None, MatchTimeout)]
    private static partial Regex SkuLinePattern();
}
