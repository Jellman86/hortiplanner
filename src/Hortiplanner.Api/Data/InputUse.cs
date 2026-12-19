namespace Hortiplanner.Api.Data;

/// <summary>One use on one batch. Keep the name at the time and the count it came out of, even after a recount.</summary>
internal sealed class InputUse : IAudited
{
    public required Guid Id { get; init; }
    public required Guid BatchId { get; init; }
    public Guid? ConsumableId { get; init; }
    public Guid? PotSizeId { get; init; }
    public required string Name { get; init; }
    public required string Unit { get; init; }
    public bool Estimated { get; init; }
    public decimal? Quantity { get; init; }
    public required Guid CountId { get; init; }
    public required DateTimeOffset UsedAt { get; init; }
    public required Guid RecordedBy { get; init; }
    public DateTimeOffset? UndoneAt { get; set; }
    public Guid? UndoneBy { get; set; }
}
