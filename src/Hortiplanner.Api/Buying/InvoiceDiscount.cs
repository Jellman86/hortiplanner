namespace Hortiplanner.Api.Buying;

/// <summary>
/// A discount on the whole invoice, as an amount, a percentage, or both. A credit line keeps its VAT band, and the VAT
/// printed on it, so it comes off the goods at that rate only.
/// </summary>
internal sealed record InvoiceDiscount(decimal? Amount, decimal? Percent)
{
    public string? Band { get; init; }

    /// <summary>The VAT printed on a credit line, as a positive amount.</summary>
    public decimal? Vat { get; init; }
}
