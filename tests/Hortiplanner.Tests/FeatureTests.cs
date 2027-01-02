using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class FeatureTests(PostgresFixture database)
{
    private static async Task<Dictionary<string, bool>> FeaturesAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<JsonElement>(Route("/api/settings/features"), Cancellation))
            .EnumerateArray()
            .ToDictionary(item => item.GetProperty("feature").GetString()!, item => item.GetProperty("on").GetBoolean(), StringComparer.Ordinal);

    private static async Task<HttpStatusCode> SetAsync(HttpClient client, string feature, bool on)
    {
        using var response = await client.PutAsJsonAsync(Route($"/api/settings/features/{feature}"), new { on }, Cancellation);
        return response.StatusCode;
    }

    [Fact]
    public async Task Everything_is_on_until_the_owner_turns_it_off_and_only_the_owner_can()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        var features = await FeaturesAsync(nursery.Staff);
        Assert.Equal(12, features.Count);
        Assert.All(features.Values, Assert.True);

        Assert.Equal(HttpStatusCode.Forbidden, await SetAsync(nursery.Staff, "Climate", on: false));
        Assert.Equal(HttpStatusCode.NoContent, await SetAsync(nursery.Owner, "Climate", on: false));
        Assert.Equal(HttpStatusCode.NoContent, await SetAsync(nursery.Owner, "Climate", on: false));
        Assert.Equal(HttpStatusCode.NotFound, await SetAsync(nursery.Owner, "99", on: false));

        features = await FeaturesAsync(nursery.Staff);
        Assert.False(features["Climate"]);
        Assert.True(features["Jobs"]);
    }

    [Fact]
    public async Task A_part_turned_off_is_refused_everywhere_and_comes_back_when_turned_on()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" })).GetProperty("id").GetGuid();
        var key = Json(await PostForTextAsync(nursery.Owner, "/api/sensors", new { name = "Sensor", locationId = site })).GetProperty("key").GetString()!;

        Assert.Equal(HttpStatusCode.NoContent, await SetAsync(nursery.Owner, "Climate", on: false));

        Assert.Equal(HttpStatusCode.NotFound, await GetStatusAsync(nursery.Owner, "/api/climate"));
        Assert.Equal(HttpStatusCode.NotFound, await GetStatusAsync(nursery.Owner, "/api/sensors"));

        using var anyone = Client(nursery.App);

        // Without a key nobody learns that climate is off.
        using (var keyless = await anyone.PostAsJsonAsync(Route("/api/sensor-readings"), new { temperature = 12 }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Unauthorized, keyless.StatusCode);
        }

        using (var reading = new HttpRequestMessage(HttpMethod.Post, Route("/api/sensor-readings")) { Content = JsonContent.Create(new { temperature = 12 }) })
        {
            reading.Headers.Authorization = new AuthenticationHeaderValue("Bearer", key);
            using var refused = await anyone.SendAsync(reading, Cancellation);
            Assert.Equal(HttpStatusCode.NotFound, refused.StatusCode);
        }

        // Other parts carry on as before.
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(nursery.Owner, "/api/jobs"));

        Assert.Equal(HttpStatusCode.NoContent, await SetAsync(nursery.Owner, "Climate", on: true));
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(nursery.Owner, "/api/climate"));
        Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/sensors"), Cancellation)).EnumerateArray());
    }

    /// <summary>A hold goes on stopping moves and sales, so the screens that release it can't be hidden first.</summary>
    [Fact]
    public async Task Plant_passports_stay_on_until_every_plant_health_hold_is_released()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Geranium", botanicalName = "Geranium wallichianum" })).GetProperty("id").GetGuid();
        var tray = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new { eventId = Guid.NewGuid(), plantId = plant, quantity = 20, source = "SeedLot", originCountry = "GB", containerKind = "Tray" })).GetProperty("containerId").GetGuid();
        var health = $"/api/containers/{tray}/plant-health";
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, health, new { eventId = Guid.NewGuid(), outcome = "Suspected", findings = "Unusual leaf spotting." }));

        using (var refused = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Passports"), new { on = false }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
            Assert.Equal("PlantHealthHold", (await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
        }

        Assert.True((await FeaturesAsync(nursery.Owner))["Passports"]);
        Assert.Equal(HttpStatusCode.NoContent, await SetAsync(nursery.Owner, "Jobs", on: false));

        var holdId = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route(health), Cancellation)).GetProperty("releaseHoldId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, health, new { eventId = Guid.NewGuid(), outcome = "Released", releaseKind = "Mistake", findings = "Wind scorch.", holdId }));
        Assert.Equal(HttpStatusCode.NoContent, await SetAsync(nursery.Owner, "Passports", on: false));

        // Spray records are kept by law whether or not the nursery uses plant passports.
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(nursery.Owner, "/api/treatments"));
    }

    [Theory]
    [InlineData("PlacesMap", "/api/locations/map")]
    [InlineData("Passports", "/api/consignments")]
    [InlineData("Passports", "/api/passports?batchId=0193a6f0-0000-7000-8000-000000000001")]
    [InlineData("Passports", "/api/received-passports?batchId=0193a6f0-0000-7000-8000-000000000001")]
    [InlineData("MotherPlants", "/api/mother-plants")]
    [InlineData("Jobs", "/api/jobs")]
    [InlineData("Invoices", "/api/invoices")]
    [InlineData("Purchases", "/api/purchases")]
    [InlineData("BenchStations", "/api/bench/stations")]
    public async Task Each_part_refuses_its_requests_while_off(string feature, string path)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(nursery.Owner, path));
        Assert.Equal(HttpStatusCode.NoContent, await SetAsync(nursery.Owner, feature, on: false));
        Assert.Equal(HttpStatusCode.NotFound, await GetStatusAsync(nursery.Owner, path));
    }

    [Fact]
    public async Task Late_jobs_are_not_raised_while_jobs_are_off()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var due = DateOnly.FromDateTime(DateTime.Today).AddDays(-10);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/jobs", new { title = "Water the tunnel", everyDays = 7, firstDue = due }));

        async Task<List<string>> KindsAsync() =>
            [.. (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray().Select(alert => alert.GetProperty("kind").GetString()!)];

        Assert.Contains("JobsLate", await KindsAsync(), StringComparer.Ordinal);
        Assert.Equal(HttpStatusCode.NoContent, await SetAsync(nursery.Owner, "Jobs", on: false));
        Assert.DoesNotContain("JobsLate", await KindsAsync(), StringComparer.Ordinal);
        Assert.DoesNotContain("JobsDue", await KindsAsync(), StringComparer.Ordinal);
    }

    [Fact]
    public async Task Switches_turned_at_the_same_moment_all_stick()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        string[] features = ["Climate", "Jobs", "Purchases", "BatchPhotos", "PlacesMap"];

        var results = await Task.WhenAll(features.Select(feature => SetAsync(nursery.Owner, feature, on: false)));

        Assert.All(results, status => Assert.Equal(HttpStatusCode.NoContent, status));
        var now = await FeaturesAsync(nursery.Owner);
        Assert.All(features, feature => Assert.False(now[feature]));
        Assert.True(now["Passports"]);
    }
}
