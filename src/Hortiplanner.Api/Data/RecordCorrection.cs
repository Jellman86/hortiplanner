namespace Hortiplanner.Api.Data;

/// <summary>
/// What a legal plant health record said before it was corrected, and why it was changed: the date a consignment was
/// sent, or the phytosanitary certificate of a batch or seed packet. Never edited afterwards.
/// </summary>
internal sealed class RecordCorrection
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    /// <summary>The consignment whose date sent was corrected. Its corrections go with it if it's removed.</summary>
    public Guid? ConsignmentId { get; init; }

    /// <summary>The batch whose phytosanitary certificate was corrected.</summary>
    public Guid? BatchId { get; init; }

    /// <summary>The seed packet whose phytosanitary certificate was corrected.</summary>
    public Guid? SeedStockId { get; init; }

    public string? PreviousNumber { get; init; }

    public DateOnly? PreviousDate { get; init; }

    /// <summary>Null when the certificate was taken off.</summary>
    public string? NewNumber { get; init; }

    public DateOnly? NewDate { get; init; }

    public string? Reason { get; init; }

    public required Guid CorrectedBy { get; init; }

    public required DateTimeOffset CorrectedAt { get; init; }
}
