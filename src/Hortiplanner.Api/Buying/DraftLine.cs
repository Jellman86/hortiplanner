using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// One item line read from an invoice: what it was, how many, its price for one, and its cost before VAT after any
/// discount. <see cref="VatBand"/> is "Standard", "Reduced" or "Zero", or null when the invoice doesn't show it.
/// <see cref="Vat"/> is the line's own VAT when the invoice prints it or rounds it line by line. A line in doubt is
/// <see cref="Unsure"/>, with a code such as "DoesntAddUp" or "VatUnclear" saying why. <see cref="Kind"/> is Sundries for
/// carriage and charges and Plants otherwise, or Seed when suggested from line text or a seed supplier.
/// <see cref="IsPlants"/> is kept for older apps.
/// </summary>
internal sealed record DraftLine(
    string Description,
    decimal? Quantity,
    decimal NetCost,
    decimal? UnitPrice,
    string? VatBand,
    decimal? Vat,
    bool IsPlants,
    bool Unsure,
    string? UnsureReason,
    PurchaseLineKind Kind,
    bool KindSuggested = false,
    string? KindReason = null,
    SeedLineParser.DraftSeedDetails? SeedDetails = null,
    Guid? SuggestedPlantId = null,
    IReadOnlyList<PlantMatcher.MatchedPlant>? PlantMatches = null,
    string? SuggestedCommonName = null,
    string? SuggestedVariety = null,
    string? SuggestedCategory = null,
    VatBand? SuggestedVatBand = null);
