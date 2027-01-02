using Hortiplanner.Api.Printing;

namespace Hortiplanner.Api.Data;

/// <summary>A label printer on the network that Hortiplanner sends labels straight to.</summary>
internal sealed class Printer : IAudited
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required string Name { get; set; }

    /// <summary>Its IP address or network name.</summary>
    public required string Address { get; set; }

    /// <summary>Where it listens for print jobs: 9100 on almost every label printer.</summary>
    public int Port { get; set; } = 9100;

    public PrinterLanguage Language { get; set; }

    /// <summary>Its print head's dots per inch: usually 203 or 300.</summary>
    public int DotsPerInch { get; set; } = 300;

    /// <summary>The kinds of label it prints, by name, such as PlantLabel.</summary>
    public string[] Labels { get; set; } = [];

    /// <summary>The physical roll currently loaded in this printer, if tracked.</summary>
    public Guid? LoadedStockId { get; set; }

    /// <summary>Thermal transfer (with ribbon), direct thermal (no ribbon), or null to leave the printer's own setting.</summary>
    public PrinterPrintMethod? PrintMethod { get; set; }

    /// <summary>How the printer senses label boundaries: gap/web, black mark, continuous, or null to leave the printer's own setting.</summary>
    public PrinterMediaType? MediaType { get; set; }

    /// <summary>Whether it pulls the next label back after printing, or null to leave the printer's own setting.</summary>
    public PrinterAfterPrinting? AfterPrinting { get; set; }

    /// <summary>Gap or black-mark length in millimetres (null defaults to 2 mm for TSPL gap sensing).</summary>
    public decimal? GapMm { get; set; }

    /// <summary>Optional printhead darkness override (0-30 for ZPL, 0-15 for TSPL). Null leaves the printer's own setting.</summary>
    public int? Darkness { get; set; }

    /// <summary>Optional print speed in inches per second (1-12). Null leaves the printer's own setting.</summary>
    public int? SpeedIps { get; set; }

    /// <summary>Fine horizontal alignment nudge in millimetres (-25 to +25).</summary>
    public decimal OffsetXMm { get; set; }

    /// <summary>Fine vertical alignment nudge in millimetres (-25 to +25).</summary>
    public decimal OffsetYMm { get; set; }

    /// <summary>Clockwise rotation in degrees (0, 90, 180 or 270) applied before sending to the printer.</summary>
    public int Rotation { get; set; }

    /// <summary>Maximum printable width of the print head in millimetres (typically 104 mm on 4-inch printers).</summary>
    public int MaxWidthMm { get; set; } = 104;
}
