namespace Hortiplanner.Api.Buying;

/// <summary>
/// The columns of an item table, found from its heading row, and the words of a row sorted into them by where they sit
/// across the page.
/// </summary>
internal sealed class InvoiceColumns
{
    private const int MostHeadings = 14;

    private InvoiceColumns(IReadOnlyList<InvoiceColumn> columns, bool isCharges)
    {
        Columns = columns;
        IsCharges = isCharges;
    }

    public IReadOnlyList<InvoiceColumn> Columns { get; }

    /// <summary>A table of charges, such as delivery, rather than goods.</summary>
    public bool IsCharges { get; }

    public InvoiceColumn? Of(ColumnKind kind) => Columns.FirstOrDefault(column => column.Kind == kind);

    /// <summary>The columns, when the row looks like an item table's headings: a description and some money.</summary>
    public static InvoiceColumns? FromHeadings(TextRow row)
    {
        if (row.Words.Any(word => InvoiceAmounts.Money(word.Text, wholeAllowed: false) is not null))
        {
            return null;
        }

        var headings = Phrases(row);

        if (headings.Count is < 2 or > MostHeadings)
        {
            return null;
        }

        var columns = Settle(headings.Select(heading => Classify(TextRow.TextOf(heading), heading[0].Left, heading[^1].Right)).ToList());
        var known = columns.Count(column => column.Kind != ColumnKind.Ignored);
        var hasMoney = columns.Any(column => column.Kind is ColumnKind.Net or ColumnKind.UnitPrice);

        if (!hasMoney || columns.All(column => column.Kind != ColumnKind.Description) || known < 2 || known < columns.Count - known)
        {
            return null;
        }

        var description = columns.First(column => column.Kind == ColumnKind.Description).Heading;
        return new InvoiceColumns(columns, InvoiceLabels.IsChargeHeading(description));
    }

    /// <summary>The words of a row sorted into these columns.</summary>
    public Dictionary<InvoiceColumn, List<TextWord>> Assign(TextRow row)
    {
        var cells = new Dictionary<InvoiceColumn, List<TextWord>>();
        InvoiceColumn? previous = null;
        TextWord? previousWord = null;

        foreach (var word in row.Words)
        {
            var column = Overlapping(word)
                ?? (previous?.Kind == ColumnKind.Description && previousWord is not null && word.Left - previousWord.Right < 0.6 * word.Size ? previous : null)
                ?? Below(word);

            if (!cells.TryGetValue(column, out var words))
            {
                cells[column] = words = [];
            }

            words.Add(word);
            previous = column;
            previousWord = word;
        }

        return cells;
    }

    /// <summary>The heading a word mostly sits under, when it does.</summary>
    private InvoiceColumn? Overlapping(TextWord word)
    {
        InvoiceColumn? best = null;
        var bestOverlap = 0.0;

        foreach (var column in Columns)
        {
            var overlap = Math.Min(word.Right, column.Right) - Math.Max(word.Left, column.Left);

            if (overlap > bestOverlap && (overlap >= 0.5 * word.Width || overlap >= 0.5 * column.Width))
            {
                best = column;
                bestOverlap = overlap;
            }
        }

        return best;
    }

    /// <summary>The column a word starts in, reading the space up to the next heading as part of each column.</summary>
    private InvoiceColumn Below(TextWord word) =>
        Columns.LastOrDefault(column => column.Left - 3 <= word.Left) ?? Columns[0];

    /// <summary>The headings of a row: words close together, such as "Unit Price" or "Tax %", make one heading.</summary>
    private static List<List<TextWord>> Phrases(TextRow row)
    {
        var phrases = new List<List<TextWord>>();

        foreach (var word in row.Words)
        {
            if (phrases.Count > 0 && word.Left - phrases[^1][^1].Right < Math.Max(3, 0.45 * word.Size))
            {
                phrases[^1].Add(word);
            }
            else
            {
                phrases.Add([word]);
            }
        }

        return phrases;
    }

    private static InvoiceColumn Classify(string heading, double left, double right)
    {
        var words = InvoiceLabels.HeadingWords(heading);
        bool Has(params string[] any) => any.Any(words.Contains);
        var percent = heading.Contains('%', StringComparison.Ordinal);
        var tax = Has("vat", "tax");

        var itemNumber = Has("no", "#") && Has("item", "product", "stock");
        var codeHeading = Has("code", "sku", "ref", "reference", "part", "cat") || itemNumber;
        var kind = tax switch
        {
            false when codeHeading => ColumnKind.Code,
            _ when Has("gross") => ColumnKind.Gross,
            true when Has("inc", "incl", "including") => ColumnKind.Gross,
            true when Has("ex", "excl", "excluding", "before", "net") => ColumnKind.Net,
            true when Has("total", "amount", "amt", "value", "£") => ColumnKind.VatAmount,
            true => ColumnKind.Vat,
            _ when Has("disc", "discount") || string.Equals(heading.Trim(), "%", StringComparison.Ordinal) => ColumnKind.Discount,
            _ when Has("each", "rate") || (Has("unit") && Has("price", "cost")) => ColumnKind.UnitPrice,
            _ when Has("total", "amount", "net", "value", "ext", "extension", "line", "goods") => ColumnKind.Net,
            _ when Has("qty", "quantity", "qnty", "quan", "qty.") => ColumnKind.Quantity,
            _ when Has("description", "item", "items", "product", "products", "details", "particulars", "article", "name", "variety", "plant", "plants", "charge", "charges", "service", "services") => ColumnKind.Description,
            _ when Has("price", "cost", "£") => ColumnKind.UnitPrice,
            _ => ColumnKind.Ignored,
        };

        return new InvoiceColumn(kind, heading, left, right, Bare: kind == ColumnKind.UnitPrice && !Has("each", "rate", "unit"), Percent: percent);
    }

    /// <summary>Where two headings claim the same thing, keeps the likelier one and sets the other aside.</summary>
    private static List<InvoiceColumn> Settle(List<InvoiceColumn> columns)
    {
        InvoiceColumn? Pick(ColumnKind kind, Func<InvoiceColumn, bool> preferred)
        {
            var claims = columns.Where(column => column.Kind == kind).ToList();
            return claims.FirstOrDefault(preferred) ?? claims.FirstOrDefault();
        }

        var net = Pick(ColumnKind.Net, column => InvoiceLabels.HeadingWords(column.Heading).Contains("net"));
        var description = Pick(ColumnKind.Description, column => InvoiceLabels.HeadingWords(column.Heading).Contains("description"));
        var price = Pick(ColumnKind.UnitPrice, column => !column.Bare);
        var kept = new HashSet<InvoiceColumn>([.. new[] { net, description, price }.OfType<InvoiceColumn>()]);

        return columns.Select(column => column.Kind switch
        {
            ColumnKind.Net when !kept.Contains(column) => column with { Kind = ColumnKind.Gross },
            ColumnKind.Description when !kept.Contains(column) => column with { Kind = ColumnKind.Code },
            ColumnKind.UnitPrice when !kept.Contains(column) => column with { Kind = ColumnKind.Ignored },
            ColumnKind.Quantity or ColumnKind.Vat or ColumnKind.VatAmount or ColumnKind.Discount
                when columns.First(other => other.Kind == column.Kind) != column => column with { Kind = ColumnKind.Ignored },
            _ => column,
        }).ToList();
    }
}
