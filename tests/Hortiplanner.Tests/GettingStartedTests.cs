using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class GettingStartedTests(PostgresFixture database)
{
    private static async Task<JsonElement> GetStatusAsync(HttpClient client) =>
        await client.GetFromJsonAsync<JsonElement>(Route("/api/getting-started"), Cancellation);

    private static async Task SaveNurseryAsync(HttpClient owner, string? registrationNumber, bool? sellsTradeOrDistance = null)
    {
        using var response = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Meadowbrook Nursery",
            address = "1 Lane, Bakewell",
            phone = (string?)null,
            email = (string?)null,
            website = (string?)null,
            registrationNumber,
            vatNumber = (string?)null,
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 30,
            sellsTradeOrDistance,
            setsTradeOrDistance = true,
        }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    private static async Task SetPassportsAsync(HttpClient owner, bool on)
    {
        using var response = await owner.PutAsJsonAsync(Route("/api/settings/features/Passports"), new { on }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    private static async Task<bool> StepDoneAsync(HttpClient owner, string propertyName) =>
        (await GetStatusAsync(owner)).GetProperty("steps").GetProperty(propertyName).GetBoolean();

    private static Task<string> StartCuttingsBatchAsync(HttpClient owner, Guid plantId, Guid locationId) =>
        PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId,
            source = "Cuttings",
            quantity = 10,
            originCountry = "GB",
            containerKind = "Tray",
            locationId,
            purpose = "ForSale",
        });

    [Fact]
    public async Task Owner_steps_tick_themselves_off_from_existing_records()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        var initial = await GetStatusAsync(owner);
        Assert.False(initial.GetProperty("dismissed").GetBoolean());
        foreach (var step in new[] { "nurseryDetailsDone", "passportsDecided", "placesDone", "potSizesDone", "stockStarted", "firstBatchDone" })
        {
            Assert.False(initial.GetProperty("steps").GetProperty(step).GetBoolean());
        }

        await SaveNurseryAsync(owner, registrationNumber: null);
        Assert.True(await StepDoneAsync(owner, "nurseryDetailsDone"));
        Assert.False(await StepDoneAsync(owner, "passportsDecided"));

        await SetPassportsAsync(owner, on: false);
        Assert.True(await StepDoneAsync(owner, "passportsDecided"));
        await SetPassportsAsync(owner, on: true);
        Assert.False(await StepDoneAsync(owner, "passportsDecided"));
        await SaveNurseryAsync(owner, registrationNumber: "GB 123456");
        Assert.True(await StepDoneAsync(owner, "passportsDecided"));

        var siteId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Main site", kind = "Site" })).GetProperty("id").GetGuid();
        Assert.False(await StepDoneAsync(owner, "placesDone"));
        var greenhouseId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Greenhouse 1", kind = "Greenhouse", parentId = siteId })).GetProperty("id").GetGuid();
        Assert.True(await StepDoneAsync(owner, "placesDone"));

        await PostForTextAsync(owner, "/api/pot-sizes", new { name = "9cm" });
        Assert.True(await StepDoneAsync(owner, "potSizesDone"));
        Assert.False(await StepDoneAsync(owner, "stockStarted"));

        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Foxglove" })).GetProperty("id").GetGuid();
        Assert.True(await StepDoneAsync(owner, "stockStarted"));
        Assert.False(await StepDoneAsync(owner, "firstBatchDone"));

        await StartCuttingsBatchAsync(owner, plantId, greenhouseId);
        Assert.True(await StepDoneAsync(owner, "firstBatchDone"));
    }

    [Fact]
    public async Task Either_selling_answer_settles_the_passport_step()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        var steps = (await GetStatusAsync(owner)).GetProperty("steps");
        Assert.Equal(JsonValueKind.Null, steps.GetProperty("sellsTradeOrDistance").ValueKind);

        await SaveNurseryAsync(owner, registrationNumber: null, sellsTradeOrDistance: false);
        steps = (await GetStatusAsync(owner)).GetProperty("steps");
        Assert.True(steps.GetProperty("passportsOn").GetBoolean());
        Assert.False(steps.GetProperty("sellsTradeOrDistance").GetBoolean());
        Assert.True(steps.GetProperty("passportsDecided").GetBoolean());

        // A number still to come is asked for under Where we stand, so it doesn't hold this step open for good.
        await SaveNurseryAsync(owner, registrationNumber: null, sellsTradeOrDistance: true);
        Assert.True((await GetStatusAsync(owner)).GetProperty("steps").GetProperty("sellsTradeOrDistance").GetBoolean());
        Assert.True(await StepDoneAsync(owner, "passportsDecided"));
        var standing = Json(await owner.GetStringAsync("/api/where-we-stand", TestContext.Current.CancellationToken));
        Assert.Contains(standing.GetProperty("needsDoingToday").EnumerateArray(), item => string.Equals(item.GetProperty("id").GetString(), "reg-missing", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Staff_do_not_receive_owner_steps_and_dismiss_independently()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var staff = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        const string password = "a long enough password";
        var staffId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Alex Moss", password })).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staff, "/api/account/sign-in/password", new { userId = staffId, password }));

        var staffStatus = await GetStatusAsync(staff);
        Assert.False(staffStatus.GetProperty("dismissed").GetBoolean());
        Assert.Equal(JsonValueKind.Null, staffStatus.GetProperty("steps").ValueKind);

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staff, "/api/getting-started/dismiss"));
        Assert.True((await GetStatusAsync(staff)).GetProperty("dismissed").GetBoolean());

        // Owner's card is still visible until the owner puts it away themselves.
        Assert.False((await GetStatusAsync(owner)).GetProperty("dismissed").GetBoolean());
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/getting-started/dismiss"));
        Assert.True((await GetStatusAsync(owner)).GetProperty("dismissed").GetBoolean());
    }

    [Fact]
    public async Task Undone_first_batch_does_not_count_as_done()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        var siteId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Main site", kind = "Site" })).GetProperty("id").GetGuid();
        var greenhouseId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Greenhouse 1", kind = "Greenhouse", parentId = siteId })).GetProperty("id").GetGuid();
        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Mint" })).GetProperty("id").GetGuid();

        var started = Json(await StartCuttingsBatchAsync(owner, plantId, greenhouseId));
        var eventId = started.GetProperty("eventId").GetGuid();
        Assert.True(await StepDoneAsync(owner, "firstBatchDone"));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/events/{eventId}/correct", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            quantity = (int?)null,
            locationId = (Guid?)null,
        }));

        Assert.False(await StepDoneAsync(owner, "firstBatchDone"));
    }

    [Fact]
    public async Task Unauthenticated_requests_are_refused()
    {
        await using var app = await CreateAppAsync(database);
        using var anonymous = Client(app);

        using var get = await anonymous.GetAsync(Route("/api/getting-started"), Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, get.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, await PostStatusAsync(anonymous, "/api/getting-started/dismiss"));
    }

    [Fact]
    public async Task Bench_station_sign_in_does_not_receive_owner_steps()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var bench = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{ownerId}/pin", new { pin = "4821" }));

        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(bench, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/stations", new { name = "Potting shed" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/sign-in", new { userId = ownerId, pin = "4821" }));

        var status = await GetStatusAsync(bench);
        Assert.Equal(JsonValueKind.Null, status.GetProperty("steps").ValueKind);
    }

    [Fact]
    public async Task Clear_records_brings_the_card_back()
    {
        await using var app = await CreateAppAsync(database, demo: true);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        await PostForTextAsync(owner, "/api/plants", new { commonName = "Thyme" });
        Assert.True(await StepDoneAsync(owner, "stockStarted"));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/getting-started/dismiss"));
        Assert.True((await GetStatusAsync(owner)).GetProperty("dismissed").GetBoolean());

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/settings/clear-records", new { confirmation = "clear everything" }));
        var after = await GetStatusAsync(owner);
        Assert.False(after.GetProperty("dismissed").GetBoolean());
        Assert.False(after.GetProperty("steps").GetProperty("stockStarted").GetBoolean());
    }
}
