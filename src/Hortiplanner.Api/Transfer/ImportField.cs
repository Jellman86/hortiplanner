namespace Hortiplanner.Api.Transfer;

/// <summary>A column Hortiplanner can take in, named in the reader's language, with other names a spreadsheet might give it.</summary>
internal sealed record ImportField(string Key, string Label, FieldType Type, bool Required, IReadOnlyList<string> Aliases, int Longest = 200);
