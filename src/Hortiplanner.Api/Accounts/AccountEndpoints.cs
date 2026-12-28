using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Accounts;

internal static class AccountEndpoints
{
    private const string JsonContentType = "application/json";

    public static void MapAccountEndpoints(this IEndpointRouteBuilder app)
    {
        var setup = app.MapGroup("/api/setup").AllowAnonymous();
        setup.MapGet("/status", GetSetupStatusAsync);
        setup.MapPost("/passkey-options", GetSetupPasskeyOptionsAsync)
            .Produces<SetupRefused>(StatusCodes.Status403Forbidden);
        setup.MapPost("/complete", CompleteSetupAsync)
            .Produces<SetupRefused>(StatusCodes.Status403Forbidden);
        setup.MapPost("/complete-with-password", CompleteSetupWithPasswordAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces<CommonPasswordValidator.PasswordRefused>(StatusCodes.Status400BadRequest)
            .Produces<SetupRefused>(StatusCodes.Status403Forbidden);

        var account = app.MapGroup("/api/account");
        account.MapPost("/passkey-options", GetSignInPasskeyOptionsAsync).AllowAnonymous();
        account.MapPost("/sign-in", SignInAsync).AllowAnonymous();
        account.MapPost("/sign-out", SignOutAsync);
        account.MapPost("/sign-out-everywhere", SignOutEverywhereAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status403Forbidden);
        account.MapGet("/me", GetCurrentUserAsync);
    }

    private static async Task<SetupStatus> GetSetupStatusAsync(
        UserManager<AppUser> users,
        IConfiguration configuration,
        CancellationToken cancellationToken)
    {
        var needsSetup = !await users.Users.AnyAsync(cancellationToken);
        var setupCodeConfigured = needsSetup && !string.IsNullOrEmpty(configuration["Setup:Token"]);
        return new SetupStatus(needsSetup, setupCodeConfigured);
    }

    private static async Task<IResult> GetSetupPasskeyOptionsAsync(
        SetupOptionsRequest request,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn,
        IConfiguration configuration,
        CancellationToken cancellationToken)
    {
        if (await CheckSetupRefusalAsync(request.Token, users, configuration, cancellationToken) is { } refusal)
        {
            return RefusedSetup(refusal);
        }

        var name = request.Name.Trim();

        if (name.Length == 0)
        {
            return TypedResults.BadRequest();
        }

        var options = await signIn.MakePasskeyCreationOptionsAsync(new PasskeyUserEntity
        {
            Id = Guid.CreateVersion7().ToString(),
            Name = name,
            DisplayName = name,
        });

        return TypedResults.Text(options, JsonContentType);
    }

    private static async Task<IResult> CompleteSetupAsync(
        SetupCompleteRequest request,
        UserManager<AppUser> users,
        RoleManager<IdentityRole<Guid>> roles,
        SignInManager<AppUser> signIn,
        HortiplannerDbContext db,
        IConfiguration configuration,
        CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        // Makes a second simultaneous attempt wait, then find setup already done.
        await db.Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock(7302001)", cancellationToken);

        if (await CheckSetupRefusalAsync(request.Token, users, configuration, cancellationToken) is { } refusal)
        {
            return RefusedSetup(refusal);
        }

        var attestation = await PasskeyReplies.CheckNewAsync(signIn, request.Credential);

        if (attestation is not { Succeeded: true })
        {
            return TypedResults.BadRequest();
        }

        var owner = new AppUser { Id = Guid.Parse(attestation.UserEntity.Id), UserName = attestation.UserEntity.Name };

        var created = await users.CreateAsync(owner);

        if (!created.Succeeded)
        {
            return TypedResults.BadRequest();
        }

        await roles.CreateAsync(new IdentityRole<Guid>(AccountServices.OwnerRole));
        await users.AddToRoleAsync(owner, AccountServices.OwnerRole);
        await users.AddOrUpdatePasskeyAsync(owner, attestation.Passkey);
        await transaction.CommitAsync(cancellationToken);

        await AccountServices.SignInAsync(signIn, owner, "passkey");
        return TypedResults.NoContent();
    }

    private static async Task<IResult> CompleteSetupWithPasswordAsync(
        SetupPasswordRequest request,
        UserManager<AppUser> users,
        RoleManager<IdentityRole<Guid>> roles,
        SignInManager<AppUser> signIn,
        HortiplannerDbContext db,
        IConfiguration configuration,
        CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlAsync($"SELECT pg_advisory_xact_lock(7302001)", cancellationToken);

        if (await CheckSetupRefusalAsync(request.Token, users, configuration, cancellationToken) is { } refusal)
        {
            return RefusedSetup(refusal);
        }

        var name = request.Name.Trim();

        if (name.Length == 0)
        {
            return TypedResults.BadRequest();
        }

        var owner = new AppUser { Id = Guid.CreateVersion7(), UserName = name };
        var created = await users.CreateAsync(owner, request.Password);

        if (!created.Succeeded)
        {
            return TypedResults.BadRequest(CommonPasswordValidator.DescribeFailure(created));
        }

        await roles.CreateAsync(new IdentityRole<Guid>(AccountServices.OwnerRole));
        await users.AddToRoleAsync(owner, AccountServices.OwnerRole);
        await transaction.CommitAsync(cancellationToken);

        await AccountServices.SignInAsync(signIn, owner, "password");
        return TypedResults.NoContent();
    }

    private static async Task<IResult> GetSignInPasskeyOptionsAsync(SignInManager<AppUser> signIn) =>
        TypedResults.Text(await signIn.MakePasskeyRequestOptionsAsync(user: null), JsonContentType);

    private static async Task<IResult> SignInAsync(
        SignInRequest request,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn)
    {
        if (await PasskeyReplies.CheckSignInAsync(signIn, request.Credential) is not { } assertion)
        {
            return TypedResults.BadRequest();
        }

        if (!assertion.Succeeded || assertion.User.ArchivedAt is not null || assertion.User.IsTeamAccount)
        {
            return TypedResults.Unauthorized();
        }

        // Saves the new signature counter, which is how a cloned passkey would be noticed.
        await users.AddOrUpdatePasskeyAsync(assertion.User, assertion.Passkey);
        await AccountServices.SignInAsync(signIn, assertion.User, "passkey");
        return TypedResults.NoContent();
    }

    private static async Task<IResult> SignOutAsync(SignInManager<AppUser> signIn)
    {
        await signIn.SignOutAsync();
        return TypedResults.NoContent();
    }

    private static async Task<IResult> SignOutEverywhereAsync(
        ClaimsPrincipal user,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn)
    {
        if (await users.GetUserAsync(user) is not { IsTeamAccount: false } person)
        {
            return TypedResults.Forbid();
        }

        await users.UpdateSecurityStampAsync(person);
        await signIn.SignOutAsync();
        return TypedResults.NoContent();
    }

    // A PIN at a bench station is enough for recording work, not for the owner's settings.
    private static async Task<CurrentUser> GetCurrentUserAsync(
        ClaimsPrincipal user,
        HttpContext context,
        UserManager<AppUser> users,
        RecognisedDevice recognised,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var person = await users.GetUserAsync(user);
        recognised.MarkIfSignedInBefore(context, user, person);
        var id = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var pictureAt = await db.PersonPictures.Where(picture => picture.UserId == id).Select(picture => (DateTimeOffset?)picture.UpdatedAt).FirstOrDefaultAsync(cancellationToken);

        return new CurrentUser(
            id,
            user.Identity?.Name ?? string.Empty,
            user.IsInRole(AccountServices.OwnerRole) && user.FindFirst(AccountServices.BenchSessionClaim) is null,
            person?.IsTeamAccount ?? false,
            pictureAt);
    }

    private static async Task<string?> CheckSetupRefusalAsync(
        string token,
        UserManager<AppUser> users,
        IConfiguration configuration,
        CancellationToken cancellationToken)
    {
        // Check whether setup is already finished first so nothing leaks once an owner exists.
        if (await users.Users.AnyAsync(cancellationToken))
        {
            return "SetupClosed";
        }

        var expected = configuration["Setup:Token"];
        if (string.IsNullOrEmpty(expected))
        {
            return "SetupCodeNotSet";
        }

        return CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(token), Encoding.UTF8.GetBytes(expected))
            ? null
            : "WrongSetupCode";
    }

    private static IResult RefusedSetup(string problem) =>
        Results.Json(new SetupRefused(problem), statusCode: StatusCodes.Status403Forbidden);

    internal sealed record SetupStatus(bool NeedsSetup, bool SetupCodeConfigured);

    internal sealed record SetupRefused(string Problem);

    internal sealed record SetupOptionsRequest(string Token, string Name);

    internal sealed record SetupCompleteRequest(string Token, JsonElement Credential);

    internal sealed record SetupPasswordRequest(string Token, string Name, string Password);

    internal sealed record SignInRequest(JsonElement Credential);

    /// <param name="IsTeam">Signed in as the nursery team, because the nursery chose no signing in.</param>
    internal sealed record CurrentUser(Guid Id, string Name, bool IsOwner, bool IsTeam, DateTimeOffset? PictureAt);
}
