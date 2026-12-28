using System.Collections.Frozen;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Operations;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Produces structured plant suggestions (common name, variety, category and UK VAT band) for parsed seed invoice lines,
/// combining optional AI extraction hints with deterministic horticultural rules.
/// </summary>
internal static partial class SeedPlantSuggester
{
    internal sealed record Suggestion(
        string? CommonName,
        string? Variety,
        string? Category,
        VatBand VatBand);

    internal static readonly IReadOnlyList<string> CanonicalCategories =
    [
        "Annual",
        "Biennial",
        "Perennial",
        "Vegetable",
        "Herb",
        "Fruit",
        "Climber",
        "Shrub",
        "Tree",
        "Bulb",
        "Grass",
        "Alpine",
    ];

    private static readonly FrozenDictionary<string, string> CategoryByKey =
        CanonicalCategories.ToFrozenDictionary(c => c, c => c, StringComparer.OrdinalIgnoreCase);

    private static readonly FrozenDictionary<string, (string Display, string Category)> KnownCommonNames =
        new Dictionary<string, (string Display, string Category)>(StringComparer.OrdinalIgnoreCase)
        {
            // Multi-word names (matched longest-first)
            ["sweet pea"] = ("Sweet Pea", "Climber"),
            ["sweet peas"] = ("Sweet Pea", "Climber"),
            ["sweet william"] = ("Sweet William", "Biennial"),
            ["sweet basil"] = ("Sweet Basil", "Herb"),
            ["thai basil"] = ("Thai Basil", "Herb"),
            ["broad bean"] = ("Broad Bean", "Vegetable"),
            ["runner bean"] = ("Runner Bean", "Vegetable"),
            ["french bean"] = ("French Bean", "Vegetable"),
            ["dwarf bean"] = ("Dwarf Bean", "Vegetable"),
            ["climbing bean"] = ("Climbing Bean", "Vegetable"),
            ["spring onion"] = ("Spring Onion", "Vegetable"),
            ["sweet pepper"] = ("Sweet Pepper", "Vegetable"),
            ["bell pepper"] = ("Bell Pepper", "Vegetable"),
            ["chilli pepper"] = ("Chilli Pepper", "Vegetable"),
            ["chili pepper"] = ("Chilli Pepper", "Vegetable"),
            ["hot pepper"] = ("Chilli Pepper", "Vegetable"),
            ["butternut squash"] = ("Butternut Squash", "Vegetable"),
            ["pak choi"] = ("Pak Choi", "Vegetable"),
            ["swiss chard"] = ("Swiss Chard", "Vegetable"),
            ["garlic chives"] = ("Garlic Chives", "Herb"),
            ["lemon balm"] = ("Lemon Balm", "Herb"),
            ["clary sage"] = ("Clary Sage", "Biennial"),
            ["coral bells"] = ("Coral Bells", "Perennial"),
            ["forget-me-not"] = ("Forget-Me-Not", "Biennial"),
            ["forget me not"] = ("Forget-Me-Not", "Biennial"),
            ["love-in-a-mist"] = ("Love-in-a-Mist", "Annual"),
            ["black-eyed susan"] = ("Black-Eyed Susan", "Climber"),
            ["morning glory"] = ("Morning Glory", "Climber"),
            ["canterbury bells"] = ("Canterbury Bells", "Biennial"),
            ["globe artichoke"] = ("Globe Artichoke", "Vegetable"),
            ["brussels sprout"] = ("Brussels Sprout", "Vegetable"),
            ["brussels sprouts"] = ("Brussels Sprout", "Vegetable"),
            ["wild strawberry"] = ("Wild Strawberry", "Fruit"),
            ["alpine strawberry"] = ("Alpine Strawberry", "Fruit"),
            ["cape gooseberry"] = ("Cape Gooseberry", "Fruit"),

            // Vegetables
            ["tomato"] = ("Tomato", "Vegetable"),
            ["tomatoes"] = ("Tomato", "Vegetable"),
            ["chilli"] = ("Chilli", "Vegetable"),
            ["chili"] = ("Chilli", "Vegetable"),
            ["chillies"] = ("Chilli", "Vegetable"),
            ["pepper"] = ("Pepper", "Vegetable"),
            ["peppers"] = ("Pepper", "Vegetable"),
            ["capsicum"] = ("Capsicum", "Vegetable"),
            ["cucumber"] = ("Cucumber", "Vegetable"),
            ["lettuce"] = ("Lettuce", "Vegetable"),
            ["cabbage"] = ("Cabbage", "Vegetable"),
            ["carrot"] = ("Carrot", "Vegetable"),
            ["onion"] = ("Onion", "Vegetable"),
            ["leek"] = ("Leek", "Vegetable"),
            ["courgette"] = ("Courgette", "Vegetable"),
            ["zucchini"] = ("Courgette", "Vegetable"),
            ["squash"] = ("Squash", "Vegetable"),
            ["pumpkin"] = ("Pumpkin", "Vegetable"),
            ["radish"] = ("Radish", "Vegetable"),
            ["spinach"] = ("Spinach", "Vegetable"),
            ["kale"] = ("Kale", "Vegetable"),
            ["chard"] = ("Chard", "Vegetable"),
            ["beetroot"] = ("Beetroot", "Vegetable"),
            ["broccoli"] = ("Broccoli", "Vegetable"),
            ["cauliflower"] = ("Cauliflower", "Vegetable"),
            ["aubergine"] = ("Aubergine", "Vegetable"),
            ["eggplant"] = ("Aubergine", "Vegetable"),
            ["celery"] = ("Celery", "Vegetable"),
            ["rocket"] = ("Rocket", "Vegetable"),
            ["watercress"] = ("Watercress", "Vegetable"),
            ["parsnip"] = ("Parsnip", "Vegetable"),
            ["turnip"] = ("Turnip", "Vegetable"),
            ["swede"] = ("Swede", "Vegetable"),
            ["pea"] = ("Pea", "Vegetable"),
            ["peas"] = ("Pea", "Vegetable"),
            ["bean"] = ("Bean", "Vegetable"),
            ["beans"] = ("Bean", "Vegetable"),
            ["sweetcorn"] = ("Sweetcorn", "Vegetable"),
            ["endive"] = ("Endive", "Vegetable"),
            ["chicory"] = ("Chicory", "Vegetable"),
            ["cress"] = ("Cress", "Vegetable"),

            // Fruit
            ["strawberry"] = ("Strawberry", "Fruit"),
            ["melon"] = ("Melon", "Fruit"),
            ["watermelon"] = ("Watermelon", "Fruit"),

            // Herbs
            ["basil"] = ("Basil", "Herb"),
            ["mint"] = ("Mint", "Herb"),
            ["oregano"] = ("Oregano", "Herb"),
            ["coriander"] = ("Coriander", "Herb"),
            ["cilantro"] = ("Coriander", "Herb"),
            ["parsley"] = ("Parsley", "Herb"),
            ["thyme"] = ("Thyme", "Herb"),
            ["rosemary"] = ("Rosemary", "Herb"),
            ["chives"] = ("Chives", "Herb"),
            ["dill"] = ("Dill", "Herb"),
            ["sage"] = ("Sage", "Herb"),
            ["fennel"] = ("Fennel", "Herb"),
            ["borage"] = ("Borage", "Herb"),
            ["lemongrass"] = ("Lemongrass", "Herb"),
            ["tarragon"] = ("Tarragon", "Herb"),
            ["marjoram"] = ("Marjoram", "Herb"),
            ["savory"] = ("Savory", "Herb"),
            ["sorrel"] = ("Sorrel", "Herb"),
            ["chervil"] = ("Chervil", "Herb"),
            ["hyssop"] = ("Hyssop", "Herb"),
            ["chamomile"] = ("Chamomile", "Herb"),

            // Ornamentals: annuals, biennials, perennials, climbers, bulbs, grasses, alpines, shrubs
            ["cosmos"] = ("Cosmos", "Annual"),
            ["zinnia"] = ("Zinnia", "Annual"),
            ["petunia"] = ("Petunia", "Annual"),
            ["lobelia"] = ("Lobelia", "Annual"),
            ["marigold"] = ("Marigold", "Annual"),
            ["calendula"] = ("Calendula", "Annual"),
            ["sunflower"] = ("Sunflower", "Annual"),
            ["cornflower"] = ("Cornflower", "Annual"),
            ["nigella"] = ("Nigella", "Annual"),
            ["ammi"] = ("Ammi", "Annual"),
            ["orlaya"] = ("Orlaya", "Annual"),
            ["cerinthe"] = ("Cerinthe", "Annual"),
            ["nasturtium"] = ("Nasturtium", "Annual"),
            ["poppy"] = ("Poppy", "Annual"),
            ["snapdragon"] = ("Snapdragon", "Annual"),
            ["antirrhinum"] = ("Antirrhinum", "Annual"),
            ["alyssum"] = ("Alyssum", "Annual"),
            ["ageratum"] = ("Ageratum", "Annual"),
            ["cleome"] = ("Cleome", "Annual"),
            ["larkspur"] = ("Larkspur", "Annual"),
            ["gypsophila"] = ("Gypsophila", "Annual"),
            ["helichrysum"] = ("Helichrysum", "Annual"),
            ["statice"] = ("Statice", "Annual"),
            ["limonium"] = ("Limonium", "Annual"),
            ["linaria"] = ("Linaria", "Annual"),
            ["nemesia"] = ("Nemesia", "Annual"),
            ["nicotiana"] = ("Nicotiana", "Annual"),
            ["pansy"] = ("Pansy", "Annual"),
            ["viola"] = ("Viola", "Annual"),
            ["stock"] = ("Stock", "Annual"),
            ["matthiola"] = ("Matthiola", "Annual"),
            ["tithonia"] = ("Tithonia", "Annual"),
            ["tagetes"] = ("Tagetes", "Annual"),
            ["begonia"] = ("Begonia", "Annual"),
            ["impatiens"] = ("Impatiens", "Annual"),
            ["coleus"] = ("Coleus", "Annual"),
            ["pelargonium"] = ("Pelargonium", "Perennial"),
            ["foxglove"] = ("Foxglove", "Biennial"),
            ["digitalis"] = ("Digitalis", "Biennial"),
            ["honesty"] = ("Honesty", "Biennial"),
            ["lunaria"] = ("Lunaria", "Biennial"),
            ["wallflower"] = ("Wallflower", "Biennial"),
            ["hollyhock"] = ("Hollyhock", "Biennial"),
            ["lavender"] = ("Lavender", "Perennial"),
            ["geranium"] = ("Geranium", "Perennial"),
            ["echinacea"] = ("Echinacea", "Perennial"),
            ["coneflower"] = ("Coneflower", "Perennial"),
            ["rudbeckia"] = ("Rudbeckia", "Perennial"),
            ["salvia"] = ("Salvia", "Perennial"),
            ["achillea"] = ("Achillea", "Perennial"),
            ["aquilegia"] = ("Aquilegia", "Perennial"),
            ["campanula"] = ("Campanula", "Perennial"),
            ["coreopsis"] = ("Coreopsis", "Perennial"),
            ["delphinium"] = ("Delphinium", "Perennial"),
            ["dianthus"] = ("Dianthus", "Perennial"),
            ["eryngium"] = ("Eryngium", "Perennial"),
            ["gaura"] = ("Gaura", "Perennial"),
            ["geum"] = ("Geum", "Perennial"),
            ["heuchera"] = ("Heuchera", "Perennial"),
            ["lupin"] = ("Lupin", "Perennial"),
            ["lupinus"] = ("Lupinus", "Perennial"),
            ["penstemon"] = ("Penstemon", "Perennial"),
            ["verbena"] = ("Verbena", "Perennial"),
            ["veronica"] = ("Veronica", "Perennial"),
            ["verbascum"] = ("Verbascum", "Perennial"),
            ["scabiosa"] = ("Scabiosa", "Perennial"),
            ["scabious"] = ("Scabious", "Perennial"),
            ["aster"] = ("Aster", "Perennial"),
            ["nepeta"] = ("Nepeta", "Perennial"),
            ["monarda"] = ("Monarda", "Perennial"),
            ["primula"] = ("Primula", "Perennial"),
            ["hellebore"] = ("Hellebore", "Perennial"),
            ["helleborus"] = ("Helleborus", "Perennial"),
            ["hosta"] = ("Hosta", "Perennial"),
            ["clematis"] = ("Clematis", "Climber"),
            ["cobaea"] = ("Cobaea", "Climber"),
            ["ipomoea"] = ("Ipomoea", "Climber"),
            ["thunbergia"] = ("Thunbergia", "Climber"),
            ["dahlia"] = ("Dahlia", "Bulb"),
            ["allium"] = ("Allium", "Bulb"),
            ["gladiolus"] = ("Gladiolus", "Bulb"),
            ["iris"] = ("Iris", "Bulb"),
            ["ranunculus"] = ("Ranunculus", "Bulb"),
            ["stipa"] = ("Stipa", "Grass"),
            ["briza"] = ("Briza", "Grass"),
            ["lagurus"] = ("Lagurus", "Grass"),
            ["pennisetum"] = ("Pennisetum", "Grass"),
            ["auricula"] = ("Auricula", "Alpine"),
            ["aubrieta"] = ("Aubrieta", "Alpine"),
            ["sedum"] = ("Sedum", "Alpine"),
            ["sempervivum"] = ("Sempervivum", "Alpine"),
            ["armeria"] = ("Armeria", "Alpine"),
            ["buddleja"] = ("Buddleja", "Shrub"),
            ["fuchsia"] = ("Fuchsia", "Shrub"),
            ["hibiscus"] = ("Hibiscus", "Shrub"),
        }.ToFrozenDictionary(StringComparer.OrdinalIgnoreCase);

