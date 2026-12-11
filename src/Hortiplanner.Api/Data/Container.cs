namespace Hortiplanner.Api.Data;

/// <summary>A labelled physical unit. Its location, pot size and contents are derived from events.</summary>
internal sealed class Container
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required string LabelCode { get; init; }

    public required ContainerKind Kind { get; init; }

    /// <summary>For a tray: how many physical trays it was filled into, in halves. Null when nobody said.</summary>
    public decimal? Trays { get; init; }

    /// <summary>For module trays: how many cells each tray has. Null for seed trays.</summary>
    public int? CellsPerTray { get; init; }

    /// <summary>The exact number of cells used when the module trays were filled.</summary>
    public int? CellsUsed { get; init; }

    public DateTimeOffset CreatedAt { get; private set; }
}
