using System.Globalization;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Buying;

/// <summary>Reads amounts of money, quantities and percentages as invoices print them.</summary>
internal static partial class InvoiceAmounts
{
    private const int MatchTimeout = TextPattern.TimeLimit;

    /// <summary>No invoice line or total comes near ten million pounds: anything bigger is a misreading, and refused.</summary>
    private const decimal Largest = 10_000_000m;

    /// <summary>
    /// An amount of money in a cell, such as "£1,234.56", "1.07", "-£12.50", "(12.50)", "12.50 CR" or "68.6000". Whole
    /// numbers count only when <paramref name="wholeAllowed"/>, so a registration number in the totals isn't taken as
    /// money. Up to four decimal places are accepted; when <paramref name="round"/> is true, amounts beyond pence are
    /// rounded cleanly to two decimal places. Amounts of ten million pounds or more are refused.
    /// </summary>
    public static decimal? Money(string? text, bool wholeAllowed = true, int places = 4, bool round = true)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        var cleaned = text.Replace("GBP", string.Empty, StringComparison.OrdinalIgnoreCase).Replace(" ", string.Empty, StringComparison.Ordinal);

        if (MoneyPattern().Match(cleaned) is not { Success: true } match || (!wholeAllowed && !match.Groups["number"].Value.Contains('.', StringComparison.Ordinal)))
        {
            return null;
        }

        var number = match.Groups["number"].Value;
        var point = number.IndexOf('.', StringComparison.Ordinal);

        if (point >= 0 && number.Length - point - 1 > places)
        {
            return null;
        }

        var value = decimal.Parse(number.Replace(",", string.Empty, StringComparison.Ordinal), NumberStyles.Number, CultureInfo.InvariantCulture);

        if (value >= Largest)
        {
            return null;
        }

        var negative = match.Groups["minus"].Success || match.Groups["bracket"].Success || match.Groups["credit"].Success;
        var signed = negative ? -value : value;
        var rounded = Penny(signed);
        return round || rounded == signed ? rounded : signed;
    }

    /// <summary>The last amount of money in a row of words, with pence, and where it is.</summary>
    public static (decimal Amount, int Index, bool HasMinus)? LastMoney(IReadOnlyList<TextWord> words)
    {
        for (var index = words.Count - 1; index >= 0; index--)
        {
            // The £ sign and minus can each be a separate word, as in "- £ 12.50".
            var start = index;

            while (start > 0 && index - start < 2 && words[start - 1].Text is "-" or "£" or "-£")
            {
                start--;
            }

            var text = TextRow.TextOf(words.Skip(start).Take(index - start + 1));

            if (Money(text, wholeAllowed: false) is { } amount)
            {
                return (amount, start, text.Contains('-', StringComparison.Ordinal));
            }
        }

        return null;
    }

    /// <summary>A price for one, which can be in fractions of a penny, such as "0.625".</summary>
    public static decimal? Price(string? text) => Money(text, places: 4, round: false);

    /// <summary>A quantity, such as "24", "20.00" or "1,000".</summary>
    public static decimal? Quantity(string? text)
    {
        if (string.IsNullOrWhiteSpace(text) || QuantityPattern().Match(text) is not { Success: true } match)
        {
            return null;
        }

        var value = decimal.Parse(match.Groups["number"].Value.Replace(",", string.Empty, StringComparison.Ordinal), NumberStyles.Number, CultureInfo.InvariantCulture);
        return value is > 0 and < 1_000_000 ? Tidy(value) : null;
    }

    /// <summary>A percentage written with a sign, such as "10%" or "12.5 %".</summary>
    public static decimal? Percent(string? text) =>
        text is not null && PercentPattern().Match(text) is { Success: true } match
            ? decimal.Parse(match.Groups["number"].Value, NumberStyles.Number, CultureInfo.InvariantCulture)
            : null;

    /// <summary>A plain number, such as "20" or "17.50".</summary>
    public static decimal? Number(string? text) =>
        text is not null && decimal.TryParse(text.Trim().TrimEnd('%'), NumberStyles.Number, CultureInfo.InvariantCulture, out var value) ? value : null;

    /// <summary>Drops trailing zeros, so 20.00 reads as 20.</summary>
    public static decimal Tidy(decimal value) => value / 1.000000000000000000000000000000000m;

    /// <summary>Rounded to the penny, halves up, as invoices round.</summary>
    public static decimal Penny(decimal value) => Math.Round(value, 2, MidpointRounding.AwayFromZero);

    public static bool Near(decimal first, decimal second) => Math.Abs(first - second) <= 0.01m;

    [GeneratedRegex(@"^(?<bracket>\()?(?<minus>-)?£?(?:(?<minus>-)£?)?(?<number>\d{1,3}(?:,\d{3}){1,7}(?:\.\d{1,4})?|\d{1,24}(?:\.\d{1,4})?)\)?(?:(?<credit>-|CR))?$", RegexOptions.ExplicitCapture | RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex MoneyPattern();

    [GeneratedRegex(@"^\s*(?<number>\d{1,3}(?:,\d{3}){1,3}(?:\.\d{1,4})?|\d{1,12}(?:\.\d{1,4})?)(?:\s+\d+(?:\.\d+)?\s*(?:lt|ltr|l|kg|g|ml|pk|pkt|pks|pkts|pack|packs)|\s*(?:x|off|ea|each|lt|ltr|l|kg|g|ml|pk|pkt|pks|pkts|pack|packs))?\s*$", RegexOptions.ExplicitCapture | RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex QuantityPattern();

    [GeneratedRegex(@"(?<number>\d{1,3}(?:\.\d+)?)\s*%", RegexOptions.ExplicitCapture, MatchTimeout)]
    private static partial Regex PercentPattern();
}