    private static readonly string[] SortedCommonKeys =
        KnownCommonNames.Keys.OrderByDescending(key => key.Length).ToArray();

    private static readonly FrozenSet<string> SuffixSplittableKeys = FrozenSet.Create(
        StringComparer.OrdinalIgnoreCase,
        "tomato", "tomatoes", "chilli", "chili", "chillies", "pepper", "peppers",
        "sweet pea", "sweet peas", "lettuce", "cabbage", "cucumber", "carrot",
        "basil", "mint", "parsley", "cosmos", "zinnia", "petunia", "lavender",
        "marigold", "sunflower", "poppy", "dahlia", "lobelia", "salvia", "viola", "pansy");

    public static Suggestion Suggest(
        string rawDescription,
        SeedLineParser.DraftSeedDetails details,
        string? aiCommonName = null,
        string? aiVariety = null,
        string? aiCategory = null,
        VatBand? aiVatBand = null)
    {
        var baseName = !string.IsNullOrWhiteSpace(details.DisplayName)
            ? details.DisplayName.Trim()
            : details.PlantQuery.Trim();

        var (detCommon, detVariety, detCategory) = SplitName(baseName);
        var commonName = CleanName(aiCommonName) ?? detCommon;
        var variety = CleanVariety(aiVariety) ?? (string.IsNullOrWhiteSpace(aiCommonName) ? detVariety : null);
        var category = NormaliseCategory(aiCategory)
            ?? detCategory
            ?? InferCategoryFromDescription(rawDescription)
            ?? InferCategoryFromName(commonName);
        var vatBand = aiVatBand ?? InferVatBand(rawDescription, category);
        return new Suggestion(commonName, variety, category, vatBand);
    }

