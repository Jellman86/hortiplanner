using System.Text.RegularExpressions;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Operations;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Lookup;

internal sealed partial class SpeciesMatcher(IServiceScopeFactory scopes, IConfiguration configuration, TimeProvider clock, ILogger<SpeciesMatcher> logger) : BackgroundService
{
    private readonly Dictionary<Guid, (string Name, DateTimeOffset Retry)> checkedPlants = [];

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var delay = TimeSpan.FromSeconds(20);
        while (!stoppingToken.IsCancellationRequested)
        {
            await Task.Delay(delay, clock, stoppingToken);
            try
            {
                delay = await RunOnceAsync(stoppingToken) ? TimeSpan.FromSeconds(1) : TimeSpan.FromSeconds(20);
            }
            catch (Exception exception) when (!stoppingToken.IsCancellationRequested)
            {
                LogFailed(logger, exception.GetType().Name);
                delay = TimeSpan.FromMinutes(1);
            }
        }
    }

    private async Task<bool> RunOnceAsync(CancellationToken token)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var sources = scope.ServiceProvider.GetRequiredService<SpeciesSources>();
        var plants = await db.Plants.Where(p => p.ArchivedAt == null && p.SpeciesId == null && p.BotanicalName != null)
            .OrderByDescending(p => p.Id).Select(p => new { p.Id, Name = p.BotanicalName! }).ToListAsync(token);
        var now = clock.GetUtcNow();
        var waiting = plants.Where(p => !checkedPlants.TryGetValue(p.Id, out var previous) || previous.Retry <= now
            || !string.Equals(previous.Name, p.Name, StringComparison.Ordinal)).GroupBy(p => p.Name, StringComparer.Ordinal).ToList();
        var pendingIds = plants.Select(p => p.Id).ToHashSet();
        foreach (var id in checkedPlants.Keys.Where(id => !pendingIds.Contains(id)).ToArray())
        {
            checkedPlants.Remove(id);
        }

        // Re-read the queue between small groups so a new plant need not wait for the entire backfill.
        const int groupSize = 10;
        var online = configuration.GetValue("Species:Online", defaultValue: true);
        foreach (var group in waiting.Take(groupSize))
        {
            await MatchAsync(group.Key, db, sources, online, clock, token);
            foreach (var plant in group)
            {
                checkedPlants[plant.Id] = (plant.Name, now.AddDays(1));
            }

            db.ChangeTracker.Clear();
            await Task.Delay(TimeSpan.FromSeconds(1), clock, token);
        }

        return waiting.Count > groupSize;
    }

    internal static async Task MatchAsync(string name, HortiplannerDbContext db, SpeciesSources sources, bool online, TimeProvider clock, CancellationToken token)
    {
        var exact = name.Trim().ToLowerInvariant();
        var fallback = Fallback().Match(exact);
        string[] queries = fallback.Success ? [exact, fallback.Groups["base"].Value] : [exact];
        foreach (var search in online ? new[] { false, true } : [false])
        {
            foreach (var query in queries)
            {
                // Only send botanical terms to the sources, never free text from an import.
                if (search && (query.Length > 100 || !BotanicalTerms().IsMatch(query)
                    || await SpeciesEndpoints.WasSearchedRecentlyAsync(query, db, clock, token)
                    || !await SpeciesEndpoints.SearchOnlineAsync(query, db, sources, clock, token)))
                {
                    continue;
                }

                var pattern = SpeciesEndpoints.EscapeLike(query);
                var matches = await db.Species.Where(s => EF.Functions.ILike(s.ScientificName, pattern, SpeciesEndpoints.Escape)
                    || (s.AcceptedName != null && EF.Functions.ILike(s.AcceptedName, pattern, SpeciesEndpoints.Escape)))
                    .Select(s => s.Id).Take(2).ToListAsync(token);
                if (matches.Count == 1)
                {
                    var speciesId = matches[0];
                    await db.Plants.Where(p => p.ArchivedAt == null && p.SpeciesId == null && p.BotanicalName == name)
                        .ExecuteUpdateAsync(
                            set => set.SetProperty(p => p.SpeciesId, speciesId)
                                .SetProperty(p => p.HideSpeciesPhoto, false),
                            token);
                }

                if (matches.Count != 0)
                {
                    return;
                }
            }
        }
    }

    [GeneratedRegex(@"^(?<base>[a-z-]+(?= sp\.$)|[a-z-]+ [a-z-]+(?= (?:subsp|ssp|var|f|forma|form|subspecies|variety)\.? [a-z-]+$))", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex Fallback();

    [GeneratedRegex(@"^[a-z-]+(?: (?:sp\.|[a-z-]+(?: (?:subsp|ssp|var|f|forma|form|subspecies|variety)\.? [a-z-]+)?))?$", RegexOptions.CultureInvariant, TextPattern.TimeLimit)]
    private static partial Regex BotanicalTerms();

    [LoggerMessage(Level = LogLevel.Warning, Message = "Matching species stopped: {Kind}")]
    private static partial void LogFailed(ILogger logger, string kind);
}
