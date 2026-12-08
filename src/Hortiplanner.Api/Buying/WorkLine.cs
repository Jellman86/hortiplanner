using Hortiplanner.Api.Data;

namespace Hortiplanner.Api.Buying;

/// <summary>An item being worked out: its cost before VAT, its VAT band and anything in doubt about it.</summary>
internal sealed class WorkLine(string description, decimal net)
{
    public string Description { get; } = description;

    public decimal? Quantity { get; init; }

    public decimal? UnitPrice { get; init; }

    /// <summary>The cost before VAT, after the line's own discount and any share of a discount on the whole invoice.</summary>
    public decimal Net { get; set; } = net;

    /// <summary>The line's own discount, as an amount.</summary>
    public decimal LineDiscount { get; init; }

    public bool IsCarriage { get; init; }

    /// <summary>The band the VAT column shows, if it shows one.</summary>
    public string? PrintedBand { get; init; }

    /// <summary>The VAT on the line, as printed.</summary>
    public decimal? PrintedVat { get; set; }

    public string? Band { get; set; }

    public decimal? Vat { get; set; }

    public string? UnsureReason { get; set; }

    public string? SuggestedCommonName { get; init; }

    public string? SuggestedVariety { get; init; }

    public string? SuggestedCategory { get; init; }

    public VatBand? SuggestedVatBand { get; init; }
}
