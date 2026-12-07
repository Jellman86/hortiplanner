using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Catalogue;

/// <summary>
/// Conservative batched plant matching against active nursery plants.
/// Loads active plant names once per request and only suggests a plant on a single clear high-confidence match.
/// </summary>
internal sealed class PlantMatcher(IReadOnlyList<PlantMatcher.MatchedPlant> activePlants)
{
    private const int MaxCandidates = 3;

    internal sealed record MatchedPlant(Guid Id, string CommonName, string? Variety, string? BotanicalName);

    internal sealed record PlantMatchResult(Guid? SuggestedPlantId, IReadOnlyList<MatchedPlant> Candidates);

    public static async Task<PlantMatcher> LoadAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var plants = await db.Plants
            .AsNoTracking()
            .Where(plant => plant.ArchivedAt == null)
            .OrderBy(plant => plant.CommonName)
            .ThenBy(plant => plant.Variety)
            .Select(plant => new MatchedPlant(plant.Id, plant.CommonName, plant.Variety, plant.BotanicalName))
            .ToListAsync(cancellationToken);
        return new PlantMatcher(plants);
    }

    public PlantMatchResult Match(string? query, string? botanicalHint = null)
    {
        var tokens = Tokenise(query);
        var normalisedBotanical = NormaliseBotanical(botanicalHint);
        if ((tokens.Count == 0 && normalisedBotanical is null) || activePlants.Count == 0)
        {
            return new PlantMatchResult(null, []);
        }

        var scored = new List<(MatchedPlant Plant, int Score)>();
        var fullQuery = string.Join(' ', tokens);

        foreach (var plant in activePlants)
        {
            var score = ScoreWithBotanical(plant, fullQuery, tokens, normalisedBotanical);
            if (score > 0)
            {
                scored.Add((plant, score));
            }
        }

        if (scored.Count == 0)
        {
            return new PlantMatchResult(null, []);
        }

        scored.Sort((left, right) => right.Score != left.Score
            ? right.Score.CompareTo(left.Score)
            : string.Compare(left.Plant.CommonName, right.Plant.CommonName, StringComparison.OrdinalIgnoreCase));

        var top = scored.Take(MaxCandidates).Select(item => item.Plant).ToList();
        var best = scored[0];
        var ambiguous = scored.Count > 1 && scored[1].Score >= best.Score - 10;
        var suggested = best.Score >= 90 && !ambiguous ? best.Plant.Id : (Guid?)null;
        return new PlantMatchResult(suggested, top);
    }

    private static int ScoreWithBotanical(MatchedPlant plant, string fullQuery, HashSet<string> queryTokens, string? normalisedBotanical)
    {
        var baseScore = queryTokens.Count == 0 ? 0 : Score(plant, fullQuery, queryTokens);
        if (normalisedBotanical is null || NormaliseBotanical(plant.BotanicalName) is not { } plantBotanical)
        {
            return baseScore;
        }

        var matchesBotanical = string.Equals(plantBotanical, normalisedBotanical, StringComparison.Ordinal)
            || plantBotanical.StartsWith(normalisedBotanical + " ", StringComparison.Ordinal);
        if (!matchesBotanical)
        {
            return baseScore;
        }

        // Surface same-species candidates without auto-picking another variety unless cultivars also matched.
        if (baseScore >= 90)
        {
            return Math.Min(100, baseScore + 2);
        }

        return Math.Max(baseScore, 45);
    }

    private static string? NormaliseBotanical(string? text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        var parts = text.Trim().ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return parts.Length == 0 ? null : string.Join(' ', parts);
    }

    private static int Score(MatchedPlant plant, string fullQuery, HashSet<string> queryTokens)
    {
        var combined = Normalise($"{plant.CommonName} {plant.Variety}");
        var common = Normalise(plant.CommonName);
        var variety = Normalise(plant.Variety);
        var botanical = Normalise(plant.BotanicalName);

        if (string.Equals(combined, fullQuery, StringComparison.Ordinal))
        {
            return 100;
        }

        if (botanical is not null && string.Equals(botanical, fullQuery, StringComparison.Ordinal))
        {
            return 98;
        }

        if (variety is null && string.Equals(common, fullQuery, StringComparison.Ordinal))
        {
            return 95;
        }

        var plantTokens = Tokenise($"{plant.CommonName} {plant.Variety} {plant.BotanicalName}");
        if (plantTokens.Count == 0)
        {
            return 0;
        }

        // Preserve cultivar identity: if the plant has a variety, every variety token must appear for high confidence.
        var varietyTokens = Tokenise(plant.Variety);
        var varietyMatched = varietyTokens.Count > 0 && varietyTokens.All(queryTokens.Contains);
        var commonTokens = Tokenise(plant.CommonName);
        var commonMatched = commonTokens.Count > 0 && commonTokens.All(queryTokens.Contains);

        if (commonMatched && varietyMatched)
        {
            return 92;
        }

        var overlap = queryTokens.Count(plantTokens.Contains);
        if (overlap == 0)
        {
            return 0;
        }

        if (varietyMatched)
        {
            return 75;
        }

        if (commonMatched)
        {
            return variety is null ? 72 : 55;
        }

        var ratio = (double)overlap / Math.Max(queryTokens.Count, plantTokens.Count);
        return ratio >= 0.5 ? (int)(ratio * 60) : 0;
    }

    private static string? Normalise(string? text)
    {
        var tokens = Tokenise(text);
        return tokens.Count == 0 ? null : string.Join(' ', tokens);
    }

    private static HashSet<string> Tokenise(string? text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return [];
        }

        var cleaned = new char[text.Length];
        for (var i = 0; i < text.Length; i++)
        {
            var ch = text[i];
            cleaned[i] = char.IsLetterOrDigit(ch) ? char.ToLowerInvariant(ch) : ' ';
        }

        return new string(cleaned)
            .Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Where(token => token.Length > 1 && token is not ("seed" or "seeds" or "f1" or "org" or "organic" or "hot" or "dwarf"))
            .ToHashSet(StringComparer.Ordinal);
    }
}
