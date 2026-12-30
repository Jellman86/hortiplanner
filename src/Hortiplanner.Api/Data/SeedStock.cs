namespace Hortiplanner.Api.Data;

/// <summary>
/// Seed held in the nursery before sowing. Remaining balance and status are always derived from
/// <see cref="InitialAmount"/>, standing sown batches linked by <see cref="Batch.SeedStockId"/>,
/// and append-only <see cref="SeedStockAdjustment"/> entries.
/// </summary>
internal sealed class SeedStock : IAudited
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public Guid? PlantId { get; set; }

    public required string Description { get; set; }

    /// <summary>The purchase line this seed came from, at most one stock record per line.</summary>
    public Guid? PurchaseLineId { get; set; }

    public Guid? SupplierId { get; set; }

    /// <summary>Where the seed is stored (e.g. seed fridge or shed cupboard).</summary>
    public Guid? LocationId { get; set; }

    public SeedStockUnit Unit { get; set; } = SeedStockUnit.Packets;

    public required decimal InitialAmount { get; set; }

    public int? SeedsPerPacket { get; set; }

    public string? PacketSays { get; set; }

    public string? SourceReference { get; set; }

    public DateOnly? SowBy { get; set; }

    public required string OriginCountry { get; set; } = string.Empty;

    public string? SupplierDocumentRef { get; set; }

    public string? Notes { get; set; }

    /// <summary>True when this seed was saved from the nursery's own plants rather than bought from a supplier.</summary>
    public bool OwnSavedSeed { get; set; }

    /// <summary>Optional parent batch the own-saved seed was harvested from, for full seed-to-plant-to-seed traceability.</summary>
    public Guid? ParentBatchId { get; set; }

    /// <summary>Set when the linked purchase was voided without replacing it; distinct from physical discard.</summary>
    public DateTimeOffset? FinancialVoidedAt { get; set; }

    /// <summary>
    /// Set when its invoice line was marked as not for the nursery, or its invoice was voided as a duplicate. The lot is
    /// treated as closed, and clearing this brings it back exactly as it was.
    /// </summary>
    public DateTimeOffset? SetAsideAt { get; set; }

    /// <summary>When the nursery asked the supplier for a missing received plant passport.</summary>
    public DateOnly? SupplierPassportAskedOn { get; set; }

    public string? SupplierPassportAskedNote { get; set; }

    /// <summary>Phytosanitary certificate number for directly imported seed.</summary>
    public string? PhytosanitaryCertificateNumber { get; set; }

    public DateOnly? PhytosanitaryCertificateDate { get; set; }

    public Guid? PhytosanitaryCertificateRecordedBy { get; set; }

    public DateTimeOffset? PhytosanitaryCertificateRecordedAt { get; set; }

    public required Guid CreatedBy { get; init; }

    public DateTimeOffset CreatedAt { get; private set; }

    public string? RequestFingerprint { get; init; }
}
