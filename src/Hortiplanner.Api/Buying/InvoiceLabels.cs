using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Buying;

/// <summary>What the labels on an invoice mean: its totals, charges, discounts, references and dates.</summary>
internal static partial class InvoiceLabels
{
    private const int MatchTimeout = TextPattern.TimeLimit;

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

    /// <summary>A page footer or repeated page-break marker that never holds an item line.</summary>
    public static bool IsPageFooter(string text) => PageFooterPattern().IsMatch(text);

    /// <summary>A VAT analysis, payment summary or horizontal totals header that ends the item rows.</summary>
    public static bool IsSummaryBoundary(string text) => SummaryBoundaryPattern().IsMatch(text);

    /// <summary>A payment summary table heading such as "Payments Received | Comments | Amount | Change".</summary>
    public static bool IsPaymentTableHeading(string text) => PaymentTablePattern().IsMatch(text);

    /// <summary>A balance or remaining-to-pay label that can print 0.00 after an earlier invoice total was paid.</summary>
    public static bool IsRemainingDue(string label) => RemainingDuePattern().IsMatch(label);

    /// <summary>A comment, order reference or payment note printed inside an item table with no price.</summary>
    public static bool IsCommentLine(string text) => CommentLinePattern().IsMatch(text);

    /// <summary>A line that's nothing but a long number, such as an order number printed under an item.</summary>
    public static bool IsLongNumber(string text) => LongNumberPattern().IsMatch(text);

    /// <summary>The words a carriage charge is called on the purchase, from its label on the invoice.</summary>
    public static string CarriageName(string label) =>
        label.Contains("carriage", StringComparison.OrdinalIgnoreCase) ? "Carriage"
        : label.Contains("postage", StringComparison.OrdinalIgnoreCase) || label.Contains("p&p", StringComparison.OrdinalIgnoreCase) ? "Postage"
        : label.Contains("shipping", StringComparison.OrdinalIgnoreCase) ? "Shipping"
        : "Delivery charge";

    [GeneratedRegex(@"\b(?:charges?|services?|delivery|carriage|postage|shipping)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex ChargeHeadingPattern();

    [GeneratedRegex(@"\b(?:settlement|early\s+payment|prompt\s+payment|if\s+paid)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex SettlementPattern();

    [GeneratedRegex(@"^(?:(?:total|less|trade|special|loyalty|promo(?:tional)?|order|bulk|customer|account|volume)\s+)*disc(?:ount)?\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex DiscountLabelPattern();

    [GeneratedRegex(@"^(?:loyalty|reward)\s+points(?:\s+(?:redeemed|used))?$", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex LoyaltyPointsPattern();

    [GeneratedRegex(@"^(?:(?:total|add|plus)\s+)?(?:carriage|delivery|postage|shipping|p\s*&\s*p|charges?(?!\s*/\s*\(?credits?\)?|\s+to\s+date))\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CarriageLabelPattern();

    [GeneratedRegex(@"\b(?:inc|incl|including)\.?\s*(?:vat|tax)\b|^gross\b|\b(?:due|payable|owing|to\s+pay)\b|^balance\b|^grand\s+total\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex TotalIncludingPattern();

    [GeneratedRegex(@"^(?:(?:sales|goods|order|merchandise)\s+)?sub[\s-]?total\b|^(?:(?:total|order|goods|invoice)\s+)?nett?\b|^nett?\s+(?:total|amount|value)\b|^(?:total\s+)?goods\b|^(?:items|lines)\s+total\b|^total\s+(?:ex|excl|excluding|before)\.?\s+(?:vat|tax)|^total\s+charges\s*/\s*\(?credits?\)?", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex NetLabelPattern();

    [GeneratedRegex(@"^(?:total\s+)?(?:vat|tax(?:es)?)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex VatLabelPattern();

    [GeneratedRegex(@"^(?:(?:invoice|order|grand)\s+)?total\b|^amount\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex TotalLabelPattern();

    [GeneratedRegex(@"^\W*(?:(?:sales|goods|order)\s+)?(?:sub[\s-]?total|total|nett?\s+(?:total|amount|value)|vat\b|tax(?:es)?\b|amount\s+(?:due|payable)|balance|(?:invoice|grand|goods|order)\s+total|charge\s+sub)", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex EndOfItemsPattern();

    [GeneratedRegex(@"\b(?:carriage|delivery|postage|shipping|p\s*&\s*p|courier|freight)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CarriagePattern();

    [GeneratedRegex(@"\bfree\s+(?:uk\s+)?(?:carriage|delivery|postage|shipping|p\s*&\s*p)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex FreeDeliveryMentionPattern();

    [GeneratedRegex(@"\b(?:carried|brought)\s+(?:forward|fwd)\b|^continued\b|^page\s*:?\s*\d", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CarriedOverPattern();

    [GeneratedRegex(@"^(?:page\s*:?\s*\d+(?:\s+of\s+\d+)?|vat\s+reg(?:istration)?(?:\s+no\.?)?|company\s+reg(?:istration)?(?:\s+no\.?)?|registered\s+(?:office|in\s+england))\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex PageFooterPattern();

    [GeneratedRegex(@"\bvat\s+(?:analysis|summary|breakdown)\b|\bpayments?\s+received\b|\bpayment\s+(?:summary|details|history)\b|\bremittance\s+advice\b|\bsales\s+subtotal\b|\bnett?\s+amount\b.*\bvat\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex SummaryBoundaryPattern();

    [GeneratedRegex(@"\bpayments?\s+received\b|\bpayment\s+(?:method|type|summary)\b.*\b(?:amount|change)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex PaymentTablePattern();

    [GeneratedRegex(@"\b(?:remaining(?:\s+to\s+pay)?|balance(?:\s+(?:due|remaining|to\s+pay|owing))?|amount\s+(?:due|owing|outstanding|payable|to\s+pay)|outstanding)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex RemainingDuePattern();

    [GeneratedRegex(@"^(?:order\s+ref(?:erence)?|your\s+ref(?:erence)?|our\s+ref(?:erence)?|payment\s+received|paid\s+at\s+time|thank\s+you|please\s+note|seed\s+supplied|plant\s+passport|note\s*:)\b", RegexOptions.IgnoreCase, MatchTimeout)]
    private static partial Regex CommentLinePattern();

    [GeneratedRegex(@"^\s*\d{8,}\s*$", RegexOptions.None, MatchTimeout)]
    private static partial Regex LongNumberPattern();
}
