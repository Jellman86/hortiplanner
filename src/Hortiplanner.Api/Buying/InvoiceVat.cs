namespace Hortiplanner.Api.Buying;

/// <summary>
/// Works out VAT as suppliers do: on each rate's total, rounded to the penny, as Hortiplanner's purchase form does, or
/// rounded line by line. Also reads VAT codes such as "S", "T0" or "20%" as a band.
/// </summary>
internal static class InvoiceVat
{
    public const string Standard = "Standard";
    public const string Reduced = "Reduced";
    public const string Zero = "Zero";
    public const string ByTotal = "Total";
    public const string ByLine = "PerLine";

    private static readonly HashSet<string> StandardCodes = new(["S", "SR", "STD", "STANDARD", "T1", "V", "VAT"], StringComparer.Ordinal);
    private static readonly HashSet<string> ReducedCodes = new(["R", "RR", "RED", "REDUCED", "T5", "L", "LOWER"], StringComparer.Ordinal);
    private static readonly HashSet<string> ZeroCodes = new(["Z", "ZR", "ZERO", "E", "EX", "EXEMPT", "EXE", "T0", "T2", "T9", "O", "OS", "N", "N/A", "NA", "NIL", "NONE", "NV", "-"], StringComparer.Ordinal);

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
        var candidates = shown
            ? new[] { (Goods: (string?)null, Carriage: Standard), (null, Zero) }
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

        return (lines.Select(line => line.PrintedBand ?? Standard).ToList(), null);
    }
}
