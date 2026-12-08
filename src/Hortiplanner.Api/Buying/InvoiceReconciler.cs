using Hortiplanner.Api.Data;
namespace Hortiplanner.Api.Buying;

/// <summary>
/// Works out each line's cost and VAT from what was read, and checks them against the invoice's own totals. Nothing that
/// doesn't add up is dropped: the line is marked as in doubt, or a warning says what to check.
/// </summary>
internal static class InvoiceReconciler
{
    public const string LinesDontAddUp = "LinesDontAddUp";
    public const string VatDoesntMatch = "VatDoesntMatch";
    public const string TotalDoesntMatch = "TotalDoesntMatch";
    public const string DiscountSpread = "DiscountSpread";
    public const string DiscountNotSpread = "DiscountNotSpread";
    public const string DiscountsDontAddUp = "DiscountsDontAddUp";
    public const string NoTableFound = "NoTableFound";
    public const string ScannedPagesNotRead = "ScannedPagesNotRead";
    public const string DoesntAddUp = "DoesntAddUp";
    public const string VatUnclear = "VatUnclear";
    public const string NoAmount = "NoAmount";

    public static InvoiceDraft Reconcile(InvoiceReading reading, VatPercentages rates, string source = "TextLayer")
    {
        var warnings = new List<InvoiceWarning>();
        var discounts = reading.Discounts.ToList();
        var lines = InvoiceLinePricing.Price(reading, rates, discounts);
        var totals = reading.Totals;

        if (!reading.TableFound && lines.Count > 0)
        {
            warnings.Add(new InvoiceWarning(NoTableFound, null, null));
        }

        if (totals.Carriage is > 0 && !lines.Exists(line => line.IsCarriage))
        {
            lines.Add(new WorkLine(InvoiceLabels.CarriageName(totals.CarriageLabel ?? string.Empty), totals.Carriage.Value) { IsCarriage = true });
        }

        var goods = lines.Where(line => !line.IsCarriage).Sum(line => line.Net);
        var spread = Discount(lines, discounts, totals, warnings);
        var rounding = ChooseVat(lines, totals, rates, warnings);
        Check(lines, totals, goods, spread, warnings, rates);

        return new InvoiceDraft(
            reading.Reference,
            reading.Date,
            [.. lines.Select(Draft)],
            reading.SupplierName,
            null,
            new InvoiceTotals(totals.Net, totals.Vat, totals.Total),
            rounding,
            warnings,
            source);
    }

    private static DraftLine Draft(WorkLine line) => new(
        line.Description,
        line.Quantity,
        line.Net,
        line.UnitPrice,
        line.Band,
        line.Vat,
        !line.IsCarriage,
        line.UnsureReason is not null,
        line.UnsureReason,
        line.IsCarriage ? PurchaseLineKind.Sundries : PurchaseLineKind.Plants,
        SuggestedCommonName: line.SuggestedCommonName,
        SuggestedVariety: line.SuggestedVariety,
        SuggestedCategory: line.SuggestedCategory,
        SuggestedVatBand: line.SuggestedVatBand);

    /// <summary>
    /// Takes a discount on the whole invoice off the goods, in proportion to each line's cost, to the penny, so the
    /// lines add up to what was paid. Returns the amount taken off.
    /// </summary>
    private static decimal Discount(List<WorkLine> lines, List<InvoiceDiscount> discounts, PrintedTotals totals, List<InvoiceWarning> warnings)
    {
        var lineDiscounts = lines.Sum(line => line.LineDiscount);

        if (totals.Discount is { } printed && discounts.Count == 0)
        {
            if (lineDiscounts == 0 && !IsDiscountAlreadyApplied(lines, totals))
            {
                discounts.Add(printed);
            }
            else if (lineDiscounts > 0 && printed.Amount is { } amount && !InvoiceAmounts.Near(amount, lineDiscounts))
            {
                warnings.Add(new InvoiceWarning(DiscountsDontAddUp, lineDiscounts, amount));
            }
        }

        if (totals.LoyaltyCredit is { } loyalty)
        {
            discounts.Add(new InvoiceDiscount(loyalty, null));
        }

        var goods = lines.Where(line => !line.IsCarriage).ToList();
        var spread = 0m;

        // A discount with a VAT band, such as a credit for some pots, comes off the goods at that rate only.
        foreach (var group in discounts.GroupBy(discount => discount.Band, StringComparer.Ordinal))
        {
            var banded = goods.Where(line => group.Key is not null && string.Equals(line.PrintedBand, group.Key, StringComparison.Ordinal)).ToList();
            var targets = banded.Count > 0 ? banded : goods;
            var targetNet = targets.Sum(line => line.Net);
            var off = group.Sum(discount => discount.Amount ?? InvoiceAmounts.Penny(targetNet * (discount.Percent ?? 0) / 100));

            if (off <= 0)
            {
                continue;
            }

            if (off > targetNet)
            {
                warnings.Add(new InvoiceWarning(DiscountNotSpread, off, null));
                continue;
            }

            Take(targets, off, group.Sum(discount => discount.Vat ?? 0));
            spread += off;
        }

        if (spread > 0)
        {
            warnings.Add(new InvoiceWarning(DiscountSpread, spread, null));
        }

        return spread;
    }

