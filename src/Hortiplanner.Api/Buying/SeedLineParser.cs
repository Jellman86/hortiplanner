using System.Globalization;
using System.Text.RegularExpressions;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Deterministic extraction of seed packet cues from an invoice line description.
/// Bare trailing numbers stay uncertain, and unlabelled dates are never assumed to be sow-by dates.
/// </summary>
internal static partial class SeedLineParser
{
    internal sealed record DraftSeedDetails(
        string PlantQuery,
        int? SeedsPerPacket,
        string? PacketSays,
        string? SourceReference,
        DateOnly? SowBy,
        IReadOnlyList<string> UnsureFields);
    private static readonly string[] SundryPhrases =
    [
        "seed compost",
        "seed tray",
        "seed trays",
        "propagator",
        "module tray",
        "module trays",
        "plug tray",
        "plug trays",
        "compost",
        "vermiculite",
        "perlite",
        "carriage",
        "postage",
        "delivery",
        "shipping",
        "p&p",
        "freight",
        "hanging pot",
        "hanging pots",
        "hanging basket",
        "hanging baskets",
        "bedding pack",
        "bedding packs",
        "thermo-form",
        "thermoform",
        "ground cover",
        "peat free",
        "peat-free",
        "fish blood and bone",
        "fish, blood and bone",
        "fish blood & bone",
        "blood fish and bone",
        "labels",
        "canes",
        "fleece",
        "fertiliser",
        "fertilizer",
    ];

    public static bool IsSundryCue(string description)
    {
        var scrubbed = BenignSundryMentionRegex().Replace(description.Trim(), " ").ToLowerInvariant();
        return SundryPhrases.Any(phrase => scrubbed.Contains(phrase, StringComparison.Ordinal))
            || SundryWordRegex().IsMatch(scrubbed);
    }

    public static bool IsVegetativeStockCue(string description) =>
        !string.IsNullOrWhiteSpace(description) && VegetativeStockRegex().IsMatch(description);

    public static bool IsSeedCue(string description)
    {
        if (string.IsNullOrWhiteSpace(description) || IsSundryCue(description) || IsVegetativeStockCue(description))
        {
            return false;
        }

        return MatchSeedCount(description) is not null
            || PacketCueRegex().IsMatch(description)
            || MatchGrams(description) is not null;
    }

    private static readonly HashSet<string> LotStopwords = new(StringComparer.OrdinalIgnoreCase)
    {
        "below",
        "above",
        "lot",
        "see",
        "shown",
        "attached",
        "packet",
        "label",
        "tbc",
        "none",
        "n/a",
        "na",
        "number",
        "no",
        "ref",
        "reference",
    };

    public static DraftSeedDetails Parse(string description)
    {
        var original = description.Trim();
        var working = InlinePassportBlockRegex().Replace(original, " ");
        var unsure = new List<string>();
        int? seedsPerPacket = null;
        string? packetSays = null;
        string? sourceRef = null;
        DateOnly? sowBy = null;

        foreach (Match lotMatch in LotRegex().Matches(working))
        {
            var candidate = lotMatch.Groups["lot"].Value.Trim();
            if (LotStopwords.Contains(candidate))
            {
                continue;
            }

            sourceRef = candidate;
            working = working.Remove(lotMatch.Index, lotMatch.Length);
            break;
        }

        if (SowByRegex().Match(working) is { Success: true } sowByMatch)
        {
            sowBy = ParseMonthEnd(sowByMatch.Groups["month"].Value, sowByMatch.Groups["year"].Value);
            working = working.Remove(sowByMatch.Index, sowByMatch.Length);
        }

        if (MatchSeedCount(working) is { } seedMatch)
        {
            seedsPerPacket = seedMatch.Count;
            packetSays = $"{seedMatch.Count} seeds";
            working = working.Remove(seedMatch.Index, seedMatch.Length);
        }
        else if (MatchGrams(working) is { } gramMatch)
        {
            packetSays = $"{gramMatch.Groups["grams"].Value} g";
            working = working.Remove(gramMatch.Index, gramMatch.Length);
        }
        else if (BareTrailingNumberRegex().Match(working) is { Success: true } bareMatch
            && int.TryParse(bareMatch.Groups["count"].Value, NumberStyles.None, CultureInfo.InvariantCulture, out var bare)
            && bare is >= 5 and <= 100_000)
        {
            seedsPerPacket = bare;
            packetSays = $"{bare} seeds";
            unsure.Add("seedsPerPacket");
            working = working.Remove(bareMatch.Index, bareMatch.Length);
        }

        var query = CleanQuery(working, original);
        return new DraftSeedDetails(query, seedsPerPacket, packetSays, sourceRef, sowBy, unsure);
    }

    private static (int Count, int Index, int Length)? MatchSeedCount(string text)
    {
        // Prefer explicit "1100x ..." leading counts when "seeds" appears, so cultivar numbers like "Great Lakes 118 Seeds" stay intact.
        if (SeedsWordRegex().IsMatch(text)
            && LeadingMultiplySeedRegex().Match(text) is { Success: true } leading
            && TryParseSeedCount(leading.Groups["count"].Value, out var leadingCount))
        {
            return (leadingCount, leading.Index, leading.Length);
        }

        foreach (var pattern in new[] { ExplicitXSeedsRegex(), SeedsAfterCountRegex(), ExplicitSeedsRegex() })
        {
            if (pattern.Match(text) is { Success: true } match && TryParseSeedCount(match.Groups["count"].Value, out var count))
            {
                return (count, match.Index, match.Length);
            }
        }

        return null;
    }

    private static bool TryParseSeedCount(string raw, out int count) =>
        int.TryParse(raw, NumberStyles.None, CultureInfo.InvariantCulture, out count) && count is > 0 and <= 1_000_000;

