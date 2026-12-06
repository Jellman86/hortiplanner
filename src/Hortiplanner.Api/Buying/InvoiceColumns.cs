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

    /// <summary>The columns, when one to three consecutive rows form an item table's headings.</summary>
    public static (InvoiceColumns Columns, int RowCount)? FromHeadingRows(IReadOnlyList<TextRow> rows, int start)
    {
        for (var count = Math.Min(3, rows.Count - start); count >= 2; count--)
        {
            var span = rows.Skip(start).Take(count).ToList();
            if (!CanCombineHeadingRows(span))
            {
                continue;
            }

            if (FromCombinedRows(span) is not { } merged)
            {
                continue;
            }

            // Both the first and last row must contribute: don't swallow an unrelated title above or item text below.
            var withoutFirst = count == 2 ? FromHeadings(span[1]) : FromCombinedRows(span.Skip(1).ToList());
            var withoutLast = count == 2 ? FromHeadings(span[0]) : FromCombinedRows(span.Take(count - 1).ToList());

            if (ImprovesHeadings(merged, withoutFirst) && ImprovesHeadings(merged, withoutLast))
            {
                return (merged, count);
            }
        }

        return FromHeadings(rows[start]) is { } single ? (single, 1) : null;
    }

    /// <summary>The columns, when the row looks like an item table's headings: a description and some money.</summary>
    public static InvoiceColumns? FromHeadings(TextRow row)
    {
        if (InvoiceLabels.IsPaymentTableHeading(row.Text) || row.Words.Any(word => InvoiceAmounts.Money(word.Text, wholeAllowed: false) is not null))
        {
            return null;
        }

        var headings = Phrases(row);
        return BuildColumns(headings.Select(heading => (TextRow.TextOf(heading), heading[0].Left, heading[^1].Right)).ToList());
    }

    /// <summary>The words of a row sorted into these columns.</summary>
    public Dictionary<InvoiceColumn, List<TextWord>> Assign(TextRow row)
    {
        var cells = new Dictionary<InvoiceColumn, List<TextWord>>();
        var positioned = EffectiveWords(row);
        InvoiceColumn? previous = null;
        TextWord? previousWord = null;

        for (var index = 0; index < row.Words.Count; index++)
        {
            var original = row.Words[index];
            var word = positioned[index];
            var column = Overlapping(word)
                ?? (previous?.Kind == ColumnKind.Description && previousWord is not null && word.Left - previousWord.Right < 0.6 * word.Size ? previous : null)
                ?? Below(word);

            if (!cells.TryGetValue(column, out var words))
            {
                cells[column] = words = [];
            }

            words.Add(original);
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
    internal static List<List<TextWord>> Phrases(TextRow row)
    {
        var words = EffectiveWords(row);
        var phrases = new List<List<TextWord>>();

        foreach (var word in words)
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

    private static InvoiceColumns? BuildColumns(List<(string Heading, double Left, double Right)> headings)
    {
        if (headings.Count is < 2 or > MostHeadings)
        {
            return null;
        }

        var clamped = ClampBounds(headings);
        var columns = Settle(clamped.Select(heading => Classify(heading.Heading, heading.Left, heading.Right)).ToList());
        var known = columns.Count(column => column.Kind != ColumnKind.Ignored);
        var hasMoney = columns.Any(column => column.Kind is ColumnKind.Net or ColumnKind.UnitPrice);

        if (!hasMoney || columns.All(column => column.Kind != ColumnKind.Description) || known < 2 || (known < 4 && known < columns.Count - known))
        {
            return null;
        }

        var description = columns.First(column => column.Kind == ColumnKind.Description).Heading;
        return new InvoiceColumns(columns, InvoiceLabels.IsChargeHeading(description));
    }

    private static List<(string Heading, double Left, double Right)> ClampBounds(List<(string Heading, double Left, double Right)> headings)
    {
        var result = new List<(string Heading, double Left, double Right)>(headings.Count);

        for (var index = 0; index < headings.Count; index++)
        {
            var current = headings[index];
            var right = index + 1 < headings.Count
                ? Math.Min(current.Right, Math.Max(current.Left + 1, headings[index + 1].Left - 1))
                : current.Right;
            result.Add((current.Heading, current.Left, right));
        }

        return result;
    }

    private static bool CanCombineHeadingRows(List<TextRow> span)
    {
        if (span.Any(row => InvoiceLabels.IsPaymentTableHeading(row.Text)
            || row.Words.Any(word => InvoiceAmounts.Money(word.Text, wholeAllowed: false) is not null || InvoiceAmounts.Quantity(word.Text) is not null)))
        {
            return false;
        }

        for (var index = 1; index < span.Count; index++)
        {
            var prev = span[index - 1];
            var next = span[index];
            if (next.Page != prev.Page || prev.Y < next.Y || prev.Y - next.Y > 2.2 * Math.Max(prev.Size, next.Size))
            {
                return false;
            }
        }

        return true;
    }

    private sealed class HeadingCluster
    {
        public List<(int RowIndex, string Text)> Parts { get; } = [];
        public double Left { get; set; }
        public double Right { get; set; }
    }

    private static InvoiceColumns? FromCombinedRows(List<TextRow> span)
    {
        var clusters = new List<HeadingCluster>();

        for (var rowIndex = 0; rowIndex < span.Count; rowIndex++)
        {
            foreach (var phrase in Phrases(span[rowIndex]))
            {
                var left = phrase[0].Left;
                var right = phrase[^1].Right;
                var text = TextRow.TextOf(phrase);
                var best = clusters
                    .Where(cluster => !cluster.Parts.Exists(part => part.RowIndex == rowIndex))
                    .Select(cluster => (Cluster: cluster, Overlap: Math.Min(right, cluster.Right) - Math.Max(left, cluster.Left)))
                    .Where(pair => pair.Overlap > 0)
                    .OrderByDescending(pair => pair.Overlap)
                    .FirstOrDefault().Cluster;

                if (best is not null)
                {
                    best.Parts.Add((rowIndex, text));
                    best.Left = Math.Min(best.Left, left);
                    best.Right = Math.Max(best.Right, right);
                }
                else
                {
                    var cluster = new HeadingCluster { Left = left, Right = right };
                    cluster.Parts.Add((rowIndex, text));
                    clusters.Add(cluster);
                }
            }
        }

        var combined = clusters
            .OrderBy(cluster => cluster.Left)
            .Select(cluster => (JoinWrappedHeading(cluster.Parts), cluster.Left, cluster.Right))
            .ToList();
        return BuildColumns(combined);
    }

    private static string JoinWrappedHeading(List<(int RowIndex, string Text)> parts)
    {
        var ordered = parts.OrderBy(part => part.RowIndex).Select(part => part.Text.Trim()).ToList();
        var text = ordered[0];

        for (var index = 1; index < ordered.Count; index++)
        {
            var piece = ordered[index];
            var midWordWrap = piece.Length is 1 or 2 && piece.All(char.IsLower) && text.Length > 0 && char.IsLetter(text[^1]);
            text = midWordWrap ? text + piece : $"{text} {piece}";
        }

        return text;
    }

    private static bool ImprovesHeadings(InvoiceColumns merged, InvoiceColumns? partial)
    {
        if (partial is null)
        {
            return true;
        }

        var mergedKnown = merged.Columns.Count(column => column.Kind != ColumnKind.Ignored);
        var partialKnown = partial.Columns.Count(column => column.Kind != ColumnKind.Ignored);
        if (mergedKnown > partialKnown)
        {
            return true;
        }

        var mergedKinds = merged.Columns.Where(column => column.Kind != ColumnKind.Ignored).Select(column => column.Kind).ToHashSet();
        var partialKinds = partial.Columns.Where(column => column.Kind != ColumnKind.Ignored).Select(column => column.Kind).ToHashSet();
        if (mergedKinds.Count > partialKinds.Count)
        {
            return true;
        }

        var mergedExplicit = merged.Columns.Count(column => (column.Kind == ColumnKind.UnitPrice && !column.Bare) || (column.Kind == ColumnKind.Discount && column.Percent) || column.Kind == ColumnKind.VatAmount);
        var partialExplicit = partial.Columns.Count(column => (column.Kind == ColumnKind.UnitPrice && !column.Bare) || (column.Kind == ColumnKind.Discount && column.Percent) || column.Kind == ColumnKind.VatAmount);
        return mergedExplicit > partialExplicit;
    }

    /// <summary>When PDF font metrics report inflated glyph boxes that overlap the next word, trims overlapping edges.</summary>
    private static IReadOnlyList<TextWord> EffectiveWords(TextRow row)
    {
        var hasSignificantOverlap = false;

        for (var index = 1; index < row.Words.Count; index++)
        {
            if (row.Words[index].Left < row.Words[index - 1].Right - 2.0)
            {
                hasSignificantOverlap = true;
                break;
            }
        }

        if (!hasSignificantOverlap)
        {
            return row.Words;
        }

        var adjusted = new List<TextWord>(row.Words.Count);

        for (var index = 0; index < row.Words.Count; index++)
        {
            var word = row.Words[index];
            var overlapsNext = index + 1 < row.Words.Count && row.Words[index + 1].Left < word.Right - 0.5;
            var estimatedRight = word.Left + EstimateWidth(word);
            var inflated = word.Right - word.Left > (estimatedRight - word.Left) * 1.5;

            if (!overlapsNext && !inflated)
            {
                adjusted.Add(word);
                continue;
            }

            var right = Math.Min(word.Right, estimatedRight);
            if (index + 1 < row.Words.Count && row.Words[index + 1].Left > word.Left)
            {
                right = Math.Min(right, row.Words[index + 1].Left);
            }

            adjusted.Add(word with { Right = Math.Max(word.Left + 1, right) });
        }

        return adjusted;
    }

    private static double EstimateWidth(TextWord word)
    {
        var units = 0.0;

        foreach (var ch in word.Text)
        {
            units += ch switch
            {
                'i' or 'l' or 'I' or '1' or '.' or ',' or '\'' or '!' or '|' or ':' or ';' or 't' or 'f' or 'r' or 'j' => 0.32,
                'W' or 'M' or 'm' or 'w' or '%' or '£' => 0.72,
                >= 'A' and <= 'Z' => 0.62,
                _ => 0.50,
            };
        }

        return units * word.Size;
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
            true when Has("ex", "excl", "excluding", "before", "net", "nett") => ColumnKind.Net,
            true when Has("total", "amount", "amt", "value", "line", "£") => ColumnKind.VatAmount,
            true => ColumnKind.Vat,
            _ when string.Equals(heading.Trim(), "*", StringComparison.Ordinal) => ColumnKind.Vat,
            _ when Has("structure") => ColumnKind.Ignored,
            _ when Has("unit") && Has("price", "cost", "net", "nett", "disc", "discount") && !Has("total", "amount", "value") => ColumnKind.UnitPrice,
            _ when Has("disc", "discount") || string.Equals(heading.Trim(), "%", StringComparison.Ordinal) => ColumnKind.Discount,
            _ when Has("each", "rate") => ColumnKind.UnitPrice,
            _ when Has("total", "amount", "net", "nett", "value", "ext", "extension", "line", "goods") => ColumnKind.Net,
            _ when Has("qty", "quantity", "qnty", "quan", "qty.") => ColumnKind.Quantity,
            _ when Has("description", "item", "items", "product", "products", "details", "particulars", "article", "name", "variety", "plant", "plants", "charge", "charges", "service", "services", "delivery", "carriage", "postage", "shipping") => ColumnKind.Description,
            _ when Has("price", "cost", "£") => ColumnKind.UnitPrice,
            _ => ColumnKind.Ignored,
        };

        return new InvoiceColumn(kind, heading, left, right, Bare: kind == ColumnKind.UnitPrice && !Has("each", "rate", "unit"), Percent: percent);
    }

    /// <summary>Where two headings claim the same thing, keeps the likelier one and sets the other aside.</summary>
    private static List<InvoiceColumn> Settle(List<InvoiceColumn> columns)
    {
        InvoiceColumn? Pick(ColumnKind kind, params Func<InvoiceColumn, bool>[] preferences)
        {
            var claims = columns.Where(column => column.Kind == kind).ToList();

            foreach (var preferred in preferences)
            {
                if (claims.FirstOrDefault(preferred) is { } match)
                {
                    return match;
                }
            }

            return claims.FirstOrDefault();
        }

        static bool HasNetWord(InvoiceColumn column)
        {
            var words = InvoiceLabels.HeadingWords(column.Heading);
            return words.Contains("net") || words.Contains("nett");
        }

        static bool HasNetTotalWord(InvoiceColumn column)
        {
            var words = InvoiceLabels.HeadingWords(column.Heading);
            return HasNetWord(column) && (words.Contains("total") || words.Contains("value") || words.Contains("amount"));
        }

        var net = Pick(ColumnKind.Net, HasNetTotalWord, HasNetWord);
        var description = Pick(ColumnKind.Description, column => InvoiceLabels.HeadingWords(column.Heading).Contains("description"));
        var price = Pick(ColumnKind.UnitPrice, column => !column.Bare && !InvoiceLabels.HeadingWords(column.Heading).Contains("disc"), column => !column.Bare);
        var vatRate = Pick(ColumnKind.Vat, column => column.Percent || InvoiceLabels.HeadingWords(column.Heading).Contains("rate"));
        var vatAmount = Pick(ColumnKind.VatAmount, _ => true)
            ?? columns.FirstOrDefault(column => column.Kind == ColumnKind.Vat && column != vatRate && !column.Percent);
        var kept = new HashSet<InvoiceColumn>([.. new[] { net, description, price, vatRate, vatAmount }.OfType<InvoiceColumn>()]);

        return columns.Select(column => column.Kind switch
        {
            ColumnKind.Net when !kept.Contains(column) => column with { Kind = ColumnKind.Gross },
            ColumnKind.Description when !kept.Contains(column) => column with { Kind = ColumnKind.Code },
            ColumnKind.UnitPrice when !kept.Contains(column) => column with { Kind = ColumnKind.Ignored },
            ColumnKind.Vat when column == vatAmount => column with { Kind = ColumnKind.VatAmount },
            ColumnKind.Vat when column != vatRate => column with { Kind = ColumnKind.Ignored },
            ColumnKind.Quantity or ColumnKind.VatAmount or ColumnKind.Discount
                when columns.First(other => other.Kind == column.Kind) != column => column with { Kind = ColumnKind.Ignored },
            _ => column,
        }).ToList();
    }
}