    /// <summary>True when parsed line amounts already add up to the printed total/net without deducting the footer discount again.</summary>
    private static bool IsDiscountAlreadyApplied(List<WorkLine> lines, PrintedTotals totals)
    {
        var loyalty = totals.LoyaltyCredit ?? 0m;
        var all = lines.Sum(line => line.Net) - loyalty;
        var goods = lines.Where(line => !line.IsCarriage).Sum(line => line.Net) - loyalty;

        if (totals.Total is { } total)
        {
            var vat = totals.Vat ?? 0m;
            return InvoiceAmounts.Near(all + vat, total) || (totals.Vat is > 0 && InvoiceAmounts.Near(all, total));
        }

        return totals.Net is { } net && (InvoiceAmounts.Near(goods, net) || InvoiceAmounts.Near(all, net));
    }

    /// <summary>Takes an amount off some lines in proportion, and the VAT on it off their printed VAT, if they have some.</summary>
    private static void Take(List<WorkLine> targets, decimal off, decimal vat)
    {
        var shares = Shares(targets.Select(line => line.Net).ToList(), off);

        for (var index = 0; index < targets.Count; index++)
        {
            targets[index].Net -= shares[index];
        }

        if (vat > 0 && targets.TrueForAll(line => line.PrintedVat is not null) && vat <= targets.Sum(line => line.PrintedVat!.Value))
        {
            var vatShares = Shares(targets.Select(line => line.PrintedVat!.Value).ToList(), vat);

            for (var index = 0; index < targets.Count; index++)
            {
                targets[index].PrintedVat -= vatShares[index];
            }
        }
    }

    /// <summary>An amount split in proportion to each figure, in whole pence: the pennies left go to the nearest.</summary>
    internal static List<decimal> Shares(List<decimal> figures, decimal amount)
    {
        var total = figures.Sum();
        var pence = decimal.Round(amount * 100);
        var exact = figures.Select(figure => total == 0 ? 0 : pence * figure / total).ToList();
        var whole = exact.Select(decimal.Floor).ToList();
        var left = pence - whole.Sum();

        foreach (var index in exact.Select((value, index) => (Part: value - whole[index], index)).OrderByDescending(pair => pair.Part).ThenBy(pair => pair.index).Select(pair => pair.index))
        {
            if (left <= 0)
            {
                break;
            }

            whole[index] += 1;
            left -= 1;
        }

        return whole.Select(value => value / 100).ToList();
    }

    /// <summary>Chooses each line's VAT band so the VAT matches the invoice's, and says how it was rounded.</summary>
    private static string? ChooseVat(List<WorkLine> lines, PrintedTotals totals, VatPercentages rates, List<InvoiceWarning> warnings)
    {
        if (lines.Count == 0)
        {
            return null;
        }

        var all = lines.Sum(line => line.Net);
        if (TryChooseInclusiveVat(lines, totals, all, rates, warnings) is { } inclusiveRounding)
        {
            return inclusiveRounding;
        }

        // With no VAT printed, a printed total still tells what the VAT came to.
        var vat = totals.Vat ?? (totals.Total is { } total && total >= all ? total - all : null);

        if (vat is null)
        {
            // Nothing invoice-wide to check against, but VAT printed on a line is still what was charged.
            foreach (var line in lines)
            {
                line.Band = line.PrintedBand;
                line.Vat = line.PrintedVat;
            }

            return null;
        }

        var (bands, rounding) = InvoiceVat.Choose(lines, vat.Value, rates);

        for (var index = 0; index < lines.Count; index++)
        {
            lines[index].Band = bands[index];
            lines[index].Vat = lines[index].PrintedVat
                ?? (string.Equals(rounding, InvoiceVat.ByLine, StringComparison.Ordinal) ? InvoiceAmounts.Penny(lines[index].Net * rates.Of(bands[index]) / 100) : null);
        }

        if (rounding is null && totals.Vat is { } printed)
        {
            var byLine = lines.Exists(line => line.PrintedVat is not null) ? InvoiceVat.ByLine : InvoiceVat.ByTotal;
            warnings.Add(new InvoiceWarning(VatDoesntMatch, InvoiceVat.Worked(lines, bands, byLine, rates), printed));
        }

        return rounding;
    }