    /// <summary>Matches gram weights while ignoring leading uppercase stock codes such as "88G" at position 0.</summary>
    private static Match? MatchGrams(string text)
    {
        foreach (Match match in GramsCueRegex().Matches(text))
        {
            if (match.Index == 0 && LeadingStockCodeRegex().IsMatch(match.Value))
            {
                continue;
            }

            return match;
        }

        return null;
    }

    private static DateOnly? ParseMonthEnd(string monthText, string yearText)
    {
        if (!int.TryParse(yearText, NumberStyles.None, CultureInfo.InvariantCulture, out var year))
        {
            return null;
        }

        if (year < 100)
        {
            year += 2000;
        }

        if (year is < 2000 or > 2100)
        {
            return null;
        }

        var month = int.TryParse(monthText, NumberStyles.None, CultureInfo.InvariantCulture, out var numeric)
            ? numeric
            : monthText.Trim().ToLowerInvariant() switch
            {
                "jan" or "january" => 1,
                "feb" or "february" => 2,
                "mar" or "march" => 3,
                "apr" or "april" => 4,
                "may" => 5,
                "jun" or "june" => 6,
                "jul" or "july" => 7,
                "aug" or "august" => 8,
                "sep" or "sept" or "september" => 9,
                "oct" or "october" => 10,
                "nov" or "november" => 11,
                "dec" or "december" => 12,
                _ => 0,
            };

        return month is >= 1 and <= 12 ? new DateOnly(year, month, DateTime.DaysInMonth(year, month)) : null;
    }

    private static string CleanQuery(string working, string fallback)
    {
        var cleaned = InlinePassportBlockRegex().Replace(working, " ");
        cleaned = LeadingSupplierCodeRegex().Replace(cleaned, string.Empty);
        cleaned = PacketNoiseRegex().Replace(cleaned, " ");
        cleaned = SeparatorCleanupRegex().Replace(cleaned, " ").Trim(' ', '-', '–', '—', ',', ';', ':', '/');
        return string.IsNullOrWhiteSpace(cleaned) ? fallback : cleaned;
    }

    [GeneratedRegex(@"\bseeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SeedsWordRegex();

    [GeneratedRegex(@"^\s*(?<count>\d{1,6})\s*[x×]\s*(?:seeds?\b)?", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LeadingMultiplySeedRegex();

    [GeneratedRegex(@"(?:[-\u2013\u2014,\s]|^)(?<count>\d{1,6})\s*[x×]\s*(?:(?:chilli|chili|pepper|herb|flower|vegetable|veg|heirloom|organic)\s+)?seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex ExplicitXSeedsRegex();

    [GeneratedRegex(@"\bseeds?\s*(?:[x×]\s*)?(?<count>\d{1,6})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SeedsAfterCountRegex();

    [GeneratedRegex(@"(?:[-\u2013\u2014,\s]|^)(?<count>\d{1,6})\s*(?:(?:chilli|chili|pepper|herb|flower|vegetable|veg|heirloom|organic)\s+)?seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex ExplicitSeedsRegex();

    [GeneratedRegex(@"\b(?<count>\d{1,4})\s*(?:pkt|pkts|packet|packets)\b|\bseed\s+packet\b|\bseeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PacketCueRegex();

    [GeneratedRegex(@"(?:[-–—,\s]|^)(?<grams>\d+(?:\.\d{1,3})?)\s*g(?:rams?)?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex GramsCueRegex();

    [GeneratedRegex(@"^\d+G$", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LeadingStockCodeRegex();

    [GeneratedRegex(@"\bfree\s+(?:uk\s+)?(?:carriage|delivery|postage|shipping|p\s*&\s*p)\b|\b(?:for|in|ideal\s+for|suitable\s+for|great\s+for)\s+(?:patio\s+|balcony\s+|container\s+|hanging\s+)?pots?\b|\bgrown\s+peat[\s-]free\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex BenignSundryMentionRegex();

    [GeneratedRegex(@"\b(?:pots|cane|feed|coco)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SundryWordRegex();

    [GeneratedRegex(@"\b(?:garlic(?!\s+chives)|onion\s+sets?|shallot\s+sets?|seed\s+potato(?:es)?|bulbs?|corms?|tubers?|rhizomes?|(?:rhubarb|asparagus|hosta|perennial|strawberry)\s+crowns?|bare[\s-]root|plug\s+plants?|strawberry\s+runners?)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex VegetativeStockRegex();

    [GeneratedRegex(@"\s*[-–—]\s*(?<count>\d{1,6})\s*$", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex BareTrailingNumberRegex();

    [GeneratedRegex(@"\b(?:lot|batch)\s*(?:no\.?|#|:)?\s*(?<lot>[A-Z0-9][A-Z0-9\-/]{2,30})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LotRegex();

    [GeneratedRegex(@"\b(?:sow\s*by|use\s*by|best\s*before)\s*:?\s*(?<month>\d{1,2}|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*[/\-\s]\s*(?<year>\d{2,4})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SowByRegex();

    [GeneratedRegex(@"\b(?:pkt|pkts|packet|packets|f1\s+hybrid)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PacketNoiseRegex();

    [GeneratedRegex(@"\(\s*(?:plant\s+passport|ppport|ppp|pp)\b[^)]*\)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex InlinePassportBlockRegex();

    [GeneratedRegex(@"^(?:[A-Z]{2,6}[\s\-]+\d{1,5}[A-Z]?|\d{1,5}[A-Z]{1,3})\s+", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LeadingSupplierCodeRegex();

    [GeneratedRegex(@"\s{2,}", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SeparatorCleanupRegex();
}
