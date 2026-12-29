using System.Globalization;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Reads the invoice's reference, its date and who it's from, by their labels: a value beside its label, or on the line
/// below it, as in "Invoice No: 1234" or "SALES ORDER #:" over "ABC#1333".
/// </summary>
internal static partial class InvoiceHeaderReader
{
    private const int MatchTimeout = TextPattern.TimeLimit;
    private const int RowsBelow = 3;
    private const int NoLabel = 4;

    private static readonly string[] DateFormats =
        ["dd/MM/yyyy", "d/M/yyyy", "dd-MM-yyyy", "d-M-yyyy", "dd.MM.yyyy", "d.M.yyyy", "yyyy-MM-dd", "dd/MM/yy", "d/M/yy", "d MMMM yyyy", "d MMM yyyy", "dd MMMM yyyy", "dd MMM yyyy", "d MMM yy", "dd MMM yy", "d MMMM yy", "dd MMMM yy", "yyyy MMM dd", "yyyy MMM d", "yyyy MMMM dd", "yyyy MMMM d"];

    public static string? Reference(IReadOnlyList<TextRow> rows)
    {
        foreach (var (label, allowBeside) in new[]
        {
            (InvoiceNumberPattern(), true),
            (NumberColumnPattern(), false),
            (InvoiceTitlePattern(), false),
            (OrderNumberPattern(), true),
        })
        {
            if (Labelled(rows, label, ReferenceValuePattern(), allowBeside) is { } value)
            {
                return value.TrimEnd('.', ',', ':', ';');
            }
        }

        // An older layout: "Invoice" then "No. 0001" on the line below, as the nursery's own invoices print it.
        var text = WithoutDates(string.Join('\n', rows.Select(row => row.Text)));
        return OldReferencePattern().Match(text) is { Success: true } reference ? reference.Groups["reference"].Value : null;
    }

    /// <summary>The invoice's date by its label: the invoice date or tax point first, never the date it's due.</summary>
    public static DateOnly? Date(IReadOnlyList<TextRow> rows)
    {
        (int Rank, DateOnly? Date) best = (int.MaxValue, null);

        for (var index = 0; index < rows.Count; index++)
        {
            var segments = rows[index].Segments();

            for (var at = 0; at < segments.Count; at++)
            {
                var segment = segments[at];
                var text = TextRow.TextOf(segment);

                foreach (Match match in DatePattern().Matches(text))
                {
                    if (!DateOnly.TryParseExact(match.Value, DateFormats, CultureInfo.GetCultureInfo("en-GB"), DateTimeStyles.None, out var date))
                    {
                        continue;
                    }

                    // The label is before the date: in its own words, or in the words to its left on the same line,
                    // however far apart, or else just above it.
                    var label = text[..match.Index].Trim();
                    var beside = at > 0 ? Rank(TextRow.TextOf(segments[at - 1])) : NoLabel;
                    var rank = label.Length > 0 ? Rank(label) : beside < NoLabel ? beside : Rank(Above(rows, index, segment));
                    var trailing = text[(match.Index + match.Length)..];

                    // Forwarded email headers carry a time ("at 14:00" or "GMT"); prefer the original order/invoice
                    // date, or the innermost Sent: date over a forwarding wrapper's Date: header.
                    var isEmailTimestamp = EmailTimePattern().IsMatch(trailing);
                    if (isEmailTimestamp && rank == 2)
                    {
                        rank = EmailSentLabelPattern().IsMatch(label) ? 3 : 5;
                    }
                    else if (EmailSentLabelPattern().IsMatch(label))
                    {
                        rank = 3;
                    }

                    // For forwarded Sent: dates (rank 3), prefer the innermost (latest in document) message.
                    if (rank < best.Rank || (rank == 3 && best.Rank == 3))
                    {
                        best = (rank, date);
                    }
                }
            }
        }

        return best.Date;
    }

    /// <summary>How sure a label makes us that the date is the invoice's own: lower is surer, and a due date never counts.</summary>
    private static int Rank(string label) =>
        DueLabelPattern().IsMatch(label) ? int.MaxValue
        : InvoiceDateLabelPattern().IsMatch(label) ? 1
        : OrderDateLabelPattern().IsMatch(label) || PlainDateLabelPattern().IsMatch(label) ? 2
        : OtherDateLabelPattern().IsMatch(label) ? 3
        : NoLabel;

    /// <summary>The text just above a segment, where a label sits over its value.</summary>
    private static string Above(IReadOnlyList<TextRow> rows, int index, IReadOnlyList<TextWord> segment)
    {
        if (index == 0 || rows[index - 1].Page != rows[index].Page || rows[index - 1].Y - rows[index].Y > 2.5 * rows[index].Size)
        {
            return string.Empty;
        }

        return TextRow.TextOf(rows[index - 1].Words.Where(word => word.Right >= segment[0].Left - 5 && word.Left <= segment[^1].Right + 5));
    }

    /// <summary>The value for a label: after it on the same line, beside it (even with slight Y-offset), or just below it.</summary>
    internal static string? Labelled(IReadOnlyList<TextRow> rows, Regex label, Regex value, bool allowBeside = true)
    {
        for (var index = 0; index < rows.Count; index++)
        {
            foreach (var segment in rows[index].Segments())
            {
                var text = TextRow.TextOf(segment);

                if (label.Match(text) is not { Success: true } found)
                {
                    continue;
                }

                if (value.Match(WithoutDates(text[(found.Index + found.Length)..])) is { Success: true } after)
                {
                    return after.Value;
                }

                if (allowBeside && Beside(rows, index, segment, value) is { } beside)
                {
                    return beside;
                }

                if (Below(rows, index, segment, value) is { } below)
                {
                    return below;
                }
            }
        }

        return null;
    }

