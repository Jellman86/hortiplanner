using System.Globalization;
using System.Text.RegularExpressions;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Deterministic extraction of seed packet cues from an invoice line description.
/// Bare trailing numbers stay uncertain, and unlabelled dates are never assumed to be sow-by dates.
/// </summary>
internal static partial class SeedLineParser
{
    internal sealed record InlinePassportDetails(
        string RawText,
        string? BotanicalName,
        string? RegistrationNumber,
        string? TraceabilityCode,
        string? OriginCountry);

    internal sealed record DraftSeedDetails(
        string PlantQuery,
        int? SeedsPerPacket,
        string? PacketSays,
        string? SourceReference,
        DateOnly? SowBy,
        IReadOnlyList<string> UnsureFields,
        string? DisplayName = null,
        string? SupplierCode = null,
        InlinePassportDetails? InlinePassport = null,
        string? ExtraNotes = null,
        string? BotanicalHint = null);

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

    private static readonly HashSet<string> PreserveUppercaseTokens = new(StringComparer.Ordinal)
    {
        "AGM",
        "RHS",
        "USA",
        "UK",
    };

    private static readonly HashSet<string> SeoSegmentStopwords = new(StringComparer.OrdinalIgnoreCase)
    {
        "perennial",
        "annual",
        "biennial",
        "hardy",
        "half",
        "flower",
        "flowers",
        "vegetable",
        "vegetables",
        "veg",
        "herb",
        "herbs",
        "variety",
        "varieties",
        "free",
        "delivery",
        "finest",
        "stunning",
        "elegant",
        "fragrant",
        "aromatic",
        "rare",
        "tall",
        "compact",
        "dwarf",
        "fast",
        "growing",
        "early",
        "bloom",
        "blooms",
        "flowering",
        "simple",
        "to",
        "grow",
        "sweet",
        "fresh",
        "large",
        "cutting",
        "bedding",
        "for",
        "pots",
        "and",
        "&",
        "garden",
        "gardens",
        "seed",
        "seeds",
        "red",
        "white",
        "blue",
        "yellow",
        "pink",
        "orange",
        "purple",
        "green",
        "black",
        "high",
        "yield",
    };

    private static readonly HashSet<string> NonBotanicalWords = new(SeoSegmentStopwords, StringComparer.OrdinalIgnoreCase)
    {
        "hybrid",
        "mix",
        "mixed",
        "plant",
        "plants",
        "scotch",
        "english",
        "italian",
        "french",
        "chinese",
        "swiss",
        "giant",
        "golden",
        "gold",
        "ruby",
        "crimson",
        "silver",
        "scarlet",
        "wholesale",
        "organic",
        "bulk",
        "pack",
        "packet",
        "hot",
        "mild",
        "chilli",
        "pepper",
        "tomato",
        "pansy",
        "lettuce",
        "cosmos",
        "phlox",
        "lavender",
        "sage",
        "cabbage",
        "marigold",
        "doubles",
        "single",
        "super",
    };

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

    public static DraftSeedDetails Parse(string description)
    {
        var original = description.Trim();
        var (working, inlinePassport) = ExtractInlinePassport(original);
        var supplierCode = ExtractSupplierCode(working);
        var (cleanedForDisplay, extraNotes) = ExtractExtraNotes(working);
        var unsure = new List<string>();
        DateOnly? sowBy = null;

        var (afterLot, sourceRef) = ExtractLotReference(working);
        cleanedForDisplay = RemoveLotReference(cleanedForDisplay);
        working = afterLot;
        sourceRef ??= inlinePassport?.TraceabilityCode;

        if (SowByRegex().Match(working) is { Success: true } sowByMatch)
        {
            sowBy = ParseMonthEnd(sowByMatch.Groups["month"].Value, sowByMatch.Groups["year"].Value);
            working = working.Remove(sowByMatch.Index, sowByMatch.Length);
            cleanedForDisplay = SowByRegex().Replace(cleanedForDisplay, " ");
        }

        (working, cleanedForDisplay, var seedsPerPacket, var packetSays) = ExtractQuantityAndWeight(working, cleanedForDisplay, unsure);
        var qualifiers = new List<string>();
        var workingResult = StripEcommerceNoise(working, qualifiers: null);
        var displayResult = StripEcommerceNoise(cleanedForDisplay, qualifiers);
        var mergedNotes = MergeNotes(extraNotes, qualifiers);
        var botanicalHint = inlinePassport?.BotanicalName is null ? (displayResult.BotanicalHint ?? workingResult.BotanicalHint) : null;

        var query = CleanQuery(workingResult.Cleaned, original);
        var displayName = BuildDisplayName(displayResult.Cleaned, query);
        return new DraftSeedDetails(query, seedsPerPacket, packetSays, sourceRef, sowBy, unsure, displayName, supplierCode, inlinePassport, mergedNotes, botanicalHint);
    }

