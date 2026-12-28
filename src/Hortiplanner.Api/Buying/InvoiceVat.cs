using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Works out VAT as suppliers do: on each rate's total, rounded to the penny, as Hortiplanner's purchase form does, or
/// rounded line by line. Also reads VAT codes such as "S", "T0" or "20%" as a band.
/// </summary>
internal static partial class InvoiceVat
{
    private const int MatchTimeout = TextPattern.TimeLimit;
    public const string Standard = "Standard";
    public const string Reduced = "Reduced";
    public const string Zero = "Zero";
    public const string ByTotal = "Total";
    public const string ByLine = "PerLine";

    private static readonly HashSet<string> StandardCodes = new(["S", "SR", "STD", "STANDARD", "T1", "V", "VAT", "GB01"], StringComparer.Ordinal);
    private static readonly HashSet<string> ReducedCodes = new(["R", "RR", "RED", "REDUCED", "T5", "L", "LOWER"], StringComparer.Ordinal);
    private static readonly HashSet<string> ZeroCodes = new(["Z", "ZR", "ZERO", "E", "EX", "EXEMPT", "EXE", "T0", "T2", "T9", "O", "OS", "N", "N/A", "NA", "NIL", "NONE", "NV", "-", "GB00", "GB02"], StringComparer.Ordinal);

    /// <summary>The band a VAT column's code or rate stands for, or null when it can't be told.</summary>
    public static string? BandOf(string? text, VatPercentages rates)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        var code = text.Trim().TrimEnd('.').ToUpperInvariant();

        if (StandardCodes.Contains(code))
        {
            return Standard;
        }

        if (ReducedCodes.Contains(code))
        {
            return Reduced;
        }

        if (ZeroCodes.Contains(code))
        {
            return Zero;
        }

        if (string.Equals(code, "1", StringComparison.Ordinal) && rates.Standard != 1 && rates.Reduced != 1)
        {
            return Standard;
        }

