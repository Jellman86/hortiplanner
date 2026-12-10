using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class TrayLayoutTests(PostgresFixture database)
{
    private static async Task<Guid> PlantAsync(TwoPersonNursery nursery) =>
        Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Cosmos", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();

    private static object Start(Guid plant, string kind = "Tray", decimal? trays = null, int? cellsPerTray = null) =>
        new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-10), plantId = plant, quantity = 200, source = "SeedLot", originCountry = "GB", containerKind = kind, trays, cellsPerTray };

    private static Task<JsonElement> ContainerAsync(TwoPersonNursery nursery, JsonElement created) =>
        nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{created.GetProperty("labelCode").GetString()}"), Cancellation);

    [Fact]
    public async Task A_batch_sown_into_module_trays_keeps_its_layout()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);

        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant, trays: 1.5m, cellsPerTray: 104)));
        var tray = await ContainerAsync(nursery, started);

        Assert.Equal(1.5m, tray.GetProperty("trays").GetDecimal());
        Assert.Equal(104, tray.GetProperty("cellsPerTray").GetInt32());
    }

    [Fact]
    public async Task Pricking_out_into_seed_trays_keeps_how_many()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant)));
        var source = started.GetProperty("containerId").GetGuid();

        var pricked = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{source}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
            type = "PrickedOut",
            batchId = started.GetProperty("batchId").GetGuid(),
            quantity = 150,
            containerKind = "Tray",
            trays = 3,
        }));
        var tray = await ContainerAsync(nursery, pricked);

        Assert.Equal(3m, tray.GetProperty("trays").GetDecimal());
        Assert.Equal(JsonValueKind.Null, tray.GetProperty("cellsPerTray").ValueKind);
    }

    [Theory]
    [InlineData("PotGroup", 2.0, null)]
    [InlineData("Tray", 1.3, null)]
    [InlineData("Tray", 0.0, null)]
    [InlineData("Tray", 99.5, null)]
    [InlineData("Tray", 1.0, 1)]
    [InlineData("Tray", 1.0, 1001)]
    [InlineData("Tray", null, 60)]
    public async Task A_layout_is_refused_where_it_does_not_fit(string kind, double? trays, int? cellsPerTray)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, "/api/batches", Start(plant, kind, (decimal?)trays, cellsPerTray)));

        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant)));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, $"/api/containers/{started.GetProperty("containerId").GetGuid()}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
            type = "PrickedOut",
            batchId = started.GetProperty("batchId").GetGuid(),
            quantity = 10,
            containerKind = kind,
            trays = (decimal?)trays,
            cellsPerTray,
        }));
    }

    [Fact]
    public async Task A_tray_started_without_a_layout_has_none()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);

        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-2), plantId = plant, quantity = 40, source = "SeedLot", originCountry = "GB", containerKind = "Tray" }));
        var tray = await ContainerAsync(nursery, started);

        Assert.Equal(JsonValueKind.Null, tray.GetProperty("trays").ValueKind);
        Assert.Equal(JsonValueKind.Null, tray.GetProperty("cellsPerTray").ValueKind);
    }
}
