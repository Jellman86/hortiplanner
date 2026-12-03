namespace Hortiplanner.Api.Buying;

/// <summary>
/// One column of an item table, from its heading. <see cref="Bare"/> is a heading such as "Cost" or "Price" that
/// doesn't say whether it's for one or for the line; <see cref="Percent"/> is a heading with a "%" in it.
/// </summary>
internal sealed record InvoiceColumn(ColumnKind Kind, string Heading, double Left, double Right, bool Bare = false, bool Percent = false)
{
    public double Width => Right - Left;
}