    private static string? MergeNotes(string? extraNotes, List<string> qualifiers)
    {
        var parts = new List<string>();
        if (!string.IsNullOrWhiteSpace(extraNotes))
        {
            parts.Add(extraNotes);
        }

        foreach (var qualifier in qualifiers)
        {
            if (!parts.Contains(qualifier, StringComparer.OrdinalIgnoreCase))
            {
                parts.Add(qualifier);
            }
        }

        return parts.Count == 0 ? null : string.Join("; ", parts);
    }

    private static (string Cleaned, string? BotanicalHint) StripEcommerceNoise(string text, List<string>? qualifiers)
    {
        var stripped = HybridRegex().Replace(text, "F1");
        stripped = LeadingSupplierCodeRegex().Replace(stripped.TrimStart(), string.Empty);
        stripped = ExtractQualifierFlags(stripped, qualifiers);
        stripped = EcommercePhraseRegex().Replace(stripped, " ");

        var segments = DashSegmentSplitRegex().Split(stripped);
        var kept = new List<string>(segments.Length);
        string? botanicalHint = null;

        for (var i = 0; i < segments.Length; i++)
        {
            var seg = CleanSegmentText(segments[i]);
            if (string.IsNullOrWhiteSpace(seg))
            {
                continue;
            }

            if (i > 0 && botanicalHint is null && TryExtractBinomialHint(seg, out var binomial))
            {
                botanicalHint = binomial;
                continue;
            }

            if (i > 0 && IsSeoNoiseSegment(seg))
            {
                continue;
            }

            kept.Add(seg);
        }

        var joined = kept.Count > 0 ? string.Join(" - ", kept) : CleanSegmentText(stripped);
        return (joined, botanicalHint);
    }

    private static string ExtractQualifierFlags(string text, List<string>? qualifiers)
    {
        return QualifierWordRegex().Replace(text, match =>
        {
            if (qualifiers is not null)
            {
                var label = match.Groups["tag"].Value.Trim().ToLowerInvariant() switch
                {
                    "organic" => "Organic",
                    "wholesale" => "Wholesale",
                    _ => "Bulk pack",
                };
                qualifiers.Add(label);
            }

            return " ";
        });
    }

    private static string CleanSegmentText(string segment)
    {
        var cleaned = EcommercePhraseRegex().Replace(segment, " ");
        cleaned = PacketNoiseRegex().Replace(cleaned, " ");
        cleaned = TrailingSeedWordRegex().Replace(cleaned, " ");
        cleaned = SeparatorCleanupRegex().Replace(cleaned, " ").Trim(' ', '-', '–', '—', ',', ';', ':', '/');
        return cleaned;
    }

    private static bool TryExtractBinomialHint(string segment, out string botanical)
    {
        var parts = segment.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length != 2)
        {
            botanical = string.Empty;
            return false;
        }

        if (!IsBotanicalCandidateWord(parts[0]) || !IsBotanicalCandidateWord(parts[1]))
        {
            botanical = string.Empty;
            return false;
        }

        if (NonBotanicalWords.Contains(parts[0]) || NonBotanicalWords.Contains(parts[1]))
        {
            botanical = string.Empty;
            return false;
        }

