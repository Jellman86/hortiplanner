namespace Hortiplanner.Api.Buying;

/// <summary>The VAT rates, as percentages, that an invoice was checked with.</summary>
internal sealed record InvoiceVatRates(decimal Standard, decimal Reduced);
