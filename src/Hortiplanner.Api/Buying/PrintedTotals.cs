namespace Hortiplanner.Api.Buying;

/// <summary>The figures printed below the items.</summary>
internal sealed record PrintedTotals
{
    public decimal? Net { get; init; }

    public decimal? Vat { get; init; }

    public decimal? Total { get; init; }

    /// <summary>The discount shown with the totals, as an amount, a percentage, or both.</summary>
    public InvoiceDiscount? Discount { get; init; }

    /// <summary>The amount expressly taken off for redeemed loyalty points.</summary>
    public decimal? LoyaltyCredit { get; init; }


    public decimal? Carriage { get; init; }

    public string? CarriageLabel { get; init; }
}
