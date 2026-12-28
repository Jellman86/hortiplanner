using System.Collections.Frozen;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Operations;
using Hortiplanner.Api.Passports;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Lookup;

/// <summary>
/// Resolves single-word genera or blank botanical names from linked seed descriptions, saved species,
/// iNaturalist and GBIF, adding <c>sp.</c> only for verified non-partially-regulated genera.
/// </summary>
internal static partial class BotanicalNameEnricher
{
    private static readonly FrozenSet<string> EpithetNoiseWords = FrozenSet.Create(
        StringComparer.OrdinalIgnoreCase,
        "mixed", "mix", "hybrid", "hybrids", "giant", "dwarf", "seeds", "seed",
        "flower", "flowers", "candelabra", "irish", "green", "series", "organic",
        "double", "single", "f1", "pack", "packet", "sp", "spp", "spec", "species",
        "var", "variety", "strain", "select", "selected", "special", "formula");

    internal static string? SuggestFromText(Plant plant, IReadOnlyList<string> descriptions)
    {
        if (PassportParts.Botanical(plant.BotanicalName))
        {
            return null;
        }

        if (FindExplicitPassportBinomial(descriptions) is { } fromPassport)
        {
            return fromPassport;
        }

        if (SingleGenusWord(plant.BotanicalName) is not { } genus)
        {
            return null;
        }

        if (FindGenusEpithetCandidate(genus, descriptions) is { } binomial)
        {
            return binomial;
        }

        return SeedPassportRules.Evaluate(genus, plant.CommonName) != SeedPassportRequirement.NeedsReview
            && !SeedPassportRules.IsPartiallyRegulatedGenus(genus)
            ? $"{SpeciesEndpoints.Capitalise(genus)} sp."
            : null;
    }

    internal static async Task TryFillFromSavedSpeciesAsync(Plant plant, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(plant.BotanicalName) || plant.SpeciesId is not null)
        {
            return;
        }

        var exact = SpeciesEndpoints.EscapeLike(plant.CommonName.Trim());
        var matches = await db.Species
            .AsNoTracking()
            .Where(species => species.Rank != "genus"
                && species.CommonName != null
                && EF.Functions.ILike(species.CommonName, exact, SpeciesEndpoints.Escape))
            .Take(2)
            .ToListAsync(cancellationToken);

