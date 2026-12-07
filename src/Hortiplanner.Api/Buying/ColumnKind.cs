namespace Hortiplanner.Api.Buying;

/// <summary>What a column of an invoice's item table holds.</summary>
internal enum ColumnKind
{
    Ignored,
    Description,
    Code,
    Quantity,
    UnitPrice,
    Discount,
    Net,
    Gross,
    Vat,
    VatAmount,
}
