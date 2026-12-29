using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class PasswordThrottleTests(PostgresFixture database)
{
    private const string OwnerPassword = "a sensible owner password";
    private const string StaffPassword = "a sensible staff password";

    /// <summary>Sets the peer address in the test host so proxy header handling can be exercised end to end.</summary>
    private sealed class PeerAddressFilter(string peerAddress) : IStartupFilter
    {
        private readonly IPAddress ip = IPAddress.Parse(peerAddress);

        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            app.Use((context, continuation) =>
            {
                context.Connection.RemoteIpAddress = ip;
                return continuation();
            });
            next(app);
        };
    }

    private static Task<TestApp> CreateProxiedAppAsync(
        PostgresFixture database,
        string peerAddress,
        string? trustedProxies,
        TimeProvider? clock = null)
    {
        var extra = trustedProxies is null
            ? Array.Empty<(string Key, string? Value)>()
            : [("Proxy:TrustedProxies", trustedProxies)];

        return CreateAppAsync(
            database,
            clock: clock,
            configureServices: services => services.AddSingleton<IStartupFilter>(new PeerAddressFilter(peerAddress)),
            settings: extra);
    }

    private static async Task<HttpResponseMessage> PostPasswordAsync(
        HttpClient client,
        Guid userId,
        string password,
        string? forwardedFor = null)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, Route("/api/account/sign-in/password"))
        {
            Content = JsonContent.Create(new { userId, password }),
        };
        if (forwardedFor is not null)
        {
            request.Headers.TryAddWithoutValidation("X-Forwarded-For", forwardedFor);
        }

        return await client.SendAsync(request, Cancellation);
    }

    private static async Task<HttpStatusCode> PostPasswordStatusAsync(
        HttpClient client,
        Guid userId,
        string password,
        string? forwardedFor = null)
    {
        using var response = await PostPasswordAsync(client, userId, password, forwardedFor);
        return response.StatusCode;
    }

    private static async Task<(HttpClient Owner, Guid OwnerId, TestAuthenticator Passkey, string ApiToken, HttpClient Bench)>
        SetUpFullOwnerAsync(TestApp app)
    {
        var owner = Client(app);
        var passkey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, passkey);

        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation))
            .GetProperty("id")
            .GetGuid();

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/account/settings/password", new { newPassword = OwnerPassword }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/account/settings/pin", new { pin = "4821" }));

        var rawToken = Json(await PostForTextAsync(owner, "/api/settings/api-tokens", new { name = "Automation", canWrite = false }))
            .GetProperty("token")
            .GetString()!;

        var bench = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(bench, passkey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/stations", new { name = "Potting bench" }));

        return (owner, ownerId, passkey, rawToken, bench);
    }

    [Fact]
    public async Task Wrong_passwords_do_not_block_passkey_api_token_or_bench_pin()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, ownerId, passkey, rawToken, bench) = await SetUpFullOwnerAsync(app);
        using var _owner = owner;
        using var _passkey = passkey;
        using var _bench = bench;

        using var caller = Client(app);
        for (var i = 0; i < 4; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(caller, ownerId, "wrong password"));
        }

        Assert.Equal(HttpStatusCode.Locked, await PostPasswordStatusAsync(caller, ownerId, "wrong password"));
        Assert.Equal(HttpStatusCode.Locked, await PostPasswordStatusAsync(caller, ownerId, OwnerPassword));

        // Other sign-in methods and connected tools keep working during the password cooldown.
        using var passkeyDevice = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(passkeyDevice, passkey));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(passkeyDevice));

        using var tokenClient = Client(app);
        tokenClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", rawToken);
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(tokenClient, "/api/suppliers"));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/sign-in", new { userId = ownerId, pin = "4821" }));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(bench));
    }

    [Fact]
    public async Task With_a_trusted_proxy_one_caller_address_cannot_block_another_and_spoofed_hops_are_ignored()
    {
        await using var app = await CreateProxiedAppAsync(database, peerAddress: "172.18.0.2", trustedProxies: "172.18.0.0/16");
        using var owner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        using var anon = Client(app);

        // Five wrong tries from 203.0.113.10 lock only that caller address for this account, even with varying spoofed leading hops.
        for (var i = 0; i < 4; i++)
        {
            Assert.Equal(
                HttpStatusCode.Unauthorized,
                await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: $"198.51.100.{i + 1}, 203.0.113.10"));
        }

        Assert.Equal(
            HttpStatusCode.Locked,
            await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: "198.51.100.99, 203.0.113.10"));
        Assert.Equal(
            HttpStatusCode.Locked,
            await PostPasswordStatusAsync(anon, ownerId, OwnerPassword, forwardedFor: "203.0.113.10"));

        // A different caller address signs in normally.
        using var nurseryPhone = Client(app);
        Assert.Equal(
            HttpStatusCode.NoContent,
            await PostPasswordStatusAsync(nurseryPhone, ownerId, OwnerPassword, forwardedFor: "198.51.100.55"));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(nurseryPhone));
    }

    [Fact]
    public async Task Without_trusted_proxies_forwarded_headers_are_ignored()
    {
        await using var app = await CreateProxiedAppAsync(database, peerAddress: "127.0.0.1", trustedProxies: null);
        using var owner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        using var anon = Client(app);

        // Rotating X-Forwarded-For headers must not evade the throttle when no proxy is configured.
        for (var i = 0; i < 4; i++)
        {
            Assert.Equal(
                HttpStatusCode.Unauthorized,
                await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: $"203.0.113.{i + 1}"));
        }

        Assert.Equal(
            HttpStatusCode.Locked,
            await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: "203.0.113.99"));
    }

    [Fact]
    public async Task With_a_wrong_trusted_proxy_setting_forwarded_headers_from_another_peer_are_ignored()
    {
        await using var app = await CreateProxiedAppAsync(database, peerAddress: "127.0.0.1", trustedProxies: "10.99.99.99");
        using var owner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        using var anon = Client(app);

        // Peer 127.0.0.1 does not match trusted proxy 10.99.99.99, so X-Forwarded-For is ignored.
        for (var i = 0; i < 4; i++)
        {
            Assert.Equal(
                HttpStatusCode.Unauthorized,
                await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: $"203.0.113.{i + 10}"));
        }

        Assert.Equal(
            HttpStatusCode.Locked,
            await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: "198.51.100.77"));
    }

    [Fact]
    public async Task Repeated_wrong_passwords_across_many_people_block_the_caller_address()
    {
        await using var app = await CreateProxiedAppAsync(database, peerAddress: "127.0.0.1", trustedProxies: "127.0.0.1");
        using var owner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));

        var ids = new List<Guid>();
        for (var i = 1; i <= 5; i++)
        {
            var id = Json(await PostForTextAsync(owner, "/api/staff", new { name = $"Staff {i}", password = StaffPassword }))
                .GetProperty("id")
                .GetGuid();
            ids.Add(id);
        }

        using var caller = Client(app);
        // Three wrong tries on each of four staff accounts (12) plus three more on the fifth reaches the address limit (15).
        for (var i = 0; i < 14; i++)
        {
            var target = ids[i / 3];
            Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(caller, target, "wrong password", forwardedFor: "203.0.113.42"));
        }

        using var blocked = await PostPasswordAsync(caller, ids[4], "wrong password", forwardedFor: "203.0.113.42");
        Assert.Equal(HttpStatusCode.TooManyRequests, blocked.StatusCode);
        Assert.True(blocked.Headers.RetryAfter is not null);

        // Another caller address can still sign in cleanly.
        using var other = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostPasswordStatusAsync(other, ids[0], StaffPassword, forwardedFor: "198.51.100.88"));
    }

    [Fact]
    public async Task Archived_people_are_refused_across_every_sign_in_method_without_relying_on_lockout()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, ownerKey, _, bench) = await SetUpFullOwnerAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;
        using var _bench = bench;

        var staffId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Alex Green", password = StaffPassword, pin = "1357" }))
            .GetProperty("id")
            .GetGuid();

        // Give Alex a passkey and promote to co-owner so we can also mint an API token, then archive them.
        using var staff = Client(app);
        using var staffKey = new TestAuthenticator();
        Assert.Equal(HttpStatusCode.NoContent, await PostPasswordStatusAsync(staff, staffId, StaffPassword));
        var passkeyOptions = await PostForTextAsync(staff, "/api/account/settings/passkey-options");
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staff, "/api/account/settings/passkey", new { credential = Json(staffKey.Register(passkeyOptions)) }));
        using (var promote = await owner.PutAsJsonAsync(Route($"/api/staff/{staffId}/owner"), new { isOwner = true }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, promote.StatusCode);
        }

        // Re-sign-in as co-owner to create an API token.
        using var coOwner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(coOwner, staffKey));
        var coOwnerToken = Json(await PostForTextAsync(coOwner, "/api/settings/api-tokens", new { name = "Alex tool", canWrite = false }))
            .GetProperty("token")
            .GetString()!;

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{staffId}/archive"));

        using var anon = Client(app);
        Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(anon, staffId, StaffPassword));
        Assert.Equal(HttpStatusCode.Unauthorized, await SignInAsync(anon, staffKey));
        Assert.Equal(HttpStatusCode.Unauthorized, await PostStatusAsync(bench, "/api/bench/sign-in", new { userId = staffId, pin = "1357" }));

        using var tokenClient = Client(app);
        tokenClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", coOwnerToken);
        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(tokenClient, "/api/suppliers"));
    }

    [Fact]
    public async Task An_account_without_a_password_returns_unauthorized_without_locking_out()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        using var caller = Client(app);
        for (var i = 0; i < 6; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(caller, ownerId, "wrong password"));
        }

        // Still signs in cleanly with their passkey.
        using var device = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(device, key));
    }

    [Fact]
    public async Task Dual_stack_ipv4_mapped_proxy_peers_match_configured_ipv4_trusted_proxy()
    {
        await using var app = await CreateProxiedAppAsync(database, peerAddress: "::ffff:172.18.0.2", trustedProxies: "172.18.0.2");
        using var owner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        using var anon = Client(app);
        for (var i = 0; i < 4; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: "203.0.113.50"));
        }

        Assert.Equal(HttpStatusCode.Locked, await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: "203.0.113.50"));
        Assert.Equal(HttpStatusCode.NoContent, await PostPasswordStatusAsync(Client(app), ownerId, OwnerPassword, forwardedFor: "198.51.100.60"));
    }

    private static async Task SignInOnceEachAsync(HttpClient device, IEnumerable<(Guid Id, string Password)> people)
    {
        foreach (var (id, password) in people)
        {
            Assert.Equal(HttpStatusCode.NoContent, await PostPasswordStatusAsync(device, id, password));
            Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(device, "/api/account/sign-out"));
        }
    }

    [Fact]
    public async Task Strangers_on_the_same_address_cannot_block_a_recognised_device_and_device_tries_have_their_own_limits()
    {
        await using var app = await CreateProxiedAppAsync(database, peerAddress: "127.0.0.1", trustedProxies: null);
        using var owner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        var staffIds = new List<Guid>();
        for (var i = 1; i <= 5; i++)
        {
            staffIds.Add(Json(await PostForTextAsync(owner, "/api/staff", new { name = $"Worker {i}", password = StaffPassword }))
                .GetProperty("id")
                .GetGuid());
        }

        // The nursery phone knows everyone who has signed in on it once.
        using var nurseryPhone = Client(app);
        await SignInOnceEachAsync(nurseryPhone, [.. staffIds.Select(id => (id, StaffPassword)), (ownerId, OwnerPassword)]);

        // Strangers sharing the same unproxied address exhaust both Sam's per-address limit (5) and the address limit (15).
        using var stranger = Client(app);
        for (var i = 0; i < 4; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(stranger, ownerId, "wrong password"));
        }

        Assert.Equal(HttpStatusCode.Locked, await PostPasswordStatusAsync(stranger, ownerId, "wrong password"));
        for (var i = 0; i < 9; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(stranger, staffIds[i / 3], "wrong password"));
        }

        using var strangerBlocked = await PostPasswordAsync(stranger, staffIds[3], "wrong password");
        Assert.Equal(HttpStatusCode.TooManyRequests, strangerBlocked.StatusCode);

        // The recognised nursery phone on the exact same address still signs in normally.
        Assert.Equal(HttpStatusCode.NoContent, await PostPasswordStatusAsync(nurseryPhone, ownerId, OwnerPassword));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nurseryPhone, "/api/account/sign-out"));

        // The recognised device keeps its own per-account (5) and overall (15) limits without consuming the address bucket,
        // and keeps the same device ID even after another sign-in on that device.
        for (var i = 0; i < 3; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(nurseryPhone, staffIds[0], "wrong password"));
        }

        Assert.Equal(HttpStatusCode.NoContent, await PostPasswordStatusAsync(nurseryPhone, ownerId, OwnerPassword));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nurseryPhone, "/api/account/sign-out"));
        Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(nurseryPhone, staffIds[0], "wrong password"));
        Assert.Equal(HttpStatusCode.Locked, await PostPasswordStatusAsync(nurseryPhone, staffIds[0], "wrong password"));

        for (var i = 0; i < 9; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await PostPasswordStatusAsync(nurseryPhone, staffIds[1 + (i / 3)], "wrong password"));
        }

        using var deviceBlocked = await PostPasswordAsync(nurseryPhone, staffIds[4], "wrong password");
        Assert.Equal(HttpStatusCode.TooManyRequests, deviceBlocked.StatusCode);
    }

    [Fact]
    public async Task Unrecognised_tries_across_many_addresses_lock_only_unrecognised_devices_and_match_unknown_names()
    {
        await using var app = await CreateProxiedAppAsync(database, peerAddress: "172.18.0.2", trustedProxies: "172.18.0.2");
        using var owner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        using var nurseryPhone = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostPasswordStatusAsync(nurseryPhone, ownerId, OwnerPassword, forwardedFor: "198.51.100.200"));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nurseryPhone, "/api/account/sign-out"));

        // 20 wrong tries for Sam across 5 unrecognised addresses (4 each) lock Sam for unrecognised devices on try 20.
        using var caller = Client(app);
        for (var attempt = 0; attempt < 20; attempt++)
        {
            var ip = $"203.0.113.{(attempt / 4) + 1}";
            using var req = new HttpRequestMessage(HttpMethod.Post, Route("/api/account/sign-in/password"))
            {
                Content = JsonContent.Create(new { name = "Sam Fielding", password = "wrong password" }),
            };
            req.Headers.TryAddWithoutValidation("X-Forwarded-For", ip);
            using var res = await caller.SendAsync(req, Cancellation);
            Assert.Equal(attempt < 19 ? HttpStatusCode.Unauthorized : HttpStatusCode.Locked, res.StatusCode);
        }

        // A 6th unrecognised address is also refused for Sam, even with the right password.
        using (var sixth = new HttpRequestMessage(HttpMethod.Post, Route("/api/account/sign-in/password"))
        {
            Content = JsonContent.Create(new { name = "Sam Fielding", password = OwnerPassword }),
        })
        {
            sixth.Headers.TryAddWithoutValidation("X-Forwarded-For", "203.0.113.99");
            using var res = await caller.SendAsync(sixth, Cancellation);
            Assert.Equal(HttpStatusCode.Locked, res.StatusCode);
        }

        // The recognised device still signs in cleanly.
        Assert.Equal(HttpStatusCode.NoContent, await PostPasswordStatusAsync(nurseryPhone, ownerId, OwnerPassword, forwardedFor: "203.0.113.99"));

        // An unknown name receives the exact same 19 x 401 then 423 responses across 5 unrecognised addresses.
        for (var attempt = 0; attempt < 20; attempt++)
        {
            var ip = $"198.51.100.{(attempt / 4) + 1}";
            using var req = new HttpRequestMessage(HttpMethod.Post, Route("/api/account/sign-in/password"))
            {
                Content = JsonContent.Create(new { name = "Nobody Known Here", password = "wrong password" }),
            };
            req.Headers.TryAddWithoutValidation("X-Forwarded-For", ip);
            using var res = await caller.SendAsync(req, Cancellation);
            Assert.Equal(attempt < 19 ? HttpStatusCode.Unauthorized : HttpStatusCode.Locked, res.StatusCode);
        }
    }

    [Fact]
    public async Task IPv6_addresses_in_the_same_64_prefix_count_as_one_caller_address()
    {
        await using var app = await CreateProxiedAppAsync(database, peerAddress: "172.18.0.2", trustedProxies: "172.18.0.2");
        using var owner = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        using var anon = Client(app);
        for (var i = 1; i <= 4; i++)
        {
            Assert.Equal(
                HttpStatusCode.Unauthorized,
                await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: $"2001:db8:abcd:1234::{i:x}"));
        }

        // Fifth address in the same /64 locks the prefix for this account.
        Assert.Equal(
            HttpStatusCode.Locked,
            await PostPasswordStatusAsync(anon, ownerId, "wrong password", forwardedFor: "2001:db8:abcd:1234:ffff:eeee:dddd:cccc"));

        // A different /64 prefix can still sign in.
        Assert.Equal(
            HttpStatusCode.NoContent,
            await PostPasswordStatusAsync(Client(app), ownerId, OwnerPassword, forwardedFor: "2001:db8:abcd:1235::1"));
    }

    private sealed class CapturingLoggerProvider : ILoggerProvider
    {
        public ConcurrentQueue<(LogLevel Level, string Message)> Entries { get; } = new();

        public ILogger CreateLogger(string categoryName) => new CapturingLogger(Entries);

        public void Dispose()
        {
        }

        private sealed class CapturingLogger(ConcurrentQueue<(LogLevel Level, string Message)> entries) : ILogger
        {
            public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;

            public bool IsEnabled(LogLevel logLevel) => true;

            public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter) =>
                entries.Enqueue((logLevel, formatter(state, exception)));
        }
    }

    [Fact]
    public async Task Logs_a_single_warning_naming_the_setting_without_the_address_when_forwarded_header_arrives_without_trusted_proxies()
    {
        using var capture = new CapturingLoggerProvider();
        await using var app = await CreateAppAsync(
            database,
            configureServices: services =>
            {
                services.AddSingleton<IStartupFilter>(new PeerAddressFilter("127.0.0.1"));
                services.AddSingleton<ILoggerProvider>(capture);
            });

        using var client = Client(app);
        for (var i = 0; i < 2; i++)
        {
            using var req = new HttpRequestMessage(HttpMethod.Get, Route("/api/health/live"));
            req.Headers.TryAddWithoutValidation("X-Forwarded-For", "203.0.113.77");
            using var res = await client.SendAsync(req, Cancellation);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        }

        var proxyWarnings = capture.Entries
            .Where(entry => entry.Level == LogLevel.Warning
                && entry.Message.Contains("Proxy__TrustedProxies", StringComparison.Ordinal))
            .ToList();
        Assert.Single(proxyWarnings);
        Assert.DoesNotContain(capture.Entries, entry => entry.Message.Contains("203.0.113.77", StringComparison.Ordinal));

        using var configuredCapture = new CapturingLoggerProvider();
        await using var configuredApp = await CreateAppAsync(
            database,
            configureServices: services =>
            {
                services.AddSingleton<IStartupFilter>(new PeerAddressFilter("127.0.0.1"));
                services.AddSingleton<ILoggerProvider>(configuredCapture);
            },
            settings: [("Proxy:TrustedProxies", "127.0.0.1")]);

        using var configuredClient = Client(configuredApp);
        using (var req = new HttpRequestMessage(HttpMethod.Get, Route("/api/health/live")))
        {
            req.Headers.TryAddWithoutValidation("X-Forwarded-For", "203.0.113.77");
            using var res = await configuredClient.SendAsync(req, Cancellation);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        }

        Assert.DoesNotContain(
            configuredCapture.Entries,
            entry => entry.Level == LogLevel.Warning
                && entry.Message.Contains("Proxy__TrustedProxies", StringComparison.Ordinal));
    }
}
