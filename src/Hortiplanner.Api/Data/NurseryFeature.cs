namespace Hortiplanner.Api.Data;

/// <summary>
/// Parts of Hortiplanner a nursery may not use. The owner turns them off under Settings, Features, which hides them
/// everywhere and refuses their requests; their records are kept, so turning one back on brings it all back.
/// </summary>
internal enum NurseryFeature
{
    /// <summary>Sensors sending readings in, and each place's climate.</summary>
    Climate,

    /// <summary>The map of the nursery's places and its satellite pictures.</summary>
    PlacesMap,

    /// <summary>
    /// The plant health rules of England and Wales: issued and received UK plant passports, Where we stand, plant health
    /// checks and holds, consignments, Xylella checks and the authorisation renewal reminder. Another country's rules would
    /// be a part of their own beside this one, switched on or off the same way (docs/spec.md, "Rules for one country").
    /// </summary>
    Passports,

    /// <summary>Mother plants and the cuttings taken from them.</summary>
    MotherPlants,

    /// <summary>Repeating jobs such as watering and spraying rotas.</summary>
    Jobs,

    /// <summary>Trade invoices and credit notes.</summary>
    Invoices,

    /// <summary>Purchases from suppliers and what is owed on them.</summary>
    Purchases,

    /// <summary>The strip of photos on each batch.</summary>
    BatchPhotos,

    /// <summary>Shared devices at a bench, where staff tap their name and type a PIN.</summary>
    BenchStations,

    /// <summary>Ask Hortiplanner, the optional AI assistant, which needs the owner's OpenRouter key.</summary>
    Assistant,

    /// <summary>What each batch cost: its seed or plants, and anything else added to it.</summary>
    Costs,

    /// <summary>Recording plants sold from a tray, with the price for each.</summary>
    TraySales,
}
