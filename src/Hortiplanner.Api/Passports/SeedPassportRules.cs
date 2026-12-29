using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// Versioned GB internal movement plant passport rules for seeds (GOV.UK list, updated 9 Sep 2024).
/// Never treats missing botanical identity or uncertain common-name matches as exempt.
/// </summary>
internal static partial class SeedPassportRules
{
    internal const string RulesVersion = "gb-seed-2024-09-09";

    private static readonly string[] RegulatedGenera =
    [
        "capsicum",
        "castanea",
    ];

    private static readonly string[] RegulatedSpecies =
    [
        "allium cepa",
        "allium porrum",
        "brassica napus",
        "brassica rapa",
        "glycine max",
        "helianthus annuus",
        "linum usitatissimum",
        "medicago sativa",
        "phaseolus coccineus",
        "phaseolus vulgaris",
        "pisum sativum",
        "sinapis alba",
        "solanum lycopersicum",
        "lycopersicon esculentum",
        "solanum tuberosum",
    ];

    // Vicia faba is regulated for vegetable/sowing use; common-name cues raise NeedsReview rather than assuming exempt.
    private static readonly string[] ReviewSpecies =
    [
        "vicia faba",
    ];

    // Genera containing at least one regulated or review species; a genus-only name stays NeedsReview.
    private static readonly string[] PartiallyRegulatedGenera =
    [
        "allium",
        "brassica",
        "glycine",
        "helianthus",
        "linum",
        "medicago",
        "phaseolus",
        "pisum",
        "sinapis",
        "solanum",
        "lycopersicon",
        "vicia",
    ];

    private static readonly string[] CommonReviewHints =
    [
        "pepper",
        "chilli",
        "chili",
        "tomato",
        "onion",
        "shallot",
        "leek",
        "pea",
        "broad bean",
        "runner bean",
        "french bean",
        "dwarf bean",
        "climbing bean",
        "sunflower",
        "turnip",
        "swede",
        "oilseed",
        "rapeseed",
        "mustard",
        "lucerne",
        "alfalfa",
        "flax",
        "linseed",
        "soya",
        "soybean",
        "sweet chestnut",
        "potato",
    ];

    internal static SeedPassportRequirement Evaluate(string? botanicalName, string? commonName, string? description = null, string? notes = null)
    {
        if (HasRegulatedDescription(description) || HasRegulatedDescription(notes))
        {
            return SeedPassportRequirement.Required;
        }

        var botanical = Normalise(botanicalName);
        if (botanical is not null)
        {
            if (RegulatedSpecies.Any(species => MatchesPrefix(botanical, species))
                || RegulatedGenera.Any(genus => MatchesGenus(botanical, genus)))
            {
                return SeedPassportRequirement.Required;
            }

            if (IsReviewSpecies(botanical)
                || IsUnresolvedPartiallyRegulatedGenus(botanical))
            {
                return SeedPassportRequirement.NeedsReview;
            }

            return SeedPassportRequirement.NotRequired;
        }

        // Missing botanical identity is never assumed exempt; check common-name hints as well.
        _ = HasRegulatedHint(commonName, description);
        return SeedPassportRequirement.NeedsReview;
    }

    internal static bool IsReviewSpecies(string? botanicalName) =>
        Normalise(botanicalName) is { } botanical && ReviewSpecies.Any(species => MatchesPrefix(botanical, species));

    internal static bool IsPartiallyRegulatedGenus(string? botanicalName) =>
        Normalise(botanicalName) is { } botanical && IsUnresolvedPartiallyRegulatedGenus(botanical);

    internal static bool HasRegulatedDescription(string? description)
    {
        var normalised = Normalise(description);
        if (normalised is null)
        {
            return false;
        }

        return ExplicitPassportMarkerPattern().IsMatch(normalised)
            || RegulatedSpecies.Any(species => ContainsWord(normalised, species))
            || RegulatedGenera.Any(genus => ContainsWord(normalised, genus));
    }

