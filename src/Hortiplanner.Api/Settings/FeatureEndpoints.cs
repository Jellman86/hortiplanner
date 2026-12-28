using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Settings;

/// <summary>Which optional parts of Hortiplanner are on. Everyone signed in can see this; only the owner changes it.</summary>
internal static class FeatureEndpoints
{
    public static void MapFeatureEndpoints(this IEndpointRouteBuilder app)
    {
        var features = app.MapGroup("/api/settings/features");
        features.MapGet("/", ListAsync);
        features.MapPut("/{feature}", SetAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces(StatusCodes.Status204NoContent)
            .Produces<FeatureRefused>(StatusCodes.Status409Conflict);
    }

    private static async Task<List<FeatureState>> ListAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var off = (await db.GetNurserySettingsAsync(cancellationToken)).FeaturesOff;
        return [.. Enum.GetValues<NurseryFeature>().Select(feature => new FeatureState(feature, !off.Contains(feature)))];
    }

    private static async Task<IResult> SetAsync(NurseryFeature feature, FeatureChange change, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(feature))
        {
            return TypedResults.NotFound();
        }

        // One change at a time, so two switches turned at once both stick.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_xact_lock(hashtextextended('nursery-features', 0))", cancellationToken);

        // A hold keeps stopping moves and sales whichever parts are on, so the screens that release it can't go first.
        if (feature == NurseryFeature.Passports && !change.On)
        {
            await PlantHealth.LockAsync(db, cancellationToken);

            if ((await PlantHealth.HoldsAsync(db, cancellationToken)).Count > 0)
            {
                return TypedResults.Conflict(new FeatureRefused("PlantHealthHold"));
            }
        }

        var settings = await db.NurserySettings.FirstOrDefaultAsync(cancellationToken);

        if (settings is null)
        {
            settings = new NurserySettings();
            db.NurserySettings.Add(settings);
        }

        var off = settings.FeaturesOff.Where(item => item != feature).ToList();

        if (!change.On)
        {
            off.Add(feature);
        }

        settings.FeaturesOff = [.. off.Order()];
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    internal sealed record FeatureState(NurseryFeature Feature, bool On);

    internal sealed record FeatureChange(bool On);

    /// <param name="Problem">"PlantHealthHold" when plants are on hold and only Plant passports can release them.</param>
    internal sealed record FeatureRefused(string Problem);
}
