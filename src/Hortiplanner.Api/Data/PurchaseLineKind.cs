namespace Hortiplanner.Api.Data;

/// <summary>What a purchase line bought: seed or plants, which can start batches, or sundries such as compost and pots.</summary>
internal enum PurchaseLineKind
{
    Seed,
    Plants,
    Sundries,
}
