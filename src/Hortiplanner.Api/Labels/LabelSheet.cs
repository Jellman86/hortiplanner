using Hortiplanner.Api.Localization;

namespace Hortiplanner.Api.Labels;

/// <summary>
/// A sheet of A4 stickers: how many stickers across and down, their size, and the gaps between them. The grid sits
/// in the middle of the page, as on the common sheets.
/// </summary>
/// <param name="Id">A short name for the sheet, such as "21".</param>
/// <param name="Like">A sheet you can buy that it matches.</param>
internal sealed record LabelSheet(string Id, string Like, int Columns, int Rows, decimal WidthMm, decimal HeightMm, decimal ColumnGapMm, decimal RowGapMm)
{
    public int PerSheet => Columns * Rows;

    /// <summary>What it's called on screen, with the sheet it matches.</summary>
    public string Name(string lang) => ServerText.Plural(
        lang,
        "labels.sheet",
        PerSheet,
        ("width", decimal.Round(WidthMm, MidpointRounding.AwayFromZero)),
        ("height", decimal.Round(HeightMm, MidpointRounding.AwayFromZero)),
        ("like", Like));
}
