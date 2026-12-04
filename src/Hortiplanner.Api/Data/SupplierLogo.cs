namespace Hortiplanner.Api.Data;

/// <summary>An optional logo uploaded for a supplier, kept in its own table so catalogue listings and change history stay small.</summary>
internal sealed class SupplierLogo
{
    public Guid SupplierId { get; set; }

    public required string ContentType { get; set; }

    public required byte[] Content { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }
}
