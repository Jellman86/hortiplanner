using System.Collections.Frozen;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// GB APHA high-risk <c>Xylella fastidiosa</c> host plants, used to warn growers before
/// marking plants as non-hosts and to pre-suggest the check on matching catalogue entries.
/// </summary>
internal static class XylellaHostRules
{
    internal const string HighRiskListSummary =
        "Coffea, Lavandula, Nerium oleander, Olea europaea, Polygala myrtifolia, Prunus dulcis and Salvia rosmarinus";

    private static readonly FrozenSet<string> HighRiskGenera = FrozenSet.Create(
        StringComparer.Ordinal,
        "coffea",
        "lavandula",
        "nerium",
        "olea",
        "polygala",
        "rosmarinus");

    private static readonly string[] HighRiskSpecies =
    [
        "prunus dulcis",
        "salvia rosmarinus",
        "rosmarinus officinalis",
        "nerium oleander",
        "olea europaea",
        "polygala myrtifolia",
    ];

    private static readonly string[] HighRiskCommonHints =
    [
        "lavender",
        "rosemary",
        "olive",
        "oleander",
        "almond",
        "coffee plant",
        "polygala",
    ];

    internal static bool IsHighRiskHost(string? botanicalName, string? commonName)
    {
        if (Normalise(botanicalName) is { } botanical)
        {
            var space = botanical.IndexOf(' ', StringComparison.Ordinal);
            var genus = (space >= 0 ? botanical[..space] : botanical).TrimEnd('.');
            if (HighRiskGenera.Contains(genus))
            {
                return true;
            }

            return HighRiskSpecies.Any(species =>
                string.Equals(botanical, species, StringComparison.Ordinal)
                || botanical.StartsWith(species + " ", StringComparison.Ordinal));
        }

        return Normalise(commonName) is { } common
            && HighRiskCommonHints.Any(hint => ContainsWholeWord(common, hint));
    }

    private static string? Normalise(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var parts = value.Trim()
            .ToLowerInvariant()
            .Replace('\'', ' ')
            .Replace('\u2019', ' ')
            .Replace('"', ' ')
            .Replace('×', ' ')
            .Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);

        return parts.Length == 0 ? null : string.Join(' ', parts);
    }

    private static bool ContainsWholeWord(string text, string phrase)
    {
        var index = text.IndexOf(phrase, StringComparison.Ordinal);
        while (index >= 0)
        {
            var beforeOk = index == 0 || !char.IsLetter(text[index - 1]);
            var end = index + phrase.Length;
            var afterExact = end == text.Length || !char.IsLetter(text[end]);
            var afterPlural = end < text.Length && text[end] == 's' && (end + 1 == text.Length || !char.IsLetter(text[end + 1]));
            if (beforeOk && (afterExact || afterPlural))
            {
                return true;
            }

            index = text.IndexOf(phrase, index + 1, StringComparison.Ordinal);
        }

        return false;
    }
}