    public static string? CleanVariety(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        var cleaned = raw.Replace("\"", string.Empty, StringComparison.Ordinal)
            .Replace("\u201C", string.Empty, StringComparison.Ordinal)
            .Replace("\u201D", string.Empty, StringComparison.Ordinal)
            .Trim();
        cleaned = cleaned.Trim('\'', '\u2018', '\u2019', ' ', '-', ',', ';', ':');
        return string.IsNullOrWhiteSpace(cleaned) ? null : cleaned;
    }

    public static string? NormaliseCategory(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        var trimmed = raw.Trim();
        return CategoryByKey.TryGetValue(trimmed, out var canonical) ? canonical : null;
    }

    public static VatBand? ParseVatBand(string? raw) => raw?.Trim().ToUpperInvariant() switch
    {
        "ZERO" or "Z" or "0%" => VatBand.Zero,
        "REDUCED" or "R" or "5%" => VatBand.Reduced,
        "STANDARD" or "S" or "20%" => VatBand.Standard,
        _ => null,
    };

    private static string? CleanName(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        var trimmed = raw.Trim().Trim('\'', '"', '\u2018', '\u2019', '\u201C', '\u201D', '-', ',', ';', ':').Trim();
        return string.IsNullOrWhiteSpace(trimmed) ? null : trimmed;
    }

