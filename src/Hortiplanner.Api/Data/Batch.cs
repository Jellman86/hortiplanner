namespace Hortiplanner.Api.Data;

/// <summary>
/// Lineage only: one plant raised together. Where plants are now comes from containers and events.
/// Details can be corrected, and every correction is kept as a <see cref="CatalogueChange"/>.
/// </summary>
internal sealed class Batch
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required Guid PlantId { get; set; }

    public required string TraceabilityCode { get; init; }

    public required BatchSource Source { get; set; }

    /// <summary>What these plants are grown for: sale, display or seed saving, or personal use.</summary>
    public BatchPurpose Purpose { get; set; } = BatchPurpose.ForSale;

    /// <summary>The seed lot or supplier's reference.</summary>
    public string? SourceReference { get; set; }

    public Guid? SupplierId { get; set; }

    /// <summary>
    /// The purchase line these plants arrived on, if there is one. It moves to the corrected line when the purchase is
    /// changed, so the batch keeps its cost.
    /// </summary>
    public Guid? PurchaseLineId { get; set; }

    /// <summary>The seed stock item this batch was sown from. Mutually exclusive with <see cref="PurchaseLineId"/>.</summary>
    public Guid? SeedStockId { get; set; }

    /// <summary>How much of the seed stock was used in this sowing, in the stock item's own unit. Null when unmeasured.</summary>
    public decimal? SeedStockUsed { get; set; }

    public Guid? ParentBatchId { get; init; }

    public string? MotherPlant { get; set; }

    /// <summary>The mother plant the cuttings were taken from, when it's kept as a record.</summary>
    public Guid? MotherPlantId { get; init; }

    /// <summary>Which batch of cuttings from that mother this is: 1 for the first taken, and so on.</summary>
    public int? CuttingsRound { get; init; }

    /// <summary>How the seed was measured when sown. Null for plants not sown, and for batches from before this was kept.</summary>
    public SownMeasure? SownAs { get; set; }

    /// <summary>About how many seeds, or how many grams, depending on <see cref="SownAs"/>.</summary>
    public decimal? SownAmount { get; set; }

    public PacketShare? PacketShare { get; set; }

    /// <summary>What the packet says it holds, as printed, such as "approx. 250 seeds" or "1 g".</summary>
    public string? PacketSays { get; set; }

    /// <summary>The sow-by or use-by date printed on a seed packet: the last day of the month it gives.</summary>
    public DateOnly? SowBy { get; set; }

    /// <summary>Original country of origin as a two-letter ISO code.</summary>
    public required string OriginCountry { get; set; }

    /// <summary>When the nursery asked the supplier for a missing received plant passport.</summary>
    public DateOnly? SupplierPassportAskedOn { get; set; }

    public string? SupplierPassportAskedNote { get; set; }

    /// <summary>Phytosanitary certificate number for directly imported plants, when no GB received passport applies.</summary>
    public string? PhytosanitaryCertificateNumber { get; set; }

    public DateOnly? PhytosanitaryCertificateDate { get; set; }

    public Guid? PhytosanitaryCertificateRecordedBy { get; set; }

    public DateTimeOffset? PhytosanitaryCertificateRecordedAt { get; set; }

    public DateTimeOffset CreatedAt { get; private set; }
}