    internal static bool HasRegulatedHint(string? commonName, string? description)
    {
        var combined = Normalise($"{commonName} {description}");
        if (combined is null)
        {
            return false;
        }

        var cleaned = NonRegulatedPeaPattern().Replace(combined, " ");
        return CommonReviewHints.Any(hint => ContainsHintWord(cleaned, hint));
    }

    private static bool IsUnresolvedPartiallyRegulatedGenus(string botanical)
    {
        var words = botanical.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (words.Length == 0)
        {
            return false;
        }

        var genus = words[0].TrimEnd('.');
        if (!PartiallyRegulatedGenera.Contains(genus, StringComparer.Ordinal))
        {
            return false;
        }

        return words.Length == 1
            || words[1] is "sp" or "sp." or "spp" or "spp." or "spec" or "spec." or "species";
    }

    private static string? Normalise(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var parts = value.Trim().ToLowerInvariant()
            .Replace('\'', ' ')
            .Replace('\u2019', ' ')
            .Replace('"', ' ')
            .Replace('×', ' ')
            .Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        return parts.Length == 0 ? null : string.Join(' ', parts);
    }

    private static bool MatchesGenus(string botanical, string genus) =>
        string.Equals(botanical, genus, StringComparison.Ordinal)
        || botanical.StartsWith(genus + " ", StringComparison.Ordinal);

    private static bool MatchesPrefix(string botanical, string species) =>
        string.Equals(botanical, species, StringComparison.Ordinal)
        || botanical.StartsWith(species + " ", StringComparison.Ordinal);

    private static bool ContainsWord(string text, string phrase)
    {
        var index = text.IndexOf(phrase, StringComparison.Ordinal);
        while (index >= 0)
        {
            var beforeOk = index == 0 || !char.IsLetter(text[index - 1]);
            var end = index + phrase.Length;
            var afterOk = end == text.Length || !char.IsLetter(text[end]);
            if (beforeOk && afterOk)
            {
                return true;
            }

            index = text.IndexOf(phrase, index + 1, StringComparison.Ordinal);
        }

        return false;
    }

    private static bool ContainsHintWord(string text, string phrase)
    {
        var index = text.IndexOf(phrase, StringComparison.Ordinal);
        while (index >= 0)
        {
            var beforeOk = index == 0 || !char.IsLetter(text[index - 1]);
            var end = index + phrase.Length;
            if (beforeOk && MatchesHintEnd(text, end))
            {
                return true;
            }

            index = text.IndexOf(phrase, index + 1, StringComparison.Ordinal);
        }

        return false;
    }

    private static bool MatchesHintEnd(string text, int end)
    {
        if (end == text.Length || !char.IsLetter(text[end]))
        {
            return true;
        }

        if (text[end] == 's')
        {
            return end + 1 == text.Length || !char.IsLetter(text[end + 1]);
        }

        return text.AsSpan(end).StartsWith("es", StringComparison.Ordinal)
            && (end + 2 == text.Length || !char.IsLetter(text[end + 2]));
    }

    [GeneratedRegex(
        @"(?:^|[^a-z0-9])(?:plant\s+passport|ppport|ppp)(?=$|[^a-z])|(?:^|[^a-z0-9])pp[\s.:/-]+(?:a[:.]|gb(?![a-z]))",
        RegexOptions.ExplicitCapture | RegexOptions.CultureInvariant,
        matchTimeoutMilliseconds: TextPattern.TimeLimit)]
    private static partial Regex ExplicitPassportMarkerPattern();

    [GeneratedRegex(
        @"\b(?:sweet[\s-]+peas?|chick[\s-]*peas?)\b",
        RegexOptions.ExplicitCapture | RegexOptions.CultureInvariant,
        matchTimeoutMilliseconds: TextPattern.TimeLimit)]
    private static partial Regex NonRegulatedPeaPattern();
}
