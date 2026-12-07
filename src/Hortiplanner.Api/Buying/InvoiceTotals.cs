namespace Hortiplanner.Api.Buying;

/// <summary>The totals as the invoice prints them, where it does.</summary>
internal sealed record InvoiceTotals(decimal? Net, decimal? Vat, decimal? Total);
