namespace Hortiplanner.Api.Buying;

/// <summary>A discount on the whole invoice, as an amount, a percentage, or both.</summary>
internal sealed record InvoiceDiscount(decimal? Amount, decimal? Percent);
