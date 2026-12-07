namespace Hortiplanner.Api.Buying;

/// <summary>
/// What a supplier's invoice seems to say. Suggestions only: a person checks them before saving. <see cref="VatRounding"/>
/// is "Total" when the VAT was worked out on each rate's total, "PerLine" when it was rounded line by line, or null
/// when there was no VAT to check against. <see cref="VatRates"/> are the standard and reduced rates in force on the
/// invoice's day, which the draft was checked with, so the form can work the VAT out at the same rates.
/// </summary>
internal sealed record InvoiceDraft(
    string? Reference,
    DateOnly? Date,
    IReadOnlyList<DraftLine> Lines,
    string? SupplierName,
    Guid? SupplierId,
    InvoiceTotals Totals,
    string? VatRounding,
    IReadOnlyList<InvoiceWarning> Warnings,
    string Source,
    InvoiceVatRates? VatRates = null);
