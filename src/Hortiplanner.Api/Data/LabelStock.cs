using Hortiplanner.Api.Printing;

namespace Hortiplanner.Api.Data;

/// <summary>A physical roll of label stock the nursery keeps for its label printers.</summary>
internal sealed class LabelStock : IAudited
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required string Name { get; set; }

    public LabelStockForm Form { get; set; } = LabelStockForm.SelfAdhesive;

    public int WidthMm { get; set; } = 50;

    public int HeightMm { get; set; } = 25;

    public PrinterMediaType MediaType { get; set; } = PrinterMediaType.Gap;

    public decimal GapMm { get; set; } = 2m;

    public PrinterPrintMethod PrintMethod { get; set; } = PrinterPrintMethod.ThermalTransfer;

    /// <summary>Inner cardboard core diameter in mm (typically 25, 45 or 76).</summary>
    public int? CoreMm { get; set; }

    /// <summary>Recommended ribbon for this stock, such as "110 mm x 300 m full resin (CSO)".</summary>
    public string? RibbonNote { get; set; }

    /// <summary>Unprintable safe margins in mm, e.g. the tapered soil tip on stick-in plant tags.</summary>
    public int UnprintableLeftMm { get; set; }

    public int UnprintableRightMm { get; set; }

    public int UnprintableTopMm { get; set; }

    public int UnprintableBottomMm { get; set; }

    /// <summary>Optional recommended print darkness from 0 to 30. A TSPL printer uses half of it, as its own scale stops at 15.</summary>
    public int? Darkness { get; set; }

    /// <summary>Optional recommended print speed in inches per second (1-12).</summary>
    public int? SpeedIps { get; set; }

    public string? Notes { get; set; }
}
