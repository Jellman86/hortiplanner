using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class RecognisedDeviceTests(PostgresFixture database)
{
    private const string OwnerPassword = "a sensible owner password";
    private const string StaffPassword = "a sensible staff password";
    private static readonly byte[] Jpeg = [0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3];

    private static async Task<(HttpClient Owner, Guid OwnerId, Guid StaffId, TestAuthenticator OwnerKey)> SetUpNurseryAsync(TestApp app)
    {
        var owner = Client(app);
        var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/account/settings/password", new { newPassword = OwnerPassword }));

        var staffId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Alex Green", password = StaffPassword, pin = "4821" }))
            .GetProperty("id")
            .GetGuid();

        using var picContent = new ByteArrayContent(Jpeg);
        using var picResponse = await owner.PutAsync(Route($"/api/staff/{staffId}/picture"), picContent, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, picResponse.StatusCode);

        return (owner, ownerId, staffId, ownerKey);
    }

    [Theory]
    [InlineData("Personal")]
    [InlineData("Strict")]
    public async Task Unrecognised_device_cannot_read_staff_list_or_pictures_at_personal_or_strict_levels(string level)
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, staffId, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;
        await SetSignInLevelAsync(owner, level);

        using var stranger = Client(app);
        var people = await stranger.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation);
        Assert.Empty(people.EnumerateArray());

        using var picture = await stranger.GetAsync(Route($"/api/people/{staffId}/picture"), Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, picture.StatusCode);

        // A forged device cookie is ignored.
        using var forged = new HttpRequestMessage(HttpMethod.Get, Route("/api/account/people"));
        forged.Headers.Add("Cookie", "hortiplanner.device=forged-value");
        using var forgedPeopleRes = await stranger.SendAsync(forged, Cancellation);
        Assert.Equal(HttpStatusCode.OK, forgedPeopleRes.StatusCode);
        Assert.Empty((await forgedPeopleRes.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).EnumerateArray());
    }

    [Fact]
    public async Task Unrecognised_device_signs_in_by_typed_name_and_becomes_recognised_after_sign_out()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, staffId, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;

        using var phone = Client(app);
        Assert.Empty((await phone.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation)).EnumerateArray());

        // Case-insensitive typed name with password works on an unrecognised device.
        using var signIn = await PostAsync(phone, "/api/account/sign-in/password", new { name = "alex green", password = StaffPassword });
        Assert.Equal(HttpStatusCode.NoContent, signIn.StatusCode);
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(phone));

        // Verify the device cookie attributes on the sign-in response.
        var setCookies = signIn.Headers.GetValues("Set-Cookie").ToList();
        var deviceCookie = Assert.Single(setCookies, header => header.StartsWith("hortiplanner.device=", StringComparison.Ordinal));
        Assert.Contains("httponly", deviceCookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("secure", deviceCookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=strict", deviceCookie, StringComparison.OrdinalIgnoreCase);

        // After signing out, the same device stays recognised and sees the list and pictures.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/account/sign-out"));
        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(phone));

        var people = (await phone.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation))
            .EnumerateArray()
            .Select(person => person.GetProperty("name").GetString())
            .ToList();
        Assert.Equal(["Alex Green", "Sam Fielding"], people);

        using var picture = await phone.GetAsync(Route($"/api/people/{staffId}/picture"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, picture.StatusCode);
        Assert.Equal(Jpeg, await picture.Content.ReadAsByteArrayAsync(Cancellation));
    }

    [Fact]
    public async Task Unknown_names_and_wrong_passwords_receive_the_same_responses()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, _, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;

        using var deviceA = Client(app);
        for (var i = 0; i < 4; i++)
        {
            using var res = await PostAsync(deviceA, "/api/account/sign-in/password", new { name = "No Such Person", password = "wrong password" });
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
            Assert.Equal(string.Empty, await res.Content.ReadAsStringAsync(Cancellation));
        }

        Assert.Equal(HttpStatusCode.Locked, await PostStatusAsync(deviceA, "/api/account/sign-in/password", new { name = "No Such Person", password = "wrong password" }));

        using var deviceB = Client(app);
        for (var i = 0; i < 4; i++)
        {
            using var res = await PostAsync(deviceB, "/api/account/sign-in/password", new { name = "Alex Green", password = "wrong password" });
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
            Assert.Equal(string.Empty, await res.Content.ReadAsStringAsync(Cancellation));
        }

        Assert.Equal(HttpStatusCode.Locked, await PostStatusAsync(deviceB, "/api/account/sign-in/password", new { name = "Alex Green", password = "wrong password" }));
    }

    [Fact]
    public async Task Bench_station_and_passkey_sign_in_are_recognised()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, staffId, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;

        // Passkey sign-in works on an unrecognised device and marks it recognised.
        using var passkeyDevice = Client(app);
        Assert.Empty((await passkeyDevice.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation)).EnumerateArray());
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(passkeyDevice, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(passkeyDevice, "/api/account/sign-out"));
        Assert.NotEmpty((await passkeyDevice.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation)).EnumerateArray());

        // Bench station with nobody signed in can still fetch staff pictures.
        using var bench = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(bench, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/stations", new { name = "Potting shed" }));
        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(bench));
        using var benchPicture = await bench.GetAsync(Route($"/api/people/{staffId}/picture"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, benchPicture.StatusCode);
    }

    [Theory]
    [InlineData("Open")]
    [InlineData("Names")]
    public async Task Open_and_names_levels_still_return_the_list_on_new_devices(string level)
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, staffId, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;
        await SetSignInLevelAsync(owner, level);

        using var newDevice = Client(app);
        var people = (await newDevice.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation))
            .EnumerateArray()
            .Select(person => person.GetProperty("name").GetString())
            .ToList();
        Assert.Equal(["Alex Green", "Sam Fielding"], people);

        using var picture = await newDevice.GetAsync(Route($"/api/people/{staffId}/picture"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, picture.StatusCode);
    }

    [Fact]
    public async Task Device_stops_being_recognised_after_its_person_leaves_and_old_cookies_are_ignored()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, staffId, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;

        // Alex signs in on their phone and signs out -> phone is recognised.
        using var alexPhone = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(alexPhone, "/api/account/sign-in/password", new { name = "Alex Green", password = StaffPassword }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(alexPhone, "/api/account/sign-out"));
        Assert.NotEmpty((await alexPhone.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation)).EnumerateArray());

        // Once Alex leaves, their device immediately loses access to the staff list and pictures.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{staffId}/archive"));
        Assert.Empty((await alexPhone.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation)).EnumerateArray());
        var otherId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Casey Brooks", password = StaffPassword }))
            .GetProperty("id")
            .GetGuid();
        using (var picContent = new ByteArrayContent(Jpeg))
        {
            using var picRes = await owner.PutAsync(Route($"/api/staff/{otherId}/picture"), picContent, Cancellation);
            Assert.Equal(HttpStatusCode.NoContent, picRes.StatusCode);
        }

        using var picAfterLeave = await alexPhone.GetAsync(Route($"/api/people/{otherId}/picture"), Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, picAfterLeave.StatusCode);

        // Old v1 format device cookies are not recognised.
        var oldProtector = app.Services.GetRequiredService<IDataProtectionProvider>().CreateProtector("Hortiplanner.RecognisedDevice.v1");
        var oldCookie = oldProtector.Protect("recognised");
        using var oldClient = Client(app);
        using var req = new HttpRequestMessage(HttpMethod.Get, Route("/api/account/people"));
        req.Headers.Add("Cookie", $"hortiplanner.device={oldCookie}");
        using var res = await oldClient.SendAsync(req, Cancellation);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.Empty((await res.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).EnumerateArray());
    }

    [Fact]
    public async Task A_session_from_before_devices_were_remembered_marks_its_device_once()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, _, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;

        using var phone = app.CreateClient(new() { BaseAddress = new Uri("https://localhost"), HandleCookies = false });
        using var signIn = await PostAsync(phone, "/api/account/sign-in/password", new { name = "Alex Green", password = StaffPassword });
        var session = string.Join("; ", signIn.Headers.GetValues("Set-Cookie")
            .Where(header => !header.StartsWith("hortiplanner.device=", StringComparison.Ordinal))
            .Select(header => header.Split(';')[0]));

        var device = Assert.Single(await DeviceCookiesFromMeAsync(phone, session));
        Assert.Empty(await DeviceCookiesFromMeAsync(phone, $"{session}; {device}"));

        using var people = new HttpRequestMessage(HttpMethod.Get, Route("/api/account/people"));
        people.Headers.Add("Cookie", device);
        using var signedOut = await phone.SendAsync(people, Cancellation);
        Assert.NotEmpty((await signedOut.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).EnumerateArray());
    }

    [Fact]
    public async Task A_bench_PIN_session_does_not_mark_the_tablet_as_a_persons_device()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, staffId, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;

        using var tablet = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(tablet, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(tablet, "/api/bench/stations", new { name = "Shed Tablet" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(tablet, "/api/bench/sign-in", new { userId = staffId, pin = "4821" }));

        using var me = await tablet.GetAsync(Route("/api/account/me"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, me.StatusCode);
        Assert.DoesNotContain(
            me.Headers.TryGetValues("Set-Cookie", out var cookies) ? cookies : [],
            header => header.StartsWith("hortiplanner.device=", StringComparison.Ordinal));
    }

    private static async Task<string[]> DeviceCookiesFromMeAsync(HttpClient client, string cookies)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, Route("/api/account/me"));
        request.Headers.Add("Cookie", cookies);
        using var response = await client.SendAsync(request, Cancellation);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return [.. (response.Headers.TryGetValues("Set-Cookie", out var set) ? set : [])
            .Where(header => header.StartsWith("hortiplanner.device=", StringComparison.Ordinal))
            .Select(header => header.Split(';')[0])];
    }

    [Fact]
    public async Task Revoked_bench_station_immediately_loses_staff_list_and_pictures()
    {
        await using var app = await CreateAppAsync(database);
        var (owner, _, staffId, ownerKey) = await SetUpNurseryAsync(app);
        using var _owner = owner;
        using var _key = ownerKey;

        using var tablet = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(tablet, ownerKey));
        using var reg = await PostAsync(tablet, "/api/bench/stations", new { name = "Shed Tablet" });
        Assert.Equal(HttpStatusCode.NoContent, reg.StatusCode);

        // While active, the bench station sees people and pictures via its station cookie.
        Assert.NotEmpty((await tablet.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation)).EnumerateArray());
        using (var activePic = await tablet.GetAsync(Route($"/api/people/{staffId}/picture"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.OK, activePic.StatusCode);
        }

        // Revoke the bench station -> tablet immediately loses access to staff names and pictures.
        var stations = await owner.GetFromJsonAsync<JsonElement>(Route("/api/bench/stations"), Cancellation);
        var stationId = stations.EnumerateArray().Single(s => string.Equals(s.GetProperty("name").GetString(), "Shed Tablet", StringComparison.Ordinal)).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/bench/stations/{stationId}/revoke"));

        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(tablet, "/api/bench/people"));
        Assert.Empty((await tablet.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation)).EnumerateArray());
        using var revokedPic = await tablet.GetAsync(Route($"/api/people/{staffId}/picture"), Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, revokedPic.StatusCode);
    }
}
