using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Accounts;

/// <summary>Signing in by name or password, and each person's own sign-in settings.</summary>
internal static class SignInEndpoints
{
    public static void MapSignInEndpoints(this IEndpointRouteBuilder app)
    {
        var account = app.MapGroup("/api/account").AllowAnonymous();
        account.MapGet("/people", ListPeopleAsync);
        account.MapPost("/sign-in/name", SignInByNameAsync);
        account.MapPost("/sign-in/password", SignInWithPasswordAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status401Unauthorized)
            .Produces(StatusCodes.Status423Locked)
            .Produces(StatusCodes.Status429TooManyRequests);
        account.MapPost("/sign-in/team", SignInAsTeamAsync);
        account.MapGet("/sign-in-mode", GetModeAsync);

        app.MapPost("/api/account/confirm-password", ConfirmPasswordAsync)
            .RequireAuthorization()
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces<CredentialCheckRefused>(StatusCodes.Status403Forbidden)
            .Produces(StatusCodes.Status423Locked)
            .Produces(StatusCodes.Status429TooManyRequests);

        var settings = app.MapGroup("/api/account/settings");
        settings.MapGet("/", GetSettingsAsync).Produces<AccountSettings>();
        settings.MapPost("/password", SetOwnPasswordAsync)
            .AddEndpointFilter<PersonalCredentialFilter>()
            .Produces(StatusCodes.Status204NoContent)
            .Produces<CommonPasswordValidator.PasswordRefused>(StatusCodes.Status400BadRequest)
            .Produces<CredentialCheckRefused>(StatusCodes.Status403Forbidden)
            .Produces(StatusCodes.Status423Locked)
            .Produces(StatusCodes.Status429TooManyRequests);
        settings.MapPost("/pin", SetOwnPinAsync).AddEndpointFilter<PersonalCredentialFilter>();
        settings.MapPost("/passkey-options", GetOwnPasskeyOptionsAsync).AddEndpointFilter<PersonalCredentialFilter>();
        settings.MapPost("/passkey", AddOwnPasskeyAsync).AddEndpointFilter<PersonalCredentialFilter>();
    }

