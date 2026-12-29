using System.Security.Claims;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Owner-only, browser-session-only endpoints for creating, listing and revoking permanent API tokens.
/// Requests authenticated with an API token are always refused.
/// </summary>
internal static class ApiTokenEndpoints
{
    public static void MapApiTokenEndpoints(this IEndpointRouteBuilder app)
    {
        var tokens = app.MapGroup("/api/settings/api-tokens")
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .AddEndpointFilter(RejectApiTokenAuthAsync);

        tokens.MapGet("/", ListAsync);
        tokens.MapPost("/", CreateAsync)
            .AddEndpointFilter<PersonalCredentialFilter>()
            .Produces<ApiTokenCreatedResponse>(StatusCodes.Status201Created)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces<CredentialCheckRefused>(StatusCodes.Status403Forbidden);
        tokens.MapDelete("/{id:guid}", RevokeAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound);
    }

    private static ValueTask<object?> RejectApiTokenAuthAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var user = context.HttpContext.User;
        if (AccountServices.IsApiToken(user))
        {
            return ValueTask.FromResult<object?>(TypedResults.Forbid());
        }

        return next(context);
    }

    private static Guid UserId(ClaimsPrincipal user) =>
        Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static async Task<List<ApiTokenSummary>> ListAsync(
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var userId = UserId(user);
        return await db.ApiTokens
            .AsNoTracking()
            .Where(token => token.UserId == userId)
            .OrderBy(token => token.RevokedAt != null)
            .ThenByDescending(token => token.CreatedAt)
            .Select(token => new ApiTokenSummary(
                token.Id,
                token.Name,
                token.TokenPrefix,
                token.CanWrite,
                token.CreatedAt,
                token.LastUsedAt,
                token.RevokedAt))
            .ToListAsync(cancellationToken);
    }

    private static async Task<IResult> CreateAsync(
        CreateApiTokenRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var name = request.Name?.Trim() ?? string.Empty;
        if (name.Length is 0 or > ApiToken.MaxNameLength)
        {
            return TypedResults.BadRequest();
        }

        var generated = ApiTokenFormat.Generate();
        var now = clock.GetUtcNow();
        var token = new ApiToken
        {
            UserId = UserId(user),
            Name = name,
            TokenPrefix = generated.Prefix,
            TokenHash = generated.Hash,
            CanWrite = request.CanWrite,
            CreatedAt = now,
        };

        db.ApiTokens.Add(token);
        await db.SaveChangesAsync(cancellationToken);

        return TypedResults.Created(
            $"/api/settings/api-tokens/{token.Id}",
            new ApiTokenCreatedResponse(
                token.Id,
                token.Name,
                token.TokenPrefix,
                token.CanWrite,
                token.CreatedAt,
                generated.RawToken));
    }

    private static async Task<IResult> RevokeAsync(
        Guid id,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var userId = UserId(user);
        var token = await db.ApiTokens
            .FirstOrDefaultAsync(row => row.Id == id && row.UserId == userId, cancellationToken);

        if (token is null)
        {
            return TypedResults.NotFound();
        }

        if (token.RevokedAt is null)
        {
            token.RevokedAt = clock.GetUtcNow();
            await db.SaveChangesAsync(cancellationToken);
        }

        return TypedResults.NoContent();
    }

    internal sealed record CreateApiTokenRequest(string? Name, bool CanWrite);

    internal sealed record ApiTokenSummary(
        Guid Id,
        string Name,
        string TokenPrefix,
        bool CanWrite,
        DateTimeOffset CreatedAt,
        DateTimeOffset? LastUsedAt,
        DateTimeOffset? RevokedAt);

    internal sealed record ApiTokenCreatedResponse(
        Guid Id,
        string Name,
        string TokenPrefix,
        bool CanWrite,
        DateTimeOffset CreatedAt,
        string Token);
}
