namespace Hortiplanner.Api.Data;

/// <summary>
/// A permanent owner-issued API token for external tools and AI agents calling Hortiplanner's REST API or MCP endpoint.
/// The raw token is returned once on creation and never stored; only a safe display prefix and SHA-256 hash are kept.
/// </summary>
internal sealed class ApiToken
{
    public const int MaxNameLength = 100;
    public const int MaxPrefixLength = 20;
    public const int HashLength = 64;

    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required Guid UserId { get; init; }

    public required string Name { get; set; }

    public required string TokenPrefix { get; init; }

    public required string TokenHash { get; init; }

    public bool CanWrite { get; init; }

    public DateTimeOffset CreatedAt { get; init; }

    public DateTimeOffset? LastUsedAt { get; set; }

    public DateTimeOffset? RevokedAt { get; set; }
}
