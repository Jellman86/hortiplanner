using System.Security.Claims;
using System.Text.Encodings.Web;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Authenticates requests carrying an owner API token (<c>Authorization: Bearer hp_live_...</c>).
/// Verifies the SHA-256 hash, checks the token is active and its owner is neither archived nor locked out,
/// and throttles updates to <see cref="ApiToken.LastUsedAt"/>.
/// </summary>
internal sealed class ApiTokenAuthenticationHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder,
    HortiplannerDbContext db,
    UserManager<AppUser> users,
    TimeProvider clock)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    private static readonly TimeSpan LastUsedThrottle = TimeSpan.FromMinutes(5);

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.ContainsKey("Authorization"))
        {
            return AuthenticateResult.NoResult();
        }

        if (!ApiTokenFormat.TryReadBearerToken(Request, out var rawToken))
        {
            return AuthenticateResult.Fail("Invalid API token.");
        }

        var cancellationToken = Context.RequestAborted;
        var hash = ApiTokenFormat.Hash(rawToken);
        var token = await db.ApiTokens
            .AsNoTracking()
            .FirstOrDefaultAsync(row => row.TokenHash == hash, cancellationToken);

        if (token is null
            || !ApiTokenFormat.FixedTimeHashEquals(token.TokenHash, hash)
            || token.RevokedAt is not null)
        {
            return AuthenticateResult.Fail("Invalid or revoked API token.");
        }

        var owner = await FindActiveOwnerAsync(token.UserId, cancellationToken);
        if (owner is null)
        {
            return AuthenticateResult.Fail("API token owner is not eligible.");
        }

        await TouchLastUsedAsync(token, cancellationToken);
        return AuthenticateResult.Success(BuildTicket(owner, token));
    }

    protected override Task HandleChallengeAsync(AuthenticationProperties properties)
    {
        Response.StatusCode = StatusCodes.Status401Unauthorized;
        Response.Headers.WWWAuthenticate = "Bearer realm=\"Hortiplanner\"";
        return Task.CompletedTask;
    }

    protected override Task HandleForbiddenAsync(AuthenticationProperties properties)
    {
        Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    }

    private async Task<AppUser?> FindActiveOwnerAsync(Guid userId, CancellationToken cancellationToken)
    {
        var user = await db.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(row => row.Id == userId, cancellationToken);

        if (user is not { ArchivedAt: null, IsTeamAccount: false })
        {
            return null;
        }

        if (await users.IsLockedOutAsync(user) || !await users.IsInRoleAsync(user, AccountServices.OwnerRole))
        {
            return null;
        }

        return user;
    }

    private async Task TouchLastUsedAsync(ApiToken token, CancellationToken cancellationToken)
    {
        var now = clock.GetUtcNow();
        if (token.LastUsedAt is not null && now - token.LastUsedAt.Value <= LastUsedThrottle)
        {
            return;
        }

        var threshold = now - LastUsedThrottle;
        await db.ApiTokens
            .Where(row => row.Id == token.Id && row.RevokedAt == null && (row.LastUsedAt == null || row.LastUsedAt < threshold))
            .ExecuteUpdateAsync(setters => setters.SetProperty(row => row.LastUsedAt, now), cancellationToken);
    }

    private AuthenticationTicket BuildTicket(AppUser owner, ApiToken token)
    {
        var claims = new Claim[]
        {
            new(ClaimTypes.NameIdentifier, owner.Id.ToString()),
            new(ClaimTypes.Name, owner.UserName ?? string.Empty),
            new(ClaimTypes.Role, AccountServices.OwnerRole),
            new(AccountServices.ApiTokenIdClaim, token.Id.ToString()),
            new(
                AccountServices.ApiTokenScopeClaim,
                token.CanWrite ? AccountServices.ApiTokenWriteScope : AccountServices.ApiTokenReadScope),
        };

        var identity = new ClaimsIdentity(claims, Scheme.Name);
        return new AuthenticationTicket(new ClaimsPrincipal(identity), Scheme.Name);
    }
}