        botanical = $"{char.ToUpperInvariant(parts[0][0])}{parts[0][1..].ToLowerInvariant()} {parts[1].ToLowerInvariant()}";
        return true;
    }

    private static bool IsBotanicalCandidateWord(string word) =>
        word.Length >= 3 && char.IsUpper(word[0]) && word.All(char.IsLetter);

    private static bool IsSeoNoiseSegment(string segment)
    {
        var words = segment.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return words.Length > 0 && words.All(word => SeoSegmentStopwords.Contains(word.Trim(',', '.', ';', ':')));
    }

    private static (string Working, string Display, int? SeedsPerPacket, string? PacketSays) ExtractQuantityAndWeight(
        string working,
        string display,
        List<string> unsure)
    {
        if (MatchSeedCount(working) is { } seedMatch)
        {
            var nextWorking = ReplaceCountMatch(working, seedMatch.Index, seedMatch.Length, seedMatch.KeepWord);
            var nextDisplay = MatchSeedCount(display) is { } displayMatch
                ? ReplaceCountMatch(display, displayMatch.Index, displayMatch.Length, displayMatch.KeepWord)
                : display;
            return (nextWorking, nextDisplay, seedMatch.Count, $"{seedMatch.Count} seeds");
        }

        if (MatchGrams(working) is { } gramMatch)
        {
            return (working.Remove(gramMatch.Index, gramMatch.Length), GramsCueRegex().Replace(display, " "), null, $"{gramMatch.Groups["grams"].Value} g");
        }

        if (BareTrailingNumberRegex().Match(working) is { Success: true } bareMatch
            && int.TryParse(bareMatch.Groups["count"].Value, NumberStyles.None, CultureInfo.InvariantCulture, out var bare)
            && bare is >= 5 and <= 100_000)
        {
            unsure.Add("seedsPerPacket");
            return (working.Remove(bareMatch.Index, bareMatch.Length), BareTrailingNumberRegex().Replace(display, " "), bare, $"{bare} seeds");
        }

        return (working, display, null, null);
    }

    private static string ReplaceCountMatch(string source, int index, int length, string keepWord)
    {
        var replacement = string.IsNullOrEmpty(keepWord)
            ? string.Empty
            : index == 0
                ? keepWord
                : $" {keepWord}";
        return string.Concat(source.AsSpan(0, index), replacement, source.AsSpan(index + length));
    }

    private static (string Working, string? SourceRef) ExtractLotReference(string working)
    {
        foreach (Match lotMatch in LotRegex().Matches(working))
        {
            var candidate = lotMatch.Groups["lot"].Value.Trim();
            if (LotStopwords.Contains(candidate))
            {
                continue;
            }

            return (working.Remove(lotMatch.Index, lotMatch.Length), candidate);
        }

        return (working, null);
    }

    private static string RemoveLotReference(string text)
    {
        foreach (Match lotMatch in LotRegex().Matches(text))
        {
            if (!LotStopwords.Contains(lotMatch.Groups["lot"].Value.Trim()))
            {
                return text.Remove(lotMatch.Index, lotMatch.Length);
            }
        }

        return text;
    }

    private static (string Working, InlinePassportDetails? Passport) ExtractInlinePassport(string text)
    {
        var matches = InlinePassportBlockRegex().Matches(text);
        if (matches.Count == 0)
        {
            return (text, null);
        }

        var firstInner = matches[0].Groups["inner"].Value.Trim();
        var cleaned = InlinePassportBlockRegex().Replace(text, " ");
        return (cleaned, ParseInlinePassport(firstInner));
    }

    private static InlinePassportDetails ParseInlinePassport(string inner)
    {
        var partA = MatchGroup(PassportPartARegex(), inner);
        var partB = MatchGroup(PassportPartBRegex(), inner) ?? MatchGroup(UnlabelledGbRegRegex(), inner);
        var rawC = MatchGroup(PassportPartCRegex(), inner);
        var cleanedC = rawC is null ? null : PassportLotPrefixRegex().Replace(rawC, string.Empty).Trim(' ', '.', ':', '-');
        var partC = !string.IsNullOrWhiteSpace(cleanedC) && !LotStopwords.Contains(cleanedC) ? cleanedC : null;
        var rawD = MatchGroup(PassportPartDRegex(), inner)?.ToUpperInvariant();
        var partD = rawD is { Length: 2 } && char.IsAsciiLetterUpper(rawD[0]) && char.IsAsciiLetterUpper(rawD[1]) ? rawD : null;
        return new InlinePassportDetails(inner, partA, partB, partC, partD);
    }

    private static string? MatchGroup(Regex pattern, string text)
    {
        var match = pattern.Match(text);
        if (!match.Success)
        {
            return null;
        }

        var value = match.Groups["val"].Value.Trim(' ', '.', ':', ';', '-');
        return string.IsNullOrWhiteSpace(value) ? null : value;
    }

    private static string? ExtractSupplierCode(string working)
    {
        var match = LeadingSupplierCodeRegex().Match(working.TrimStart());
        return match.Success ? SeparatorCleanupRegex().Replace(match.Groups["code"].Value.Trim(), " ") : null;
    }

    private static (string Cleaned, string? ExtraNotes) ExtractExtraNotes(string working)
    {
        var notes = new List<string>();
        var stripped = PromoNoteRegex().Replace(working, match =>
        {
            var inner = match.Groups["inner"].Value.Trim();
            if (!string.IsNullOrWhiteSpace(inner))
            {
                notes.Add(inner);
            }
            return " ";
        });
        return (stripped, notes.Count == 0 ? null : string.Join("; ", notes));
    }

    private static (int Count, int Index, int Length, string KeepWord)? MatchSeedCount(string text)
    {
        // Prefer explicit "1100x ..." or leading bare "700 ... Seeds" counts when "seeds" appears, keeping cultivar numbers like "Great Lakes 118 Seeds" intact.
        if (SeedsWordRegex().IsMatch(text))
        {
            if (LeadingMultiplySeedRegex().Match(text) is { Success: true } leading
                && TryParseSeedCount(leading.Groups["count"].Value, out var leadingCount))
            {
                return (leadingCount, leading.Index, leading.Length, string.Empty);
            }

            if (LeadingBareSeedRegex().Match(text) is { Success: true } bareLeading
                && !LeadingSupplierCodeRegex().IsMatch(text.TrimStart())
                && TryParseSeedCount(bareLeading.Groups["count"].Value, out var bareLeadingCount))
            {
                return (bareLeadingCount, bareLeading.Index, bareLeading.Length, string.Empty);
            }
        }

        foreach (var pattern in new[] { ExplicitXSeedsRegex(), SeedsAfterCountRegex(), ExplicitSeedsRegex() })
        {
            if (pattern.Match(text) is { Success: true } match && TryParseSeedCount(match.Groups["count"].Value, out var count))
            {
                return (count, match.Index, match.Length, match.Groups["keep"].Value.Trim());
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
        var cleaned = InlinePassportBlockRegex().Replace(working, " ").TrimStart();
        cleaned = LeadingSupplierCodeRegex().Replace(cleaned, string.Empty);
        cleaned = PacketNoiseRegex().Replace(cleaned, " ");
        cleaned = SeparatorCleanupRegex().Replace(cleaned, " ").Trim(' ', '-', '–', '—', ',', ';', ':', '/');
        return string.IsNullOrWhiteSpace(cleaned) ? fallback : cleaned;
    }

    private static string BuildDisplayName(string cleanedForDisplay, string fallbackQuery)
    {
        var baseText = CleanQuery(cleanedForDisplay, fallbackQuery);
        var parts = baseText.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        for (var i = 0; i < parts.Length; i++)
        {
            parts[i] = NormaliseShoutingToken(parts[i]);
        }

        var joined = string.Join(' ', parts);
        return string.IsNullOrWhiteSpace(joined) ? fallbackQuery : joined;
    }

    private static string NormaliseShoutingToken(string token)
    {
        var letters = token.Where(char.IsLetter).ToArray();
        if (letters.Length < 3 || !letters.All(char.IsUpper))
        {
            return token;
        }

        var coreUpper = new string(letters);
        if (PreserveUppercaseTokens.Contains(coreUpper))
        {
            return token;
        }

        var seenFirst = false;
        var chars = token.ToCharArray();
        for (var i = 0; i < chars.Length; i++)
        {
            if (!char.IsLetter(chars[i]))
            {
                continue;
            }

            chars[i] = seenFirst ? char.ToLowerInvariant(chars[i]) : char.ToUpperInvariant(chars[i]);
            seenFirst = true;
        }

        return new string(chars);
    }

    [GeneratedRegex(@"\bseeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SeedsWordRegex();

    [GeneratedRegex(@"^\s*(?<count>\d{1,6})\s*[x×]\s*(?:seeds?\b)?", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LeadingMultiplySeedRegex();

    [GeneratedRegex(@"^\s*(?<count>\d{1,6})\s+(?=\p{L})", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LeadingBareSeedRegex();

    [GeneratedRegex(@"(?:[-\u2013\u2014,\s]|^)(?<count>\d{1,6})\s*[x×]\s*(?:(?<keep>chilli|chili|pepper)\s+)?(?:(?:herb|flower|vegetable|veg|heirloom|organic)\s+)?seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex ExplicitXSeedsRegex();

    [GeneratedRegex(@"\bseeds?\s*(?:[x×]\s*)?(?<count>\d{1,6})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SeedsAfterCountRegex();

    [GeneratedRegex(@"(?:[-\u2013\u2014,\s]|^)(?<count>\d{1,6})\s*(?:(?<keep>chilli|chili|pepper)\s+)?(?:(?:herb|flower|vegetable|veg|heirloom|organic)\s+)?seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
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

    [GeneratedRegex(@"\bf1\s+hybrid\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex HybridRegex();

    [GeneratedRegex(@"\b(?:pkt|pkts|packet|packets)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PacketNoiseRegex();

    [GeneratedRegex(@"(?:^|[-\u2013\u2014,\s])\b(?<tag>organic|wholesale|bulk\s+pack)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex QualifierWordRegex();

    [GeneratedRegex(@"\b(?:for\s+(?:pots\s*(?:&|and)\s*gardens?|gardens?)|free\s+(?:uk\s+)?(?:delivery|postage|shipping)|stunning\s+tall\s+white\s+flowers)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex EcommercePhraseRegex();

    [GeneratedRegex(@"\b(?:(?:flower|herb|vegetable|veg)\s+)?seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex TrailingSeedWordRegex();

    [GeneratedRegex(@"\s+[-\u2013\u2014]\s+", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex DashSegmentSplitRegex();

    [GeneratedRegex(@"\(\s*(?:plant\s+passport|ppport|ppp|pp)\b[\s.:,-]*(?<inner>[^)]*)\)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex InlinePassportBlockRegex();

    [GeneratedRegex(@"\(\s*(?<inner>[^)]*\b(?:free\s+of\s+charge|lower\s+germ(?:ination)?|o/p|foc|substitute(?:d)?)\b[^)]*)\)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PromoNoteRegex();

    [GeneratedRegex(@"(?:^|[\s.;,])A\s*[.:]\s*(?<val>.*?)(?=\s*\b[BCD]\s*[.:]|$)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PassportPartARegex();

    [GeneratedRegex(@"(?:^|[\s.;,])B\s*[.:]\s*(?<val>[A-Za-z0-9][A-Za-z0-9\s\-/]{2,28}?)(?=\s*\b[CD]\s*[.:]|$)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PassportPartBRegex();

    [GeneratedRegex(@"(?<val>\bGB\s*\d{4,8}\b)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex UnlabelledGbRegRegex();

    [GeneratedRegex(@"(?:^|[\s.;,])C\s*[.:]\s*(?<val>.*?)(?=\s*\bD\s*[.:]|$)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PassportPartCRegex();

    [GeneratedRegex(@"^(?:lot|batch)\b\s*(?:no\.?|#|:)?\s*", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PassportLotPrefixRegex();

    [GeneratedRegex(@"(?:^|[\s.;,])D\s*[.:]\s*(?<val>[A-Za-z]{2})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex PassportPartDRegex();

    [GeneratedRegex(@"^(?<code>[A-Z]{2,6}[\s\-]+\d{1,5}[A-Z]?(?:\s+SP)?|\d{1,5}[A-Z]{1,3})\s+", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LeadingSupplierCodeRegex();

    [GeneratedRegex(@"\s{2,}", RegexOptions.CultureInvariant, 1000)]
    private static partial Regex SeparatorCleanupRegex();
}
