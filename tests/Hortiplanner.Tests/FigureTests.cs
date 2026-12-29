using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class FigureTests(PostgresFixture database)
{
    private sealed record Started(Guid BatchId, Guid ContainerId, string LabelCode);

    private static DateTimeOffset Now => DateTimeOffset.UtcNow;

    private static async Task<Guid> AddPlantAsync(HttpClient owner, string commonName = "Lavender") =>
        Json(await PostForTextAsync(owner, "/api/plants", new { commonName, variety = "Hidcote", xylellaHost = false, protectedVariety = false }))
            .GetProperty("id").GetGuid();

    private static async Task<Guid> SupplierAsync(HttpClient client) =>
        Json(await PostForTextAsync(client, "/api/suppliers", new { name = $"Supplier {Guid.NewGuid():N}" })).GetProperty("id").GetGuid();

    private static async Task<Started> StartAsync(HttpClient client, Guid plantId, int quantity, string source = "SeedLot")
    {
        var body = Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now,
            plantId,
            quantity,
            source,
            supplierId = string.Equals(source, "BoughtIn", StringComparison.Ordinal) ? await SupplierAsync(client) : (Guid?)null,
            originCountry = "GB",
            containerKind = "Tray",
        }));

        return new Started(body.GetProperty("batchId").GetGuid(), body.GetProperty("containerId").GetGuid(), body.GetProperty("labelCode").GetString()!);
    }

    private static async Task<Guid> LoseAsync(HttpClient client, Started batch, int quantity, string reason)
    {
        var eventId = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(client, $"/api/containers/{batch.ContainerId}/losses", new { eventId, occurredAt = Now, batchId = batch.BatchId, quantity, reason }));
        return eventId;
    }

    private static Task<HttpStatusCode> GerminatedAsync(HttpClient client, Started batch) =>
        PostStatusAsync(client, $"/api/containers/{batch.ContainerId}/germinated", new { eventId = Guid.NewGuid(), occurredAt = Now });

    private static Task<HttpStatusCode> CorrectAsync(HttpClient client, Guid original, int? quantity = null) =>
        PostStatusAsync(client, $"/api/events/{original}/correct", new { eventId = Guid.NewGuid(), occurredAt = Now, quantity });

    private static Task<JsonElement> FiguresAsync(HttpClient owner) =>
        owner.GetFromJsonAsync<JsonElement>(Route("/api/figures"), Cancellation);

    private static async Task<JsonElement> PlantFiguresAsync(HttpClient owner) =>
        (await FiguresAsync(owner)).GetProperty("plants").EnumerateArray().Single();

    private static int Number(JsonElement figures, string name) => figures.GetProperty(name).GetInt32();

    private static double Rate(JsonElement figures, string name) => figures.GetProperty(name).GetDouble();

    [Fact]
    public async Task Survival_counts_what_was_started_and_what_was_lost()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        await LoseAsync(nursery.Staff, batch, 10, "Pest");

        var figures = await PlantFiguresAsync(nursery.Owner);

        Assert.Equal(40, Number(figures, "started"));
        Assert.Equal(10, Number(figures, "lost"));
        Assert.Equal(30, Number(figures, "alive"));
        Assert.Equal(0.75, Rate(figures, "survivalRate"), 3);
    }

    [Fact]
    public async Task Germination_is_only_reported_once_a_batch_has_been_marked_germinated()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        await LoseAsync(nursery.Staff, batch, 4, "FailedToGerminate");

        Assert.Equal(JsonValueKind.Null, (await PlantFiguresAsync(nursery.Owner)).GetProperty("germinationRate").ValueKind);

        await GerminatedAsync(nursery.Staff, batch);

        Assert.Equal(0.9, Rate(await PlantFiguresAsync(nursery.Owner), "germinationRate"), 3);
    }

    [Fact]
    public async Task Only_failing_to_germinate_lowers_germination()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        await GerminatedAsync(nursery.Staff, batch);
        await LoseAsync(nursery.Staff, batch, 8, "Frost");

        Assert.Equal(1.0, Rate(await PlantFiguresAsync(nursery.Owner), "germinationRate"), 3);
    }

    [Theory]
    [InlineData("BoughtIn")]
    [InlineData("Cuttings")]
    public async Task Plants_not_grown_from_seed_have_no_germination_figure(string source)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40, source);
        await GerminatedAsync(nursery.Staff, batch);

        Assert.Equal(JsonValueKind.Null, (await PlantFiguresAsync(nursery.Owner)).GetProperty("germinationRate").ValueKind);
    }

    [Fact]
    public async Task An_undone_loss_no_longer_counts()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        var loss = await LoseAsync(nursery.Staff, batch, 10, "Pest");

        Assert.Equal(HttpStatusCode.Created, await CorrectAsync(nursery.Staff, loss));

        var figures = await FiguresAsync(nursery.Owner);
        Assert.Equal(0, Number(figures.GetProperty("plants")[0], "lost"));
        Assert.Equal(0, figures.GetProperty("losses").GetArrayLength());
    }

    [Fact]
    public async Task A_corrected_loss_counts_as_the_replacement_with_its_reason()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        var loss = await LoseAsync(nursery.Staff, batch, 10, "Pest");

        Assert.Equal(HttpStatusCode.Created, await CorrectAsync(nursery.Staff, loss, 3));

        var figures = await FiguresAsync(nursery.Owner);
        Assert.Equal(3, Number(figures.GetProperty("plants")[0], "lost"));
        var reason = figures.GetProperty("losses").EnumerateArray().Single();
        Assert.Equal("Pest", reason.GetProperty("reason").GetString());
        Assert.Equal(3, Number(reason, "quantity"));
    }

    [Fact]
    public async Task A_corrected_starting_quantity_counts_as_the_replacement()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        await StartAsync(nursery.Staff, plant, 40);
        var recent = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/events/recent"), Cancellation);

        Assert.Equal(HttpStatusCode.Created, await CorrectAsync(nursery.Staff, recent[0].GetProperty("id").GetGuid(), 25));

        Assert.Equal(25, Number(await PlantFiguresAsync(nursery.Owner), "started"));
    }

    [Fact]
    public async Task Stock_counts_are_reported_apart_from_losses()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        await LoseAsync(nursery.Staff, batch, 10, "Pest");
        await PostStatusAsync(nursery.Staff, $"/api/containers/{batch.ContainerId}/count", new { eventId = Guid.NewGuid(), occurredAt = Now, batchId = batch.BatchId, counted = 28 });

        var figures = await PlantFiguresAsync(nursery.Owner);

        Assert.Equal(10, Number(figures, "lost"));
        Assert.Equal(-2, Number(figures, "adjusted"));
        Assert.Equal(28, Number(figures, "alive"));
        Assert.Equal(0.70, Rate(figures, "survivalRate"), 3);
    }

    [Fact]
    public async Task Potting_on_does_not_change_the_figures()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        await PostStatusAsync(nursery.Staff, $"/api/containers/{batch.ContainerId}/transfer", new { eventId = Guid.NewGuid(), occurredAt = Now, type = "PottedOn", batchId = batch.BatchId, quantity = 15, containerKind = "PotGroup" });

        var figures = await PlantFiguresAsync(nursery.Owner);

        Assert.Equal(40, Number(figures, "started"));
        Assert.Equal(0, Number(figures, "lost"));
        Assert.Equal(40, Number(figures, "alive"));
    }

    [Fact]
    public async Task Each_plant_has_its_own_figures_and_losses_are_totalled_by_reason()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var aster = await AddPlantAsync(nursery.Owner, "Aster");
        var salvia = await AddPlantAsync(nursery.Owner, "Salvia");
        var asters = await StartAsync(nursery.Staff, aster, 10);
        var salvias = await StartAsync(nursery.Staff, salvia, 20);
        await LoseAsync(nursery.Staff, asters, 1, "Pest");
        await LoseAsync(nursery.Staff, salvias, 2, "Pest");
        await LoseAsync(nursery.Staff, salvias, 5, "Frost");

        var figures = await FiguresAsync(nursery.Owner);

        Assert.Equal(2, figures.GetProperty("plants").GetArrayLength());
        Assert.Equal("Aster", figures.GetProperty("plants")[0].GetProperty("commonName").GetString());
        Assert.Equal("Frost", figures.GetProperty("losses")[0].GetProperty("reason").GetString());
        Assert.Equal(5, Number(figures.GetProperty("losses")[0], "quantity"));
        Assert.Equal(3, Number(figures.GetProperty("losses")[1], "quantity"));
    }

    [Fact]
    public async Task Figures_are_for_the_owner()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var stranger = Client(nursery.App);

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/figures"));
        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(stranger, "/api/figures"));
    }

    [Fact]
    public async Task Survival_is_broken_down_by_supplier_place_and_month_started()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        await LoseAsync(nursery.Staff, batch, 10, "Pest");

        var figures = await FiguresAsync(nursery.Owner);

        var supplier = figures.GetProperty("bySupplier").EnumerateArray().Single();
        Assert.Equal("Own seed and cuttings", supplier.GetProperty("name").GetString());
        Assert.Equal(0.75, Rate(supplier, "survivalRate"), 3);
        Assert.Equal("No place recorded", figures.GetProperty("byPlace").EnumerateArray().Single().GetProperty("name").GetString());
        Assert.Equal(Now.ToLocalTime().ToString("yyyy-MM", System.Globalization.CultureInfo.InvariantCulture), figures.GetProperty("bySeason").EnumerateArray().Single().GetProperty("name").GetString());
    }

    [Fact]
    public async Task Counting_a_new_tray_first_does_not_make_it_the_start_of_the_batch()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var sown = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now.AddDays(-20),
            plantId = plant,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "About",
            sownAmount = 150m,
        }));
        var batch = sown.GetProperty("batchId").GetGuid();
        var seedTray = sown.GetProperty("containerId").GetGuid();
        var moved = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{seedTray}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now.AddDays(-5),
            type = "PrickedOut",
            batchId = batch,
            quantity = 30,
            containerKind = "Tray",
            keepUncounted = true,
        }));

        // The new tray is counted before anyone counts the seed tray: two fewer than were pricked out.
        await CountAsync(nursery.Staff, moved.GetProperty("containerId").GetGuid(), batch, 28, Now.AddDays(-3));
        await CountAsync(nursery.Staff, seedTray, batch, 100, Now.AddDays(-1));

        var figures = await PlantFiguresAsync(nursery.Owner);
        Assert.Equal((130, -2, 128), (Number(figures, "started"), Number(figures, "adjusted"), Number(figures, "alive")));
    }

    [Fact]
    public async Task A_starting_quantity_put_right_later_still_counts_in_the_month_it_started()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var started = Now.AddDays(-45);
        var sowing = Guid.NewGuid();
        await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = sowing,
            occurredAt = started,
            plantId = plant,
            quantity = 40,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        });
        Assert.Equal(HttpStatusCode.Created, await CorrectAsync(nursery.Staff, sowing, 25));

        var season = (await FiguresAsync(nursery.Owner)).GetProperty("bySeason").EnumerateArray().Single();
        Assert.Equal(started.ToLocalTime().ToString("yyyy-MM", System.Globalization.CultureInfo.InvariantCulture), season.GetProperty("name").GetString());
        Assert.Equal(25, Number(season, "started"));
    }

    private static async Task CountAsync(HttpClient client, Guid tray, Guid batch, int counted, DateTimeOffset at) =>
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(client, $"/api/containers/{tray}/count", new { eventId = Guid.NewGuid(), occurredAt = at, batchId = batch, counted }));

    [Fact]
    public async Task A_batch_whose_start_day_was_put_right_counts_in_the_year_it_really_started()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 40);
        var lastYear = new DateTimeOffset(Now.Year - 1, 6, 1, 12, 0, 0, TimeSpan.Zero);
        var details = new { plantId = plant, source = "SeedLot", originCountry = "GB", startedAt = lastYear };

        // Put back a year by mistake, then put right again.
        using var mistake = await nursery.Staff.PutAsJsonAsync(Route($"/api/batches/{batch.BatchId}"), details, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, mistake.StatusCode);
        Assert.Equal((0, 1), (await PlantsStartedAsync(nursery.Owner, "ThisYear"), await PlantsStartedAsync(nursery.Owner, "LastYear")));

        using var corrected = await nursery.Staff.PutAsJsonAsync(Route($"/api/batches/{batch.BatchId}"), details with { startedAt = Now.AddMinutes(-1) }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, corrected.StatusCode);
        Assert.Equal((1, 0), (await PlantsStartedAsync(nursery.Owner, "ThisYear"), await PlantsStartedAsync(nursery.Owner, "LastYear")));

        var waiting = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/costs/missing"), Cancellation);
        Assert.Equal(Now.Year, waiting.EnumerateArray().Single().GetProperty("startedAt").GetDateTimeOffset().Year);
    }

    private static async Task<int> PlantsStartedAsync(HttpClient owner, string started) =>
        (await owner.GetFromJsonAsync<JsonElement>(Route($"/api/figures/money?started={started}"), Cancellation)).GetProperty("plants").GetArrayLength();

    private static async Task<Guid> AddPlaceAsync(HttpClient owner, string name, string kind, Guid? parentId = null) =>
        Json(await PostForTextAsync(owner, "/api/locations", new { name, kind, parentId })).GetProperty("id").GetGuid();

    private static Dictionary<string, (int Started, int Lost, double? Survival)> ByPlaceMap(JsonElement figures) =>
        figures.GetProperty("byPlace").EnumerateArray().ToDictionary(
            row => row.GetProperty("name").GetString()!,
            row => (row.GetProperty("started").GetInt32(), row.GetProperty("lost").GetInt32(),
                row.GetProperty("survivalRate").ValueKind == JsonValueKind.Null ? (double?)null : row.GetProperty("survivalRate").GetDouble()),
            StringComparer.Ordinal);

    private static async Task<Started> StartAtAsync(HttpClient client, Guid plantId, int quantity, DateTimeOffset at, Guid? locationId = null)
    {
        var body = Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = at,
            plantId,
            quantity,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            locationId,
        }));
        return new Started(body.GetProperty("batchId").GetGuid(), body.GetProperty("containerId").GetGuid(), body.GetProperty("labelCode").GetString()!);
    }

    [Fact]
    public async Task Survival_by_place_follows_where_trays_stood_at_the_time_and_tracks_transfers_and_moves()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddPlaceAsync(nursery.Owner, "Nursery", "Site");
        var house = await AddPlaceAsync(nursery.Owner, "Prop house", "Greenhouse", site);
        var benchA = await AddPlaceAsync(nursery.Owner, "Bench A", "Bench", house);
        var benchB = await AddPlaceAsync(nursery.Owner, "Bench B", "Bench", house);
        var tunnel = await AddPlaceAsync(nursery.Owner, "Tunnel", "Polytunnel", site);
        var plant = await AddPlantAsync(nursery.Owner);

        // Sow 100 in Prop house (Bench A), prick out 60 into Tunnel, lose 45 in Tunnel.
        var sown = await StartAtAsync(nursery.Staff, plant, 100, Now.AddDays(-9), benchA);
        var moved = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{sown.ContainerId}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now.AddDays(-5),
            type = "PrickedOut",
            batchId = sown.BatchId,
            quantity = 60,
            containerKind = "Tray",
            locationId = tunnel,
        }));
        var tunnelTray = moved.GetProperty("containerId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tunnelTray}/losses", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-3), batchId = sown.BatchId, quantity = 45, reason = "Pest" }));

        var beforeMove = ByPlaceMap(await FiguresAsync(nursery.Owner));
        Assert.Equal((100, 0, 1.0), beforeMove["Prop house"]);
        Assert.Equal((60, 45, 0.25), beforeMove["Tunnel"]);

        // Moving within Prop house (Bench A -> Bench B) does not double-count arrivals; moving to Tunnel adds 40.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{sown.ContainerId}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-2), locationId = benchB }));
        Assert.Equal(100, ByPlaceMap(await FiguresAsync(nursery.Owner))["Prop house"].Started);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{sown.ContainerId}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-1), locationId = tunnel }));
        var afterMove = ByPlaceMap(await FiguresAsync(nursery.Owner));
        Assert.Equal((100, 0, 1.0), afterMove["Prop house"]);
        Assert.Equal((100, 45, 0.55), afterMove["Tunnel"]);

        // A second tray loses 40 to frost in Prop house, then moves to Tunnel: frost stays on Prop house.
        var frost = await StartAtAsync(nursery.Staff, plant, 100, Now.AddDays(-9), house);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{frost.ContainerId}/losses", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-8), batchId = frost.BatchId, quantity = 40, reason = "Frost" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{frost.ContainerId}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddHours(-1), locationId = tunnel }));

        var finalMap = ByPlaceMap(await FiguresAsync(nursery.Owner));
        Assert.Equal((200, 40, 0.8), finalMap["Prop house"]);
        Assert.Equal((160, 45), (finalMap["Tunnel"].Started, finalMap["Tunnel"].Lost));
        Assert.Equal(115.0 / 160.0, finalMap["Tunnel"].Survival!.Value, 4);
    }

    [Fact]
    public async Task Figures_separates_sold_and_growing_now_while_keeping_alive()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner);
        var batch = await StartAsync(nursery.Staff, plant, 100);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{batch.ContainerId}/sold", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now,
            batchId = batch.BatchId,
            quantity = 80,
            priceEach = 2.00m,
        }));

        var figures = await PlantFiguresAsync(nursery.Owner);
        Assert.Equal(100, Number(figures, "alive"));
        Assert.Equal(80, Number(figures, "sold"));
        Assert.Equal(20, Number(figures, "growingNow"));
    }

    [Fact]
    public async Task Survival_lowers_when_a_count_finds_fewer_and_never_goes_negative_when_a_count_finds_more()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        // Case (a): sow 100, count 10 -> 10% survival, -90 adjusted kept separately.
        var plantA = await AddPlantAsync(nursery.Owner, "Foxglove");
        var batchA = await StartAsync(nursery.Staff, plantA, 100);
        await CountAsync(nursery.Staff, batchA.ContainerId, batchA.BatchId, 10, Now);

        // Case (b): sow about 60, rough count 30, prick out 50 with none left, lose 45 -> 10% (5 of 50), not -50%.
        var plantB = await AddPlantAsync(nursery.Owner, "Cosmos");
        var sown = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now.AddDays(-10),
            plantId = plantB,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "About",
            sownAmount = 60m,
        }));
        var batchB = sown.GetProperty("batchId").GetGuid();
        var trayB = sown.GetProperty("containerId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{trayB}/germinated", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now.AddDays(-7),
            countEventId = Guid.NewGuid(),
            batchId = batchB,
            counted = 30,
            rough = true,
        }));
        var pricked = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{trayB}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now.AddDays(-4),
            type = "PrickedOut",
            batchId = batchB,
            quantity = 50,
            containerKind = "Tray",
            leftInTray = 0,
            countEventId = Guid.NewGuid(),
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{pricked.GetProperty("containerId").GetGuid()}/losses", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now.AddDays(-1),
            batchId = batchB,
            quantity = 45,
            reason = "Pest",
        }));

        var plants = (await FiguresAsync(nursery.Owner)).GetProperty("plants").EnumerateArray().ToDictionary(p => p.GetProperty("plantId").GetGuid());
        Assert.Equal((100, 0, -90, 10), (Number(plants[plantA], "started"), Number(plants[plantA], "lost"), Number(plants[plantA], "adjusted"), Number(plants[plantA], "alive")));
        Assert.Equal(0.10, Rate(plants[plantA], "survivalRate"), 3);

        Assert.Equal((30, 45, 20, 5), (Number(plants[plantB], "started"), Number(plants[plantB], "lost"), Number(plants[plantB], "adjusted"), Number(plants[plantB], "alive")));
        Assert.Equal(0.10, Rate(plants[plantB], "survivalRate"), 3);
    }

    [Fact]
    public async Task Survival_by_month_started_uses_local_time_around_midnight_in_summer_time()
    {
        var london = TimeZoneInfo.FindSystemTimeZoneById("Europe/London");
        var clock = new TestClock(localTimeZone: london);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);

        var supplier = await SupplierAsync(nursery.Owner);
        var purchase = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = "2026-07-01",
            reference = "JULY-1",
            lines = new object[] { new { description = "Plugs", quantity = 77, netCost = 10m, vat = 2m, kind = "Plants" } },
        })).GetProperty("id").GetGuid();
        var lineId = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchase}"), Cancellation))
            .GetProperty("lines")[0].GetProperty("id").GetGuid();

        var boughtPlant = await AddPlantAsync(nursery.Owner, "Salvia");
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            plantId = boughtPlant,
            quantity = 77,
            source = "BoughtIn",
            supplierId = supplier,
            purchaseLineId = lineId,
            originCountry = "GB",
            containerKind = "Tray",
        }));

        // Direct sowing at 00:30 BST on 1 July 2026 (2026-06-30 23:30 UTC).
        var sownPlant = await AddPlantAsync(nursery.Owner, "Verbena");
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = new DateTimeOffset(2026, 6, 30, 23, 30, 0, TimeSpan.Zero),
            plantId = sownPlant,
            quantity = 23,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));

        var season = Assert.Single((await FiguresAsync(nursery.Owner)).GetProperty("bySeason").EnumerateArray());
        Assert.Equal("2026-07", season.GetProperty("name").GetString());
        Assert.Equal(100, Number(season, "started"));
    }

    [Fact]
    public async Task Place_figures_keep_signed_running_stock_so_empty_or_oversold_trays_never_invent_arrivals()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddPlaceAsync(nursery.Owner, "Nursery", "Site");
        var houseA = await AddPlaceAsync(nursery.Owner, "MixGH", "Greenhouse", site);
        var tunnelA = await AddPlaceAsync(nursery.Owner, "MixTN", "Polytunnel", site);
        var houseB = await AddPlaceAsync(nursery.Owner, "OldGH", "Greenhouse", site);
        var tunnelB = await AddPlaceAsync(nursery.Owner, "OldTN", "Polytunnel", site);

        // Case 1: Sow 100 in MixGH, lose all at -1h, late sale of 60 at -2h, move empty tray to MixTN -> MixTN shows none.
        var batchA = await StartAtAsync(nursery.Staff, await AddPlantAsync(nursery.Owner, "Verbena"), 100, Now.AddHours(-6), houseA);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{batchA.ContainerId}/losses", new { eventId = Guid.NewGuid(), occurredAt = Now.AddHours(-1), batchId = batchA.BatchId, quantity = 100, reason = "Pest", all = true }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{batchA.ContainerId}/sold", new { eventId = Guid.NewGuid(), occurredAt = Now.AddHours(-2), batchId = batchA.BatchId, quantity = 60, priceEach = 2.00m }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{batchA.ContainerId}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddMinutes(-10), locationId = tunnelA }));

        // Case 2: Legacy pre-COR-05 over-sale (-140 from 100 -> -40), later count of 30 (+70 line), then move -> 30 arrived, not 70.
        var batchB = await StartAtAsync(nursery.Staff, await AddPlantAsync(nursery.Owner, "Salvia"), 100, Now.AddDays(-5), houseB);
        await InsertLegacySaleAsync(nursery, batchB.ContainerId, batchB.BatchId, -140, Now.AddDays(-4));
        await CountAsync(nursery.Staff, batchB.ContainerId, batchB.BatchId, 30, Now.AddDays(-3));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{batchB.ContainerId}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-1), locationId = tunnelB }));

        var byPlace = ByPlaceMap(await FiguresAsync(nursery.Owner));
        Assert.False(byPlace.ContainsKey("MixTN"));
        Assert.Equal(30, byPlace["OldTN"].Started);
    }

    private static async Task InsertLegacySaleAsync(TwoPersonNursery nursery, Guid containerId, Guid batchId, int change, DateTimeOffset at)
    {
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var overSale = new Event { Id = Guid.NewGuid(), Type = EventType.Sold, OccurredAt = at, RecordedBy = nursery.StaffId, ContainerId = containerId, Payload = """{"sale":"tray","priceEach":2.00,"vatRate":0}""" };
        overSale.Lines.Add(new EventLine { ContainerId = containerId, BatchId = batchId, QuantityChange = change });
        db.Events.Add(overSale);
        await db.SaveChangesAsync(Cancellation);
    }

    [Fact]
    public async Task Place_figures_count_returning_plants_once_for_whole_trays_and_transfers()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddPlaceAsync(nursery.Owner, "Nursery", "Site");

        // Whole tray round-trip: Sow 100 in A -> move to B -> move back to A -> lose 40 in A.
        var (placeA, placeB) = (await AddPlaceAsync(nursery.Owner, "RoundA", "Greenhouse", site), await AddPlaceAsync(nursery.Owner, "RoundB", "Polytunnel", site));
        var b1 = await StartAtAsync(nursery.Staff, await AddPlantAsync(nursery.Owner, "Nepeta"), 100, Now.AddDays(-5), placeA);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{b1.ContainerId}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-4), locationId = placeB }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{b1.ContainerId}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-3), locationId = placeA }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{b1.ContainerId}/losses", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-1), batchId = b1.BatchId, quantity = 40, reason = "Frost" }));

        // Prick out into another place, then move back (and pot on back) to the starting place.
        var (placeC, placeD) = (await AddPlaceAsync(nursery.Owner, "SplitC", "Greenhouse", site), await AddPlaceAsync(nursery.Owner, "SplitD", "Polytunnel", site));
        var b2 = await StartAtAsync(nursery.Staff, await AddPlantAsync(nursery.Owner, "Geum"), 100, Now.AddDays(-6), placeC);
        var childTray = await TransferToPlaceAsync(nursery.Staff, b2.ContainerId, b2.BatchId, 60, "PrickedOut", "Tray", placeD, Now.AddDays(-5));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{childTray}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-4), locationId = placeC }));
        await TransferToPlaceAsync(nursery.Staff, childTray, b2.BatchId, 20, "PottedOn", "PotGroup", placeC, Now.AddDays(-3));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{childTray}/losses", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-1), batchId = b2.BatchId, quantity = 30, reason = "Pest" }));

        // Partial arrival in F (60 of 100), move F -> G -> F stays at 60 (never flatters F), then other 40 arrive -> 100.
        var (placeE, placeF, placeG) = (await AddPlaceAsync(nursery.Owner, "PartE", "Greenhouse", site), await AddPlaceAsync(nursery.Owner, "PartF", "Polytunnel", site), await AddPlaceAsync(nursery.Owner, "PartG", "ColdFrame", site));
        var b3 = await StartAtAsync(nursery.Staff, await AddPlantAsync(nursery.Owner, "Aster"), 100, Now.AddDays(-7), placeE);
        var partial = await TransferToPlaceAsync(nursery.Staff, b3.ContainerId, b3.BatchId, 60, "PrickedOut", "Tray", placeF, Now.AddDays(-6));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{partial}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-5), locationId = placeG }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{partial}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-4), locationId = placeF }));

        var mid = ByPlaceMap(await FiguresAsync(nursery.Owner));
        Assert.Equal((100, 40, 0.6), mid["RoundA"]);
        Assert.Equal((100, 0, 1.0), mid["RoundB"]);
        Assert.Equal((100, 30, 0.7), mid["SplitC"]);
        Assert.Equal((60, 0, 1.0), mid["SplitD"]);
        Assert.Equal((60, 0, 1.0), mid["PartF"]);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{b3.ContainerId}/move", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-1), locationId = placeF }));
        Assert.Equal((100, 0, 1.0), ByPlaceMap(await FiguresAsync(nursery.Owner))["PartF"]);
    }

    private static async Task<Guid> TransferToPlaceAsync(HttpClient client, Guid sourceId, Guid batchId, int quantity, string type, string kind, Guid locationId, DateTimeOffset at) =>
        Json(await PostForTextAsync(client, $"/api/containers/{sourceId}/transfer", new { eventId = Guid.NewGuid(), occurredAt = at, type, batchId, quantity, containerKind = kind, locationId })).GetProperty("containerId").GetGuid();

    [Fact]
    public async Task Group_figures_for_supplier_place_and_month_report_count_adjustments()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddPlaceAsync(nursery.Owner, "Nursery", "Site");
        var house = await AddPlaceAsync(nursery.Owner, "AdjHouse", "Greenhouse", site);
        var supplier = await SupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Dahlia");
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = Now.AddDays(-5),
            plantId = plant,
            quantity = 100,
            source = "SeedLot",
            supplierId = supplier,
            originCountry = "GB",
            containerKind = "Tray",
            locationId = house,
        }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var containerId = started.GetProperty("containerId").GetGuid();
        await CountAsync(nursery.Staff, containerId, batchId, 10, Now.AddDays(-1));

        var figures = await FiguresAsync(nursery.Owner);
        foreach (var section in new[] { "bySupplier", "byPlace", "bySeason" })
        {
            var row = Assert.Single(figures.GetProperty(section).EnumerateArray());
            Assert.Equal(100, Number(row, "started"));
            Assert.Equal(0, Number(row, "lost"));
            Assert.Equal(-90, Number(row, "adjusted"));
            Assert.Equal(0.10, Rate(row, "survivalRate"), 3);
        }
    }

    [Fact]
    public async Task Place_figures_orders_same_instant_move_and_transfer_consistently()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddPlaceAsync(nursery.Owner, "Nursery", "Site");
        var house = await AddPlaceAsync(nursery.Owner, "SameInstantGH", "Greenhouse", site);
        var tunnel = await AddPlaceAsync(nursery.Owner, "SameInstantTN", "Polytunnel", site);
        var plant = await AddPlantAsync(nursery.Owner, "Lupin");
        var sown = await StartAtAsync(nursery.Staff, plant, 100, Now.AddDays(-5), house);

        // Move recorded first, prick-out recorded second, both carrying the exact same OccurredAt instant.
        var instant = Now.AddDays(-2);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{sown.ContainerId}/move", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = instant,
            locationId = tunnel,
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{sown.ContainerId}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = instant,
            type = "PrickedOut",
            batchId = sown.BatchId,
            quantity = 40,
            containerKind = "Tray",
            locationId = tunnel,
        }));

        var byPlace = ByPlaceMap(await FiguresAsync(nursery.Owner));
        Assert.Equal((100, 0, 1.0), byPlace["SameInstantGH"]);
        Assert.Equal((100, 0, 1.0), byPlace["SameInstantTN"]);
    }

    [Fact]
    public async Task Same_instant_move_and_corrected_sowing_agree_across_live_place_placements_history_and_figures()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddPlaceAsync(nursery.Owner, "Nursery", "Site");
        var placeA = await AddPlaceAsync(nursery.Owner, "OrderA", "Greenhouse", site);
        var placeB = await AddPlaceAsync(nursery.Owner, "OrderB", "Polytunnel", site);
        var placeC = await AddPlaceAsync(nursery.Owner, "OrderC", "ColdFrame", site);
        var plant = await AddPlantAsync(nursery.Owner, "Salvia");

        var t = Now.AddDays(-3);
        var sowEventId = Guid.NewGuid();
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = sowEventId,
            occurredAt = t,
            plantId = plant,
            quantity = 100,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            locationId = placeA,
        }));
        var (batchId, containerId, labelCode) = (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid(), started.GetProperty("labelCode").GetString()!);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{containerId}/move", new { eventId = Guid.NewGuid(), occurredAt = t, locationId = placeB }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/events/{sowEventId}/correct", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-2), locationId = placeC }));

        var live = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{labelCode}"), Cancellation);
        Assert.Equal(placeB, live.GetProperty("locationId").GetGuid());

        var prodRow = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/production"), Cancellation)).EnumerateArray()
            .Single(row => row.GetProperty("containerId").GetGuid() == containerId);
        Assert.Equal(placeB, prodRow.GetProperty("locationId").GetGuid());

        var history = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{containerId}/history"), Cancellation)).EnumerateArray().ToList();
        Assert.Equal(["Moved", "Sown"], history.Select(entry => entry.GetProperty("type").GetString()), StringComparer.Ordinal);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{containerId}/losses", new { eventId = Guid.NewGuid(), occurredAt = Now.AddDays(-1), batchId, quantity = 40, reason = "Frost" }));
        var byPlace = ByPlaceMap(await FiguresAsync(nursery.Owner));
        Assert.Equal((100, 40, 0.6), byPlace["OrderB"]);
        Assert.Equal((100, 0, 1.0), byPlace["OrderC"]);

        // Same-instant move followed in server record time by a loss still orders Moved newest in history.
        var t2 = Now.AddHours(-2);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{containerId}/move", new { eventId = Guid.NewGuid(), occurredAt = t2, locationId = placeA }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{containerId}/losses", new { eventId = Guid.NewGuid(), occurredAt = t2, batchId, quantity = 5, reason = "Pest" }));
        var historyAfter = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{containerId}/history"), Cancellation)).EnumerateArray().ToList();
        Assert.Equal("Moved", historyAfter[0].GetProperty("type").GetString());
        Assert.Equal("Lost", historyAfter[1].GetProperty("type").GetString());
    }
}