        return InvoiceAmounts.Number(code) is { } percent ? BandOfPercent(percent, rates) : null;
    }

    public static string? BandOfPercent(decimal percent, VatPercentages rates) =>
        percent == 0 ? Zero
        : percent == rates.Standard ? Standard
        : percent == rates.Reduced ? Reduced
        : null;

    /// <summary>The band whose rate gives the VAT printed on the line, to the penny.</summary>
    public static string? BandOfAmount(decimal net, decimal vat, VatPercentages rates) =>
        new[] { Standard, Reduced, Zero }.FirstOrDefault(band => InvoiceAmounts.Near(InvoiceAmounts.Penny(net * rates.Of(band) / 100), vat));

    /// <summary>The VAT on lines at the given bands, rounded either way. Printed VAT on a line is taken as it is.</summary>
    public static decimal Worked(IReadOnlyList<WorkLine> lines, IReadOnlyList<string> bands, string rounding, VatPercentages rates)
    {
        var printed = lines.Sum(line => line.PrintedVat ?? 0);
        var unprinted = lines.Select((line, index) => (line, Rate: rates.Of(bands[index]))).Where(pair => pair.line.PrintedVat is null).ToList();

        return printed + (string.Equals(rounding, ByLine, StringComparison.Ordinal)
            ? unprinted.Sum(pair => InvoiceAmounts.Penny(pair.line.Net * pair.Rate / 100))
            : unprinted.GroupBy(pair => pair.Rate).Sum(group => InvoiceAmounts.Penny(group.Sum(pair => pair.line.Net) * group.Key / 100)));
    }

    /// <summary>
    /// Chooses each line's band, and the way the VAT was rounded, so that the VAT adds up to the invoice's. Bands the
    /// invoice shows are kept; otherwise the likeliest are tried in turn: goods at nought with delivery at the standard
    /// rate, as seeds are; everything at the standard rate; nothing; then goods at the reduced rate.
    /// </summary>
    public static (IReadOnlyList<string> Bands, string? Rounding) Choose(IReadOnlyList<WorkLine> lines, decimal vat, VatPercentages rates)
    {
        var shown = lines.Any(line => line.PrintedBand is not null);
        (string? Goods, string Carriage)[] candidates = shown
            ? [(null, Standard), (null, Zero)]
            : [(Zero, Standard), (Standard, Standard), (Zero, Zero), (Reduced, Standard)];
        var roundings = lines.Any(line => line.PrintedVat is not null) ? new[] { ByLine, ByTotal } : [ByTotal, ByLine];

        foreach (var (goods, carriage) in candidates)
        {
            var bands = lines.Select(line => line.PrintedBand ?? (line.IsCarriage ? carriage : goods ?? Standard)).ToList();

            foreach (var rounding in roundings)
            {
                if (Worked(lines, bands, rounding, rates) == vat)
                {
                    return (bands, rounding);
                }
            }
        }

        // When every line carries a printed VAT code, allow a single-penny rounding difference across the invoice.
        if (shown)
        {
            foreach (var (_, carriage) in candidates)
            {
                var bands = lines.Select(line => line.PrintedBand ?? (line.IsCarriage ? carriage : Standard)).ToList();

                foreach (var rounding in roundings)
                {
                    if (InvoiceAmounts.Near(Worked(lines, bands, rounding, rates), vat))
                    {
                        return (bands, rounding);
                    }
                }
            }
        }

        // UK mixed seed orders: edible vegetable and culinary herb seeds are zero-rated while ornamental flower seeds
        // carry standard-rate VAT. Only tried when uniform bands did not match the printed VAT total.
        if (!shown && lines.Any(line => !line.IsCarriage && IsEdibleSeed(line.Description)))
        {
            foreach (var carriage in new[] { Standard, Zero })
            {
                var bands = lines.Select(line => line.PrintedBand ?? (line.IsCarriage ? carriage : IsEdibleSeed(line.Description) ? Zero : Standard)).ToList();

                foreach (var rounding in roundings)
                {
                    if (Worked(lines, bands, rounding, rates) == vat)
                    {
                        return (bands, rounding);
                    }
                }
            }
        }

        return (lines.Select(line => line.PrintedBand ?? Standard).ToList(), null);
    }

    /// <summary>
    /// For VAT-inclusive order totals (where each line's amount already includes VAT), chooses bands whose implied VAT
    /// adds up to the printed tax total.
    /// </summary>
    public static (IReadOnlyList<string> Bands, string? Rounding) ChooseInclusive(IReadOnlyList<WorkLine> lines, decimal vat, VatPercentages rates)
    {
        var shown = lines.Any(line => line.PrintedBand is not null);
        var candidates = new List<IReadOnlyList<string>>();

        if (shown)
        {
            foreach (var carriage in new[] { Standard, Zero })
            {
                candidates.Add(lines.Select(line => line.PrintedBand ?? (line.IsCarriage ? carriage : Standard)).ToList());
            }
        }
        else
        {
            foreach (var (goods, carriage) in new[] { (Standard, Standard), (Zero, Standard), (Zero, Zero), (Reduced, Standard) })
            {
                candidates.Add(lines.Select(line => line.IsCarriage ? carriage : goods).ToList());
            }

            if (lines.Any(line => !line.IsCarriage && IsEdibleSeed(line.Description)))
            {
                foreach (var carriage in new[] { Standard, Zero })
                {
                    candidates.Add(lines.Select(line => line.IsCarriage ? carriage : IsEdibleSeed(line.Description) ? Zero : Standard).ToList());
                }
            }
        }

        foreach (var bands in candidates)
        {
            foreach (var rounding in new[] { ByTotal, ByLine })
            {
                var implied = WorkedInclusive(lines, bands, rounding, rates);
                if (InvoiceAmounts.Near(implied, vat))
                {
                    return (bands, rounding);
                }
            }
        }

        return (lines.Select(line => line.PrintedBand ?? Standard).ToList(), null);
    }

    public static decimal WorkedInclusive(IReadOnlyList<WorkLine> lines, IReadOnlyList<string> bands, string rounding, VatPercentages rates)
    {
        var pairs = lines.Select((line, index) => (line, Rate: rates.Of(bands[index]))).Where(pair => pair.Rate > 0).ToList();

        return string.Equals(rounding, ByLine, StringComparison.Ordinal)
            ? pairs.Sum(pair => InvoiceAmounts.Penny(pair.line.Net * pair.Rate / (100m + pair.Rate)))
            : pairs.GroupBy(pair => pair.Rate).Sum(group => InvoiceAmounts.Penny(group.Sum(pair => pair.line.Net) * group.Key / (100m + group.Key)));
    }

    /// <summary>Edible vegetable, culinary herb or fruit seed lines (zero-rated under UK VAT Notice 701/14).</summary>
    internal static bool IsEdibleSeed(string description)
    {
        if (OrnamentalOverridePattern().IsMatch(description))
        {
            return false;
        }

        return EdibleSeedPattern().IsMatch(description);
    }

    [GeneratedRegex(@"\b(?:sweet\s+pea|clary\s+sage|salvia\s+(?:splendens|horminum|nemorosa|patens|farinacea)|ornamental\s+(?:cabbage|kale|pepper|chilli))\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex OrnamentalOverridePattern();

    [GeneratedRegex(@"\b(?:tomato(?:es)?|pepper(?:s)?|chill?i(?:es)?|capsicum|cucumber|lettuce|cabbage|basil|mint|oregano|coriander|cilantro|lemongrass|cymbopogon|parsley|thyme|rosemary|chives?|dill|salvia\s+officinalis|vegetable|herb\s+seeds?|culinary\s+herb|carrot|onion|leek|courgette|zucchini|squash|pumpkin|radish|spinach|kale|chard|beetroot|broccoli|cauliflower|aubergine|eggplant|celery|fennel|rocket|arugula|watercress|broad\s+bean|runner\s+bean|french\s+bean|pea\s+seeds?|strawberry|melon)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex EdibleSeedPattern();
}
