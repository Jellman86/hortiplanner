namespace Hortiplanner.Api.Data;

/// <summary>A receipt so a delayed retry cannot move packets back after they have moved again.</summary>
internal sealed class SeedPutAway
{
    public required Guid Id { get; init; }

    public required Guid UserId { get; init; }

    public required string Fingerprint { get; init; }

    public required int Count { get; init; }
}