    private static (string? CommonName, string? Variety, string? Category) SplitName(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return (null, null, null);
        }

        if (TrySplitQuoted(text, out var quoted))
        {
            return quoted;
        }

        if (TrySplitSeparator(text, out var separated))
        {
            return separated;
        }

        if (TrySplitKnownPrefix(text, out var prefixed))
        {
            return prefixed;
        }

        if (TrySplitKnownSuffix(text, out var suffixed))
        {
            return suffixed;
        }

        var category = InferCategoryFromName(text);
        return (text, null, category);
    }

    private static bool TrySplitQuoted(string text, out (string? CommonName, string? Variety, string? Category) result)
    {
        var match = QuotedVarietyRegex().Match(text);
        if (!match.Success)
        {
            result = default;
            return false;
        }

        var common = CleanName(match.Groups["common"].Value);
        var variety = CleanVariety(match.Groups["variety"].Value);
        var trailing = CleanVariety(match.Groups["rest"].Value);
        var fullVariety = !string.IsNullOrEmpty(variety) && !string.IsNullOrEmpty(trailing)
            ? $"{variety} {trailing}"
            : variety;
        if (common is null || fullVariety is null)
        {
            result = default;
            return false;
        }

        var normalisedCommon = KnownCommonNames.TryGetValue(common, out var known) ? known.Display : common;
        var category = KnownCommonNames.TryGetValue(common, out var info) ? info.Category : InferCategoryFromName(normalisedCommon);
        result = (normalisedCommon, fullVariety, category);
        return true;
    }

    private static bool TrySplitSeparator(string text, out (string? CommonName, string? Variety, string? Category) result)
    {
        var match = SeparatorSplitRegex().Match(text);
        if (!match.Success)
        {
            result = default;
            return false;
        }

        var left = CleanName(match.Groups["left"].Value);
        var right = CleanVariety(match.Groups["right"].Value);
        if (left is null || right is null)
        {
            result = default;
            return false;
        }

        var normalisedCommon = KnownCommonNames.TryGetValue(left, out var known) ? known.Display : left;
        var category = KnownCommonNames.TryGetValue(left, out var info) ? info.Category : InferCategoryFromName(normalisedCommon);
        result = (normalisedCommon, right, category);
        return true;
    }

    private static bool TrySplitKnownPrefix(string text, out (string? CommonName, string? Variety, string? Category) result)
    {
        foreach (var key in SortedCommonKeys)
        {
            if (text.Equals(key, StringComparison.OrdinalIgnoreCase))
            {
                var exact = KnownCommonNames[key];
                result = (exact.Display, null, exact.Category);
                return true;
            }

            if (text.Length > key.Length + 1
                && text.StartsWith(key, StringComparison.OrdinalIgnoreCase)
                && (text[key.Length] == ' ' || text[key.Length] == ',' || text[key.Length] == ':'))
            {
                var info = KnownCommonNames[key];
                var remainder = CleanVariety(text[(key.Length + 1)..]);
                if (remainder is not null && !IsBareBotanicalEpithet(key, remainder))
                {
                    result = (info.Display, remainder, info.Category);
                    return true;
                }
            }
        }

        result = default;
        return false;
    }

    private static bool TrySplitKnownSuffix(string text, out (string? CommonName, string? Variety, string? Category) result)
    {
        foreach (var key in SortedCommonKeys)
        {
            if (!SuffixSplittableKeys.Contains(key))
            {
                continue;
            }

            if (text.Length > key.Length + 1
                && text.EndsWith(key, StringComparison.OrdinalIgnoreCase)
                && text[text.Length - key.Length - 1] == ' ')
            {
                var info = KnownCommonNames[key];
                var prefix = CleanVariety(text[..(text.Length - key.Length - 1)]);
                if (prefix is not null)
                {
                    result = (info.Display, prefix, info.Category);
                    return true;
                }
            }
        }

        result = default;
        return false;
    }

    private static bool IsBareBotanicalEpithet(string genusKey, string remainder) =>
        !remainder.Contains(' ', StringComparison.Ordinal)
        && remainder.All(char.IsLower)
        && !genusKey.Contains(' ', StringComparison.Ordinal);

    private static string? InferCategoryFromName(string? commonName)
    {
        if (string.IsNullOrWhiteSpace(commonName))
        {
            return null;
        }

        if (KnownCommonNames.TryGetValue(commonName.Trim(), out var exact))
        {
            return exact.Category;
        }

        var firstWord = commonName.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault();
        return firstWord is not null && KnownCommonNames.TryGetValue(firstWord, out var first)
            ? first.Category
            : null;
    }

    private static string? InferCategoryFromDescription(string rawDescription)
    {
        if (string.IsNullOrWhiteSpace(rawDescription))
        {
            return null;
        }

        if (CategoryCueRegex().Match(rawDescription) is not { Success: true } match)
        {
            return null;
        }

        return match.Groups["cat"].Value.ToLowerInvariant() switch
        {
            "perennial" => "Perennial",
            "biennial" => "Biennial",
            "annual" => "Annual",
            "climber" or "climbing" => "Climber",
            "shrub" => "Shrub",
            "tree" => "Tree",
            "bulb" => "Bulb",
            "grass" or "ornamental grass" => "Grass",
            "alpine" => "Alpine",
            "vegetable" or "veg" => "Vegetable",
            "herb" => "Herb",
            "fruit" => "Fruit",
            _ => null,
        };
    }

    private static VatBand InferVatBand(string rawDescription, string? category)
    {
        if (InvoiceVat.IsEdibleSeed(rawDescription))
        {
            return VatBand.Zero;
        }

        if (category is "Vegetable" or "Fruit" or "Herb" && !OrnamentalSalviaOrSweetPeaRegex().IsMatch(rawDescription))
        {
            return VatBand.Zero;
        }

        return VatBand.Standard;
    }

    [GeneratedRegex(@"^(?<common>.+?)\s+['\u2018\u201C""](?<variety>[^'\u2019\u201D""]{2,80})['\u2019\u201D""](?:\s+(?<rest>.+))?$", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex QuotedVarietyRegex();

    [GeneratedRegex(@"^(?<left>[^-,:]{2,50}?)(?:\s+-\s+|,\s+|:\s+)(?<right>.{2,80})$", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex SeparatorSplitRegex();

    [GeneratedRegex(@"\b(?<cat>ornamental\s+grass|perennial|biennial|annual|climber|climbing|shrub|tree|bulb|grass|alpine|vegetable|veg|herb|fruit)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex CategoryCueRegex();

    [GeneratedRegex(@"\b(?:sweet\s+pea|clary\s+sage|ornamental)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex OrnamentalSalviaOrSweetPeaRegex();
}
