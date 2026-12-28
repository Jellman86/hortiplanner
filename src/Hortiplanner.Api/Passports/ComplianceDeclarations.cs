using System.Text.Json;
using System.Text.Json.Serialization;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// The yearly confirmations on Where we stand, kept with the nursery's settings. Each keeps who confirmed it by their
/// id, so the name shown is always the one the person has now. Older ones hold a name instead.
/// </summary>
internal static class ComplianceDeclarations
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    internal static readonly string[] Keys = ["pestPlan", "contactPerson", "staffTraining", "criticalPoints", "registrationUpdated"];

    /// <summary>They are saved together, so each change waits for the one before it.</summary>
    private static Task<int> LockAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_xact_lock(hashtextextended('compliance-declarations', 0))", cancellationToken);

    internal static async Task<string> ConfirmAsync(string key, string? note, Guid userId, DateOnly today, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockAsync(db, cancellationToken);
        var settings = await db.NurserySettings.FirstOrDefaultAsync(cancellationToken);
        if (settings is null)
        {
            settings = new NurserySettings();
            db.NurserySettings.Add(settings);
        }

        var stored = Parse(settings.ComplianceDeclarations);
        stored[key] = new Stored(today, note, ConfirmedById: userId);
        settings.ComplianceDeclarations = JsonSerializer.Serialize(stored, Json);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return settings.ComplianceDeclarations;
    }

    /// <summary>Puts a person's id in place of their name, before the name is taken off their account. Call it in a transaction.</summary>
    internal static async Task ForgetNameAsync(AppUser person, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        await LockAsync(db, cancellationToken);
        if (await db.NurserySettings.FirstOrDefaultAsync(cancellationToken) is not { } settings)
        {
            return;
        }

        var stored = Parse(settings.ComplianceDeclarations);
        var named = stored.Where(row => row.Value.ConfirmedById is null && string.Equals(row.Value.ConfirmedBy, person.UserName, StringComparison.OrdinalIgnoreCase)).ToList();
        if (named.Count == 0)
        {
            return;
        }

        foreach (var (key, value) in named)
        {
            stored[key] = value with { ConfirmedBy = null, ConfirmedById = person.Id };
        }

        settings.ComplianceDeclarations = JsonSerializer.Serialize(stored, Json);
        await db.SaveChangesAsync(cancellationToken);
    }

    internal static async Task<List<ComplianceDeclarationItem>> ReadAsync(string? raw, DateOnly today, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var stored = Parse(raw);
        var ids = stored.Values.Select(entry => entry.ConfirmedById).OfType<Guid>().Distinct().ToArray();
        Dictionary<Guid, string?> names = ids.Length == 0
            ? []
            : await db.Users.AsNoTracking().Where(person => ids.Contains(person.Id)).ToDictionaryAsync(person => person.Id, person => person.UserName, cancellationToken);
        var cutoff = today.AddYears(-1);
        return
        [
            .. Keys.Select(key =>
            {
                var entry = stored.GetValueOrDefault(key);
                return new ComplianceDeclarationItem(
                    key,
                    ServerText.Say($"standing.declarations.{key}.title"),
                    ServerText.Say($"standing.declarations.{key}.detail"),
                    entry?.ConfirmedOn,
                    entry?.ConfirmedById is { } id ? names.GetValueOrDefault(id) : entry?.ConfirmedBy,
                    entry?.Note,
                    entry is not null && entry.ConfirmedOn >= cutoff);
            }),
        ];
    }

    private static Dictionary<string, Stored> Parse(string? raw)
    {
        try
        {
            var parsed = string.IsNullOrWhiteSpace(raw) ? null : JsonSerializer.Deserialize<Dictionary<string, Stored>>(raw, Json);
            return new Dictionary<string, Stored>(parsed ?? [], StringComparer.Ordinal);
        }
        catch (JsonException)
        {
            return new Dictionary<string, Stored>(StringComparer.Ordinal);
        }
    }

    /// <param name="ConfirmedBy">A name, only on confirmations made before ids were kept.</param>
    private sealed record Stored(
        DateOnly ConfirmedOn,
        string? Note,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? ConfirmedBy = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] Guid? ConfirmedById = null);

    internal sealed record ComplianceDeclarationItem(
        string Key,
        string Title,
        string Description,
        DateOnly? ConfirmedOn,
        string? ConfirmedBy,
        string? Note,
        bool ConfirmedThisYear);
}
