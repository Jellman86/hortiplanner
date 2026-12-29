namespace Hortiplanner.Api.Data;

/// <summary>A supply counted in the same unit each time. Pots keep their existing size and count.</summary>
internal sealed class Consumable : IAudited
{
    public Guid Id { get; init; } = Guid.CreateVersion7();
    public Guid? PurchaseLineId { get; set; }
    public required string Name { get; init; }
    public required string Unit { get; init; }
    public decimal? Quantity { get; set; }
    public Guid CountId { get; set; } = Guid.CreateVersion7();
    public bool Archived { get; set; }
}
