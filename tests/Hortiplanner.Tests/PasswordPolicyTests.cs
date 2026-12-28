using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class PasswordPolicyTests(PostgresFixture database)
{
    private const string GoodOwnerPassword = "maple kettle garden 49";
    private const string GoodStaffPassword = "k9mQ2vR8";

    [Theory]
    [InlineData("password")]
    [InlineData("12345678")]
    [InlineData("Password123")]
    [InlineData("1234password")]
    [InlineData("_123-password!")]
    [InlineData("2026password2026")]
    [InlineData("qwerty123")]
    [InlineData("11111111")]
    [InlineData("hortiplanner")]
    public async Task Common_passwords_are_refused_when_adding_staff(string candidate)
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);

        using var response = await PostAsync(owner, "/api/staff", new { name = "Alex Green", password = candidate });
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Passwords_matching_the_persons_name_or_nursery_name_are_refused()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);

        using (var nurseryRes = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Meadowbank Nursery", paymentTermsDays = 30 }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, nurseryRes.StatusCode);
        }

        using (var ownName = await PostAsync(owner, "/api/staff", new { name = "Alex Green", password = "Alex Green" }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, ownName.StatusCode);
            var body = Json(await ownName.Content.ReadAsStringAsync(Cancellation));
            Assert.Equal("PasswordMatchesName", body.GetProperty("problem").GetString());
            Assert.False(string.IsNullOrWhiteSpace(body.GetProperty("detail").GetString()));
        }

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Alex Green", password = "alexgreen123" }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Alex Green", password = "1234alex" }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Alex Green", password = "_2026-green!" }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Alex Green", password = "meadowbank" }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Alex Green", password = "11meadowbank" }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Alex Green", password = "-99_meadowbank!" }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/staff", new { name = "Alex Green", password = "Meadowbank Nursery" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, "/api/staff", new { name = "Alex Green", password = GoodStaffPassword }));
    }

    [Fact]
    public async Task Owners_need_at_least_twelve_characters_while_staff_can_use_eight()
    {
        await using var app = await CreateAppAsync(database);
        using var device = Client(app);

        Assert.Equal(
            HttpStatusCode.BadRequest,
            await PostStatusAsync(device, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = "xK9mQ2vR8p" }));
        Assert.Equal(
            HttpStatusCode.BadRequest,
            await PostStatusAsync(device, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = "password1234" }));
        Assert.Equal(
            HttpStatusCode.NoContent,
            await PostStatusAsync(device, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = GoodOwnerPassword }));

        // Owner changing their own password still requires 12 characters.
        Assert.Equal(
            HttpStatusCode.BadRequest,
            await PostStatusAsync(device, "/api/account/settings/password", new { currentPassword = GoodOwnerPassword, newPassword = "xK9mQ2vR8p" }));

        // Staff member accepts an uncommon 8-character password.
        var staffId = Json(await PostForTextAsync(device, "/api/staff", new { name = "Alex Green", password = GoodStaffPassword }))
            .GetProperty("id")
            .GetGuid();
        using var staff = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staff, "/api/account/sign-in/password", new { userId = staffId, password = GoodStaffPassword }));
    }

    [Fact]
    public async Task Existing_passwords_already_stored_continue_to_sign_in()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);

        var staffId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Alex Green", password = GoodStaffPassword }))
            .GetProperty("id")
            .GetGuid();

        // Simulate an account created before the stronger password rules took effect.
        using (var scope = app.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<AppUser>>();
            var user = await db.Users.FindAsync([staffId], Cancellation);
            user!.PasswordHash = hasher.HashPassword(user, "password");
            await db.SaveChangesAsync(Cancellation);
        }

        using var staff = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staff, "/api/account/sign-in/password", new { userId = staffId, password = "password" }));
    }
}
