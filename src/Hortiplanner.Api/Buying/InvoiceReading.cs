namespace Hortiplanner.Api.Buying;

/// <summary>Everything read from an invoice's text, before it's checked and worked out.</summary>
internal sealed record InvoiceReading(
    string? Reference,
    DateOnly? Date,
    string? SupplierName,
    IReadOnlyList<ReadLine> Lines,
    PrintedTotals Totals,
    IReadOnlyList<InvoiceDiscount> Discounts,
    bool TableFound)
{
    /// <summary>All the invoice's text, to look for a supplier's name in.</summary>
    public string Text { get; init; } = string.Empty;
}
