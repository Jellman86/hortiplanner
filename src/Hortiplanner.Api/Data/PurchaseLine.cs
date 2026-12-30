namespace Hortiplanner.Api.Data;

internal sealed class PurchaseLine : IAudited
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public Guid PurchaseId { get; init; }

    /// <summary>Where the item comes on the supplier invoice, from 1 (0 for lines saved before order was recorded).</summary>
    public int Position { get; init; }

    public required string Description { get; init; }

    public int? Quantity { get; init; }

    public required decimal NetCost { get; init; }

    public required decimal Vat { get; init; }

    /// <summary>Seed or plants, which can start batches, or sundries such as compost and pots.</summary>
    public PurchaseLineKind Kind { get; init; } = PurchaseLineKind.Plants;

    /// <summary>
    /// Bought on the invoice but not for the nursery, such as things for the family garden. A personal line never
    /// becomes stock. Whether it counts in the money figures is a setting.
    /// </summary>
    public bool NotForNursery { get; set; }

    /// <summary>Empty pots go into a shared size. A new physical count supersedes earlier deliveries.</summary>
    public Guid? StockPotSizeId { get; set; }
    public Guid? PotCountId { get; set; }
    public int? PotsReceived { get; set; }
}
