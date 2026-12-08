using Hortiplanner.Api.Data;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// One item line as printed, before anything is worked out: its price may be for one or for the line, its discount an
/// amount or a percentage, and its VAT a code, a rate or an amount.
/// </summary>
internal sealed record ReadLine(string Description, decimal? Quantity, decimal? Price, decimal? Net)
{
    /// <summary>The price column's heading didn't say whether it's for one or for the whole line.</summary>
    public bool PriceBare { get; init; }

    public decimal? Discount { get; init; }

    public bool DiscountPercent { get; init; }

    /// <summary>The discount was a plain number, so it may be an amount or a percentage.</summary>
    public bool DiscountUnclear { get; init; }

    /// <summary>What the VAT column says, such as "S", "T0", "20%" or "Exempt".</summary>
    public string? VatText { get; init; }

    /// <summary>The VAT on the line, when the invoice prints it.</summary>
    public decimal? VatAmount { get; init; }

    /// <summary>A charge for delivery, rather than goods.</summary>
    public bool IsCarriage { get; init; }

    /// <summary>Optional structured plant suggestions returned by AI invoice reading.</summary>
    public string? SuggestedCommonName { get; init; }

    public string? SuggestedVariety { get; init; }

    public string? SuggestedCategory { get; init; }

    public VatBand? SuggestedVatBand { get; init; }
}
