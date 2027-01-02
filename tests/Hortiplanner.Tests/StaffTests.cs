using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class StaffTests(PostgresFixture database)
{
    private const string Pin = "4821";

    private static async Task<Guid> AddStaffAsync(HttpClient owner, string name = "Alex Moss")
    {
        var created = Json(await PostForTextAsync(owner, "/api/staff", new { name, pin = Pin }));
        return created.GetProperty("id").GetGuid();
    }

    private static async Task<string> InviteAsync(HttpClient owner, Guid id) =>
        Json(await PostForTextAsync(owner, $"/api/staff/{id}/invite")).GetProperty("token").GetString()!;

    private static async Task<HttpResponseMessage> RedeemInviteAsync(HttpClient device, TestAuthenticator authenticator, Guid userId, string token)
    {
        var options = await PostForTextAsync(device, "/api/invites/passkey-options", new { userId, token });
        return await PostAsync(device, "/api/invites/complete", new { userId, token, credential = Json(authenticator.Register(options)) });
    }

    [Fact]
    public async Task The_owner_can_add_staff_who_then_appear_in_the_list()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        var id = await AddStaffAsync(owner);

        var staff = await owner.GetFromJsonAsync<JsonElement>(Route("/api/staff"), Cancellation);
        Assert.Contains(staff.EnumerateArray(), s => s.GetProperty("id").GetGuid() == id);
    }

    [Fact]
    public async Task Someone_not_signed_in_cannot_add_staff()
    {
        await using var app = await CreateAppAsync(database);
        using var client = Client(app);

        Assert.Equal(HttpStatusCode.Unauthorized, await PostStatusAsync(client, "/api/staff", new { name = "Intruder", pin = Pin }));
    }

    [Fact]
    public async Task A_member_of_staff_cannot_add_staff()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var phone = Client(app);
        using var ownerKey = new TestAuthenticator();
        using var staffKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddStaffAsync(owner);
        using var redeemed = await RedeemInviteAsync(phone, staffKey, id, await InviteAsync(owner, id));

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(phone, "/api/staff", new { name = "Friend", pin = Pin }));
    }

    [Theory]
    [InlineData("123")]
    [InlineData("1234567")]
    [InlineData("12a4")]
    [InlineData("")]
    public async Task A_pin_must_be_four_to_six_digits(string pin)
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Alex", pin }));
    }

    [Fact]
    public async Task Two_people_cannot_have_the_same_name()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        await AddStaffAsync(owner, "Alex Moss");

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(owner, "/api/staff", new { name = "alex moss", pin = Pin }));
    }

    [Fact]
    public async Task An_invited_person_can_set_up_a_passkey_and_sign_in_as_staff()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var phone = Client(app);
        using var ownerKey = new TestAuthenticator();
        using var staffKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddStaffAsync(owner);

        using var redeemed = await RedeemInviteAsync(phone, staffKey, id, await InviteAsync(owner, id));
        Assert.Equal(HttpStatusCode.NoContent, redeemed.StatusCode);

        using var signOut = await PostAsync(phone, "/api/account/sign-out");
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(phone, staffKey));

        var me = await phone.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation);
        Assert.Equal("Alex Moss", me.GetProperty("name").GetString());
        Assert.False(me.GetProperty("isOwner").GetBoolean());
    }

    [Fact]
    public async Task An_invitation_can_only_be_used_once()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var phone = Client(app);
        using var ownerKey = new TestAuthenticator();
        using var staffKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddStaffAsync(owner);
        var token = await InviteAsync(owner, id);
        using var redeemed = await RedeemInviteAsync(phone, staffKey, id, token);

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(phone, "/api/invites/passkey-options", new { userId = id, token }));
    }

    [Fact]
    public async Task A_made_up_invitation_is_refused()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var phone = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddStaffAsync(owner);

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(phone, "/api/invites/details", new { userId = id, token = "made-up" }));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(phone, "/api/invites/passkey-options", new { userId = id, token = "made-up" }));
    }

    [Fact]
    public async Task A_valid_invitation_returns_nursery_and_owner_names()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var phone = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        Assert.Equal(
            HttpStatusCode.NoContent,
            await PutStatusAsync(owner, "/api/settings/nursery", new
            {
                name = "Meadowbrook Nursery",
                address = "1 Lane",
                phone = (string?)null,
                email = (string?)null,
                website = (string?)null,
                registrationNumber = (string?)null,
                vatNumber = (string?)null,
                hasLogo = false,
                vatRegistered = false,
                paymentTermsDays = 30,
            }));

        var id = await AddStaffAsync(owner, "Alex Moss");
        var token = await InviteAsync(owner, id);

        var details = Json(await PostForTextAsync(phone, "/api/invites/details", new { userId = id, token }));
        Assert.Equal("Alex Moss", details.GetProperty("inviteeName").GetString());
        Assert.Equal("Meadowbrook Nursery", details.GetProperty("nurseryName").GetString());
        Assert.Equal("Sam Fielding", details.GetProperty("inviterName").GetString());
    }

    [Fact]
    public async Task Someone_who_has_left_cannot_sign_in_with_their_passkey()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var phone = Client(app);
        using var ownerKey = new TestAuthenticator();
        using var staffKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddStaffAsync(owner);
        using var redeemed = await RedeemInviteAsync(phone, staffKey, id, await InviteAsync(owner, id));
        using var signOut = await PostAsync(phone, "/api/account/sign-out");

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/archive"));

        Assert.Equal(HttpStatusCode.Unauthorized, await SignInAsync(phone, staffKey));
    }

    [Fact]
    public async Task The_owner_cannot_archive_themselves()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var staff = await owner.GetFromJsonAsync<JsonElement>(Route("/api/staff"), Cancellation);
        var ownerId = staff.EnumerateArray().Single().GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, $"/api/staff/{ownerId}/archive"));
    }

    private static Task<HttpResponseMessage> SetOwnerAsync(HttpClient client, Guid id, bool isOwner) =>
        client.PutAsJsonAsync(Route($"/api/staff/{id}/owner"), new { isOwner }, Cancellation);

    private static async Task<HttpStatusCode> PutStatusAsync(HttpClient client, string path, object body)
    {
        using var response = await client.PutAsJsonAsync(Route(path), body, Cancellation);
        return response.StatusCode;
    }

    [Fact]
    public async Task A_staff_member_with_a_passkey_can_be_promoted_to_co_owner_and_demoted_again()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var phone = Client(app);
        using var ownerKey = new TestAuthenticator();
        using var staffKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var id = await AddStaffAsync(owner);
        using var redeemed = await RedeemInviteAsync(phone, staffKey, id, await InviteAsync(owner, id));
        var site = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" })).GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.Forbidden, await PutStatusAsync(phone, $"/api/locations/{site}", new { name = "Renamed" }));

        using (var promoted = await SetOwnerAsync(owner, id, isOwner: true))
        {
            Assert.Equal(HttpStatusCode.NoContent, promoted.StatusCode);
        }

        var staffList = await owner.GetFromJsonAsync<JsonElement>(Route("/api/staff"), Cancellation);
        Assert.True(staffList.EnumerateArray().Single(s => s.GetProperty("id").GetGuid() == id).GetProperty("isOwner").GetBoolean());

        using var signOutBefore = await PostAsync(phone, "/api/account/sign-out");
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(phone, staffKey));
        Assert.True((await phone.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("isOwner").GetBoolean());
        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(phone, $"/api/locations/{site}", new { name = "Renamed" }));

        using (var demoted = await SetOwnerAsync(owner, id, isOwner: false))
        {
            Assert.Equal(HttpStatusCode.NoContent, demoted.StatusCode);
        }

        using var signOutAfter = await PostAsync(phone, "/api/account/sign-out");
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(phone, staffKey));
        Assert.False((await phone.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("isOwner").GetBoolean());
        Assert.Equal(HttpStatusCode.Forbidden, await PutStatusAsync(phone, $"/api/locations/{site}", new { name = "Again" }));
    }

    [Fact]
    public async Task A_staff_member_with_a_password_can_be_promoted_to_co_owner()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var coOwner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        const string password = "a long enough password";
        var id = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Jo Reed", password })).GetProperty("id").GetGuid();
        var site = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" })).GetProperty("id").GetGuid();

        using var promoted = await SetOwnerAsync(owner, id, isOwner: true);
        Assert.Equal(HttpStatusCode.NoContent, promoted.StatusCode);

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(coOwner, "/api/account/sign-in/password", new { userId = id, password }));
        Assert.True((await coOwner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("isOwner").GetBoolean());
        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(coOwner, $"/api/locations/{site}", new { name = "Renamed" }));
    }

    [Fact]
    public async Task Staff_without_personal_credentials_or_archived_cannot_be_made_owner()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        await AllowNameOnlyAsync(owner);

        var pinOnly = await AddStaffAsync(owner, "Pin Only");
        var nameOnly = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Name Only", nameOnly = true })).GetProperty("id").GetGuid();
        var archived = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Left Person", password = "a long enough password" })).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{archived}/archive"));

        using var pinRefused = await SetOwnerAsync(owner, pinOnly, isOwner: true);
        Assert.Equal(HttpStatusCode.Conflict, pinRefused.StatusCode);
        Assert.Equal("NeedsCredentials", Json(await pinRefused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        using var nameOnlyRefused = await SetOwnerAsync(owner, nameOnly, isOwner: true);
        Assert.Equal(HttpStatusCode.Conflict, nameOnlyRefused.StatusCode);
        Assert.Equal("NeedsCredentials", Json(await nameOnlyRefused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        using var archivedRefused = await SetOwnerAsync(owner, archived, isOwner: true);
        Assert.Equal(HttpStatusCode.BadRequest, archivedRefused.StatusCode);

        using var missingRefused = await SetOwnerAsync(owner, Guid.NewGuid(), isOwner: true);
        Assert.Equal(HttpStatusCode.NotFound, missingRefused.StatusCode);
    }

    [Fact]
    public async Task The_last_active_owner_cannot_be_demoted()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var staff = await owner.GetFromJsonAsync<JsonElement>(Route("/api/staff"), Cancellation);
        var ownerId = staff.EnumerateArray().Single().GetProperty("id").GetGuid();

        using (var refused = await SetOwnerAsync(owner, ownerId, isOwner: false))
        {
            Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
            Assert.Equal("LastOwner", Json(await refused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
        }

        // An archived co-owner does not count as an active owner.
        var coOwnerId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Jo Reed", password = "a long enough password" })).GetProperty("id").GetGuid();
        using (var promoted = await SetOwnerAsync(owner, coOwnerId, isOwner: true))
        {
            Assert.Equal(HttpStatusCode.NoContent, promoted.StatusCode);
        }

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{coOwnerId}/archive"));

        using var stillLast = await SetOwnerAsync(owner, ownerId, isOwner: false);
        Assert.Equal(HttpStatusCode.Conflict, stillLast.StatusCode);
        Assert.Equal("LastOwner", Json(await stillLast.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }
}
