using System.Globalization;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;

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

    private static readonly HashSet<string> SeoCoreKeywords = new(StringComparer.OrdinalIgnoreCase)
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
        "postage",
        "shipping",
        "finest",
        "stunning",
        "elegant",
        "fragrant",
        "aromatic",
        "rare",
        "fast",
        "growing",
        "bloom",
        "blooms",
        "flowering",
        "simple",
        "grow",
        "fresh",
        "cutting",
        "bedding",
        "pots",
        "garden",
        "gardens",
        "seed",
        "seeds",
        "yield",
    };

    private static readonly HashSet<string> SeoModifierWords = new(StringComparer.OrdinalIgnoreCase)
    {
        "tall",
        "compact",
        "dwarf",
        "early",
        "sweet",
        "large",
        "high",
        "to",
        "for",
        "and",
        "&",
        "red",
        "white",
        "blue",
        "yellow",
        "pink",
        "orange",
        "purple",
        "green",
        "black",
    };

    private static readonly HashSet<string> KnownBotanicalGenera = new(StringComparer.OrdinalIgnoreCase)
    {
        "Achillea", "Ageratum", "Agrostemma", "Alcea", "Allium", "Alstroemeria", "Alyssum", "Amaranthus", "Ammi",
        "Anemone", "Anethum", "Antirrhinum", "Apium", "Aquilegia", "Armeria", "Artemisia", "Asclepias", "Aster",
        "Astilbe", "Astrantia", "Aubrieta", "Begonia", "Bellis", "Beta", "Borago", "Brassica", "Briza", "Brunnera",
        "Buddleja", "Calendula", "Callistephus", "Campanula", "Canna", "Capsicum", "Catananche", "Celosia",
        "Centaurea", "Cerinthe", "Chamaemelum", "Cheiranthus", "Chrysanthemum", "Cichorium", "Clarkia", "Clematis",
        "Cleome", "Cobaea", "Coleus", "Consolida", "Coreopsis", "Coriandrum", "Cosmos", "Crocosmia", "Cucumis",
        "Cucurbita", "Cymbopogon", "Cynara", "Cynoglossum", "Dahlia", "Daucus", "Delphinium", "Dianthus", "Digitalis",
        "Dimorphotheca", "Doronicum", "Echinacea", "Echinops", "Echium", "Erigeron", "Eruca", "Eryngium", "Erysimum",
        "Eschscholzia", "Euphorbia", "Eustoma", "Foeniculum", "Fragaria", "Freesia", "Fuchsia", "Gaillardia",
        "Gaura", "Gazania", "Gentiana", "Geranium", "Geum", "Gilia", "Gladiolus", "Gomphrena", "Gypsophila",
        "Helenium", "Helianthus", "Helichrysum", "Heliopsis", "Helleborus", "Hemerocallis", "Hesperis",
        "Heteropappus", "Heuchera", "Hibiscus", "Hosta", "Hyssopus", "Iberis", "Impatiens", "Inula", "Ipomoea",
        "Iris", "Knautia", "Kniphofia", "Lactuca", "Lagurus", "Lathyrus", "Lavandula", "Lavatera", "Liatris",
        "Limonium", "Linaria", "Linum", "Lobelia", "Lobularia", "Lunaria", "Lupinus", "Lychnis", "Lysimachia",
        "Malope", "Malva", "Matricaria", "Matthiola", "Meconopsis", "Melissa", "Mentha", "Mimulus", "Mirabilis",
        "Moluccella", "Monarda", "Myosotis", "Nemesia", "Nemophila", "Nepeta", "Nicotiana", "Nierembergia",
        "Nigella", "Ocimum", "Oenothera", "Origanum", "Orlaya", "Osteospermum", "Panicum", "Papaver", "Pastinaca",
        "Pelargonium", "Pennisetum", "Penstemon", "Persicaria", "Petroselinum", "Petunia", "Phacelia", "Phaseolus",
        "Phlox", "Physalis", "Pisum", "Platycodon", "Polemonium", "Portulaca", "Potentilla", "Primula", "Pulsatilla",
        "Ranunculus", "Raphanus", "Reseda", "Ricinus", "Rosmarinus", "Rudbeckia", "Rumex", "Salpiglossis", "Salvia",
        "Sanguisorba", "Sanvitalia", "Saponaria", "Satureja", "Scabiosa", "Schizanthus", "Sedum", "Sempervivum",
        "Senecio", "Sidalcea", "Silene", "Sisyrinchium", "Solanum", "Solidago", "Spinacia", "Stachys", "Stipa",
        "Tagetes", "Tanacetum", "Teucrium", "Thalictrum", "Thunbergia", "Thymus", "Tithonia", "Trachelium",
        "Trifolium", "Trollius", "Tropaeolum", "Valeriana", "Valerianella", "Verbascum", "Verbena", "Veronica",
        "Veronicastrum", "Vicia", "Vinca", "Viola", "Xerochrysum", "Zea", "Zinnia",
    };

    private static readonly HashSet<string> KnownBotanicalEpithets = new(StringComparer.OrdinalIgnoreCase)
    {
        "africana", "alata", "alba", "alpina", "altissima", "americana", "amoena", "ananassa", "angustifolia", "annua",
        "annuum", "annuus", "aquatica", "arenaria", "argentea", "aromatica", "arvensis", "atropurpurea", "atrosanguinea",
        "aurea", "autumnalis", "baccatum", "barbatus", "basilicum", "bicolor", "biennis", "bipinnatus", "bonariensis",
        "bracteatum", "caerulea", "californica", "campestris", "canadensis", "capitata", "carota", "cataria",
        "caudatus", "cepa", "chiloense", "chinense", "chinensis", "citratus", "coccinea", "coccineus", "communis",
        "compacta", "consolida", "cordata", "cornuta", "crispum", "cyanus", "damascena", "didyma", "domestica",
        "drummondii", "ecklonis", "elata", "elegans", "erecta", "erinus", "europaea", "faba", "farinosa",
        "flexuosa", "flexuosus", "floribunda", "fragrans", "frutescens", "glabra", "glauca", "globosa",
        "gracilis", "grandiflora", "graveolens", "hirta", "hispida", "hispidus", "hortensis", "houstonianum",
        "humilis", "hybrida", "hybridum", "hybridus", "imperialis", "incana", "indica", "intybus", "japonica",
        "lanceolata", "latifolia", "linearis", "littoralis", "locusta", "longifolia", "lutea", "lycopersicum",
        "maculata", "major", "majus", "maritima", "maxima", "mays", "medium", "melongena", "menziesii",
        "meyendorfii", "mexicana", "minima", "minor", "mirabilis", "mollis", "montana", "moschata", "multiflora",
        "murielae", "nana", "napus", "nemorosa", "nigra", "nobilis", "noctiflora", "nutans", "occidentalis",
        "odorata", "odoratus", "officinalis", "oleracea", "orientalis", "ovata", "palustris", "paniculata",
        "parviflora", "patens", "patula", "pendula", "pepo", "perennis", "peruviana", "phoeniceum", "pinnata",
        "piperita", "planum", "pluvialis", "polyphyllus", "porrum", "praecox", "pratensis", "procumbens",
        "pubescens", "pulchella", "pumila", "purpurea", "purpureum", "purpureus", "rapa", "refracta", "regalis",
        "repens", "rhoeas", "rigens", "ritro", "rosea", "rosmarinus", "rotundifolia", "rubra", "sanguinea",
        "sativa", "sativum", "sativus", "saxatilis", "scandens", "schoenoprasum", "semperflorens", "sempervirens",
        "sibirica", "sinensis", "sinuata", "speciosa", "spectabilis", "spicata", "spicatum", "splendens",
        "stricta", "suaveolens", "sulphureus", "sylvestris", "tenuifolia", "tinctoria", "tomentosa", "tricolor",
        "tuberosum", "umbellata", "uvaria", "variegata", "verna", "vernalis", "versicolor", "vesicaria",
        "violacea", "viridis", "visnaga", "vulgare", "vulgaris", "walleriana", "zonale",
    };

    private static readonly string[] LatinEpithetSuffixes =
    [
        "ifolia",
        "iflora",
        "oides",
        "escens",
        "ensis",
        "iformis",
        "carpa",
        "carpum",
        "phylla",
        "phyllum",
        "stachys",
    ];

    private static readonly HashSet<string> NonBotanicalEpithetWords = new(SeoCoreKeywords, StringComparer.OrdinalIgnoreCase)
    {
        "red", "white", "blue", "yellow", "pink", "orange", "purple", "green", "black",
        "dwarf", "tall", "compact", "early", "sweet", "large", "high",
        "hybrid", "mix", "mixed", "plant", "plants", "pack", "packet", "packets",
        "organic", "wholesale", "bulk", "heirloom", "hot", "mild", "wild",
        "double", "doubles", "single", "giant", "mini", "super", "king", "queen",
        "palace", "jekyll", "reaper", "sorbet", "star", "sun", "moon", "fire",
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

        var qualifiers = new List<string>();
        working = ExtractQualifierFlags(working, qualifiers: null);
        cleanedForDisplay = ExtractQualifierFlags(cleanedForDisplay, qualifiers);

        (working, cleanedForDisplay, var seedsPerPacket, var packetSays) = ExtractQuantityAndWeight(working, cleanedForDisplay, unsure);
        var extractBotanicalHint = inlinePassport?.BotanicalName is null;
        var workingResult = StripEcommerceNoise(working, extractBotanicalHint);
        var displayResult = StripEcommerceNoise(cleanedForDisplay, extractBotanicalHint);
        var mergedNotes = MergeNotes(extraNotes, qualifiers);
        var botanicalHint = extractBotanicalHint ? (displayResult.BotanicalHint ?? workingResult.BotanicalHint) : null;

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

        parts.AddRange(qualifiers.Distinct(StringComparer.OrdinalIgnoreCase).Where(qualifier => !parts.Contains(qualifier, StringComparer.OrdinalIgnoreCase)));

        return parts.Count == 0 ? null : string.Join("; ", parts);
    }

    private static (string Cleaned, string? BotanicalHint) StripEcommerceNoise(string text, bool extractBotanicalHint)
    {
        var stripped = HybridRegex().Replace(text, "F1");
        stripped = LeadingSupplierCodeRegex().Replace(stripped.TrimStart(), string.Empty);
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

            if (i > 0 && extractBotanicalHint && botanicalHint is null && TryExtractBinomialHint(seg, out var binomial))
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

        var genus = parts[0];
        var epithet = parts[1];
        if (!IsTitleCaseWord(genus) || epithet.Length < 3 || !epithet.All(char.IsLetter))
        {
            botanical = string.Empty;
            return false;
        }

        var epithetIsLowercase = epithet.All(char.IsLower);
        var epithetIsTitleCase = IsTitleCaseWord(epithet);
        if (!epithetIsLowercase && !epithetIsTitleCase)
        {
            botanical = string.Empty;
            return false;
        }

        if (!IsRecognisedBinomial(genus, epithet, epithetIsLowercase))
        {
            botanical = string.Empty;
            return false;
        }

        botanical = $"{char.ToUpperInvariant(genus[0])}{genus[1..].ToLowerInvariant()} {epithet.ToLowerInvariant()}";
        return true;
    }

    private static bool IsRecognisedBinomial(string genus, string epithet, bool epithetIsLowercase)
    {
        var knownGenus = KnownBotanicalGenera.Contains(genus);
        var knownEpithet = KnownBotanicalEpithets.Contains(epithet) || HasLatinEpithetSuffix(epithet);
        if (!epithetIsLowercase)
        {
            return knownGenus && knownEpithet;
        }

        if (knownGenus)
        {
            return !NonBotanicalEpithetWords.Contains(epithet);
        }

        return knownEpithet && !NonBotanicalEpithetWords.Contains(genus);
    }

    private static bool IsTitleCaseWord(string word) =>
        word.Length >= 3 && char.IsUpper(word[0]) && word.Skip(1).All(char.IsLower);

    private static bool HasLatinEpithetSuffix(string word) =>
        LatinEpithetSuffixes.Any(suffix => word.Length > suffix.Length + 1 && word.EndsWith(suffix, StringComparison.OrdinalIgnoreCase));

    private static bool IsSeoNoiseSegment(string segment)
    {
        var words = segment.Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Select(raw => raw.Trim(',', '.', ';', ':'))
            .ToArray();
        return words.Length > 0
            && words.Any(SeoCoreKeywords.Contains)
            && words.All(word => SeoCoreKeywords.Contains(word) || SeoModifierWords.Contains(word));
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
        // Prefer explicit "1100x ..." or leading bare "700 ... Seeds" counts when "seeds" appears, keeping cultivar numbers like "Great Lakes 118 Seeds" intact,
        // unless a small leading pack multiplier ("3x Cosmos 100 Seeds") is followed by an explicit larger seed count.
        if (SeedsWordRegex().IsMatch(text))
        {
            if (LeadingMultiplySeedRegex().Match(text) is { Success: true } leading
                && TryParseSeedCount(leading.Groups["count"].Value, out var leadingCount))
            {
                var remainder = text[(leading.Index + leading.Length)..];
                if (leadingCount <= 20
                    && MatchExplicitSeedPattern(remainder) is { } explicitMatch
                    && explicitMatch.Count > leadingCount
                    && IsLikelyPacketSeedCount(remainder, explicitMatch))
                {
                    return (explicitMatch.Count, leading.Index + leading.Length + explicitMatch.Index, explicitMatch.Length, explicitMatch.KeepWord);
                }

                return (leadingCount, leading.Index, leading.Length, string.Empty);
            }

            if (LeadingBareSeedRegex().Match(text) is { Success: true } bareLeading
                && !LeadingSupplierCodeRegex().IsMatch(text.TrimStart())
                && TryParseSeedCount(bareLeading.Groups["count"].Value, out var bareLeadingCount)
                && IsPlausibleBareLeadingSeedCount(bareLeadingCount))
            {
                return (bareLeadingCount, bareLeading.Index, bareLeading.Length, string.Empty);
            }
        }

        return MatchExplicitSeedPattern(text) is { } found
            ? (found.Count, found.Index, found.Length, found.KeepWord)
            : null;
    }

    private static bool IsLikelyPacketSeedCount(string text, (int Count, int Index, int Length, string KeepWord, bool Unambiguous) match)
    {
        if (match.Unambiguous || match.Count % 5 == 0)
        {
            return true;
        }

        var prefix = text[..match.Index].TrimEnd();
        return prefix.Length > 0 && prefix[^1] is '-' or '\u2013' or '\u2014' or ',' or '(' or ':' or '/';
    }

    private static (int Count, int Index, int Length, string KeepWord, bool Unambiguous)? MatchExplicitSeedPattern(string text)
    {
        var patterns = new (Regex Pattern, bool Unambiguous)[]
        {
            (ExplicitXSeedsRegex(), true),
            (SeedsAfterCountRegex(), true),
            (ExplicitSeedsRegex(), false),
        };
        foreach (var (pattern, unambiguous) in patterns)
        {
            if (pattern.Match(text) is { Success: true } match && TryParseSeedCount(match.Groups["count"].Value, out var count))
            {
                return (count, match.Index, match.Length, match.Groups["keep"].Value.Trim(), unambiguous);
            }
        }

        return null;
    }

    private static bool TryParseSeedCount(string raw, out int count) =>
        int.TryParse(raw, NumberStyles.None, CultureInfo.InvariantCulture, out count) && count is > 0 and <= 1_000_000;

    private static bool IsPlausibleBareLeadingSeedCount(int count) =>
        count <= 9_999 || (count <= 100_000 && count % 500 == 0);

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

    [GeneratedRegex(@"\bseeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex SeedsWordRegex();

    [GeneratedRegex(@"^\s*(?<count>\d{1,6})\s*[x×]\s*(?:seeds?\b)?", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex LeadingMultiplySeedRegex();

    [GeneratedRegex(@"^\s*(?<count>\d{1,6})\s+(?=\p{L})", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex LeadingBareSeedRegex();

    [GeneratedRegex(@"(?:[-\u2013\u2014,\s]|^)(?<count>\d{1,6})\s*[x×]\s*(?:(?<keep>(?:(?:hot|sweet|mild)\s+)?(?:chilli|chili)(?:\s+pepper)?|(?:(?:hot|sweet|mild)\s+)?pepper)\s+)?(?:(?:herb|flower|vegetable|veg|heirloom|organic)\s+)?seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex ExplicitXSeedsRegex();

    [GeneratedRegex(@"\bseeds?\s*(?:[x×]\s*)?(?<count>\d{1,6})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex SeedsAfterCountRegex();

    [GeneratedRegex(@"(?:[-\u2013\u2014,\s]|^)(?<count>\d{1,6})\s*(?:(?<keep>(?:(?:hot|sweet|mild)\s+)?(?:chilli|chili)(?:\s+pepper)?|(?:(?:hot|sweet|mild)\s+)?pepper)\s+)?(?:(?:herb|flower|vegetable|veg|heirloom|organic)\s+)?seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex ExplicitSeedsRegex();

    [GeneratedRegex(@"\b(?<count>\d{1,4})\s*(?:pkt|pkts|packet|packets)\b|\bseed\s+packet\b|\bseeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex PacketCueRegex();

    [GeneratedRegex(@"(?:[-–—,\s]|^)(?<grams>\d+(?:\.\d{1,3})?)\s*g(?:rams?)?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex GramsCueRegex();

    [GeneratedRegex(@"^\d+G$", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex LeadingStockCodeRegex();

    [GeneratedRegex(@"\bfree\s+(?:uk\s+)?(?:carriage|delivery|postage|shipping|p\s*&\s*p)\b|\b(?:for|in|ideal\s+for|suitable\s+for|great\s+for)\s+(?:patio\s+|balcony\s+|container\s+|hanging\s+)?pots?\b|\bgrown\s+peat[\s-]free\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex BenignSundryMentionRegex();

    [GeneratedRegex(@"\b(?:pots|cane|feed|coco)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex SundryWordRegex();

    [GeneratedRegex(@"\b(?:garlic(?!\s+chives)|onion\s+sets?|shallot\s+sets?|seed\s+potato(?:es)?|bulbs?|corms?|tubers?|rhizomes?|(?:rhubarb|asparagus|hosta|perennial|strawberry)\s+crowns?|bare[\s-]root|plug\s+plants?|strawberry\s+runners?)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex VegetativeStockRegex();

    [GeneratedRegex(@"\s*[-–—]\s*(?<count>\d{1,6})\s*$", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex BareTrailingNumberRegex();

    [GeneratedRegex(@"\b(?:lot|batch)\s*(?:no\.?|#|:)?\s*(?<lot>[A-Z0-9][A-Z0-9\-/]{2,30})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex LotRegex();

    [GeneratedRegex(@"\b(?:sow\s*by|use\s*by|best\s*before)\s*:?\s*(?<month>\d{1,2}|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*[/\-\s]\s*(?<year>\d{2,4})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex SowByRegex();

    [GeneratedRegex(@"\bf1\s+hybrid\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex HybridRegex();

    [GeneratedRegex(@"\b(?:pkt|pkts|packet|packets)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex PacketNoiseRegex();

    [GeneratedRegex(@"\(\s*(?<tag>organic|wholesale|bulk\s+pack)\s*\)|(?:^|[-\u2013\u2014,\s])\b(?<tag>organic|wholesale|bulk\s+pack)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex QualifierWordRegex();

    [GeneratedRegex(@"\b(?:for\s+(?:pots\s*(?:&|and)\s*gardens?|gardens?)|free\s+(?:uk\s+)?(?:delivery|postage|shipping))\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex EcommercePhraseRegex();

    [GeneratedRegex(@"\b(?:(?:herb|vegetable|veg)\s+)?seeds?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex TrailingSeedWordRegex();

    [GeneratedRegex(@"\s+[-\u2013\u2014]\s+", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex DashSegmentSplitRegex();

    [GeneratedRegex(@"\(\s*(?:plant\s+passport|ppport|ppp|pp)\b[\s.:,-]*(?<inner>[^)]*)\)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex InlinePassportBlockRegex();

    [GeneratedRegex(@"\(\s*(?<inner>[^)]*\b(?:free\s+of\s+charge|lower\s+germ(?:ination)?|o/p|foc|substitute(?:d)?)\b[^)]*)\)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex PromoNoteRegex();

    [GeneratedRegex(@"(?:^|[\s.;,])A\s*[.:]\s*(?<val>.*?)(?=\s*\b[BCD]\s*[.:]|$)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex PassportPartARegex();

    [GeneratedRegex(@"(?:^|[\s.;,])B\s*[.:]\s*(?<val>[A-Za-z0-9][A-Za-z0-9\s\-/]{2,28}?)(?=\s*\b[CD]\s*[.:]|$)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex PassportPartBRegex();

    [GeneratedRegex(@"(?<val>\bGB\s*\d{4,8}\b)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex UnlabelledGbRegRegex();

    [GeneratedRegex(@"(?:^|[\s.;,])C\s*[.:]\s*(?<val>.*?)(?=\s*\bD\s*[.:]|$)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex PassportPartCRegex();

    [GeneratedRegex(@"^(?:lot|batch)\b\s*(?:no\.?|#|:)?\s*", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex PassportLotPrefixRegex();

    [GeneratedRegex(@"(?:^|[\s.;,])D\s*[.:]\s*(?<val>[A-Za-z]{2})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex PassportPartDRegex();

    [GeneratedRegex(@"^(?<code>[A-Z]{2,6}[\s\-]+\d{1,5}[A-Z]?(?:\s+SP)?|\d{1,5}[A-Z]{1,3})\s+", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex LeadingSupplierCodeRegex();

    [GeneratedRegex(@"\s{2,}", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex SeparatorCleanupRegex();
}
