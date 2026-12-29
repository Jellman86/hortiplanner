using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class SignInOptionsTests(PostgresFixture database)
{
    private const string Password = "a long enough password";

    private static async Task<Guid> AddAsync(HttpClient owner, object person) =>
        Json(await PostForTextAsync(owner, "/api/staff", person)).GetProperty("id").GetGuid();

    private static async Task<Guid> AddNameOnlyAsync(HttpClient owner, string name = "Jo Reed")
    {
        await AllowNameOnlyAsync(owner);
        return await AddAsync(owner, new { name, nameOnly = true });
    }

    private static Task<Guid> AddWithPasswordAsync(HttpClient owner, string name = "Jo Reed") =>
        AddAsync(owner, new { name, password = Password });

    private static Task<HttpStatusCode> ByNameAsync(HttpClient client, Guid userId) =>
        PostStatusAsync(client, "/api/account/sign-in/name", new { userId });

    private static Task<HttpStatusCode> ByPasswordAsync(HttpClient client, Guid userId, string password = Password) =>
        PostStatusAsync(client, "/api/account/sign-in/password", new { userId, password });

    private static async Task<JsonElement> PeopleAsync(HttpClient client) =>
        await client.GetFromJsonAsync<JsonElement>(Route("/api/account/people"), Cancellation);

    private static async Task<Guid> OwnerIdAsync(HttpClient client) =>
        (await PeopleAsync(client)).EnumerateArray().Single(person => string.Equals(person.GetProperty("name").GetString(), "Sam Fielding", StringComparison.Ordinal)).GetProperty("id").GetGuid();

    [Fact]
    public async Task Someone_chosen_for_name_only_sign_in_gets_in_by_tapping_their_name()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddNameOnlyAsync(owner);

        using var phone = Client(app);
        await RecogniseAsync(phone, ownerKey);

        Assert.Equal(HttpStatusCode.NoContent, await ByNameAsync(phone, id));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(phone));
    }

    [Fact]
    public async Task Tapping_a_name_is_refused_for_anyone_not_chosen_for_it()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var pinOnly = await AddAsync(owner, new { name = "Alex Moss", pin = "4821" });
        var withPassword = await AddWithPasswordAsync(owner);

        using var phone = Client(app);

        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(phone, pinOnly));
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(phone, withPassword));
    }

    [Fact]
    public async Task The_owner_can_never_be_made_name_only()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var ownerId = await OwnerIdAsync(owner);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, $"/api/staff/{ownerId}/name-only"));

        using var phone = Client(app);
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(phone, ownerId));
    }

    [Fact]
    public async Task A_password_lets_someone_in_and_a_wrong_one_does_not()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddWithPasswordAsync(owner);

        using var phone = Client(app);

        Assert.Equal(HttpStatusCode.Unauthorized, await ByPasswordAsync(phone, id, "not the password"));
        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(phone));
        Assert.Equal(HttpStatusCode.NoContent, await ByPasswordAsync(phone, id));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(phone));
    }

    [Fact]
    public async Task Repeated_wrong_passwords_lock_the_account_until_the_owner_sets_a_new_one()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddWithPasswordAsync(owner);

        using var phone = Client(app);

        for (var attempt = 0; attempt < 4; attempt++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await ByPasswordAsync(phone, id, "wrong password"));
        }

        Assert.Equal(HttpStatusCode.Locked, await ByPasswordAsync(phone, id, "wrong password"));
        Assert.Equal(HttpStatusCode.Locked, await ByPasswordAsync(phone, id));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/password", new { password = "a replacement password" }));
        Assert.Equal(HttpStatusCode.NoContent, await ByPasswordAsync(phone, id, "a replacement password"));
    }

    [Fact]
    public async Task A_short_password_is_refused()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Jo Reed", password = "short" }));
    }

    [Fact]
    public async Task The_owner_can_set_up_with_a_password_instead_of_a_passkey()
    {
        await using var app = await CreateAppAsync(database);
        using var device = Client(app);

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(device, "/api/setup/complete-with-password", new { token = "wrong", name = "Sam Fielding", password = Password }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(device, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = "short" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(device, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = Password }));
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(device, "/api/staff"));

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(device, "/api/setup/complete-with-password", new { token = SetupToken, name = "Second Owner", password = Password }));

        using var phone = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await ByPasswordAsync(phone, await OwnerIdAsync(device)));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(Client(app), "/api/account/sign-in/password", new { name = "Sam Fielding", password = Password }));
    }

    [Fact]
    public async Task Someone_who_only_taps_their_name_needs_an_invitation_to_set_a_password()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddNameOnlyAsync(owner);

        using var phone = Client(app);
        await RecogniseAsync(phone, ownerKey);
        Assert.Equal(HttpStatusCode.NoContent, await ByNameAsync(phone, id));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(phone, "/api/account/settings/password", new { newPassword = Password }));

        var token = Json(await PostForTextAsync(owner, $"/api/staff/{id}/invite")).GetProperty("token").GetString();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/invites/complete-with-password", new { userId = id, token, password = Password }));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(phone));

        using var other = Client(app);
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(other, id));
        Assert.Equal(HttpStatusCode.NoContent, await ByPasswordAsync(other, id));
    }

    [Fact]
    public async Task Changing_a_password_needs_the_current_one()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddWithPasswordAsync(owner);

        using var phone = Client(app);
        await ByPasswordAsync(phone, id);

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(phone, "/api/account/settings/password", new { currentPassword = "wrong", newPassword = "a different password" }));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(phone, "/api/account/settings/password", new { newPassword = "a different password" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/account/settings/password", new { currentPassword = Password, newPassword = "a different password" }));

        using var other = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await ByPasswordAsync(other, id, "a different password"));
    }

    [Fact]
    public async Task Someone_can_add_their_own_passkey_and_PIN()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddWithPasswordAsync(owner);

        using var phone = Client(app);
        using var phoneKey = new TestAuthenticator();
        Assert.Equal(HttpStatusCode.NoContent, await ByPasswordAsync(phone, id));

        var options = await PostForTextAsync(phone, "/api/account/settings/passkey-options");
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/account/settings/passkey", new { credential = Json(phoneKey.Register(options)) }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(phone, "/api/account/settings/pin", new { pin = "12" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/account/settings/pin", new { pin = "4821" }));

        var settings = await phone.GetFromJsonAsync<JsonElement>(Route("/api/account/settings"), Cancellation);
        Assert.True(settings.GetProperty("hasPasskey").GetBoolean());
        Assert.True(settings.GetProperty("hasPin").GetBoolean());
        Assert.False(settings.GetProperty("nameOnly").GetBoolean());

        using var other = Client(app);
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(other, id));
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(other, phoneKey));
    }

    [Fact]
    public async Task A_personal_session_must_be_rechecked_after_ten_minutes_to_change_credentials()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        clock.Advance(TimeSpan.FromMinutes(11));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(owner));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(owner, "/api/account/settings/passkey-options"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(owner, "/api/account/settings/password", new { newPassword = Password }));
        var ownerId = await OwnerIdAsync(owner);
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(owner, $"/api/staff/{ownerId}/password", new { password = Password }));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(owner, $"/api/staff/{ownerId}/invite"));

        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(owner, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/account/settings/password", new { newPassword = Password }));
    }

    [Fact]
    public async Task The_owner_can_take_a_password_away_and_make_someone_name_only()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddWithPasswordAsync(owner);
        await AllowNameOnlyAsync(owner);

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/name-only"));

        using var phone = Client(app);
        await RecogniseAsync(phone, ownerKey);
        Assert.Equal(HttpStatusCode.Unauthorized, await ByPasswordAsync(phone, id));
        Assert.Equal(HttpStatusCode.NoContent, await ByNameAsync(phone, id));
    }

    [Fact]
    public async Task The_sign_in_list_shows_only_people_who_can_sign_in_there()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        await AddAsync(owner, new { name = "Pin Only", pin = "4821" });
        var leaver = await AddNameOnlyAsync(owner, "Has Left");
        await AddNameOnlyAsync(owner);
        await PostStatusAsync(owner, $"/api/staff/{leaver}/archive");

        using var anonymous = Client(app);
        Assert.Empty((await PeopleAsync(anonymous)).EnumerateArray());
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(anonymous, leaver));

        // Once a device has signed in before, it sees only active people who can sign in.
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(anonymous, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(anonymous, "/api/account/sign-out"));
        var names = (await PeopleAsync(anonymous)).EnumerateArray().Select(person => person.GetProperty("name").GetString());

        Assert.Equal(["Jo Reed", "Sam Fielding"], names, StringComparer.Ordinal);
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(anonymous, leaver));
    }

    [Fact]
    public async Task An_invitation_can_set_a_password_once()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var userId = await AddAsync(owner, new { name = "Alex Moss", pin = "4821" });
        var token = Json(await PostForTextAsync(owner, $"/api/staff/{userId}/invite")).GetProperty("token").GetString()!;

        using var phone = Client(app);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(phone, "/api/invites/complete-with-password", new { userId, token, password = "short" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/invites/complete-with-password", new { userId, token, password = Password }));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(phone));

        using var other = Client(app);
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(other, "/api/invites/complete-with-password", new { userId, token, password = "someone elses password" }));
    }

    [Fact]
    public async Task Settings_need_someone_signed_in()
    {
        await using var app = await CreateAppAsync(database);
        using var client = Client(app);

        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(client, "/api/account/settings"));
        Assert.Equal(HttpStatusCode.Unauthorized, await PostStatusAsync(client, "/api/account/settings/password", new { newPassword = Password }));
    }

    [Fact]
    public async Task The_strict_level_turns_tapping_a_name_off()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddNameOnlyAsync(owner);

        await SetSignInLevelAsync(owner, "Strict");

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(owner, "/api/staff", new { name = "Sam Reed", nameOnly = true }));
        using var staff = Client(app);
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(staff, id));
        Assert.DoesNotContain((await PeopleAsync(owner)).EnumerateArray(), person => person.GetProperty("id").GetGuid() == id);
    }

    [Fact]
    public async Task At_the_tap_your_name_level_everyone_but_the_owner_taps_their_name()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddWithPasswordAsync(owner);

        await SetSignInLevelAsync(owner, "Names");

        using var staff = Client(app);
        var people = (await PeopleAsync(staff)).EnumerateArray().ToList();
        Assert.True(people.Single(person => person.GetProperty("id").GetGuid() == id).GetProperty("nameOnly").GetBoolean());
        Assert.False(people.Single(person => string.Equals(person.GetProperty("name").GetString(), "Sam Fielding", StringComparison.Ordinal)).GetProperty("nameOnly").GetBoolean());
        Assert.Equal(HttpStatusCode.NoContent, await ByNameAsync(staff, id));
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(Client(app), await OwnerIdAsync(staff)));
    }

    [Fact]
    public async Task With_no_signing_in_a_device_goes_straight_in_as_the_nursery_team_but_not_into_manage()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        using var device = Client(app);

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(device, "/api/account/sign-in/team"));

        await SetSignInLevelAsync(owner, "Open");

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(device, "/api/account/sign-in/team"));
        var me = await device.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation);
        Assert.Equal("Nursery team", me.GetProperty("name").GetString());
        Assert.True(me.GetProperty("isTeam").GetBoolean());
        Assert.False(me.GetProperty("isOwner").GetBoolean());
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(device, "/api/staff"));
        Assert.DoesNotContain((await owner.GetFromJsonAsync<JsonElement>(Route("/api/staff"), Cancellation)).EnumerateArray(), person => person.GetProperty("name").GetString()!.StartsWith("Nursery team", StringComparison.Ordinal));
    }

    [Fact]
    public async Task A_stricter_level_ends_the_nursery_team_session_within_a_minute()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        await SetSignInLevelAsync(owner, "Open");
        using var device = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(device, "/api/account/sign-in/team"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(device, "/api/account/settings/password", new { currentPassword = "", newPassword = "a long enough password" }));

        await SetSignInLevelAsync(owner, "Strict");
        clock.Advance(TimeSpan.FromMinutes(2));

        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(device));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(owner));
    }

    [Fact]
    public async Task Someone_who_left_can_come_back()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddWithPasswordAsync(owner);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/archive"));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/restore"));

        using var phone = Client(app);
        Assert.Equal(HttpStatusCode.Unauthorized, await ByPasswordAsync(phone, id));

        const string freshPassword = "maple-compost-sieve-29";
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/password", new { password = freshPassword }));
        Assert.Equal(HttpStatusCode.NoContent, await ByPasswordAsync(phone, id, freshPassword));
    }

    [Fact]
    public async Task Strict_ends_a_name_tap_session_even_when_the_person_has_a_password()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var id = await AddWithPasswordAsync(owner);
        await SetSignInLevelAsync(owner, "Names");
        using var staff = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await ByNameAsync(staff, id));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(staff));
        await SetSignInLevelAsync(owner, "Strict");
        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(staff));
        Assert.Equal(HttpStatusCode.NoContent, await ByPasswordAsync(staff, id));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(staff));
    }

    [Fact]
    public async Task Name_tap_sign_in_requires_a_recognised_device_at_personal_level_but_not_at_names_level()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddNameOnlyAsync(owner);

        // At Personal level, an unrecognised device cannot sign in by tapping a name.
        using var unrecognised = Client(app);
        Assert.Equal(HttpStatusCode.Unauthorized, await ByNameAsync(unrecognised, id));
        Assert.Equal(HttpStatusCode.Unauthorized, await MeStatusAsync(unrecognised));

        // Once recognised on this device, tapping the name works.
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(unrecognised, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(unrecognised, "/api/account/sign-out"));
        Assert.Equal(HttpStatusCode.NoContent, await ByNameAsync(unrecognised, id));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(unrecognised));

        // At Names level, a brand new device can still tap a name directly.
        await SetSignInLevelAsync(owner, "Names");
        using var newPhone = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await ByNameAsync(newPhone, id));
        Assert.Equal(HttpStatusCode.OK, await MeStatusAsync(newPhone));
    }
}
