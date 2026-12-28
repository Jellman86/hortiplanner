using System.Net;

namespace Hortiplanner.Api;

/// <summary>
/// Adds standard browser security headers and a report-only Content Security Policy on every response,
/// sending Strict-Transport-Security whenever the configured public origin is HTTPS and not localhost.
/// </summary>
internal sealed class SecurityHeadersMiddleware(RequestDelegate next, IConfiguration configuration)
{
    private const string ContentSecurityPolicy =
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline'; " +
        "style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data: blob: https://tile.openstreetmap.org https://ibasemaps-api.arcgis.com; " +
        "connect-src 'self' https://geocode-api.arcgis.com https://api.postcodes.io; " +
        "font-src 'self' data:; " +
        "media-src 'self' data: blob:; " +
        "frame-src 'self' blob:; " +
        "worker-src 'self'; " +
        "object-src 'none'; " +
        "base-uri 'self'; " +
        "form-action 'self'; " +
        "frame-ancestors 'self'";

    private readonly bool sendHsts = ShouldSendHsts(configuration);

    public Task InvokeAsync(HttpContext context)
    {
        context.Response.OnStarting(() =>
        {
            var headers = context.Response.Headers;
            headers.TryAdd("X-Content-Type-Options", "nosniff");
            headers.TryAdd("Referrer-Policy", "strict-origin-when-cross-origin");
            headers.TryAdd("X-Frame-Options", "SAMEORIGIN");
            headers.TryAdd("Content-Security-Policy-Report-Only", ContentSecurityPolicy);

            if (sendHsts)
            {
                headers.TryAdd("Strict-Transport-Security", "max-age=31536000");
            }

            return Task.CompletedTask;
        });

        return next(context);
    }

    internal static bool ShouldSendHsts(IConfiguration configuration)
    {
        var rawOrigin = configuration["Passkeys:Origin"]
            ?? (configuration["Passkeys:ServerDomain"] is { Length: > 0 } domain ? $"https://{domain}" : null);
        if (string.IsNullOrWhiteSpace(rawOrigin) || !Uri.TryCreate(rawOrigin, UriKind.Absolute, out var origin))
        {
            return false;
        }

        return string.Equals(origin.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase)
            && !IsLocalHost(origin.Host);
    }

    private static bool IsLocalHost(string host) =>
        string.Equals(host, "localhost", StringComparison.OrdinalIgnoreCase)
        || host.EndsWith(".localhost", StringComparison.OrdinalIgnoreCase)
        || (IPAddress.TryParse(host, out var ip) && IPAddress.IsLoopback(ip));
}
