namespace Hortiplanner.Api.Data;

/// <summary>What sort of place it is. Only a site stands on its own; seed stores and boxes can contain only boxes.</summary>
internal enum LocationKind
{
    Site,
    Greenhouse,
    Polytunnel,
    Bench,
    Bay,
    StandingBed,
    ColdFrame,
    SalesArea,
    Area,
    SeedStore,
    SeedBox,
}
