namespace Hortiplanner.Api.Data;

/// <summary>Append-only replaceable standalone cost answer for seed stock without a live purchase line.</summary>
internal sealed class SeedStockCost
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required Guid SeedStockId { get; init; }

    public required CostAnswer Answer { get; init; }

    public decimal? AmountPaid { get; init; }

    public bool? IncludesVat { get; init; }

    public VatBand? VatBand { get; init; }

    public decimal? VatRate { get; init; }

    public decimal? VatSaid { get; init; }

    public decimal? NetCost { get; init; }

    public decimal? Vat { get; init; }

    public string? Note { get; init; }

    public required DateOnly AcquiredOn { get; init; }

    public required Guid RecordedBy { get; init; }

    public DateTimeOffset RecordedAt { get; private set; }

    public Guid? ReplacesId { get; init; }

    public string? RequestFingerprint { get; init; }
}