        if (matches.Count == 1)
        {
            plant.SpeciesId = matches[0].Id;
            plant.BotanicalName = SpeciesEndpoints.BotanicalNameFor(matches[0]);
        }
    }

    internal static async Task<CatalogueEndpoints.EnrichBotanicalResponse> EnrichAsync(
        IReadOnlyList<Guid>? plantIds,
        HortiplannerDbContext db,
        SpeciesSources sources,
        IConfiguration configuration,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var filterIds = plantIds is { Count: > 0 } ? plantIds.ToHashSet() : null;
        var candidates = await LoadCandidatePlantsAsync(filterIds, db, cancellationToken);
        if (candidates.Count == 0)
        {
            return new CatalogueEndpoints.EnrichBotanicalResponse(0, 0, []);
        }

        var descriptionsByPlant = await LoadLinkedDescriptionsAsync([.. candidates.Select(c => c.Id)], db, cancellationToken);
        var online = configuration.GetValue("Species:Online", defaultValue: true);
        var pending = new List<PendingUpdate>();

        foreach (var plant in candidates)
        {
            var descriptions = descriptionsByPlant.GetValueOrDefault(plant.Id, []);
            if (await TryResolvePlantAsync(plant, descriptions, online, db, sources, clock, cancellationToken) is { } resolved)
            {
                pending.Add(resolved);
            }
        }

        if (pending.Count > 0)
        {
            await ApplyUpdatesAsync(pending, db, cancellationToken);
        }

        var updated = pending.ConvertAll(item => new CatalogueEndpoints.EnrichedBotanicalItem(
            item.PlantId,
            item.PlantName,
            item.PreviousBotanicalName,
            item.BotanicalName,
            item.Method));

        return new CatalogueEndpoints.EnrichBotanicalResponse(updated.Count, candidates.Count - updated.Count, updated);
    }

    private static async Task<List<PlantSnapshot>> LoadCandidatePlantsAsync(
        HashSet<Guid>? filterIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var rows = await db.Plants
            .AsNoTracking()
            .Where(plant => plant.ArchivedAt == null && (filterIds == null || filterIds.Contains(plant.Id)))
            .Select(plant => new PlantSnapshot(
                plant.Id,
                plant.CommonName,
                plant.Variety,
                plant.BotanicalName,
                plant.SpeciesId,
                db.Species.Where(s => s.Id == plant.SpeciesId).Select(s => s.Rank).FirstOrDefault()))
            .ToListAsync(cancellationToken);

        return [.. rows.Where(row => !PassportParts.Botanical(row.BotanicalName))];
    }

    internal static async Task<Dictionary<Guid, List<string>>> LoadLinkedDescriptionsAsync(
        Guid[] plantIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var stockRows = await db.SeedStock
            .AsNoTracking()
            .Where(stock => stock.PlantId != null && plantIds.Contains(stock.PlantId.Value))
            .Select(stock => new StockDescRow(stock.PlantId!.Value, stock.Description, stock.PurchaseLineId))
            .ToListAsync(cancellationToken);

        var batchRows = await db.Batches
            .AsNoTracking()
            .Where(batch => plantIds.Contains(batch.PlantId) && (batch.SeedStockId != null || batch.PurchaseLineId != null))
            .Select(batch => new BatchDescRow(batch.PlantId, batch.SeedStockId, batch.PurchaseLineId))
            .ToListAsync(cancellationToken);

        var extraStockIds = batchRows.Select(b => b.SeedStockId).OfType<Guid>().Distinct().ToArray();
        var batchStockMap = extraStockIds.Length == 0
            ? []
            : await db.SeedStock.AsNoTracking()
                .Where(stock => extraStockIds.Contains(stock.Id))
                .ToDictionaryAsync(stock => stock.Id, cancellationToken);

        var lineIds = stockRows.Select(s => s.PurchaseLineId)
            .Concat(batchRows.Select(b => b.PurchaseLineId))
            .Concat(batchStockMap.Values.Select(s => s.PurchaseLineId))
            .OfType<Guid>()
            .Distinct()
            .ToArray();

        var lineMap = lineIds.Length == 0
            ? []
            : await db.PurchaseLines.AsNoTracking()
                .Where(line => lineIds.Contains(line.Id))
                .ToDictionaryAsync(line => line.Id, line => line.Description, cancellationToken);

        return CollectLinkedDescriptions(plantIds, stockRows, batchRows, batchStockMap, lineMap);
    }

    private static Dictionary<Guid, List<string>> CollectLinkedDescriptions(
        Guid[] plantIds,
        List<StockDescRow> stockRows,
        List<BatchDescRow> batchRows,
        Dictionary<Guid, SeedStock> batchStockMap,
        Dictionary<Guid, string> lineMap)
    {
        var map = plantIds.ToDictionary(id => id, _ => new List<string>());

        foreach (var row in stockRows)
        {
            AddDescription(map[row.PlantId], row.Description);
            if (row.PurchaseLineId is { } pl && lineMap.TryGetValue(pl, out var lineDesc))
            {
                AddDescription(map[row.PlantId], lineDesc);
            }
        }

        foreach (var batch in batchRows)
        {
            if (batch.SeedStockId is { } ss && batchStockMap.TryGetValue(ss, out var stock))
            {
                AddDescription(map[batch.PlantId], stock.Description);
                if (stock.PurchaseLineId is { } pl && lineMap.TryGetValue(pl, out var stockLineDesc))
                {
                    AddDescription(map[batch.PlantId], stockLineDesc);
                }
            }

            if (batch.PurchaseLineId is { } bpl && lineMap.TryGetValue(bpl, out var batchLineDesc))
            {
                AddDescription(map[batch.PlantId], batchLineDesc);
            }
        }

        return map;
    }

    private static void AddDescription(List<string> list, string? text)
    {
        if (!string.IsNullOrWhiteSpace(text) && !list.Contains(text.Trim(), StringComparer.OrdinalIgnoreCase))
        {
            list.Add(text.Trim());
        }
    }

    private static async Task<PendingUpdate?> TryResolvePlantAsync(
        PlantSnapshot plant,
        List<string> descriptions,
        bool online,
        HortiplannerDbContext db,
        SpeciesSources sources,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (await TryFromDescriptionBinomialAsync(plant, descriptions, online, db, sources, clock, cancellationToken) is { } explicitHit)
        {
            return explicitHit;
        }

        if (await TryFromGenusCommonNameAsync(plant, descriptions, online, db, sources, clock, cancellationToken) is { } genusDescHit)
        {
            return genusDescHit;
        }

        if (await TryFromExactCommonNameAsync(plant, online, db, sources, clock, cancellationToken) is { } commonHit)
        {
            return commonHit;
        }

        return await TryNormaliseSafeGenusAsync(plant, online, sources, cancellationToken);
    }

    private static async Task<PendingUpdate?> TryFromDescriptionBinomialAsync(
        PlantSnapshot plant,
        List<string> descriptions,
        bool online,
        HortiplannerDbContext db,
        SpeciesSources sources,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        foreach (var candidate in BinomialCandidates(plant, descriptions))
        {
            var existing = await FindSavedByBotanicalAsync(candidate, db, cancellationToken);
            if (online && await sources.CheckNameAsync(candidate, cancellationToken) is { } check && PassportParts.Botanical(check.AcceptedName))
            {
                var matched = existing ?? await EnsureSpeciesForNameAsync(check.AcceptedName, online, db, sources, clock, cancellationToken);
                var details = matched is not null
                    ? (await SpeciesEnricher.FindOrFetchAsync(matched, db, sources, CreateOnlineConfig(online), clock, cancellationToken)).Details
                    : null;
                return BuildUpdate(plant, check.AcceptedName, matched?.Id, details, "description");
            }

            if (existing is not null)
            {
                return BuildUpdate(plant, SpeciesEndpoints.BotanicalNameFor(existing), existing.Id, null, "description");
            }
        }

        return null;
    }

    private static async Task<PendingUpdate?> TryFromGenusCommonNameAsync(
        PlantSnapshot plant,
        List<string> descriptions,
        bool online,
        HortiplannerDbContext db,
        SpeciesSources sources,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (SingleGenusWord(plant.BotanicalName) is not { } genus || descriptions.Count == 0)
        {
            return null;
        }

        var genusQuery = SpeciesEndpoints.CleanQuery(genus);
        if (online && !await SpeciesEndpoints.WasSearchedRecentlyAsync(genusQuery, db, clock, cancellationToken))
        {
            await SpeciesEndpoints.SearchOnlineAsync(genusQuery, db, sources, clock, cancellationToken);
        }

        var prefix = $"{SpeciesEndpoints.EscapeLike(genus)} %";
        var speciesInGenus = await db.Species
            .Where(species => species.Rank != "genus"
                && species.CommonName != null
                && (EF.Functions.ILike(species.ScientificName, prefix, SpeciesEndpoints.Escape)
                    || (species.AcceptedName != null && EF.Functions.ILike(species.AcceptedName, prefix, SpeciesEndpoints.Escape))))
            .ToListAsync(cancellationToken);

        var matched = speciesInGenus
            .Where(species => species.CommonName!.Trim().Length >= 5
                && descriptions.Any(desc => ContainsWholeCommonName(desc, species.CommonName!)))
            .ToList();

        if (matched.Count != 1)
        {
            return null;
        }

        var chosen = matched[0];
        var (details, _) = await SpeciesEnricher.FindOrFetchAsync(chosen, db, sources, CreateOnlineConfig(online), clock, cancellationToken);
        return BuildUpdate(plant, SpeciesEndpoints.BotanicalNameFor(chosen), chosen.Id, details, "genus-description");
    }

    private static async Task<PendingUpdate?> TryFromExactCommonNameAsync(
        PlantSnapshot plant,
        bool online,
        HortiplannerDbContext db,
        SpeciesSources sources,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(plant.BotanicalName))
        {
            return null;
        }

        var cleaned = SpeciesEndpoints.CleanQuery(plant.CommonName);
        if (cleaned.Length >= 3 && online && !await SpeciesEndpoints.WasSearchedRecentlyAsync(cleaned, db, clock, cancellationToken))
        {
            await SpeciesEndpoints.SearchOnlineAsync(cleaned, db, sources, clock, cancellationToken);
        }

        var exact = SpeciesEndpoints.EscapeLike(plant.CommonName.Trim());
        var matches = await db.Species
            .Where(species => species.Rank != "genus"
                && species.CommonName != null
                && EF.Functions.ILike(species.CommonName, exact, SpeciesEndpoints.Escape))
            .Take(2)
            .ToListAsync(cancellationToken);

        if (matches.Count != 1)
        {
            return null;
        }

        var chosen = matches[0];
        var (details, _) = await SpeciesEnricher.FindOrFetchAsync(chosen, db, sources, CreateOnlineConfig(online), clock, cancellationToken);
        return BuildUpdate(plant, SpeciesEndpoints.BotanicalNameFor(chosen), chosen.Id, details, "common-name");
    }

    private static async Task<PendingUpdate?> TryNormaliseSafeGenusAsync(
        PlantSnapshot plant,
        bool online,
        SpeciesSources sources,
        CancellationToken cancellationToken)
    {
        if (SingleGenusWord(plant.BotanicalName) is not { } genus || SeedPassportRules.IsPartiallyRegulatedGenus(genus))
        {
            return null;
        }

        if (string.Equals(plant.SpeciesRank, "genus", StringComparison.OrdinalIgnoreCase))
        {
            return BuildUpdate(plant, $"{SpeciesEndpoints.Capitalise(genus)} sp.", null, null, "genus-sp");
        }

        if (!online || await sources.CheckNameAsync(genus, cancellationToken) is not { } check)
        {
            return null;
        }

        var formatted = PassportParts.Botanical(check.AcceptedName) ? check.AcceptedName : $"{check.AcceptedName} sp.";
        return BuildUpdate(plant, formatted, null, null, "genus-sp");
    }

    private static async Task<Species?> FindSavedByBotanicalAsync(string name, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var exact = SpeciesEndpoints.EscapeLike(name.Trim());
        return await db.Species
            .Where(species => species.Rank != "genus"
                && (EF.Functions.ILike(species.ScientificName, exact, SpeciesEndpoints.Escape)
                    || (species.AcceptedName != null && EF.Functions.ILike(species.AcceptedName, exact, SpeciesEndpoints.Escape))))
            .FirstOrDefaultAsync(cancellationToken);
    }

    private static async Task<Species?> EnsureSpeciesForNameAsync(
        string name,
        bool online,
        HortiplannerDbContext db,
        SpeciesSources sources,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var cleaned = SpeciesEndpoints.CleanQuery(name);
        if (online && !await SpeciesEndpoints.WasSearchedRecentlyAsync(cleaned, db, clock, cancellationToken))
        {
            await SpeciesEndpoints.SearchOnlineAsync(cleaned, db, sources, clock, cancellationToken);
        }

        return await FindSavedByBotanicalAsync(name, db, cancellationToken);
    }

    private static async Task ApplyUpdatesAsync(List<PendingUpdate> updates, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        db.ChangeTracker.Clear();
        var ids = updates.Select(u => u.PlantId).ToHashSet();
        var tracked = await db.Plants
            .Where(plant => ids.Contains(plant.Id))
            .ToDictionaryAsync(plant => plant.Id, cancellationToken);

        foreach (var update in updates)
        {
            if (!tracked.TryGetValue(update.PlantId, out var entity))
            {
                continue;
            }

            entity.BotanicalName = update.BotanicalName;
            if (entity.XylellaHost is null)
            {
                entity.XylellaHost = XylellaHostRules.TryDetermineHost(entity.BotanicalName);
            }
            if (update.SpeciesId is { } sid && (entity.SpeciesId is null || update.ReplaceGenusSpecies))
            {
                if (entity.SpeciesId != sid)
                {
                    entity.HideSpeciesPhoto = false;
                }

                entity.SpeciesId = sid;
            }

            if (update.Details is { } details)
            {
                entity.Position ??= details.SuggestedPosition;
                entity.Watering ??= details.SuggestedWatering;
                entity.Hardiness ??= details.SuggestedHardiness;
            }
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static PendingUpdate BuildUpdate(
        PlantSnapshot plant,
        string botanicalName,
        Guid? speciesId,
        SpeciesDetails? details,
        string method) =>
        new(
            plant.Id,
            string.IsNullOrWhiteSpace(plant.Variety) ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'",
            plant.BotanicalName,
            botanicalName,
            speciesId,
            string.Equals(plant.SpeciesRank, "genus", StringComparison.OrdinalIgnoreCase),
            details,
            method);

    private static IReadOnlyList<string> BinomialCandidates(PlantSnapshot plant, List<string> descriptions)
    {
        var list = new List<string>();
        if (FindExplicitPassportBinomial(descriptions) is { } explicitPp)
        {
            list.Add(explicitPp);
        }

        if (SingleGenusWord(plant.BotanicalName) is { } genus && FindGenusEpithetCandidate(genus, descriptions) is { } inferred)
        {
            list.Add(inferred);
        }

        return [.. list.Distinct(StringComparer.OrdinalIgnoreCase)];
    }

    private static string? FindExplicitPassportBinomial(IReadOnlyList<string> descriptions) =>
        descriptions
            .Select(desc => ExplicitPassportBinomialRegex().Match(desc))
            .Where(match => match.Success)
            .Select(match => $"{SpeciesEndpoints.Capitalise(match.Groups["genus"].Value)} {match.Groups["epithet"].Value.ToLowerInvariant()}")
            .FirstOrDefault(PassportParts.Botanical);

    private static string? FindGenusEpithetCandidate(string genus, IReadOnlyList<string> descriptions)
    {
        foreach (var tokens in descriptions.Select(TokeniseWords))
        {
            for (var i = 0; i + 1 < tokens.Count; i++)
            {
                if (!string.Equals(tokens[i], genus, StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                var epithet = tokens[i + 1];
                if (epithet.Length >= 3 && IsGenusWord(epithet) && !EpithetNoiseWords.Contains(epithet))
                {
                    return $"{SpeciesEndpoints.Capitalise(genus)} {epithet.ToLowerInvariant()}";
                }
            }
        }

        return null;
    }

    private static bool ContainsWholeCommonName(string description, string commonName)
    {
        var target = TokeniseWords(commonName);
        if (target.Count == 0 || target.All(w => EpithetNoiseWords.Contains(w)))
        {
            return false;
        }

        var words = TokeniseWords(description);
        for (var i = 0; i + target.Count <= words.Count; i++)
        {
            if (MatchesTokenSequence(words, target, i))
            {
                return true;
            }
        }

        return false;
    }

    private static bool MatchesTokenSequence(List<string> words, List<string> target, int start)
    {
        for (var j = 0; j < target.Count; j++)
        {
            var candidate = words[start + j];
            var expected = target[j];
            var lastToken = j == target.Count - 1;
            var pluralMatch = lastToken
                && (string.Equals(candidate, expected + "s", StringComparison.OrdinalIgnoreCase)
                    || string.Equals(candidate, expected + "es", StringComparison.OrdinalIgnoreCase));
            if (!string.Equals(candidate, expected, StringComparison.OrdinalIgnoreCase) && !pluralMatch)
            {
                return false;
            }
        }

        return true;
    }

    private static List<string> TokeniseWords(string text)
    {
        var words = new List<string>();
        var start = -1;

        for (var i = 0; i <= text.Length; i++)
        {
            var isWordChar = i < text.Length && (char.IsLetterOrDigit(text[i]) || text[i] == '-');
            if (isWordChar && start < 0)
            {
                start = i;
            }
            else if (!isWordChar && start >= 0)
            {
                var token = text[start..i].Trim('-');
                if (token.Length > 0)
                {
                    words.Add(token);
                }

                start = -1;
            }
        }

        return words;
    }

    private static bool IsGenusWord(string value) =>
        value.All(c => char.IsLetter(c) || c == '-');

    private static string? SingleGenusWord(string? botanicalName)
    {
        if (string.IsNullOrWhiteSpace(botanicalName))
        {
            return null;
        }

        var words = botanicalName.Trim().Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        return words.Length == 1 && IsGenusWord(words[0])
            ? words[0]
            : null;
    }

    private static IConfiguration CreateOnlineConfig(bool online) =>
        new ConfigurationBuilder().AddInMemoryCollection([new("Species:Online", online ? "true" : "false")]).Build();

    [GeneratedRegex(@"\bPP\s*A\s*[:.]\s*(?<genus>[A-Za-z-]+)\s+(?<epithet>[A-Za-z-]{2,})\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex ExplicitPassportBinomialRegex();

    private sealed record StockDescRow(Guid PlantId, string Description, Guid? PurchaseLineId);

    private sealed record BatchDescRow(Guid PlantId, Guid? SeedStockId, Guid? PurchaseLineId);

    private sealed record PlantSnapshot(Guid Id, string CommonName, string? Variety, string? BotanicalName, Guid? SpeciesId, string? SpeciesRank);

    private sealed record PendingUpdate(
        Guid PlantId,
        string PlantName,
        string? PreviousBotanicalName,
        string BotanicalName,
        Guid? SpeciesId,
        bool ReplaceGenusSpecies,
        SpeciesDetails? Details,
        string Method);
}
