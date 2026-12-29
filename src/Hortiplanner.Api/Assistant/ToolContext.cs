using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Production;

namespace Hortiplanner.Api.Assistant;

/// <summary>What a question's tools share: the records, the clock, and what they looked at, to link from the answer.</summary>
internal sealed class ToolContext(HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellation)
{
    private const int MostSources = 30;

    private readonly List<AskSource> seen = [];
    private List<ProductionEndpoints.ProductionRow>? production;

    public HortiplannerDbContext Db => db;

    public EventStore Store => store;

    public TimeProvider Clock => clock;

    public CancellationToken Cancellation => cancellation;

    public IReadOnlyList<AskSource> Sources => seen;

    /// <summary>Whether the owner is asking as themselves (never at a bench station).</summary>
    public bool IsOwner { get; init; }

    /// <summary>
    /// Whether the owner explicitly opted in to sharing financial, buying and customer-consignment records with Ask
    /// Hortiplanner, and the current session is the owner signed in as themselves. Always false for staff and bench
    /// sessions.
    /// </summary>
    public bool ShareBusinessData { get; init; }

    /// <summary>What the question has cost so far, in US dollars, kept as it goes so a failed answer is still counted.</summary>
    public decimal Cost { get; set; }

    /// <summary>Whether at least one upstream OpenRouter reply succeeded during this request.</summary>
    public bool ReceivedReply { get; set; }

    /// <summary>Whose earlier conversations can be looked through: the person asking, signed in as themselves, or nobody.</summary>
    public Guid? LooksBackFor { get; init; }

    /// <summary>The kept conversation being carried on, left out when looking back.</summary>
    public Guid? ConversationId { get; init; }

    /// <summary>The parts of Hortiplanner turned off, whose tools aren't offered or run.</summary>
    public IReadOnlyCollection<NurseryFeature> FeaturesOff { get; init; } = [];

    /// <summary>The active UI language code resolved from Accept-Language (fallback "en").</summary>
    public string Language { get; init; } = AppLanguage.English;

    /// <summary>Active growing stock, loaded lazily once per request across all tools that inspect trays.</summary>
    public async Task<List<ProductionEndpoints.ProductionRow>> ProductionAsync() =>
        production ??= await ProductionEndpoints.ListAsync(db, store, cancellation);

    /// <summary>
    /// Notes a record a tool returned. Kinds include "tray" (by label), "plant", "place", "seed-stock", "purchase",
    /// "supplier" (by id), "lifecycle" (by "kind/id"), "money" ("summary" or "figures"), "earlier" and "help".
    /// </summary>
    public void Saw(string kind, string key, string label)
    {
        if (seen.Count < MostSources && !seen.Exists(item => string.Equals(item.Kind, kind, StringComparison.Ordinal) && string.Equals(item.Key, key, StringComparison.Ordinal)))
        {
            seen.Add(new AskSource(kind, key, label));
        }
    }

    /// <summary>A record an answer used, to link to.</summary>
    internal sealed record AskSource(string Kind, string Key, string Label);
}
