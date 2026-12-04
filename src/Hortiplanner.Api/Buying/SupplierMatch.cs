namespace Hortiplanner.Api.Buying;

/// <summary>Finds which of the nursery's suppliers an invoice is from, only when exactly one fits.</summary>
internal static class SupplierMatch
{
    private const int ShortestName = 4;

    public static (Guid Id, string Name)? Find(IReadOnlyList<(Guid Id, string Name)> suppliers, string? read, string text)
    {
        if (read is not null)
        {
            var named = InvoiceSupplierReader.Normalise(read);
            var contact = InvoiceSupplierReader.ContactName(read);
            var same = suppliers.Where(supplier => string.Equals(InvoiceSupplierReader.Normalise(supplier.Name), named, StringComparison.Ordinal)
                || (contact is not null && string.Equals(InvoiceSupplierReader.CompactName(supplier.Name), contact, StringComparison.Ordinal))).ToList();

            if (same.Count == 1)
            {
                return same[0];
            }

            if (same.Count > 1)
            {
                return null;
            }
        }

        // Or a supplier whose name is printed somewhere on the invoice.
        var printed = $" {InvoiceSupplierReader.Normalise(text)} ";
        var found = suppliers
            .Where(supplier => InvoiceSupplierReader.Normalise(supplier.Name) is { Length: >= ShortestName } name && printed.Contains($" {name} ", StringComparison.Ordinal))
            .ToList();

        return found.Count == 1 ? found[0] : null;
    }
}
