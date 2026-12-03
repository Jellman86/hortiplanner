namespace Hortiplanner.Api.Buying;

/// <summary>
/// What a supplier's invoice seems to say. Suggestions only: a person checks them before saving. <see cref="VatRounding"/>
/// is "Total" when the VAT was worked out on each rate's total, "PerLine" when it was rounded line by line, or null
/// when there was no VAT to check against.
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
    string Source);
