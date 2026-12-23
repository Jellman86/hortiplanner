namespace Hortiplanner.Api.Labels;

/// <summary>
/// How one kind of label looks: its size and what it shows. The layouts are fixed and tested, so a
/// choice here can never make a label that clips or misprints the way free drawing could.
/// </summary>
internal sealed record LabelStyle(
    LabelLayout Layout,
    int WidthMm,
    int HeightMm,
    bool ShowLogo,
    bool ShowNurseryName,
    bool ShowBotanical,
    bool ShowPrice,
    bool ShowCare,
    Guid? StockId = null,
    int UnprintableLeftMm = 0,
    int UnprintableRightMm = 0,
    int UnprintableTopMm = 0,
    int UnprintableBottomMm = 0,
    IReadOnlyList<string>? FieldOrder = null)
{
    public const int Smallest = 15;
    public const int Largest = 300;
    public const int SmallestPrintable = 15;

    internal static readonly string[] DefaultFieldOrder = ["plant", "botanical", "care", "price", "nursery"];

    private static readonly HashSet<string> AllowedFields = new(DefaultFieldOrder, StringComparer.Ordinal);

    public bool IsSensible =>
        WidthMm is >= Smallest and <= Largest
        && HeightMm is >= Smallest and <= Largest
        && UnprintableLeftMm is >= 0 and <= 150
        && UnprintableRightMm is >= 0 and <= 150
        && UnprintableTopMm is >= 0 and <= 150
        && UnprintableBottomMm is >= 0 and <= 150
        && WidthMm - UnprintableLeftMm - UnprintableRightMm >= SmallestPrintable
        && HeightMm - UnprintableTopMm - UnprintableBottomMm >= SmallestPrintable
        && (FieldOrder is null
            || (FieldOrder.Count == AllowedFields.Count
                && FieldOrder.Distinct(StringComparer.Ordinal).Count() == AllowedFields.Count
                && FieldOrder.All(AllowedFields.Contains)));

    /// <summary>
    /// What each label looks like before the nursery chooses anything. The sizes are stock that is
    /// easy to buy in weatherproof polypropylene, and need only two rolls: a small one for plant and
    /// tray labels, and a 100mm wide one for bench cards and place signs. A desktop label printer
    /// prints about 104mm wide at most, so no default is wider than 100mm.
    /// </summary>
    public static LabelStyle DefaultFor(LabelKind kind) => kind switch
    {
        LabelKind.PlantLabel => new(LabelLayout.Standard, 50, 25, ShowLogo: false, ShowNurseryName: false, ShowBotanical: true, ShowPrice: true, ShowCare: false),
        LabelKind.Invoice => new(LabelLayout.Standard, 210, 297, ShowLogo: true, ShowNurseryName: true, ShowBotanical: false, ShowPrice: true, ShowCare: false),
        LabelKind.BenchCard => new(LabelLayout.Standard, 100, 150, ShowLogo: true, ShowNurseryName: true, ShowBotanical: true, ShowPrice: true, ShowCare: true),
        LabelKind.PlantPassport => new(LabelLayout.Standard, 50, 25, ShowLogo: false, ShowNurseryName: false, ShowBotanical: true, ShowPrice: false, ShowCare: false),
        // Fits a 100mm label roll or a sheet of paper in a sleeve on the package.
        LabelKind.PackagePassport => new(LabelLayout.Standard, 100, 150, ShowLogo: false, ShowNurseryName: false, ShowBotanical: true, ShowPrice: false, ShowCare: false),
        LabelKind.PlaceLabel => new(LabelLayout.Standard, 100, 150, ShowLogo: false, ShowNurseryName: false, ShowBotanical: true, ShowPrice: false, ShowCare: false),
        _ => new(LabelLayout.Standard, 50, 25, ShowLogo: false, ShowNurseryName: false, ShowBotanical: true, ShowPrice: false, ShowCare: false),
    };
}
