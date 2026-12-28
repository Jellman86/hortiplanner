using Hortiplanner.Api.Localization;

namespace Hortiplanner.Api.Transfer;

/// <summary>A column Hortiplanner can take in, with the English names a spreadsheet might give it, for matching.</summary>
internal sealed record ImportColumn(string Key, FieldType Type, bool Required, IReadOnlyList<string> Aliases, int Longest = 200)
{
    /// <summary>What the column is called, in the reader's language.</summary>
    public string Label => ServerText.Say($"import.columns.{Key}");
}
