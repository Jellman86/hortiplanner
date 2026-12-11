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

    private static object Start(Guid plant, string kind = "Tray", decimal? trays = null, int? cellsPerTray = null, int quantity = 200, Guid? eventId = null) =>
        new { eventId = eventId ?? Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-10), plantId = plant, quantity, source = "SeedLot", originCountry = "GB", containerKind = kind, trays, cellsPerTray };

    private static Task<JsonElement> ContainerAsync(TwoPersonNursery nursery, JsonElement created) =>
        nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{created.GetProperty("labelCode").GetString()}"), Cancellation);

    [Fact]
    public async Task A_batch_sown_into_module_trays_keeps_its_layout()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);

        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant, trays: 1.5m, cellsPerTray: 104, quantity: 150)));
        var tray = await ContainerAsync(nursery, started);

        Assert.Equal(1.5m, tray.GetProperty("trays").GetDecimal());
        Assert.Equal(104, tray.GetProperty("cellsPerTray").GetInt32());
        Assert.Equal(150, tray.GetProperty("cellsUsed").GetInt32());

        var recent = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/events/recent"), Cancellation);
        Assert.Equal(150, Assert.Single(recent.EnumerateArray()).GetProperty("cellsUsed").GetInt32());
    }

    [Fact]
    public async Task More_than_the_trays_hold_says_nothing_about_the_cells()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);

        // 500 seeds sown several to a cell in one tray of 104.
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant, trays: 1m, cellsPerTray: 104, quantity: 500)));
        var tray = await ContainerAsync(nursery, started);

        Assert.Equal(104, tray.GetProperty("cellsPerTray").GetInt32());
        Assert.Equal(JsonValueKind.Null, tray.GetProperty("cellsUsed").ValueKind);
    }

    [Fact]
    public async Task Correcting_the_count_that_filled_the_trays_changes_the_cells_used()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);
        var sowing = Guid.NewGuid();
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant, trays: 2m, cellsPerTray: 104, quantity: 200, eventId: sowing)));

        await PostForTextAsync(nursery.Owner, $"/api/events/{sowing}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, quantity = 120 });
        Assert.Equal(120, (await ContainerAsync(nursery, started)).GetProperty("cellsUsed").GetInt32());
    }

    [Fact]
    public async Task Undoing_the_work_that_filled_the_trays_forgets_the_cells_used()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant)));
        var source = started.GetProperty("containerId").GetGuid();
        var transfer = Guid.NewGuid();
        var pricked = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{source}/transfer", new
        {
            eventId = transfer,
            occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
            type = "PrickedOut",
            batchId = started.GetProperty("batchId").GetGuid(),
            quantity = 90,
            containerKind = "Tray",
            trays = 1.5,
            cellsPerTray = 60,
        }));
        Assert.Equal(90, (await ContainerAsync(nursery, pricked)).GetProperty("cellsUsed").GetInt32());

        await PostForTextAsync(nursery.Owner, $"/api/events/{transfer}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow });
        Assert.Equal(JsonValueKind.Null, (await ContainerAsync(nursery, pricked)).GetProperty("cellsUsed").ValueKind);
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
        Assert.Equal(JsonValueKind.Null, tray.GetProperty("cellsUsed").ValueKind);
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
        Assert.Equal(JsonValueKind.Null, tray.GetProperty("cellsUsed").ValueKind);
    }

    [Fact]
    public async Task An_approximate_sowing_has_no_exact_cells_used()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            plantId = plant,
            quantity = 0,
            sownAs = "About",
            sownAmount = 200,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            trays = 2,
            cellsPerTray = 104,
        }));

        var tray = await ContainerAsync(nursery, started);
        Assert.Equal(JsonValueKind.Null, tray.GetProperty("cellsUsed").ValueKind);
    }

    [Fact]
    public async Task Production_says_how_each_tray_was_laid_out()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);
        await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant, trays: 1.5m, cellsPerTray: 104));
        await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant, trays: 2));
        await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant, "PotGroup"));

        var production = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/production"), Cancellation)).EnumerateArray();
        var layouts = production.Select(row => (Trays: row.GetProperty("trays").ToString(), Cells: row.GetProperty("cellsPerTray").ToString(), Used: row.GetProperty("cellsUsed").ToString())).ToList();

        Assert.Equal(3, layouts.Count);
        Assert.Contains(layouts, layout => layout.Trays.StartsWith("1.5", StringComparison.Ordinal) && string.Equals(layout.Cells, "104", StringComparison.Ordinal) && layout.Used.Length == 0);
        Assert.Contains(("", "", ""), layouts);
        Assert.Contains(layouts, layout => layout.Trays.StartsWith('2') && layout.Cells.Length == 0 && layout.Used.Length == 0);
    }

    [Fact]
    public async Task The_timeline_says_how_the_trays_were_laid_out()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await PlantAsync(nursery);
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", Start(plant, trays: 2)));
        var batch = started.GetProperty("batchId").GetGuid();
        var pricked = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{started.GetProperty("containerId").GetGuid()}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
            type = "PrickedOut",
            batchId = batch,
            quantity = 90,
            containerKind = "Tray",
            trays = 1.5m,
            cellsPerTray = 60,
        }));
        Assert.Equal(90, (await ContainerAsync(nursery, pricked)).GetProperty("cellsUsed").GetInt32());

        var potted = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{pricked.GetProperty("containerId").GetGuid()}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            type = "PottedOn",
            batchId = batch,
            quantity = 30,
            containerKind = "PotGroup",
        }));
        Assert.Equal(JsonValueKind.Null, (await ContainerAsync(nursery, potted)).GetProperty("cellsUsed").ValueKind);
        var remaining = await ContainerAsync(nursery, pricked);
        Assert.Equal(60, remaining.GetProperty("contents")[0].GetProperty("quantity").GetInt32());
        Assert.Equal(90, remaining.GetProperty("cellsUsed").GetInt32());

        var timeline = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batch}"), Cancellation)).GetProperty("timeline").EnumerateArray().ToList();
        string Detail(string type) => timeline.Single(item => string.Equals(item.GetProperty("eventType").GetString(), type, StringComparison.Ordinal)).GetProperty("detail").GetString()!;

        Assert.Contains("In 2 seed trays", Detail("Sown"), StringComparison.Ordinal);
        Assert.Contains("90 cells used in 1½ module trays of 60", Detail("PrickedOut"), StringComparison.Ordinal);
    }

    [Theory]
    [InlineData(2.5, 104, 210, "210 cells used in 2½ module trays of 104")]
    [InlineData(25.0, 104, 2100, "2,100 cells used in 25 module trays of 104")]
    [InlineData(0.5, 104, 52, "52 cells used in half a module tray of 104")]
    [InlineData(0.5, 104, 1, "1 cell used in half a module tray of 104")]
    [InlineData(1.5, 104, null, "In 1½ module trays of 104 cells")]
    [InlineData(3.0, null, null, "In 3 seed trays")]
    [InlineData(1.0, null, null, "In 1 seed tray")]
    [InlineData(0.5, 60, null, "In half a module tray of 60 cells")]
    [InlineData(1.0, 60, null, "In 1 module tray of 60 cells")]
    [InlineData(2.5, null, null, "In 2½ seed trays")]
    [InlineData(null, null, null, null)]
    public void A_layout_reads_as_a_sentence(double? trays, int? cellsPerTray, int? cellsUsed, string? expected) =>
        Assert.Equal(expected, Hortiplanner.Api.Work.TrayLayout.Describe((decimal?)trays, cellsPerTray, cellsUsed));
}
