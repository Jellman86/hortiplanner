using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class SessionAndHeaderTests(PostgresFixture database)
{
    private const string OwnerPassword = "willow pruning saw 74";

    [Fact]
    public async Task Sign_out_everywhere_ends_other_sessions_within_a_minute()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        using var deviceA = Client(app);
        using var deviceB = Client(app);

        Assert.Equal(
            HttpStatusCode.NoContent,
            await PostStatusAsync(deviceA, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        Assert.Equal(
            HttpStatusCode.NoContent,
            await PostStatusAsync(deviceB, "/api/account/sign-in/password", new { name = "Sam Fielding", password = OwnerPassword }));

        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(deviceA));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(deviceB));

        // Plain sign-out on device A leaves device B signed in.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(deviceA, "/api/account/sign-out"));
        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(deviceA));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(deviceB));

        // Sign back in on device A and choose sign out everywhere -> both devices end.
        Assert.Equal(
            HttpStatusCode.NoContent,
            await PostStatusAsync(deviceA, "/api/account/sign-in/password", new { name = "Sam Fielding", password = OwnerPassword }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(deviceA, "/api/account/sign-out-everywhere"));
        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(deviceA));

        clock.Advance(TimeSpan.FromMinutes(2));
        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(deviceB));
    }

    [Fact]
    public async Task Responses_include_browser_security_headers_and_send_HSTS_based_on_public_https_origin()
    {
        // Default localhost origin never sends HSTS, even over HTTPS.
        await using (var localApp = await CreateAppAsync(database))
        {
            using var httpClient = localApp.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("http://localhost") });
            using var httpResponse = await httpClient.GetAsync(Route("/api/health/live"), Cancellation);
            Assert.Equal(HttpStatusCode.OK, httpResponse.StatusCode);
            AssertCommonSecurityHeaders(httpResponse);
            Assert.False(httpResponse.Headers.Contains("Strict-Transport-Security"));

            using var httpsClient = Client(localApp);
            using var httpsResponse = await httpsClient.GetAsync(Route("/api/health/live"), Cancellation);
            Assert.Equal(HttpStatusCode.OK, httpsResponse.StatusCode);
            AssertCommonSecurityHeaders(httpsResponse);
            Assert.False(httpsResponse.Headers.Contains("Strict-Transport-Security"));
        }

        // Public HTTPS origin sends HSTS without includeSubDomains even behind a proxy on plain HTTP with no proxy config.
        await using (var publicHttpsApp = await CreateAppAsync(
            database,
            settings: [("Passkeys:ServerDomain", "nursery.example.com"), ("Passkeys:Origin", "https://nursery.example.com")]))
        {
            using var plainHttp = publicHttpsApp.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("http://localhost") });
            using var response = await plainHttp.GetAsync(Route("/api/health/live"), Cancellation);
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            AssertCommonSecurityHeaders(response);
            Assert.True(response.Headers.TryGetValues("Strict-Transport-Security", out var hsts));
            var hstsValue = hsts.Single();
            Assert.Contains("max-age=31536000", hstsValue, StringComparison.Ordinal);
            Assert.DoesNotContain("includeSubDomains", hstsValue, StringComparison.OrdinalIgnoreCase);
        }

        // Public HTTP origin never sends HSTS.
        await using (var publicHttpApp = await CreateAppAsync(
            database,
            settings: [("Passkeys:ServerDomain", "nursery.example.com"), ("Passkeys:Origin", "http://nursery.example.com")]))
        {
            using var plainHttp = publicHttpApp.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("http://localhost") });
            using var response = await plainHttp.GetAsync(Route("/api/health/live"), Cancellation);
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            AssertCommonSecurityHeaders(response);
            Assert.False(response.Headers.Contains("Strict-Transport-Security"));
        }
    }

    private static void AssertCommonSecurityHeaders(HttpResponseMessage response)
    {
        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal("strict-origin-when-cross-origin", response.Headers.GetValues("Referrer-Policy").Single());
        Assert.Equal("SAMEORIGIN", response.Headers.GetValues("X-Frame-Options").Single());
        var csp = response.Headers.GetValues("Content-Security-Policy-Report-Only").Single();
        Assert.Contains("default-src 'self'", csp, StringComparison.Ordinal);
        Assert.Contains("frame-ancestors 'self'", csp, StringComparison.Ordinal);
        Assert.Contains("media-src 'self' data: blob:", csp, StringComparison.Ordinal);
        Assert.Contains("https://tile.openstreetmap.org", csp, StringComparison.Ordinal);
        Assert.Contains("https://ibasemaps-api.arcgis.com", csp, StringComparison.Ordinal);
        Assert.Contains("https://geocode-api.arcgis.com", csp, StringComparison.Ordinal);
        Assert.Contains("https://api.postcodes.io", csp, StringComparison.Ordinal);
    }
}