    /// <summary>A value sitting to the right of a label on the same row or slightly offset vertically.</summary>
    private static string? Beside(IReadOnlyList<TextRow> rows, int index, IReadOnlyList<TextWord> segment, Regex value)
    {
        var row = rows[index];
        var labelRight = segment[^1].Right;
        var candidates = new List<TextRow> { row };

        if (index > 0 && rows[index - 1].Page == row.Page && Math.Abs(rows[index - 1].Y - row.Y) <= 0.6 * Math.Max(row.Size, rows[index - 1].Size))
        {
            candidates.Add(rows[index - 1]);
        }

        if (index + 1 < rows.Count && rows[index + 1].Page == row.Page && Math.Abs(rows[index + 1].Y - row.Y) <= 0.6 * Math.Max(row.Size, rows[index + 1].Size))
        {
            candidates.Add(rows[index + 1]);
        }

        foreach (var candidate in candidates)
        {
            var words = candidate.Words.Where(word => word.Left >= labelRight - 2 && word.Left - labelRight <= 160).ToList();
            if (words.Count == 0)
            {
                continue;
            }

            var piece = TextRow.TextOf(words);
            if (!StreetAddressPattern().IsMatch(piece) && value.Match(WithoutDates(piece)) is { Success: true } found)
            {
                return found.Value;
            }
        }

        return null;
    }

    private static string? Below(IReadOnlyList<TextRow> rows, int index, IReadOnlyList<TextWord> segment, Regex value)
    {
        var row = rows[index];

        foreach (var next in rows.Skip(index + 1).Take(RowsBelow).Where(next => next.Page == row.Page && row.Y - next.Y <= 4 * row.Size))
        {
            var words = next.Words.Where(word => word.Right >= segment[0].Left - 5 && word.Left <= segment[^1].Right + 5).ToList();
            if (words.Count == 0)
            {
                continue;
            }

            var lineText = TextRow.TextOf(words);
            var fullSegment = next.Segments().FirstOrDefault(seg => seg.Any(words.Contains));
            var fullText = fullSegment is null ? lineText : TextRow.TextOf(fullSegment);

            if (StreetAddressPattern().IsMatch(fullText))
            {
                continue;
            }

            if (value.Match(WithoutDates(lineText)) is { Success: true } found)
            {
                return found.Value;
            }
        }

        return null;
    }

    /// <summary>The text with its dates blanked out, so no part of a date is taken as a reference.</summary>
    private static string WithoutDates(string text) => DatePattern().Replace(text, " ");

    [GeneratedRegex(@"^(?:(?:tax|sales|vat)\s+)?invoice\s*(?:no\.?|number|num\.?|id|#|ref(?:erence)?)\s*[:#.]?", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex InvoiceNumberPattern();

    [GeneratedRegex(@"^number\s*[:.]?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NumberColumnPattern();

    [GeneratedRegex(@"^(?:(?:tax|sales|vat)\s+)?invoice\s*:?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex InvoiceTitlePattern();

    [GeneratedRegex(@"^(?:(?:sales|your|our)\s+)?order\s*(?:no\.?|number|num\.?|id|#|ref(?:erence)?)\s*[:#.]?", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex OrderNumberPattern();

    [GeneratedRegex(@"(?<![\w#/.\-])(?!\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b)(?=[A-Z0-9/#\-.]{3,})[A-Z0-9][A-Z0-9/#\-.]*\d[A-Z0-9/#\-.]*", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex ReferenceValuePattern();

    [GeneratedRegex(@"(?:invoice|inv)\s*(?:no\.?|number|#|ref)?\s*[:#]?\s*(?<reference>[A-Z0-9][A-Z0-9/\-]*\d[A-Z0-9/\-]*)", RegexOptions.IgnoreCase | RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex OldReferencePattern();

    [GeneratedRegex(@"\b(?:\d{1,2}/\d{1,2}/\d{4}|\d{1,2}-\d{1,2}-\d{4}|\d{1,2}\.\d{1,2}\.\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}/\d{1,2}/\d{2}(?!\d)|\d{1,2} (?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?) \d{2}(?:\d{2})?(?!\d)|\d{4} (?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?) \d{1,2})\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex DatePattern();

    [GeneratedRegex(@"\b(?:due|by|until|expires?|payable|pay)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex DueLabelPattern();

    [GeneratedRegex(@"(?:invoice|tax\s*point|supply|invoice\s*/\s*tax|issue)\s*(?:date)?\s*[:.]?$|^date\s+(?:of\s+issue|issued)\s*[:.]?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex InvoiceDateLabelPattern();

    [GeneratedRegex(@"order\s*date\s*[:.]?$|^date\s+(?:ordered|of\s+order)\s*[:.]?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex OrderDateLabelPattern();

    [GeneratedRegex(@"^date\s*[:.]?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex PlainDateLabelPattern();

    [GeneratedRegex(@"\bdate\s*[:.]?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex OtherDateLabelPattern();

    [GeneratedRegex(@"^\d{1,4}\s+[A-Za-z][\w'\- ]*\b(?:street|st|road|rd|lane|ln|drive|dr|avenue|ave|close|way|court|place|park|row|gardens|terrace)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex StreetAddressPattern();

    [GeneratedRegex(@"^sent\s*:", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex EmailSentLabelPattern();

    [GeneratedRegex(@"\b(?:at\s+\d{1,2}:\d{2}|GMT|UTC)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex EmailTimePattern();
}
