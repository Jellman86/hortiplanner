namespace Hortiplanner.Api.Data;

/// <summary>Append-only physical reconciliation on seed stock: discard, finish after unmeasured sowings, or adjust.</summary>
internal sealed class SeedStockAdjustment
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required Guid SeedStockId { get; init; }

    public required SeedStockAdjustmentKind Kind { get; init; }

    public decimal? Amount { get; init; }

    public string? Note { get; init; }

    public required Guid RecordedBy { get; init; }

    public DateTimeOffset RecordedAt { get; private set; }

    public string? RequestFingerprint { get; init; }
}
