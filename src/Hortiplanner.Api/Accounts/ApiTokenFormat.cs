using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;

namespace Hortiplanner.Api.Accounts;

/// <summary>Creates, parses and hashes permanent owner API tokens.</summary>
internal static class ApiTokenFormat
{
    public const string LivePrefix = "hp_live_";
    private const int RandomByteCount = 32;
    private const int DisplayPrefixLength = 16;
    private const int MaxTokenLength = 128;

    public readonly record struct GeneratedToken(string RawToken, string Prefix, string Hash);

    public static GeneratedToken Generate()
    {
        var bytes = RandomNumberGenerator.GetBytes(RandomByteCount);
        var rawToken = LivePrefix + Base64Url.EncodeToString(bytes);
        var prefix = rawToken[..DisplayPrefixLength];
        var hash = Hash(rawToken);
        return new GeneratedToken(rawToken, prefix, hash);
    }

    public static string Hash(string rawToken) =>
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(rawToken)));

    public static bool FixedTimeHashEquals(string storedHex, string candidateHex) =>
        storedHex.Length == candidateHex.Length
        && CryptographicOperations.FixedTimeEquals(
            Encoding.ASCII.GetBytes(storedHex),
            Encoding.ASCII.GetBytes(candidateHex));

    /// <summary>
    /// Reads an Authorization Bearer token only when it carries Hortiplanner's <c>hp_live_</c> prefix.
    /// </summary>
    public static bool TryReadBearerToken(HttpRequest request, out string token)
    {
        token = string.Empty;
        if (!request.Headers.TryGetValue("Authorization", out var values) || values.Count != 1)
        {
            return false;
        }

        var header = values[0];
        if (string.IsNullOrWhiteSpace(header)
            || !header.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        var candidate = header["Bearer ".Length..].Trim();
        if (candidate.Length <= LivePrefix.Length
            || candidate.Length > MaxTokenLength
            || !candidate.StartsWith(LivePrefix, StringComparison.Ordinal))
        {
            return false;
        }

        token = candidate;
        return true;
    }
}