    /// <summary>
    /// Online-shop order confirmations (such as Shopify) often print VAT-inclusive line totals and Subtotal alongside
    /// the tax included in that total. Converts taxable lines to ex-VAT net so Net + VAT matches the printed Total.
    /// </summary>
    private static string? TryChooseInclusiveVat(List<WorkLine> lines, PrintedTotals totals, decimal all, VatPercentages rates, List<InvoiceWarning> warnings)
    {
        if (totals.Vat is not > 0 || totals.Total is not { } printedTotal || !InvoiceAmounts.Near(all, printedTotal) || InvoiceAmounts.Near(all + totals.Vat.Value, printedTotal))
        {
            return null;
        }

        var (inclusiveBands, inclusiveRounding) = InvoiceVat.ChooseInclusive(lines, totals.Vat.Value, rates);
        var bands = inclusiveRounding is not null
            ? inclusiveBands
            : lines.Select(line => line.PrintedBand ?? (line.IsCarriage ? InvoiceVat.Standard : InvoiceVat.IsEdibleSeed(line.Description) ? InvoiceVat.Zero : InvoiceVat.Standard)).ToList();
        var taxableIndices = Enumerable.Range(0, lines.Count).Where(index => rates.Of(bands[index]) > 0).ToList();
        if (taxableIndices.Count == 0)
        {
            return null;
        }

        var expectedVat = InvoiceVat.WorkedInclusive(lines, bands, InvoiceVat.ByTotal, rates);
        var rawWeights = taxableIndices.Select(index => lines[index].Net * rates.Of(bands[index]) / (100m + rates.Of(bands[index]))).ToList();
        var vatShares = Shares(rawWeights, totals.Vat.Value);
        var shareByIndex = taxableIndices.Select((lineIndex, pos) => (lineIndex, vat: vatShares[pos])).ToDictionary(item => item.lineIndex, item => item.vat);

        for (var index = 0; index < lines.Count; index++)
        {
            lines[index].Band = bands[index];
            lines[index].Net -= shareByIndex.GetValueOrDefault(index);
            lines[index].Vat = null;
        }

        if (inclusiveRounding is not null && InvoiceVat.Worked(lines, bands, InvoiceVat.ByTotal, rates) == totals.Vat.Value)
        {
            return InvoiceVat.ByTotal;
        }

        for (var index = 0; index < lines.Count; index++)
        {
            lines[index].Vat = shareByIndex.GetValueOrDefault(index);
        }

        if (inclusiveRounding is null)
        {
            warnings.Add(new InvoiceWarning(VatDoesntMatch, expectedVat, totals.Vat.Value));
        }

        return InvoiceVat.ByLine;
    }

    /// <summary>Checks the lines against the invoice's net total, and the lines with VAT against its total.</summary>
    private static void Check(List<WorkLine> lines, PrintedTotals totals, decimal goods, decimal spread, List<InvoiceWarning> warnings, VatPercentages rates)
    {
        if (lines.Count == 0)
        {
            return;
        }

        var all = lines.Sum(line => line.Net);
        var carriage = lines.Where(line => line.IsCarriage).Sum(line => line.Net);
        var lineDiscounts = lines.Sum(line => line.LineDiscount);

        if (totals.Net is { } net)
        {
            // The net total may be before or after discounts, and with or without delivery.
            var ways = new[] { goods, goods + lineDiscounts, goods - spread }.SelectMany(way => new[] { way, way + carriage });

            if (!ways.Any(way => InvoiceAmounts.Near(way, net)))
            {
                warnings.Add(new InvoiceWarning(LinesDontAddUp, all, net));
                return;
            }
        }

        if (totals.Total is { } total)
        {
            var bands = lines.Select(line => line.Band ?? InvoiceVat.Standard).ToList();
            var vat = totals.Vat ?? InvoiceVat.Worked(lines, bands, InvoiceVat.ByTotal, rates);

            if (!InvoiceAmounts.Near(all + vat, total))
            {
                warnings.Add(new InvoiceWarning(TotalDoesntMatch, all + vat, total));
            }
        }
    }
}
