namespace Hortiplanner.Api.Data;

/// <summary>A sale or movement of plants, made up of packages: the smallest units that travel together.</summary>
internal sealed class Consignment
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required int Number { get; init; }

    public required ConsignmentKind Kind { get; init; }

    /// <summary>For own-site movements: whether the sites are more than 10 miles apart (or under a different registration), requiring a UK plant passport.</summary>
    public bool OverTenMiles { get; init; }

    /// <summary>Who or where the plants went, as written at the time: a business name, or a site.</summary>
    public required string SentTo { get; init; }

    public Guid? CustomerId { get; init; }

    public required DateOnly SentOn { get; set; }

    public string? Notes { get; init; }

    /// <summary>When the owner recorded what was done after a consignment left without a plant passport.</summary>
    public DateOnly? LatePassportActionDate { get; set; }

    /// <summary>What was done about a missing late plant passport, kept permanently as a past gap.</summary>
    public string? LatePassportActionNote { get; set; }

    public DateTimeOffset? LatePassportRecordedAt { get; set; }

    public Guid? LatePassportRecordedBy { get; set; }

    /// <summary>When the owner recorded that these plants never left the nursery (stops counting as sent while keeping any not-used passport records).</summary>
    public DateTimeOffset? NotSentAt { get; set; }

    public Guid? NotSentBy { get; set; }

    public string? NotSentReason { get; set; }

    public required Guid CreatedBy { get; init; }

    public string? RequestFingerprint { get; init; }

    public DateTimeOffset CreatedAt { get; private set; }

    public ICollection<ConsignmentPackage> Packages { get; } = new List<ConsignmentPackage>();
}
