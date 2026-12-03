namespace Hortiplanner.Api.Buying;

/// <summary>The VAT rates the nursery has set, as percentages.</summary>
internal sealed record VatPercentages(decimal Standard, decimal Reduced)
{
    public decimal Of(string band) => band switch
    {
        InvoiceVat.Standard => Standard,
        InvoiceVat.Reduced => Reduced,
        _ => 0,
    };
}
