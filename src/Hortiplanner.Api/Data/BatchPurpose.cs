namespace Hortiplanner.Api.Data;

/// <summary>What the plants in a batch are grown for.</summary>
internal enum BatchPurpose
{
    /// <summary>Commercial nursery stock grown for sale.</summary>
    ForSale,

    /// <summary>Nursery stock kept for display gardens or seed saving, not sold directly.</summary>
    DisplayOrSeedSaving,

    /// <summary>Family garden or private produce grown on site for personal use.</summary>
    PersonalUse,
}
