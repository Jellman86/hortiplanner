namespace Hortiplanner.Api.Data;

internal sealed class PurchaseLine : IAudited
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public Guid PurchaseId { get; init; }

    public required string Description { get; init; }

    public int? Quantity { get; init; }

    public required decimal NetCost { get; init; }

    public required decimal Vat { get; init; }

    /// <summary>Seed or plants, which can start batches, or sundries such as compost and pots.</summary>
    public PurchaseLineKind Kind { get; init; } = PurchaseLineKind.Plants;

    /// <summary>
    /// Bought on the invoice but not for the nursery, such as things for the family garden. The only part of a line that
    /// can change after it is saved: it never becomes stock, and whether it counts in the money figures is a setting.
    /// </summary>
    public bool NotForNursery { get; set; }
}
