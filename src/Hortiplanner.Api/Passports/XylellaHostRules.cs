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

    private static readonly FrozenSet<string> WholeHostGenera = FrozenSet.Create(
        StringComparer.Ordinal,
        "coffea",
        "lavandula",
        "nerium",
        "rosmarinus");

    private static readonly FrozenSet<string> PartiallyRegulatedGenera = FrozenSet.Create(
        StringComparer.Ordinal,
        "olea",
        "polygala",
        "prunus",
        "salvia");

    private static readonly FrozenSet<string> HighRiskGenera = FrozenSet.Create(
        StringComparer.Ordinal,
        "coffea",
        "lavandula",
        "nerium",
        "olea",
        "polygala",
        "prunus",
        "rosmarinus",
        "salvia");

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

    /// <summary>
    /// Automatically determines whether a plant is a GB high-risk <c>Xylella fastidiosa</c> host when its botanical
    /// name is clear enough to decide, returning <see langword="null"/> only when the species is missing or
    /// belongs to a partially regulated genus listed without its epithet.
    /// </summary>
    internal static bool? TryDetermineHost(string? botanicalName)
    {
        if (string.IsNullOrWhiteSpace(botanicalName) || Normalise(botanicalName) is not { } botanical)
        {
            return null;
        }

        var rawTokens = botanicalName.Trim().Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        var parts = botanical.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var genus = parts[0].TrimEnd('.');
        if (WholeHostGenera.Contains(genus))
        {
            return true;
        }

        if (MatchesHighRiskSpecies(botanical))
        {
            return true;
        }

        if (!PassportParts.Botanical(botanicalName))
        {
            return null;
        }

        return PartiallyRegulatedGenera.Contains(genus) && rawTokens.Length >= 2 && IsMissingSpeciesEpithet(rawTokens[1])
            ? null
            : false;
    }

    internal static bool IsHighRiskHost(string? botanicalName, string? commonName)
    {
        if (Normalise(botanicalName) is { } botanical)
        {
            if (TryDetermineHost(botanicalName) is { } determined)
            {
                return determined;
            }

            var space = botanical.IndexOf(' ', StringComparison.Ordinal);
            var genus = (space >= 0 ? botanical[..space] : botanical).TrimEnd('.');
            return HighRiskGenera.Contains(genus);
        }

        return Normalise(commonName) is { } common
            && HighRiskCommonHints.Any(hint => ContainsWholeWord(common, hint));
    }

    private static bool IsMissingSpeciesEpithet(string rawSecondToken)
    {
        var trimmed = rawSecondToken.Trim();
        if (trimmed.StartsWith('\'') || trimmed.StartsWith('\u2019') || trimmed.StartsWith('"'))
        {
            return true;
        }

        var word = trimmed.Trim('.', ',', ';', ':', ')', '(').ToLowerInvariant();
        return word is "sp" or "spp" or "cv" or "x" or "×";
    }

    private static bool MatchesHighRiskSpecies(string normalisedBotanical) =>
        HighRiskSpecies.Any(species =>
            string.Equals(normalisedBotanical, species, StringComparison.Ordinal)
            || normalisedBotanical.StartsWith(species + " ", StringComparison.Ordinal));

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
            .Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)
            .Select(token => token.Trim(',', ';', ':', ')', '(').TrimEnd('.'))
            .Where(token => token.Length > 0)
            .ToArray();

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
