namespace Hortiplanner.Api.Passports;

/// <summary>
/// Versioned GB internal movement plant passport rules for seeds (GOV.UK list, updated 9 Sep 2024).
/// Never treats missing botanical identity or uncertain common-name matches as exempt.
/// </summary>
internal static class SeedPassportRules
{
    internal const string RulesVersion = "gb-seed-2024-09-09";

    private static readonly string[] RegulatedGenera =
    [
        "capsicum",
        "castanea",
        "helianthus",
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

    internal static SeedPassportRequirement Evaluate(string? botanicalName, string? commonName, string? description = null)
    {
        var botanical = Normalise(botanicalName);
        if (botanical is not null)
        {
            if (RegulatedSpecies.Any(species => MatchesPrefix(botanical, species))
                || RegulatedGenera.Any(genus => MatchesGenus(botanical, genus)))
            {
                return SeedPassportRequirement.Required;
            }

            if (ReviewSpecies.Any(species => MatchesPrefix(botanical, species)))
            {
                return SeedPassportRequirement.NeedsReview;
            }

            // A known binomial outside the regulated list does not require a GB seed passport.
            if (botanical.Contains(' ', StringComparison.Ordinal))
            {
                return SeedPassportRequirement.NotRequired;
            }
        }

        // No reliable botanical binomial: check common name / description hints and never silently assume exempt.
        if (HasRegulatedHint(commonName, description))
        {
            return SeedPassportRequirement.NeedsReview;
        }

        return botanical is null ? SeedPassportRequirement.NeedsReview : SeedPassportRequirement.NotRequired;
    }

    internal static bool HasRegulatedHint(string? commonName, string? description)
    {
        var combined = Normalise($"{commonName} {description}");
        return combined is not null && CommonReviewHints.Any(hint => ContainsWord(combined, hint));
    }

    private static string? Normalise(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var parts = value.Trim().ToLowerInvariant()
            .Replace('\'', ' ')
            .Replace('"', ' ')
            .Replace('×', ' ')
            .Split(' ', StringSplitOptions.RemoveEmptyEntries);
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
}
