using System.Text.RegularExpressions;

namespace Hortiplanner.Api.Buying;

/// <summary>What the labels on an invoice mean: its totals, charges, discounts, references and dates.</summary>
internal static partial class InvoiceLabels
{
    private const int MatchTimeout = 500;

    /// <summary>What a printed figure below the items is.</summary>
    public enum TotalKind
    {
        None,
        Discount,
        LoyaltyCredit,
        Carriage,
        Net,
        Vat,
        Total,
    }

    /// <summary>The words of a heading in lower case, without brackets, colons or full stops.</summary>
    public static HashSet<string> HeadingWords(string heading) =>
        new(heading.ToLowerInvariant().Split([' ', '(', ')', ':', '.', '/'], StringSplitOptions.RemoveEmptyEntries), StringComparer.Ordinal);

    public static bool IsChargeHeading(string heading) => ChargeHeadingPattern().IsMatch(heading);

    /// <summary>What a label beside a figure below the items means, such as "Sub-total", "Carriage Net" or "TAX".</summary>
    public static TotalKind KindOf(string label)
    {
        var text = label.Trim().TrimEnd(':').Trim();

        return text.Length == 0 ? TotalKind.None
            : SettlementPattern().IsMatch(text) ? TotalKind.None
            : DiscountLabelPattern().IsMatch(text) ? TotalKind.Discount
            : LoyaltyPointsPattern().IsMatch(text) ? TotalKind.LoyaltyCredit
            : CarriageLabelPattern().IsMatch(text) ? TotalKind.Carriage
            : TotalIncludingPattern().IsMatch(text) ? TotalKind.Total
            : NetLabelPattern().IsMatch(text) ? TotalKind.Net
            : VatLabelPattern().IsMatch(text) ? TotalKind.Vat
            : TotalLabelPattern().IsMatch(text) ? TotalKind.Total
            : TotalKind.None;
    }

    /// <summary>A row that starts the totals below the items, such as "Sub-total", "Total Net" or "VAT".</summary>
    /// <remarks>
    /// Anything the totals are read as counts, such as a plain "Net", but not carriage or a discount, which can be
    /// lines of the table.
    /// </remarks>
    public static bool StartsTotals(string text) =>
        EndOfItemsPattern().IsMatch(text) || KindOf(text) is TotalKind.Net or TotalKind.Vat or TotalKind.Total;

    /// <summary>A charge for getting the goods to the nursery (never a product mentioning "Free Delivery").</summary>
    public static bool IsCarriage(string description) =>
        CarriagePattern().IsMatch(description) && !FreeDeliveryMentionPattern().IsMatch(description);

    /// <summary>A discount on the whole invoice, written as a line of its own.</summary>
    public static bool IsDiscount(string description) => DiscountLabelPattern().IsMatch(description) && !SettlementPattern().IsMatch(description);

    /// <summary>A row that only carries a total over from one page to the next.</summary>
    public static bool IsCarriedOver(string text) => CarriedOverPattern().IsMatch(text);

    /// <summary>A line that's nothing but a long number, such as an order number printed under an item.</summary>
    public static bool IsLongNumber(string text) => LongNumberPattern().IsMatch(text);

    /// <summary>The words a carriage charge is called on the purchase, from its label on the invoice.</summary>
    public static string CarriageName(string label) =>
        label.Contains("carriage", StringComparison.OrdinalIgnoreCase) ? "Carriage"
        : label.Contains("postage", StringComparison.OrdinalIgnoreCase) || label.Contains("p&p", StringComparison.OrdinalIgnoreCase) ? "Postage"
        : label.Contains("shipping", StringComparison.OrdinalIgnoreCase) ? "Shipping"
        : "Delivery charge";

    [GeneratedRegex(@"\b(?:charges?|services?)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex ChargeHeadingPattern();

    [GeneratedRegex(@"\b(?:settlement|early\s+payment|prompt\s+payment|if\s+paid)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex SettlementPattern();

    [GeneratedRegex(@"^(?:(?:total|less|trade|special|loyalty|promo(?:tional)?|order|bulk|customer|account|volume)\s+)*disc(?:ount)?\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex DiscountLabelPattern();

    [GeneratedRegex(@"^(?:loyalty|reward)\s+points(?:\s+(?:redeemed|used))?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex LoyaltyPointsPattern();

    [GeneratedRegex(@"^(?:(?:total|add|plus)\s+)?(?:carriage|delivery|postage|shipping|p\s*&\s*p|charges?)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CarriageLabelPattern();

    [GeneratedRegex(@"\b(?:inc|incl|including)\.?\s*(?:vat|tax)\b|^gross\b|\b(?:due|payable|owing|to\s+pay)\b|^balance\b|^grand\s+total\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex TotalIncludingPattern();

    [GeneratedRegex(@"^(?:sub[\s-]?total|(?:total\s+)?net\b|net\s+(?:total|amount|value)|(?:total\s+)?goods\b|(?:items|lines)\s+total|total\s+(?:ex|excl|excluding|before)\.?\s+(?:vat|tax))", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NetLabelPattern();

    [GeneratedRegex(@"^(?:total\s+)?(?:vat|tax(?:es)?)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex VatLabelPattern();

    [GeneratedRegex(@"^(?:(?:invoice|order|grand)\s+)?total\b|^amount\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex TotalLabelPattern();

    [GeneratedRegex(@"^\W*(?:sub[\s-]?total|total|net\s+total|vat\b|tax(?:es)?\b|amount\s+(?:due|payable)|balance|(?:invoice|grand|goods|order)\s+total|charge\s+sub)", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex EndOfItemsPattern();

    [GeneratedRegex(@"\b(?:carriage|delivery|postage|shipping|p\s*&\s*p|courier|freight)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CarriagePattern();

    [GeneratedRegex(@"\bfree\s+(?:uk\s+)?(?:carriage|delivery|postage|shipping|p\s*&\s*p)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex FreeDeliveryMentionPattern();

    [GeneratedRegex(@"\b(?:carried|brought)\s+(?:forward|fwd)\b|^continued\b|^page\s+\d", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CarriedOverPattern();

    [GeneratedRegex(@"^\s*\d{8,}\s*$", RegexOptions.None, MatchTimeout)]
    private static partial Regex LongNumberPattern();
}
