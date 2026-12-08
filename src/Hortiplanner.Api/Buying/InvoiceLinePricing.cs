namespace Hortiplanner.Api.Buying;

/// <summary>
/// Works out each line's cost before VAT from what its columns say: the net column where there is one, or else the
/// quantity times the price, less any discount. Checks the arithmetic where the invoice prints all three.
/// </summary>
internal static class InvoiceLinePricing
{
    public static List<WorkLine> Price(InvoiceReading reading, VatPercentages rates, List<InvoiceDiscount> discounts)
    {
        var (perLine, discounted) = Reading(reading);
        var lines = new List<WorkLine>();

        foreach (var read in reading.Lines)
        {
            var gross = Gross(read, perLine);
            var off = AmountOff(read, gross);
            var net = read.Net ?? (discounted ? gross : gross - off);

            if (net is not { } cost)
            {
                // An item whose amount couldn't be read is kept at nought, for the person to fill in.
                lines.Add(new WorkLine(read.Description, 0)
                {
                    Quantity = read.Quantity,
                    IsCarriage = read.IsCarriage,
                    UnsureReason = InvoiceReconciler.NoAmount,
                    SuggestedCommonName = read.SuggestedCommonName,
                    SuggestedVariety = read.SuggestedVariety,
                    SuggestedCategory = read.SuggestedCategory,
                    SuggestedVatBand = read.SuggestedVatBand,
                });
                continue;
            }

            var band = InvoiceVat.BandOf(read.VatText, rates)
                ?? (read.VatAmount is { } vat ? InvoiceVat.BandOfAmount(Math.Abs(cost), Math.Abs(vat), rates) : null);

            // A line taking money off, such as a credit or a voucher, comes off the goods at its own VAT rate.
            if (cost < 0)
            {
                discounts.Add(new InvoiceDiscount(-cost, null) { Band = band, Vat = read.VatAmount is { } credit ? Math.Abs(credit) : null });
                continue;
            }

            lines.Add(new WorkLine(read.Description, cost)
            {
                Quantity = read.Quantity,
                UnitPrice = perLine && read.Quantity is not (null or 1) ? null : read.Price,
                LineDiscount = off,
                IsCarriage = read.IsCarriage,
                PrintedBand = band,
                PrintedVat = read.VatAmount,
                UnsureReason = Doubt(read, gross, off, cost, band, rates),
                SuggestedCommonName = read.SuggestedCommonName,
                SuggestedVariety = read.SuggestedVariety,
                SuggestedCategory = read.SuggestedCategory,
                SuggestedVatBand = read.SuggestedVatBand,
            });
        }

        return lines;
    }

    /// <summary>The discount on a line as an amount: a percentage of its cost, or a plain figure.</summary>
    private static decimal AmountOff(ReadLine read, decimal? gross)
    {
        if (read.Discount is not { } discount || discount == 0)
        {
            return 0;
        }

        var asPercent = gross is { } before ? InvoiceAmounts.Penny(before * discount / 100) : 0;

        if (read.DiscountPercent)
        {
            return asPercent;
        }

        // A plain number could be either: the one that gives the printed net wins, and an amount otherwise.
        return read.DiscountUnclear && read.Net is { } net && gross is { } price && !InvoiceAmounts.Near(price - discount, net) && InvoiceAmounts.Near(price - asPercent, net)
            ? asPercent
            : discount;
    }

    /// <summary>Why a line is in doubt, or null when it adds up.</summary>
    private static string? Doubt(ReadLine read, decimal? gross, decimal off, decimal net, string? band, VatPercentages rates)
    {
        if (read.Net is not null && gross is { } before && !InvoiceAmounts.Near(before - off, net) && !InvoiceAmounts.Near(before, net)
            && !(read.PriceBare && read.Price is { } price && InvoiceAmounts.Near(price - off, net)))
        {
            return InvoiceReconciler.DoesntAddUp;
        }

        var vatOdd = read.VatAmount is { } vat && band is not null && !InvoiceAmounts.Near(InvoiceAmounts.Penny(net * rates.Of(band) / 100), vat);
        return (read.VatText is not null && band is null) || vatOdd ? InvoiceReconciler.VatUnclear : null;
    }

    private static decimal? Gross(ReadLine read, bool perLine) =>
        read.Price is not { } price ? null : perLine ? price : InvoiceAmounts.Penny((read.Quantity ?? 1) * price);

    /// <summary>
    /// How to read a table with no net column, when the invoice's totals tell: whether a price headed only "Cost" or
    /// "Price" is for the whole line rather than for one, and whether it's already after the discount beside it. The
    /// plainest reading is kept unless only another one adds up to the net total.
    /// </summary>
    private static (bool PerLine, bool Discounted) Reading(InvoiceReading reading)
    {
        var priced = reading.Lines.Where(line => line.Net is null && line.Price is not null).ToList();
        var target = reading.Totals.Net;

        if (priced.Count == 0 || target is null)
        {
            return (false, false);
        }

        var ways = new[] { (false, false), (true, false), (false, true), (true, true) };

        foreach (var (perLine, discounted) in ways)
        {
            if (perLine && !priced.Exists(line => line.PriceBare && line.Quantity is not (null or 1)))
            {
                continue;
            }

            var gross = priced.Select(line => Gross(line, perLine)!.Value).ToList();
            var off = priced.Select((line, index) => AmountOff(line, gross[index])).ToList();
            var net = gross.Sum() - (discounted ? 0 : off.Sum());

            if (InvoiceAmounts.Near(net, target.Value) || InvoiceAmounts.Near(net + off.Sum(), target.Value))
            {
                return (perLine, discounted);
            }
        }

        return (false, false);
    }
}
