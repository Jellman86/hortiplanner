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
        "pots",
        "labels",
        "cane",
        "canes",
        "fleece",
        "feed",
        "fertiliser",
        "fertilizer",
    ];

    public static bool IsSundryCue(string description)
    {
        var lower = description.Trim().ToLowerInvariant();
        return SundryPhrases.Any(phrase => lower.Contains(phrase, StringComparison.Ordinal));
    }

    public static bool IsSeedCue(string description)
    {
        if (string.IsNullOrWhiteSpace(description) || IsSundryCue(description))
        {
            return false;
        }

        return ExplicitSeedsRegex().IsMatch(description)
            || PacketCueRegex().IsMatch(description)
            || GramsCueRegex().IsMatch(description);
    }

    public static DraftSeedDetails Parse(string description)
    {
        var original = description.Trim();
        var working = original;
        var unsure = new List<string>();
        int? seedsPerPacket = null;
        string? packetSays = null;
        string? sourceRef = null;
        DateOnly? sowBy = null;

        if (LotRegex().Match(working) is { Success: true } lotMatch)
        {
            sourceRef = lotMatch.Groups["lot"].Value.Trim();
            working = working.Remove(lotMatch.Index, lotMatch.Length);
        }

        if (SowByRegex().Match(working) is { Success: true } sowByMatch)
        {
            sowBy = ParseMonthEnd(sowByMatch.Groups["month"].Value, sowByMatch.Groups["year"].Value);
            working = working.Remove(sowByMatch.Index, sowByMatch.Length);
        }

        if (ExplicitSeedsRegex().Match(working) is { Success: true } seedMatch
            && int.TryParse(seedMatch.Groups["count"].Value, NumberStyles.None, CultureInfo.InvariantCulture, out var count)
            && count is > 0 and <= 1_000_000)
        {
            seedsPerPacket = count;
            packetSays = $"{count} seeds";
            working = working.Remove(seedMatch.Index, seedMatch.Length);
        }
        else if (GramsCueRegex().Match(working) is { Success: true } gramMatch)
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
        var cleaned = PacketNoiseRegex().Replace(working, " ");
        cleaned = SeparatorCleanupRegex().Replace(cleaned, " ").Trim(' ', '-', '–', '—', ',', ';', ':', '/');
        return string.IsNullOrWhiteSpace(cleaned) ? fallback : cleaned;
    }

    [GeneratedRegex(@"(?:[-–—,\s]|^)(?<count>\d{1,6})\s*seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex ExplicitSeedsRegex();

    [GeneratedRegex(@"\b(?<count>\d{1,4})\s*(?:pkt|pkts|packet|packets)\b|\bseed\s+packet\b|\bseeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PacketCueRegex();

    [GeneratedRegex(@"(?:[-–—,\s]|^)(?<grams>\d+(?:\.\d{1,3})?)\s*g(?:rams?)?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex GramsCueRegex();

    [GeneratedRegex(@"\s*[-–—]\s*(?<count>\d{1,6})\s*$", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex BareTrailingNumberRegex();

    [GeneratedRegex(@"\b(?:lot|batch)\s*(?:no\.?|#|:)?\s*(?<lot>[A-Z0-9][A-Z0-9\-/]{2,30})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LotRegex();

    [GeneratedRegex(@"\b(?:sow\s*by|use\s*by|best\s*before)\s*:?\s*(?<month>\d{1,2}|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*[/\-\s]\s*(?<year>\d{2,4})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SowByRegex();

    [GeneratedRegex(@"\b(?:pkt|pkts|packet|packets|f1\s+hybrid)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PacketNoiseRegex();

    [GeneratedRegex(@"\s{2,}", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SeparatorCleanupRegex();
}