    /// <summary>How much signing in the nursery wants, so a device knows what to show first.</summary>
    private static async Task<SignInMode> GetModeAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var level = (await db.GetNurserySettingsAsync(cancellationToken)).SignInLevel;
        return new SignInMode(level, SignInRules.BenchNeedsPin(level));
    }

    private static readonly AppUser DummyUser = new() { UserName = "placeholder" };
    private static readonly string DummyPasswordHash = new PasswordHasher<AppUser>().HashPassword(DummyUser, "placeholder-password-value");

    /// <summary>Names everyone who can sign in here on recognised devices, bench stations, or open/name-tap levels.</summary>
    private static async Task<List<SignInPerson>> ListPeopleAsync(
        HttpContext context,
        HortiplannerDbContext db,
        UserManager<AppUser> users,
        RecognisedDevice recognised,
        CancellationToken cancellationToken)
    {
        var level = (await db.GetNurserySettingsAsync(cancellationToken)).SignInLevel;
        if (!await recognised.CanSeePeopleAsync(context, db, level, cancellationToken))
        {
            return [];
        }

        var owners = (await users.GetUsersInRoleAsync(AccountServices.OwnerRole)).Select(owner => owner.Id).ToHashSet();

        var people = await users.Users
            .Where(user => user.ArchivedAt == null && !user.IsTeamAccount)
            .OrderBy(user => user.UserName)
            .Select(user => new
            {
                user.Id,
                Name = user.UserName!,
                user.NameOnlySignIn,
                HasPassword = user.PasswordHash != null,
                HasPasskey = db.UserPasskeys.Any(passkey => passkey.UserId == user.Id),
                PictureAt = db.PersonPictures.Where(picture => picture.UserId == user.Id).Select(picture => (DateTimeOffset?)picture.UpdatedAt).FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        return people
            .Select(person => (Person: person, Tap: SignInRules.CanTapName(level, person.NameOnlySignIn, owners.Contains(person.Id))))
            .Where(row => row.Tap || row.Person.HasPassword || row.Person.HasPasskey)
            .Select(row => new SignInPerson(row.Person.Id, row.Person.Name, row.Tap, row.Person.HasPassword, row.Person.PictureAt))
            .ToList();
    }

    private static async Task<IResult> SignInByNameAsync(
        NameSignInRequest request,
        HttpContext context,
        HortiplannerDbContext db,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn,
        RecognisedDevice recognised,
        CancellationToken cancellationToken)
    {
        var level = (await db.GetNurserySettingsAsync(cancellationToken)).SignInLevel;
        if (!await recognised.CanSeePeopleAsync(context, db, level, cancellationToken))
        {
            return TypedResults.Unauthorized();
        }

        // The role is checked here too, so that nothing can open up the owner's account.
        if (await users.FindByIdAsync(request.UserId.ToString()) is not { ArchivedAt: null, IsTeamAccount: false } person
            || !SignInRules.CanTapName(level, person.NameOnlySignIn, await users.IsInRoleAsync(person, AccountServices.OwnerRole)))
        {
            return TypedResults.Unauthorized();
        }

        await AccountServices.SignInAsync(signIn, person, "name");
        return TypedResults.NoContent();
    }

    /// <summary>With no signing in chosen, a device goes straight in as the nursery team.</summary>
    private static async Task<IResult> SignInAsTeamAsync(
        HortiplannerDbContext db,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn,
        CancellationToken cancellationToken)
    {
        if ((await db.GetNurserySettingsAsync(cancellationToken)).SignInLevel != SignInLevel.Open)
        {
            return TypedResults.Conflict();
        }

        var team = await users.Users.FirstOrDefaultAsync(user => user.IsTeamAccount, cancellationToken);

        if (team is null)
        {
            var name = await users.FindByNameAsync(SignInRules.TeamName) is null ? SignInRules.TeamName : $"{SignInRules.TeamName} (shared)";
            team = new AppUser { Id = Guid.CreateVersion7(), UserName = name, IsTeamAccount = true };

            if (!(await users.CreateAsync(team)).Succeeded)
            {
                return TypedResults.Problem(ServerText.Say("accounts.teamNotMade"));
            }
        }

        await AccountServices.SignInAsync(signIn, team, "team");
        return TypedResults.NoContent();
    }

    /// <summary>Tries are counted for the device when the person has signed in on it, and for the caller's address otherwise.</summary>
    private static PasswordSignInThrottle.CallerScope ResolveCallerScope(HttpContext context, AppUser? person, RecognisedDevice recognised) =>
        recognised.DeviceKnownFor(context, person) is { } deviceId
            ? PasswordSignInThrottle.CallerScope.ForRecognisedDevice(deviceId)
            : PasswordSignInThrottle.CallerScope.ForUnrecognisedAddress(PasswordSignInThrottle.CallerAddress(context));

    /// <summary>Verifies a password with per-device or per-address throttling, returning null when the password matches.</summary>
    private static async Task<IResult?> CheckPasswordWithThrottleAsync(
        AppUser person,
        string password,
        HttpContext context,
        PasswordSignInThrottle.CallerScope caller,
        UserManager<AppUser> users,
        PasswordSignInThrottle throttle,
        Func<IResult> onMismatch)
    {
        var targetKey = PasswordSignInThrottle.UserKey(person.Id);
        var status = throttle.Check(caller, targetKey);
        if (status.Outcome == PasswordSignInThrottle.ThrottleOutcome.AddressBlocked)
        {
            return PasswordSignInThrottle.TooManyRequests(context, status.RetryAfterSeconds);
        }

        if (status.Outcome == PasswordSignInThrottle.ThrottleOutcome.AccountLocked)
        {
            return TypedResults.StatusCode(StatusCodes.Status423Locked);
        }

        if (!await users.CheckPasswordAsync(person, password))
        {
            var failure = throttle.RecordFailure(caller, targetKey);
            return failure.Outcome switch
            {
                PasswordSignInThrottle.ThrottleOutcome.AccountLocked => TypedResults.StatusCode(StatusCodes.Status423Locked),
                PasswordSignInThrottle.ThrottleOutcome.AddressBlocked => PasswordSignInThrottle.TooManyRequests(context, failure.RetryAfterSeconds),
                _ => onMismatch(),
            };
        }

        throttle.Reset(caller, person.Id);
        return null;
    }

    private static async Task<IResult> SignInWithPasswordAsync(
        PasswordSignInRequest request,
        HttpContext context,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn,
        IPasswordHasher<AppUser> hasher,
        RecognisedDevice recognised,
        PasswordSignInThrottle throttle)
    {
        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return TypedResults.Unauthorized();
        }

        var byName = request.UserId is null;
        var trimmedName = request.Name?.Trim();
        if (byName && string.IsNullOrEmpty(trimmedName))
        {
            return TypedResults.Unauthorized();
        }

        var person = request.UserId is { } userId
            ? await users.FindByIdAsync(userId.ToString())
            : await users.FindByNameAsync(trimmedName!);
        var caller = ResolveCallerScope(context, person, recognised);
        var callerCheck = throttle.CheckCaller(caller);
        if (callerCheck.Outcome == PasswordSignInThrottle.ThrottleOutcome.AddressBlocked)
        {
            return PasswordSignInThrottle.TooManyRequests(context, callerCheck.RetryAfterSeconds);
        }

        if (person is not { ArchivedAt: null, IsTeamAccount: false, PasswordHash: not null })
        {
            return RefuseIneligiblePasswordSignIn(context, caller, byName, trimmedName, person, request.Password, hasher, throttle);
        }

        if (await CheckPasswordWithThrottleAsync(person, request.Password, context, caller, users, throttle, () => TypedResults.Unauthorized()) is { } refused)
        {
            return refused;
        }

        await AccountServices.SignInAsync(signIn, person, "password");
        return TypedResults.NoContent();
    }

    private static IResult RefuseIneligiblePasswordSignIn(
        HttpContext context,
        PasswordSignInThrottle.CallerScope caller,
        bool byName,
        string? trimmedName,
        AppUser? person,
        string password,
        IPasswordHasher<AppUser> hasher,
        PasswordSignInThrottle throttle)
    {
        if (!byName)
        {
            // By userId without a password there is nothing to guess, so only caller-level failures count.
            var callerFailure = throttle.RecordCallerFailure(caller);
            return callerFailure.Outcome == PasswordSignInThrottle.ThrottleOutcome.AddressBlocked
                ? PasswordSignInThrottle.TooManyRequests(context, callerFailure.RetryAfterSeconds)
                : TypedResults.Unauthorized();
        }

        // Typed-name sign-in keeps responses and timing indistinguishable for unknown or passwordless names.
        var targetKey = person is not null
            ? PasswordSignInThrottle.UserKey(person.Id)
            : PasswordSignInThrottle.NameKey(trimmedName!);
        var status = throttle.Check(caller, targetKey);
        if (status.Outcome == PasswordSignInThrottle.ThrottleOutcome.AddressBlocked)
        {
            return PasswordSignInThrottle.TooManyRequests(context, status.RetryAfterSeconds);
        }

        if (status.Outcome == PasswordSignInThrottle.ThrottleOutcome.AccountLocked)
        {
            return TypedResults.StatusCode(StatusCodes.Status423Locked);
        }

        _ = hasher.VerifyHashedPassword(DummyUser, DummyPasswordHash, password);
        var failure = throttle.RecordFailure(caller, targetKey);
        return failure.Outcome switch
        {
            PasswordSignInThrottle.ThrottleOutcome.AccountLocked => TypedResults.StatusCode(StatusCodes.Status423Locked),
            PasswordSignInThrottle.ThrottleOutcome.AddressBlocked => PasswordSignInThrottle.TooManyRequests(context, failure.RetryAfterSeconds),
            _ => TypedResults.Unauthorized(),
        };
    }

    /// <summary>Confirms the signed-in person's password to refresh the ten-minute credential window without signing out.</summary>
    private static async Task<IResult> ConfirmPasswordAsync(
        ConfirmPasswordRequest request,
        HttpContext context,
        ClaimsPrincipal principal,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn,
        RecognisedDevice recognised,
        PasswordSignInThrottle throttle)
    {
        if (AccountServices.IsApiToken(principal)
            || await signIn.ValidateSecurityStampAsync(principal) is not { ArchivedAt: null, IsTeamAccount: false } me)
        {
            return TypedResults.Forbid();
        }

        if (!SignInRules.IsPersonal(principal))
        {
            return TypedResults.Json(
                new CredentialCheckRefused("PersonalSignInRequired", me.PasswordHash is not null),
                statusCode: StatusCodes.Status403Forbidden);
        }

        if (me.PasswordHash is null)
        {
            return TypedResults.Json(
                new CredentialCheckRefused("NoPassword", HasPassword: false),
                statusCode: StatusCodes.Status403Forbidden);
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return TypedResults.BadRequest();
        }

        var caller = ResolveCallerScope(context, me, recognised);
        if (await CheckPasswordWithThrottleAsync(
                me,
                request.Password,
                context,
                caller,
                users,
                throttle,
                () => TypedResults.Json(new CredentialCheckRefused("WrongPassword", HasPassword: true), statusCode: StatusCodes.Status403Forbidden)) is { } refused)
        {
            return refused;
        }

        await AccountServices.SignInAsync(signIn, me, "password");
        return TypedResults.NoContent();
    }

    private static async Task<IResult> GetSettingsAsync(ClaimsPrincipal principal, UserManager<AppUser> users, ExternalSignInStore store, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await users.GetUserAsync(principal) is not { } me)
        {
            return TypedResults.Unauthorized();
        }

        var passkeys = await users.GetPasskeysAsync(me);
        var logins = await users.GetLoginsAsync(me);
        var externalName = store.Current.IsOn ? store.Current.DisplayName : null;

        var tuneOff = await db.SignInTunes.Where(tune => tune.UserId == me.Id).Select(tune => (bool?)tune.Off).FirstOrDefaultAsync(cancellationToken);

        return TypedResults.Ok(new AccountSettings(me.PasswordHash is not null, me.PinHash is not null, passkeys.Count > 0, logins.Count > 0, externalName, me.NameOnlySignIn, tuneOff is not null, tuneOff == false));
    }

    private static async Task<IResult> SetOwnPasswordAsync(
        SetOwnPasswordRequest request,
        HttpContext context,
        ClaimsPrincipal principal,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn,
        RecognisedDevice recognised,
        PasswordSignInThrottle throttle)
    {
        if (await users.GetUserAsync(principal) is not { } me)
        {
            return TypedResults.Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(request.NewPassword))
        {
            return TypedResults.BadRequest();
        }

        if (me.PasswordHash is not null)
        {
            if (string.IsNullOrWhiteSpace(request.CurrentPassword))
            {
                return TypedResults.Json(
                    new CredentialCheckRefused("WrongCurrentPassword", HasPassword: true),
                    statusCode: StatusCodes.Status403Forbidden);
            }

            var caller = ResolveCallerScope(context, me, recognised);
            if (await CheckPasswordWithThrottleAsync(
                    me,
                    request.CurrentPassword,
                    context,
                    caller,
                    users,
                    throttle,
                    () => TypedResults.Json(new CredentialCheckRefused("WrongCurrentPassword", HasPassword: true), statusCode: StatusCodes.Status403Forbidden)) is { } refused)
            {
                return refused;
            }
        }

        me.NameOnlySignIn = false;

        var result = me.PasswordHash is null
            ? await users.AddPasswordAsync(me, request.NewPassword)
            : await users.ChangePasswordAsync(me, request.CurrentPassword!, request.NewPassword);

        if (!result.Succeeded)
        {
            return TypedResults.BadRequest(CommonPasswordValidator.DescribeFailure(result));
        }

        throttle.ResetUser(me.Id);

        // The change ends other sessions. This one carries on.
        await AccountServices.RenewSignInAsync(signIn, me, principal);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> SetOwnPinAsync(
        SetOwnPinRequest request,
        ClaimsPrincipal principal,
        UserManager<AppUser> users,
        IPasswordHasher<AppUser> hasher)
    {
        if (!StaffEndpoints.IsValidPin(request.Pin))
        {
            return TypedResults.BadRequest();
        }

        if (await users.GetUserAsync(principal) is not { } me)
        {
            return TypedResults.Unauthorized();
        }

        me.PinHash = hasher.HashPassword(me, request.Pin);
        return (await users.UpdateAsync(me)).Succeeded ? TypedResults.NoContent() : TypedResults.Conflict();
    }

    private static async Task<IResult> GetOwnPasskeyOptionsAsync(
        ClaimsPrincipal principal,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn)
    {
        if (await users.GetUserAsync(principal) is not { } me)
        {
            return TypedResults.Unauthorized();
        }

        var options = await signIn.MakePasskeyCreationOptionsAsync(new PasskeyUserEntity
        {
            Id = me.Id.ToString(),
            Name = me.UserName!,
            DisplayName = me.UserName!,
        });

        return TypedResults.Text(options, "application/json");
    }

    private static async Task<IResult> AddOwnPasskeyAsync(
        AddOwnPasskeyRequest request,
        ClaimsPrincipal principal,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn)
    {
        if (await users.GetUserAsync(principal) is not { } me)
        {
            return TypedResults.Unauthorized();
        }

        var attestation = await PasskeyReplies.CheckNewAsync(signIn, request.Credential);

        if (attestation is not { Succeeded: true }
            || !string.Equals(attestation.UserEntity.Id, me.Id.ToString(), StringComparison.Ordinal))
        {
            return TypedResults.BadRequest();
        }

        me.NameOnlySignIn = false;
        return (await users.AddOrUpdatePasskeyAsync(me, attestation.Passkey)).Succeeded
            ? TypedResults.NoContent()
            : TypedResults.BadRequest();
    }

    internal sealed record SignInPerson(Guid Id, string Name, bool NameOnly, bool HasPassword, DateTimeOffset? PictureAt);

    internal sealed record NameSignInRequest(Guid UserId);

    internal sealed record SignInMode(SignInLevel Level, bool BenchNeedsPin);

    internal sealed record PasswordSignInRequest(Guid? UserId, string? Password, string? Name = null);

    internal sealed record ConfirmPasswordRequest(string? Password);

    internal sealed record AccountSettings(bool HasPassword, bool HasPin, bool HasPasskey, bool HasExternalLogin, string? ExternalSignInName, bool NameOnly, bool HasTune, bool TuneOn);

    internal sealed record SetOwnPasswordRequest(string? CurrentPassword, string? NewPassword);

    internal sealed record SetOwnPinRequest(string Pin);

    internal sealed record AddOwnPasskeyRequest(JsonElement Credential);
}
