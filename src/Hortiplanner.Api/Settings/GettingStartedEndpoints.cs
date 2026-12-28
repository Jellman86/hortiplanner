using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Settings;

/// <summary>
/// Works out what a new nursery has set up from existing records so the "Get your nursery ready" card
/// ticks steps off on its own. The only stored state is whether this person has put the card away.
/// </summary>
internal static class GettingStartedEndpoints
{
    public static void MapGettingStartedEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/getting-started");
        group.MapGet("/", GetStatusAsync).Produces<GettingStartedStatus>();
        group.MapPost("/dismiss", DismissAsync).Produces(StatusCodes.Status204NoContent);
    }

    private static async Task<GettingStartedStatus> GetStatusAsync(
        ClaimsPrincipal user,
        UserManager<AppUser> users,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var person = await users.GetUserAsync(user);
        var dismissed = person?.WelcomeCardDismissedAt is not null;
        var isOwner = user.IsInRole(AccountServices.OwnerRole)
            && user.FindFirst(AccountServices.BenchSessionClaim) is null;

        if (!isOwner)
        {
            return new GettingStartedStatus(dismissed, Steps: null);
        }

        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var passportsOn = !settings.FeaturesOff.Contains(NurseryFeature.Passports);
        var nurseryDetailsDone = !string.IsNullOrWhiteSpace(settings.NurseryName)
            && !string.IsNullOrWhiteSpace(settings.Address);
        // Either answer to "Do you sell to businesses, or online, by phone or by post?" settles the step. A registration
        // number still to come is left to Where we stand, which asks for it until it's in.
        var passportsDecided = !passportsOn
            || !string.IsNullOrWhiteSpace(settings.RegistrationNumber)
            || settings.SellsTradeOrDistance is not null;
        var placesDone = await db.Locations.AnyAsync(
            location => location.ArchivedAt == null
                && location.Kind != LocationKind.Site
                && location.Kind != LocationKind.SeedStore
                && location.Kind != LocationKind.SeedBox,
            cancellationToken);
        var potSizesDone = await db.PotSizes.AnyAsync(size => size.ArchivedAt == null, cancellationToken);
        var hasBatch = await db.EventLines.AnyAsync(
            line => !db.Events.Any(correction => correction.CorrectsEventId == line.EventId)
                && db.Events.Any(e => e.Id == line.EventId
                    && (e.Type == EventType.Sown
                        || e.Type == EventType.CuttingsTaken
                        || e.Type == EventType.Received
                        || (e.Type == EventType.Corrected && db.Events.Any(orig => orig.Id == e.CorrectsEventId
                            && (orig.Type == EventType.Sown || orig.Type == EventType.CuttingsTaken || orig.Type == EventType.Received))))),
            cancellationToken);
        var stockStarted = hasBatch
            || await db.SeedStock.AnyAsync(cancellationToken)
            || await db.Purchases.AnyAsync(purchase => purchase.VoidedAt == null, cancellationToken)
            || await db.Plants.AnyAsync(plant => plant.ArchivedAt == null, cancellationToken);

        return new GettingStartedStatus(
            dismissed,
            new GettingStartedSteps(
                nurseryDetailsDone,
                passportsDecided,
                placesDone,
                potSizesDone,
                stockStarted,
                FirstBatchDone: hasBatch,
                settings.NurseryName,
                settings.Address,
                settings.RegistrationNumber,
                passportsOn,
                settings.SellsTradeOrDistance));
    }

    private static async Task<IResult> DismissAsync(
        ClaimsPrincipal user,
        UserManager<AppUser> users,
        HortiplannerDbContext db,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (await users.GetUserAsync(user) is not { } person)
        {
            return TypedResults.Unauthorized();
        }

        if (person.WelcomeCardDismissedAt is null)
        {
            person.WelcomeCardDismissedAt = clock.GetUtcNow();
            await db.SaveChangesAsync(cancellationToken);
        }

        return TypedResults.NoContent();
    }

    internal sealed record GettingStartedStatus(bool Dismissed, GettingStartedSteps? Steps);

    internal sealed record GettingStartedSteps(
        bool NurseryDetailsDone,
        bool PassportsDecided,
        bool PlacesDone,
        bool PotSizesDone,
        bool StockStarted,
        bool FirstBatchDone,
        string? NurseryName,
        string? Address,
        string? RegistrationNumber,
        bool PassportsOn,
        bool? SellsTradeOrDistance);
}
