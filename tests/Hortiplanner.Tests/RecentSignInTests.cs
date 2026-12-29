using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class RecentSignInTests(PostgresFixture database)
{
    private const string OwnerPassword = "a sensible password";

    private static async Task<(HttpClient Owner, Guid StaffId)> SetUpWithPasswordAsync(TestApp app)
    {
        var owner = Client(app);
        Assert.Equal(
            HttpStatusCode.NoContent,
            await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        var staffId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Alex Green", pin = "4821" }))
            .GetProperty("id")
            .GetGuid();
        return (owner, staffId);
    }

    private static async Task AssertRecentSignInRequiredAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
        Assert.Equal("RecentSignInRequired", body.GetProperty("problem").GetString());
        Assert.True(body.GetProperty("hasPassword").GetBoolean());
    }

    [Fact]
    public async Task After_ten_minutes_all_six_credential_actions_return_a_recognisable_reason()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, staffId) = await SetUpWithPasswordAsync(app);
        using var _ = owner;

        clock.Advance(TimeSpan.FromMinutes(11));

        using var invite = await owner.PostAsync(Route($"/api/staff/{staffId}/invite"), content: null, Cancellation);
        await AssertRecentSignInRequiredAsync(invite);

        using var staffPw = await owner.PostAsJsonAsync(Route($"/api/staff/{staffId}/password"), new { password = "another password" }, Cancellation);
        await AssertRecentSignInRequiredAsync(staffPw);

        using var staffPin = await owner.PostAsJsonAsync(Route($"/api/staff/{staffId}/pin"), new { pin = "1234" }, Cancellation);
        await AssertRecentSignInRequiredAsync(staffPin);

        using var ownPw = await owner.PostAsJsonAsync(Route("/api/account/settings/password"), new { currentPassword = OwnerPassword, newPassword = "new sensible password" }, Cancellation);
        await AssertRecentSignInRequiredAsync(ownPw);

        using var ownPin = await owner.PostAsJsonAsync(Route("/api/account/settings/pin"), new { pin = "5678" }, Cancellation);
        await AssertRecentSignInRequiredAsync(ownPin);

        using var passkey = await owner.PostAsync(Route("/api/account/settings/passkey-options"), content: null, Cancellation);
        await AssertRecentSignInRequiredAsync(passkey);
    }

    [Fact]
    public async Task Confirming_password_renews_the_ten_minute_window_and_refuses_wrong_passwords()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, staffId) = await SetUpWithPasswordAsync(app);
        using var _ = owner;

        clock.Advance(TimeSpan.FromMinutes(11));

        using var wrong = await owner.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = "wrong password" }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, wrong.StatusCode);
        var wrongBody = await wrong.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
        Assert.Equal("WrongPassword", wrongBody.GetProperty("problem").GetString());

        using var confirmed = await owner.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = OwnerPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, confirmed.StatusCode);

        using var invite = await owner.PostAsync(Route($"/api/staff/{staffId}/invite"), content: null, Cancellation);
        Assert.Equal(HttpStatusCode.OK, invite.StatusCode);

        // The ten-minute rule still applies after renewing.
        clock.Advance(TimeSpan.FromMinutes(11));
        using var expiredAgain = await owner.PostAsync(Route($"/api/staff/{staffId}/invite"), content: null, Cancellation);
        await AssertRecentSignInRequiredAsync(expiredAgain);
    }

    [Fact]
    public async Task Confirm_password_enforces_personal_sign_in_and_handles_empty_input()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, staffId) = await SetUpWithPasswordAsync(app);
        using var _owner = owner;

        const string staffPassword = "staff sensible password";
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{staffId}/password", new { password = staffPassword }));
        await SetSignInLevelAsync(owner, "Open");

        // Null and empty password must be refused cleanly (400, never 500).
        using var nullBody = new StringContent("{\"password\":null}", System.Text.Encoding.UTF8, "application/json");
        using var nullRes = await owner.PostAsync(Route("/api/account/confirm-password"), nullBody, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, nullRes.StatusCode);
        using var emptyRes = await owner.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = "" }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, emptyRes.StatusCode);

        // Name-tap session cannot escalate and 6 tries never lock them out of name sign-in.
        using var nameTap = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nameTap, "/api/account/sign-in/name", new { userId = staffId }));
        for (var attempt = 0; attempt < 6; attempt++)
        {
            using var refused = await nameTap.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = attempt == 0 ? staffPassword : "wrong password" }, Cancellation);
            Assert.Equal(HttpStatusCode.Forbidden, refused.StatusCode);
            var body = await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
            Assert.Equal("PersonalSignInRequired", body.GetProperty("problem").GetString());
            Assert.True(body.GetProperty("hasPassword").GetBoolean());
        }

        using var nameTapPin = await nameTap.PostAsJsonAsync(Route("/api/account/settings/pin"), new { pin = "9999" }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, nameTapPin.StatusCode);
        using var freshNameTap = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(freshNameTap, "/api/account/sign-in/name", new { userId = staffId }));
    }

    [Fact]
    public async Task Confirm_password_refuses_bench_team_and_api_token_sessions()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, staffId) = await SetUpWithPasswordAsync(app);
        using var _owner = owner;

        const string staffPassword = "staff sensible password";
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{staffId}/password", new { password = staffPassword }));
        await SetSignInLevelAsync(owner, "Open");

        // Bench station session is refused with PersonalSignInRequired and matching hasPassword.
        using var bench = Client(app);
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/account/sign-in/password", new { userId = ownerId, password = OwnerPassword }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/stations", new { name = "Potting bench" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/sign-in", new { userId = staffId, pin = "4821" }));
        using var benchConfirm = await bench.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = staffPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, benchConfirm.StatusCode);
        var benchBody = await benchConfirm.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
        Assert.Equal("PersonalSignInRequired", benchBody.GetProperty("problem").GetString());
        Assert.True(benchBody.GetProperty("hasPassword").GetBoolean());

        // Team session and API token are refused cleanly (403).
        using var team = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(team, "/api/account/sign-in/team"));
        using var teamConfirm = await team.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = OwnerPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, teamConfirm.StatusCode);

        var rawToken = Json(await PostForTextAsync(owner, "/api/settings/api-tokens", new { name = "Check key", canWrite = true })).GetProperty("token").GetString()!;
        using var tokenClient = Client(app);
        tokenClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", rawToken);
        using var tokenConfirm = await tokenClient.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = OwnerPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, tokenConfirm.StatusCode);
    }

    [Fact]
    public async Task Confirm_password_works_for_staff_locks_out_after_five_tries_and_refuses_archived_people()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, staffId) = await SetUpWithPasswordAsync(app);
        using var _owner = owner;

        const string staffPassword = "staff sensible password";
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{staffId}/password", new { password = staffPassword }));

        using var staff = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staff, "/api/account/sign-in/password", new { userId = staffId, password = staffPassword }));
        clock.Advance(TimeSpan.FromMinutes(11));
        using var staffOk = await staff.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = staffPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, staffOk.StatusCode);

        for (var i = 0; i < 4; i++)
        {
            using var bad = await staff.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = "wrong password" }, Cancellation);
            Assert.Equal(HttpStatusCode.Forbidden, bad.StatusCode);
        }

        using var locked = await staff.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = "wrong password" }, Cancellation);
        Assert.Equal(HttpStatusCode.Locked, locked.StatusCode);

        clock.Advance(TimeSpan.FromMinutes(20));
        using var ownerConfirm = await owner.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = OwnerPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, ownerConfirm.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{staffId}/archive"));
        using var archivedRes = await staff.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = staffPassword }, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, archivedRes.StatusCode);
    }

    [Fact]
    public async Task Changing_own_password_locks_out_after_five_wrong_current_passwords()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, _) = await SetUpWithPasswordAsync(app);
        using var _ = owner;

        for (var i = 0; i < 4; i++)
        {
            using var wrong = await owner.PostAsJsonAsync(
                Route("/api/account/settings/password"),
                new { currentPassword = "wrong current password", newPassword = "new sensible password" },
                Cancellation);
            Assert.Equal(HttpStatusCode.Forbidden, wrong.StatusCode);
            var body = await wrong.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
            Assert.Equal("WrongCurrentPassword", body.GetProperty("problem").GetString());
        }

        using var fifth = await owner.PostAsJsonAsync(
            Route("/api/account/settings/password"),
            new { currentPassword = "wrong current password", newPassword = "new sensible password" },
            Cancellation);
        Assert.Equal(HttpStatusCode.Locked, fifth.StatusCode);

        // Even the real current password is locked out until 15 minutes pass.
        using var whileLocked = await owner.PostAsJsonAsync(
            Route("/api/account/settings/password"),
            new { currentPassword = OwnerPassword, newPassword = "new sensible password" },
            Cancellation);
        Assert.Equal(HttpStatusCode.Locked, whileLocked.StatusCode);
    }

    [Fact]
    public async Task Blank_and_whitespace_passwords_never_count_towards_lockout()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, _) = await SetUpWithPasswordAsync(app);
        using var _ = owner;
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        // Missing, empty and whitespace-only currentPassword return 403 WrongCurrentPassword and do NOT lock out.
        foreach (var blank in new string?[] { null, "", "   ", null, "", "   " })
        {
            using var res = await owner.PostAsJsonAsync(
                Route("/api/account/settings/password"),
                new { currentPassword = blank, newPassword = "new sensible password" },
                Cancellation);
            Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
            var body = await res.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
            Assert.Equal("WrongCurrentPassword", body.GetProperty("problem").GetString());
        }

        // Empty, whitespace or short newPassword returns 400 BadRequest without locking out.
        foreach (var badNew in new string?[] { null, "", "   ", "short" })
        {
            using var badNewRes = await owner.PostAsJsonAsync(
                Route("/api/account/settings/password"),
                new { currentPassword = OwnerPassword, newPassword = badNew },
                Cancellation);
            Assert.Equal(HttpStatusCode.BadRequest, badNewRes.StatusCode);
        }

        // Whitespace-only password on confirm-password and sign-in/password never counts towards lockout.
        using var anon = Client(app);
        for (var i = 0; i < 6; i++)
        {
            using var wsConfirm = await owner.PostAsJsonAsync(
                Route("/api/account/confirm-password"),
                new { password = "   " },
                Cancellation);
            Assert.Equal(HttpStatusCode.BadRequest, wsConfirm.StatusCode);

            using var wsSignIn = await anon.PostAsJsonAsync(
                Route("/api/account/sign-in/password"),
                new { userId = ownerId, password = "   " },
                Cancellation);
            Assert.Equal(HttpStatusCode.Unauthorized, wsSignIn.StatusCode);
        }

        Assert.Equal(
            HttpStatusCode.NoContent,
            await PostStatusAsync(anon, "/api/account/sign-in/password", new { userId = ownerId, password = OwnerPassword }));
    }

    [Fact]
    public async Task Null_or_blank_bench_pin_is_refused_without_500()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, _) = await SetUpWithPasswordAsync(app);
        using var _ = owner;
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/account/settings/pin", new { pin = "4821" }));

        using var bench = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/account/sign-in/password", new { userId = ownerId, password = OwnerPassword }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/stations", new { name = "Potting bench" }));

        using var nullPin = await bench.PostAsJsonAsync(
            Route("/api/bench/sign-in"),
            new { userId = ownerId, pin = (string?)null },
            Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, nullPin.StatusCode);

        using var blankPin = await bench.PostAsJsonAsync(
            Route("/api/bench/sign-in"),
            new { userId = ownerId, pin = "   " },
            Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, blankPin.StatusCode);
    }

    [Fact]
    public async Task After_ten_minutes_sensitive_owner_settings_and_staff_changes_require_reconfirmation()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        var (owner, staffId) = await SetUpWithPasswordAsync(app);
        using var _ = owner;
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{staffId}/password", new { password = "staff sensible password" }));

        var emailBody = new { smtpHost = "smtp.other.test", smtpPort = 587, smtpSecurity = "StartTls", clearPassword = false, digestEnabled = false, digestFrequency = "Weekly" };
        var externalBody = new { enabled = false, authority = "https://other.test/", clientId = "id", clientSecret = (string?)null, displayName = "SSO", ownerGroup = (string?)null };

        clock.Advance(TimeSpan.FromMinutes(11));

        using (var addStaff = await owner.PostAsJsonAsync(Route("/api/staff"), new { name = "New Person", password = "copper-trowel-72", nameOnly = false }, Cancellation))
            await AssertRecentSignInRequiredAsync(addStaff);
        using (var makeOwner = await owner.PutAsJsonAsync(Route($"/api/staff/{staffId}/owner"), new { isOwner = true }, Cancellation))
            await AssertRecentSignInRequiredAsync(makeOwner);
        using (var createToken = await owner.PostAsJsonAsync(Route("/api/settings/api-tokens"), new { name = "Automation key", canWrite = true }, Cancellation))
            await AssertRecentSignInRequiredAsync(createToken);
        using (var signInLevel = await owner.PutAsJsonAsync(Route("/api/staff/sign-in-settings"), new { level = "Open" }, Cancellation))
            await AssertRecentSignInRequiredAsync(signInLevel);
        using (var emailSettings = await owner.PutAsJsonAsync(Route("/api/settings/email"), emailBody, Cancellation))
            await AssertRecentSignInRequiredAsync(emailSettings);
        using (var externalSettings = await owner.PutAsJsonAsync(Route("/api/external-sign-in"), externalBody, Cancellation))
            await AssertRecentSignInRequiredAsync(externalSettings);

        // Confirming the current password renews the window and lets every route succeed.
        using (var confirm = await owner.PostAsJsonAsync(Route("/api/account/confirm-password"), new { password = OwnerPassword }, Cancellation))
            Assert.Equal(HttpStatusCode.NoContent, confirm.StatusCode);

        using (var addStaffOk = await owner.PostAsJsonAsync(Route("/api/staff"), new { name = "New Person", password = "copper-trowel-72", nameOnly = false }, Cancellation))
            Assert.Equal(HttpStatusCode.Created, addStaffOk.StatusCode);
        using (var makeOwnerOk = await owner.PutAsJsonAsync(Route($"/api/staff/{staffId}/owner"), new { isOwner = true }, Cancellation))
            Assert.Equal(HttpStatusCode.NoContent, makeOwnerOk.StatusCode);
        using (var createTokenOk = await owner.PostAsJsonAsync(Route("/api/settings/api-tokens"), new { name = "Automation key", canWrite = true }, Cancellation))
            Assert.Equal(HttpStatusCode.Created, createTokenOk.StatusCode);
        using (var signInLevelOk = await owner.PutAsJsonAsync(Route("/api/staff/sign-in-settings"), new { level = "Strict" }, Cancellation))
            Assert.Equal(HttpStatusCode.NoContent, signInLevelOk.StatusCode);
        using (var emailSettingsOk = await owner.PutAsJsonAsync(Route("/api/settings/email"), emailBody, Cancellation))
            Assert.Equal(HttpStatusCode.NoContent, emailSettingsOk.StatusCode);
        using (var externalSettingsOk = await owner.PutAsJsonAsync(Route("/api/external-sign-in"), externalBody, Cancellation))
            Assert.Equal(HttpStatusCode.NoContent, externalSettingsOk.StatusCode);
    }
}
