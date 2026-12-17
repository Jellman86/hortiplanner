using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Labels;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Accounts;

internal static class StaffEndpoints
{
    private const int MaxQrText = 2000;

    private const string InvitePurpose = "passkey-invite";

    public static void MapStaffEndpoints(this IEndpointRouteBuilder app)
    {
        var staff = app.MapGroup("/api/staff").RequireAuthorization(AccountServices.OwnerPolicy);
        staff.MapGet("/", ListAsync);
        staff.MapPost("/", AddAsync).Produces<StaffCreated>(StatusCodes.Status201Created);
        staff.MapPost("/{id:guid}/pin", SetPinAsync).AddEndpointFilter<PersonalCredentialFilter>();
        staff.MapPost("/{id:guid}/password", SetPasswordAsync).AddEndpointFilter<PersonalCredentialFilter>();
        staff.MapPost("/{id:guid}/name-only", SetNameOnlyAsync);
        staff.MapPost("/{id:guid}/invite", InviteAsync).AddEndpointFilter<PersonalCredentialFilter>().Produces<InviteCreated>();
        staff.MapPut("/{id:guid}/owner", SetOwnerAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces<OwnerChangeRefused>(StatusCodes.Status409Conflict);
        staff.MapPost("/{id:guid}/archive", ArchiveAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces<OwnerChangeRefused>(StatusCodes.Status409Conflict);
        staff.MapPost("/{id:guid}/restore", RestoreAsync);
        staff.MapGet("/sign-in-settings", GetSignInSettingsAsync);
        staff.MapPost("/qr", (QrRequest request) => request.Text.Length is > 0 and <= MaxQrText
            ? Results.Ok(new QrCode(LabelPrinter.Qr(request.Text).Svg))
            : Results.BadRequest()).Produces<QrCode>();
        staff.MapPut("/sign-in-settings", SaveSignInSettingsAsync);

        var invites = app.MapGroup("/api/invites").AllowAnonymous();
        invites.MapPost("/passkey-options", GetInvitePasskeyOptionsAsync);
        invites.MapPost("/complete", CompleteInviteAsync);
        invites.MapPost("/complete-with-password", CompleteInviteWithPasswordAsync);
    }

    internal static bool IsValidPin(string pin) => pin.Length is >= 4 and <= 6 && pin.All(char.IsAsciiDigit);

    private static async Task<List<StaffMember>> ListAsync(HortiplannerDbContext db, UserManager<AppUser> users, CancellationToken cancellationToken)
    {
        var owners = (await users.GetUsersInRoleAsync(AccountServices.OwnerRole)).Select(owner => owner.Id).ToHashSet();

        var staff = await users.Users
            .Where(user => !user.IsTeamAccount)
            .OrderBy(user => user.UserName)
            .Select(user => new StaffMember(
                user.Id,
                user.UserName!,
                user.ArchivedAt != null,
                false,
                user.NameOnlySignIn,
                user.PasswordHash != null,
                db.UserPasskeys.Any(passkey => passkey.UserId == user.Id),
                db.UserLogins.Any(login => login.UserId == user.Id),
                user.PinHash != null,
                db.SignInTunes.Any(tune => tune.UserId == user.Id),
                db.PersonPictures.Where(picture => picture.UserId == user.Id).Select(picture => (DateTimeOffset?)picture.UpdatedAt).FirstOrDefault()))
            .ToListAsync(cancellationToken);

        return [.. staff.Select(member => member with { IsOwner = owners.Contains(member.Id) })];
    }

    private static async Task<SignInSettings> GetSignInSettingsAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        new((await db.GetNurserySettingsAsync(cancellationToken)).SignInLevel);

    private static async Task<IResult> SaveSignInSettingsAsync(SignInSettings request, HortiplannerDbContext db, UserManager<AppUser> users, CancellationToken cancellationToken)
    {
        await EndSessionsWithoutAWayInAsync(request.Level, db, users, cancellationToken);

        if (await db.NurserySettings.FirstOrDefaultAsync(cancellationToken) is { } settings)
        {
            settings.SignInLevel = request.Level;
        }
        else
        {
            db.NurserySettings.Add(new NurserySettings { SignInLevel = request.Level });
        }

        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>
    /// A stricter level must reach sessions already open: the team account and people who only got in
    /// by tapping their name are signed out within a minute.
    /// </summary>
    private static async Task EndSessionsWithoutAWayInAsync(SignInLevel level, HortiplannerDbContext db, UserManager<AppUser> users, CancellationToken cancellationToken)
    {
        if (level == SignInLevel.Open)
        {
            return;
        }

        var affected = await users.Users.Where(user => user.IsTeamAccount).ToListAsync(cancellationToken);

        // Below "tap your name", people with nothing else to sign in with lose their way in,
        // and at "strict" so do those the owner chose to let tap their name.
        if (level != SignInLevel.Names)
        {
            var withoutCredentials = users.Users.Where(user => !user.IsTeamAccount
                && user.PasswordHash == null
                && !db.UserPasskeys.Any(passkey => passkey.UserId == user.Id)
                && !db.UserLogins.Any(login => login.UserId == user.Id));

            affected.AddRange(level == SignInLevel.Strict
                ? await withoutCredentials.ToListAsync(cancellationToken)
                : await withoutCredentials.Where(user => !user.NameOnlySignIn).ToListAsync(cancellationToken));
        }

        foreach (var person in affected)
        {
            await users.UpdateSecurityStampAsync(person);
        }
    }

    private static async Task<IResult> AddAsync(
        AddStaffRequest request,
        HortiplannerDbContext db,
        UserManager<AppUser> users,
        IPasswordHasher<AppUser> hasher,
        CancellationToken cancellationToken)
    {
        var name = request.Name.Trim();

        if (name.Length == 0 || (request.Pin is { } chosenPin && !IsValidPin(chosenPin)) || (request.NameOnly && request.Password is not null))
        {
            return TypedResults.BadRequest();
        }

        if (request.NameOnly && !SignInRules.AllowsNameOnly((await db.GetNurserySettingsAsync(cancellationToken)).SignInLevel))
        {
            return TypedResults.Conflict();
        }

        if (await users.FindByNameAsync(name) is not null)
        {
            return TypedResults.Conflict();
        }

        var member = new AppUser { Id = Guid.CreateVersion7(), UserName = name, NameOnlySignIn = request.NameOnly };

        if (request.Pin is { } pin)
        {
            member.PinHash = hasher.HashPassword(member, pin);
        }

        var created = request.Password is { } password
            ? await users.CreateAsync(member, password)
            : await users.CreateAsync(member);

        return created.Succeeded
            ? TypedResults.Created($"/api/staff/{member.Id}", new StaffCreated(member.Id))
            : TypedResults.BadRequest();
    }

    private static async Task<IResult> SetPinAsync(
        Guid id,
        SetPinRequest request,
        UserManager<AppUser> users,
        IPasswordHasher<AppUser> hasher)
    {
        if (!IsValidPin(request.Pin))
        {
            return TypedResults.BadRequest();
        }

        if (await users.FindByIdAsync(id.ToString()) is not { ArchivedAt: null } member)
        {
            return TypedResults.NotFound();
        }

        member.PinHash = hasher.HashPassword(member, request.Pin);
        await users.UpdateAsync(member);

        // A new PIN also lifts any lockout from wrong guesses.
        await users.SetLockoutEndDateAsync(member, lockoutEnd: null);
        await users.ResetAccessFailedCountAsync(member);
        return TypedResults.NoContent();
    }

    /// <summary>
    /// Lets the owner give someone a password, or replace one they have forgotten. Never the nursery team account, which
    /// anyone can use, so a password would make it look like one person.
    /// </summary>
    private static async Task<IResult> SetPasswordAsync(
        Guid id,
        SetPasswordRequest request,
        ClaimsPrincipal currentUser,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn)
    {
        if (await users.FindByIdAsync(id.ToString()) is not { ArchivedAt: null, IsTeamAccount: false } member)
        {
            return TypedResults.NotFound();
        }

        if (!await ReplacePasswordAsync(member, request.Password, users))
        {
            return TypedResults.BadRequest();
        }

        await users.SetLockoutEndDateAsync(member, lockoutEnd: null);
        await users.ResetAccessFailedCountAsync(member);

        // Signed in again the same way as before, so the session still knows how they signed in.
        if (string.Equals(users.GetUserId(currentUser), id.ToString(), StringComparison.Ordinal))
        {
            await AccountServices.RenewSignInAsync(signIn, member, currentUser);
        }

        return TypedResults.NoContent();
    }

    /// <summary>Lets someone sign in by tapping their name. The owner's account always keeps a password or passkey.</summary>
    private static async Task<IResult> SetNameOnlyAsync(Guid id, HortiplannerDbContext db, UserManager<AppUser> users, CancellationToken cancellationToken)
    {
        if (await users.FindByIdAsync(id.ToString()) is not { ArchivedAt: null } member)
        {
            return TypedResults.NotFound();
        }

        if (await users.IsInRoleAsync(member, AccountServices.OwnerRole))
        {
            return TypedResults.BadRequest();
        }

        if (!SignInRules.AllowsNameOnly((await db.GetNurserySettingsAsync(cancellationToken)).SignInLevel))
        {
            return TypedResults.Conflict();
        }

        member.NameOnlySignIn = true;
        await users.RemovePasswordAsync(member);
        await users.SetLockoutEndDateAsync(member, lockoutEnd: null);
        await users.ResetAccessFailedCountAsync(member);
        return TypedResults.NoContent();
    }

    private static async Task<bool> ReplacePasswordAsync(AppUser member, string password, UserManager<AppUser> users)
    {
        var token = await users.GeneratePasswordResetTokenAsync(member);
        member.NameOnlySignIn = false;
        return (await users.ResetPasswordAsync(member, token, password)).Succeeded;
    }

    private static async Task<IResult> InviteAsync(Guid id, UserManager<AppUser> users)
    {
        if (await users.FindByIdAsync(id.ToString()) is not { ArchivedAt: null, IsTeamAccount: false } member)
        {
            return TypedResults.NotFound();
        }

        var token = await users.GenerateUserTokenAsync(member, TokenOptions.DefaultProvider, InvitePurpose);
        return TypedResults.Ok(new InviteCreated(token));
    }

    private static async Task<bool> HasAnotherActiveOwnerAsync(Guid excludedUserId, UserManager<AppUser> users) =>
        (await users.GetUsersInRoleAsync(AccountServices.OwnerRole))
            .Any(owner => owner.Id != excludedUserId && owner.ArchivedAt is null && !owner.IsTeamAccount);

    private static async Task<bool> HasPersonalCredentialsAsync(AppUser member, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        !member.NameOnlySignIn
        && (member.PasswordHash is not null
            || await db.UserPasskeys.AnyAsync(passkey => passkey.UserId == member.Id, cancellationToken)
            || await db.UserLogins.AnyAsync(login => login.UserId == member.Id, cancellationToken));

    private static async Task<IResult?> GrantOwnerAsync(
        AppUser member,
        HortiplannerDbContext db,
        UserManager<AppUser> users,
        RoleManager<IdentityRole<Guid>> roles,
        CancellationToken cancellationToken)
    {
        if (!await HasPersonalCredentialsAsync(member, db, cancellationToken))
        {
            return TypedResults.Conflict(new OwnerChangeRefused("NeedsCredentials"));
        }

        if (!await roles.RoleExistsAsync(AccountServices.OwnerRole)
            && !(await roles.CreateAsync(new IdentityRole<Guid>(AccountServices.OwnerRole))).Succeeded)
        {
            return TypedResults.BadRequest();
        }

        if (!await users.IsInRoleAsync(member, AccountServices.OwnerRole))
        {
            if (!(await users.AddToRoleAsync(member, AccountServices.OwnerRole)).Succeeded)
            {
                return TypedResults.BadRequest();
            }

            await users.UpdateSecurityStampAsync(member);
        }

        return null;
    }

    private static async Task<IResult?> RevokeOwnerAsync(AppUser member, UserManager<AppUser> users)
    {
        if (!await users.IsInRoleAsync(member, AccountServices.OwnerRole))
        {
            return null;
        }

        if (!await HasAnotherActiveOwnerAsync(member.Id, users))
        {
            return TypedResults.Conflict(new OwnerChangeRefused("LastOwner"));
        }

        if (!(await users.RemoveFromRoleAsync(member, AccountServices.OwnerRole)).Succeeded)
        {
            return TypedResults.BadRequest();
        }

        await users.UpdateSecurityStampAsync(member);
        return null;
    }

    private static async Task<IResult> SetOwnerAsync(
        Guid id,
        SetOwnerRequest request,
        HortiplannerDbContext db,
        UserManager<AppUser> users,
        RoleManager<IdentityRole<Guid>> roles,
        CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_xact_lock(hashtextextended('nursery-owners', 0))", cancellationToken);

        if (await users.FindByIdAsync(id.ToString()) is not { IsTeamAccount: false } member)
        {
            return TypedResults.NotFound();
        }

        if (member.ArchivedAt is not null)
        {
            return TypedResults.BadRequest();
        }

        var refused = request.IsOwner
            ? await GrantOwnerAsync(member, db, users, roles, cancellationToken)
            : await RevokeOwnerAsync(member, users);
        if (refused is not null)
        {
            return refused;
        }

        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> ArchiveAsync(
        Guid id,
        ClaimsPrincipal currentUser,
        HortiplannerDbContext db,
        UserManager<AppUser> users,
        CancellationToken cancellationToken)
    {
        if (string.Equals(users.GetUserId(currentUser), id.ToString(), StringComparison.Ordinal))
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_xact_lock(hashtextextended('nursery-owners', 0))", cancellationToken);

        if (await users.FindByIdAsync(id.ToString()) is not { } member)
        {
            return TypedResults.NotFound();
        }

        if (member.ArchivedAt is null
            && await users.IsInRoleAsync(member, AccountServices.OwnerRole)
            && !await HasAnotherActiveOwnerAsync(member.Id, users))
        {
            return TypedResults.Conflict(new OwnerChangeRefused("LastOwner"));
        }

        member.ArchivedAt = DateTimeOffset.UtcNow;
        await users.UpdateAsync(member);

        // The lockout stops every kind of sign-in. The new stamp ends sessions already open.
        await users.SetLockoutEndDateAsync(member, DateTimeOffset.MaxValue);
        await users.UpdateSecurityStampAsync(member);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>Someone who left and has come back, such as seasonal staff, with their records kept.</summary>
    private static async Task<IResult> RestoreAsync(Guid id, UserManager<AppUser> users)
    {
        if (await users.FindByIdAsync(id.ToString()) is not { IsTeamAccount: false } member)
        {
            return TypedResults.NotFound();
        }

        member.ArchivedAt = null;
        await users.UpdateAsync(member);
        await users.SetLockoutEndDateAsync(member, lockoutEnd: null);
        await users.ResetAccessFailedCountAsync(member);
        return TypedResults.NoContent();
    }

    private static async Task<AppUser?> FindInvitedAsync(Guid userId, string token, UserManager<AppUser> users) =>
        await users.FindByIdAsync(userId.ToString()) is { ArchivedAt: null, IsTeamAccount: false } member
            && await users.VerifyUserTokenAsync(member, TokenOptions.DefaultProvider, InvitePurpose, token)
            ? member
            : null;

    private static async Task<IResult> GetInvitePasskeyOptionsAsync(
        InviteRequest request,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn)
    {
        if (await FindInvitedAsync(request.UserId, request.Token, users) is not { } member)
        {
            return TypedResults.StatusCode(StatusCodes.Status403Forbidden);
        }

        var options = await signIn.MakePasskeyCreationOptionsAsync(new PasskeyUserEntity
        {
            Id = member.Id.ToString(),
            Name = member.UserName!,
            DisplayName = member.UserName!,
        });

        return TypedResults.Text(options, "application/json");
    }

    private static async Task<IResult> CompleteInviteWithPasswordAsync(
        CompleteInviteWithPasswordRequest request,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn)
    {
        if (await FindInvitedAsync(request.UserId, request.Token, users) is not { } member)
        {
            return TypedResults.StatusCode(StatusCodes.Status403Forbidden);
        }

        // The password change also changes the stamp, which makes the invitation single use.
        if (!await ReplacePasswordAsync(member, request.Password, users))
        {
            return TypedResults.BadRequest();
        }

        await AccountServices.SignInAsync(signIn, member, "password");
        return TypedResults.NoContent();
    }

    private static async Task<IResult> CompleteInviteAsync(
        CompleteInviteRequest request,
        UserManager<AppUser> users,
        SignInManager<AppUser> signIn,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (await FindInvitedAsync(request.UserId, request.Token, users) is not { } member)
        {
            return TypedResults.StatusCode(StatusCodes.Status403Forbidden);
        }

        var attestation = await signIn.PerformPasskeyAttestationAsync(request.Credential.GetRawText());

        if (!attestation.Succeeded
            || !string.Equals(attestation.UserEntity.Id, member.Id.ToString(), StringComparison.Ordinal))
        {
            return TypedResults.BadRequest();
        }

        // The passkey and the stamp that consumes the invitation must be saved together.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        member.NameOnlySignIn = false;
        if (!(await users.UpdateSecurityStampAsync(member)).Succeeded
            || !(await users.AddOrUpdatePasskeyAsync(member, attestation.Passkey)).Succeeded)
        {
            return TypedResults.BadRequest();
        }

        await transaction.CommitAsync(cancellationToken);
        await AccountServices.SignInAsync(signIn, member, "passkey");
        return TypedResults.NoContent();
    }

    internal sealed record StaffMember(Guid Id, string Name, bool Archived, bool IsOwner, bool NameOnly, bool HasPassword, bool HasPasskey, bool HasExternalLogin, bool HasPin, bool HasTune, DateTimeOffset? PictureAt);

    internal sealed record AddStaffRequest(string Name, string? Pin, string? Password, bool NameOnly);

    internal sealed record StaffCreated(Guid Id);

    internal sealed record SignInSettings(SignInLevel Level);

    /// <summary>Sent in the body, not the address, because an invitation link holds its token.</summary>
    internal sealed record QrRequest(string Text);

    internal sealed record QrCode(string Svg);

    internal sealed record SetPinRequest(string Pin);

    internal sealed record SetPasswordRequest(string Password);

    internal sealed record SetOwnerRequest(bool IsOwner);

    internal sealed record OwnerChangeRefused(string Problem);

    internal sealed record InviteCreated(string Token);

    internal sealed record InviteRequest(Guid UserId, string Token);

    internal sealed record CompleteInviteRequest(Guid UserId, string Token, JsonElement Credential);

    internal sealed record CompleteInviteWithPasswordRequest(Guid UserId, string Token, string Password);
}
