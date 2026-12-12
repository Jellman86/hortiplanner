using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class SeedBoxTests(PostgresFixture database)
{
    private static async Task<Guid> PlaceAsync(HttpClient client, string name, string kind, Guid? parentId = null) =>
        Json(await PostForTextAsync(client, "/api/locations", new { name, kind, parentId })).GetProperty("id").GetGuid();

    private static async Task<Guid> PacketAsync(HttpClient client, string description) =>
        Json(await PostForTextAsync(client, "/api/seed-stock", new { description, unit = "Packets", initialAmount = 1, originCountry = "GB" })).GetProperty("id").GetGuid();

    private static async Task RefusedAsync(HttpResponseMessage response, string reason)
    {
        using (response)
        {
            Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
            Assert.Equal(reason, (await response.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
        }
    }

    [Fact]
    public async Task Only_boxes_can_go_in_seed_storage_and_only_there()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var owner = nursery.Owner;
        var site = await PlaceAsync(owner, "Site", "Site");
        var store = await PlaceAsync(owner, "Shed", "SeedStore", site);
        var box = await PlaceAsync(owner, "Blue", "SeedBox", store);
        var bench = await PlaceAsync(owner, "Bench", "Bench", site);
        await RefusedAsync(await PostAsync(owner, "/api/locations", new { name = "Loose", kind = "SeedBox", parentId = site }), "BoxNeedsSeedStore");
        await RefusedAsync(await PostAsync(owner, "/api/locations", new { name = "Bay", kind = "Bay", parentId = box }), "OnlySeedBoxes");
        await RefusedAsync(await PostAsync(owner, "/api/locations/several", new { prefix = "A", kind = "Bench", parentId = store, from = 1, to = 2 }), "OnlySeedBoxes");
        await RefusedAsync(await owner.PutAsJsonAsync(Route($"/api/locations/{box}/parent"), new { parentId = site }, Cancellation), "BoxNeedsSeedStore");
        await RefusedAsync(await owner.PutAsJsonAsync(Route($"/api/locations/{bench}/parent"), new { parentId = box }, Cancellation), "OnlySeedBoxes");
        await RefusedAsync(await owner.PutAsJsonAsync(Route($"/api/locations/{box}/kind"), new { kind = "Bay" }, Cancellation), "OnlySeedBoxes");
        await RefusedAsync(await owner.PutAsJsonAsync(Route($"/api/locations/{store}/kind"), new { kind = "Area" }, Cancellation), "HasSeedBoxes");
        await PlaceAsync(owner, "Bay", "Bay", bench);
        await RefusedAsync(await owner.PutAsJsonAsync(Route($"/api/locations/{bench}/kind"), new { kind = "SeedStore" }, Cancellation), "HasOtherPlaces");
    }

    [Fact]
    public async Task Put_away_is_atomic_replayable_and_visible_inside_the_store()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var owner = nursery.Owner;
        var site = await PlaceAsync(owner, "Site", "Site");
        var store = await PlaceAsync(owner, "Shed", "SeedStore", site);
        var box = await PlaceAsync(owner, "Blue", "SeedBox", store);
        var inner = await PlaceAsync(owner, "Small", "SeedBox", box);
        var first = await PacketAsync(owner, "Sage");
        var second = await PacketAsync(owner, "Dill");
        var finished = await PacketAsync(owner, "Rose");
        var discarded = await PacketAsync(owner, "Mint");
        await PostForTextAsync(owner, $"/api/seed-stock/{finished}/adjust", new { adjustmentId = Guid.NewGuid(), kind = "Finish" });
        await PostForTextAsync(owner, $"/api/seed-stock/{discarded}/adjust", new { adjustmentId = Guid.NewGuid(), kind = "Discard" });
        const string path = "/api/seed-stock/put-away";
        var unknown = Guid.NewGuid();
        var request = new { requestId = Guid.NewGuid(), locationId = inner, seedStockIds = new[] { first, second } };
        using var stranger = Client(nursery.App);
        Assert.Equal(HttpStatusCode.Unauthorized, await PostStatusAsync(stranger, path, request));
        using var failed = await PostAsync(owner, path, request with { seedStockIds = [first, finished, discarded, unknown] });
        Assert.Equal(HttpStatusCode.Conflict, failed.StatusCode);
        var fault = await failed.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
        Assert.Equal("SeedStockUnavailable", fault.GetProperty("problem").GetString());
        Assert.Equal(new[] { finished, discarded, unknown }.Order(), fault.GetProperty("seedStockIds").EnumerateArray().Select(id => id.GetGuid()).Order());
        var filter = Route($"/api/seed-stock?locationId={store}");
        Assert.Empty((await owner.GetFromJsonAsync<JsonElement>(filter, Cancellation)).EnumerateArray());
        await RefusedAsync(await PostAsync(owner, path, request with { locationId = unknown }), "PlaceUnavailable");
        Assert.Equal(2, Json(await PostForTextAsync(nursery.Staff, path, request)).GetProperty("count").GetInt32());
        var held = await nursery.Staff.GetFromJsonAsync<JsonElement>(filter, Cancellation);
        Assert.Equal(2, held.GetArrayLength());
        Assert.Equal("Shed, Blue, Small", held[0].GetProperty("locationPath").GetString());
        Assert.Equal(JsonValueKind.Null, held[0].GetProperty("netCost").ValueKind);
        await RefusedAsync(await PostAsync(owner, $"/api/locations/{store}/archive"), "HasSeedStock");
        await RefusedAsync(await PostAsync(nursery.Staff, path, request with { locationId = site }), "IdInUse");
        await PostForTextAsync(owner, path, request with { requestId = Guid.NewGuid(), locationId = site });
        Assert.Equal(2, Json(await PostForTextAsync(nursery.Staff, path, request)).GetProperty("count").GetInt32());
        Assert.Empty((await owner.GetFromJsonAsync<JsonElement>(filter, Cancellation)).EnumerateArray());
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, path, request with { seedStockIds = new Guid[501] }));
    }

    [Fact]
    public async Task A_bench_session_can_scan_a_store_and_read_its_packets_without_prices()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var bench = nursery.Owner;
        var site = await PlaceAsync(bench, "Site", "Site");
        var store = await PlaceAsync(bench, "Shed", "SeedStore", site);
        var box = await PlaceAsync(bench, "Blue", "SeedBox", store);
        var packet = Json(await PostForTextAsync(bench, "/api/seed-stock", new
        {
            description = "Dill",
            unit = "Packets",
            initialAmount = 1,
            originCountry = "GB",
            locationId = box,
            cost = new { eventId = Guid.NewGuid(), answer = "Amount", acquiredOn = DateOnly.FromDateTime(DateTime.UtcNow), amount = 4m, vatBand = "Zero", includesVat = true },
        })).GetProperty("id").GetGuid();
        var filter = Route($"/api/seed-stock?locationId={store}");
        Assert.Equal(4m, (await bench.GetFromJsonAsync<JsonElement>(filter, Cancellation))[0].GetProperty("netCost").GetDecimal());
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/stations", new { name = "Potting shed" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/sign-in", new { userId = nursery.StaffId, pin = "4821" }));
        var places = await bench.GetFromJsonAsync<JsonElement>(Route("/api/locations"), Cancellation);
        var place = places.EnumerateArray().Single(p => p.GetProperty("id").GetGuid() == store);
        Assert.StartsWith("P", place.GetProperty("labelCode").GetString(), StringComparison.Ordinal);
        var item = Assert.Single((await bench.GetFromJsonAsync<JsonElement>(filter, Cancellation)).EnumerateArray());
        Assert.Equal(packet, item.GetProperty("id").GetGuid());
        Assert.Equal(JsonValueKind.Null, item.GetProperty("netCost").ValueKind);
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(bench, "/api/seed-stock/put-away", new { requestId = Guid.NewGuid(), locationId = store, seedStockIds = new[] { packet } }));
    }

    [Fact]
    public async Task No_work_can_place_trays_or_other_growing_records_in_seed_storage()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var owner = nursery.Owner;
        var site = await PlaceAsync(owner, "Site", "Site");
        var store = await PlaceAsync(owner, "Shed", "SeedStore", site);
        var box = await PlaceAsync(owner, "Blue", "SeedBox", store);
        var bench = await PlaceAsync(owner, "Bench", "Bench", site);
        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Dill" })).GetProperty("id").GetGuid();
        var start = new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddHours(-2),
            plantId,
            quantity = 10,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            locationId = bench,
        };
        var started = Json(await PostForTextAsync(owner, "/api/batches", start));
        var batchId = started.GetProperty("batchId").GetGuid();
        var tray = started.GetProperty("containerId").GetGuid();
        await RefusedAsync(await owner.PutAsJsonAsync(Route($"/api/locations/{bench}/kind"), new { kind = "SeedStore" }, Cancellation), "HasTrays");
        foreach (var locationId in new[] { store, box })
        {
            await RefusedAsync(await PostAsync(owner, "/api/batches", start with { eventId = Guid.NewGuid(), locationId = locationId }), "SeedOnly");
            var move = new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, locationId };
            await RefusedAsync(await PostAsync(owner, $"/api/containers/{tray}/move", move), "SeedOnly");
            await RefusedAsync(await PostAsync(owner, $"/api/events/{start.eventId}/correct", move), "SeedOnly");
            foreach (var type in new[] { "PrickedOut", "PottedOn" })
            {
                var transfer = new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId, quantity = 5, type, containerKind = "PotGroup", locationId };
                await RefusedAsync(await PostAsync(owner, $"/api/containers/{tray}/transfer", transfer), "SeedOnly");
            }

            await RefusedAsync(await PostAsync(owner, $"/api/containers/{tray}/transfer", new
            {
                eventId = Guid.NewGuid(),
                occurredAt = DateTimeOffset.UtcNow,
                batchId,
                quantity = 3,
                type = "PrickedOut",
                containerKind = "Tray",
                locationId,
                trays = 1,
                cellsPerTray = 12,
                otherSizes = new[] { new { eventId = Guid.NewGuid(), quantity = 2, trays = 1, cellsPerTray = 24 } },
            }), "SeedOnly");
            Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/mother-plants", new { plantId, name = "Dill", locationId }));
            Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/sensors", new { name = "Indoor", locationId }));
            Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(owner, "/api/jobs", new { title = "Water", everyDays = 1, firstDue = "2030-01-01", locationId }));
        }

        var other = await PlaceAsync(owner, "Other", "Bench", site);
        var moved = Guid.NewGuid();
        await PostForTextAsync(owner, $"/api/containers/{tray}/move", new { eventId = moved, occurredAt = DateTimeOffset.UtcNow.AddHours(-1), locationId = other });
        using var changed = await owner.PutAsJsonAsync(Route($"/api/locations/{bench}/kind"), new { kind = "SeedStore" }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, changed.StatusCode);
        await RefusedAsync(await PostAsync(owner, $"/api/events/{moved}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow }), "SeedOnly");
    }
}
