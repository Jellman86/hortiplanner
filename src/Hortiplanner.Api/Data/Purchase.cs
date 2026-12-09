namespace Hortiplanner.Api.Data;

/// <summary>
/// A record of buying from a supplier. Never edited: a mistake is changed, which voids it and records the corrected
/// purchase in its place in one go, and only an invoice entered by mistake is voided outright, with a reason.
/// </summary>
internal sealed class Purchase : IAudited
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required Guid SupplierId { get; init; }

    public required DateOnly PurchasedOn { get; init; }

    /// <summary>The supplier's invoice or order reference.</summary>
    public string? Reference { get; init; }

    public string? Notes { get; init; }

    /// <summary>Null while it is still owed.</summary>
    public DateOnly? PaidOn { get; set; }

    public DateTimeOffset? VoidedAt { get; set; }

    /// <summary>Who voided it, by hand or by changing it.</summary>
    public Guid? VoidedBy { get; set; }

    /// <summary>Why it was voided, such as "Entered twice", or "Changed" when a correction replaced it.</summary>
    public string? VoidReason { get; set; }

    public required Guid RecordedBy { get; init; }

    public string? RequestFingerprint { get; init; }

    /// <summary>The purchase this one corrected, which was voided when this was saved.</summary>
    public Guid? ReplacesPurchaseId { get; init; }

    public DateTimeOffset CreatedAt { get; private set; }

    public ICollection<PurchaseLine> Lines { get; } = new List<PurchaseLine>();
}
