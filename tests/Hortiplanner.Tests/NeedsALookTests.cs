using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>"Needs a look" for everyone: each person their own list, worked out afresh, in a fixed order.</summary>
public sealed class NeedsALookTests(PostgresFixture database)
{
    private static readonly DateOnly Today = DateOnly.FromDateTime(DateTime.Now);

    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<List<JsonElement>> AlertsAsync(HttpClient client) =>
        [.. (await client.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray()];

    private static List<string> Kinds(List<JsonElement> alerts) => [.. alerts.Select(alert => alert.GetProperty("kind").GetString()!)];

    private static async Task ReportBackupsAsync(TwoPersonNursery nursery, TimeSpan age, DateTimeOffset? now = null)
    {
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var status = await db.BackupStatus.FindAsync([1], Cancellation);

        if (status is null)
        {
            status = new BackupStatus();
            db.BackupStatus.Add(status);
        }

        var reference = now ?? DateTimeOffset.UtcNow;
        status.LastDumpAt = reference - age;
        status.LastTransferAt = reference - age;
        await db.SaveChangesAsync(Cancellation);
    }

    [Fact]
    public async Task Jobs_due_appear_for_everyone_with_how_many_and_go_once_ticked_off()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        Assert.Empty(await AlertsAsync(nursery.Staff));

        var created = Json(await PostForTextAsync(nursery.Owner, "/api/jobs", new { title = "Water house 1", everyDays = 7, firstDue = Today }));
        await PostForTextAsync(nursery.Owner, "/api/jobs", new { title = "Feed the tunnel", everyDays = 14, firstDue = Today.AddDays(-1) });

        var due = Assert.Single(await AlertsAsync(nursery.Staff));
        Assert.Equal("JobsDue", due.GetProperty("kind").GetString());
        Assert.Equal(2, due.GetProperty("count").GetInt32());
        Assert.Equal("2 jobs are due", due.GetProperty("title").GetString());
        Assert.Equal("record", due.GetProperty("where").GetString());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/jobs/{created.GetProperty("id").GetGuid()}/done", new { }));
        var one = Assert.Single(await AlertsAsync(nursery.Staff));
        Assert.Equal("1 job is due", one.GetProperty("title").GetString());
    }

    /// <summary>An invoice due today, with no days to pay, which is overdue once the clock moves on.</summary>
    private static async Task InvoiceDueTodayAsync(TwoPersonNursery nursery)
    {
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop", address = "1 High Street", email = "", phone = "", vatNumber = "" });
        using var issued = await PostAsync(nursery.Owner, "/api/invoices", new { customerId = customer, notes = "", lines = new[] { new { description = "Lavender 2L", quantity = 1, unitPrice = 5m, vatRate = 0m } } });
        Assert.Equal(HttpStatusCode.Created, issued.StatusCode);
    }

    /// <summary>Seedlings up for over three weeks that nobody has counted, and a tray ready for over four weeks.</summary>
    private static async Task TraysAsync(TwoPersonNursery nursery)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Primula", xylellaHost = false, protectedVariety = false });
        var sown = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-40), plantId = plant, quantity = 0, source = "SeedLot", originCountry = "GB", containerKind = "Tray", sownAs = "About", sownAmount = 200 }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{sown.GetProperty("containerId").GetGuid()}/germinated", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-22) }));

        var counted = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-40), plantId = plant, quantity = 20, source = "SeedLot", originCountry = "GB", containerKind = "Tray" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{counted.GetProperty("containerId").GetGuid()}/ready", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-30) }));
    }

    [Fact]
    public async Task Checking_one_house_does_not_hide_unchecked_trays_elsewhere_even_with_a_hold()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Thyme" });
        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Farm", kind = "Site" });
        async Task<Guid> StartAsync(string name)
        {
            var locationId = await AddAsync(nursery.Owner, "/api/locations", new { name, kind = "Greenhouse", parentId = site });
            return Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
            {
                eventId = Guid.NewGuid(),
                occurredAt = clock.GetUtcNow(),
                locationId,
                plantId = plant,
                quantity = 10,
                source = "SeedLot",
                originCountry = "GB",
                containerKind = "Tray",
            })).GetProperty("containerId").GetGuid();
        }

        var first = await StartAsync("Glasshouse");
        var second = await StartAsync("Propagation house");
        // Advance past the 14-day routine check window so unchecked trays become due (J-08).
        clock.Advance(TimeSpan.FromDays(15));
        async Task CheckAsync(Guid id, string outcome) =>
            Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{id}/plant-health",
                new { eventId = Guid.NewGuid(), outcome, findings = "Routine check" }));
        await CheckAsync(first, "Clear");
        var due = (await AlertsAsync(nursery.Owner)).Single(a => string.Equals(a.GetProperty("kind").GetString(), "CropHealthCheckDue", StringComparison.Ordinal));
        Assert.Equal(1, due.GetProperty("count").GetInt32());
        Assert.Contains("Propagation house", due.GetProperty("why").GetString(), StringComparison.Ordinal);
        await CheckAsync(first, "Suspected");
        var alerts = Kinds(await AlertsAsync(nursery.Owner));
        Assert.Contains("PlantHealthHold", alerts, StringComparer.Ordinal);
        Assert.Contains("CropHealthCheckDue", alerts, StringComparer.Ordinal);
        var report = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var holdsCheck = report.GetProperty("checks").EnumerateArray().Single(c => string.Equals(c.GetProperty("key").GetString(), "plant-health-holds", StringComparison.Ordinal));
        Assert.Equal("Fail", holdsCheck.GetProperty("status").GetString());
        Assert.Equal(1, holdsCheck.GetProperty("count").GetInt32());
        var check = report.GetProperty("checks").EnumerateArray().Single(c => string.Equals(c.GetProperty("key").GetString(), "health-examinations", StringComparison.Ordinal));
        Assert.Equal("Warn", check.GetProperty("status").GetString());
        Assert.Equal(1, check.GetProperty("count").GetInt32());
        Assert.Contains("Propagation house", check.GetProperty("items").GetRawText(), StringComparison.Ordinal);
        await CheckAsync(second, "MinorProblem");
        Assert.DoesNotContain("CropHealthCheckDue", Kinds(await AlertsAsync(nursery.Owner)), StringComparer.Ordinal);
        clock.Advance(TimeSpan.FromDays(15));
        Assert.Contains("CropHealthCheckDue", Kinds(await AlertsAsync(nursery.Owner)), StringComparer.Ordinal);
    }

    [Theory]
    [InlineData("Tunnel, Bay 1", "Tunnel › Bay 1")]
    [InlineData("Tunnel, Bay 1|Tunnel, Bay 1|Shed", "Tunnel › Bay 1, Shed")]
    [InlineData("A|B|C|D", "A, B, C and 1 more place")]
    [InlineData("A|B|C|D|E", "A, B, C and 2 more places")]
    public void Places_due_a_check_are_named_as_paths_and_the_rest_are_counted(string names, string words) =>
        Assert.Equal(words, PlantHealth.PlacesInWords(names.Split('|')));

    [Fact]
    public async Task The_owner_gets_every_kind_in_order_and_staff_get_only_theirs()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", hasLogo = false, vatRegistered = false, paymentTermsDays = 0, authorisationRenewsOn = Today.AddDays(-1), setsRenewal = true }, Cancellation);
        settings.EnsureSuccessStatusCode();
        await ReportBackupsAsync(nursery, TimeSpan.FromHours(5));
        await PostForTextAsync(nursery.Owner, "/api/jobs", new { title = "Spray roses", everyDays = 14, firstDue = Today.AddDays(-5) });
        await InvoiceDueTodayAsync(nursery);
        await TraysAsync(nursery);
        clock.Advance(TimeSpan.FromDays(2));

        Assert.Equal(
            ["BackupsStopped", "OperatorRegistrationMissing", "Authorisation", "CropHealthCheckDue", "InvoicesOverdue", "JobsLate", "JobsDue", "NotCountedLong", "ReadyTooLong", "BatchProvenanceGap", "BotanicalNamesMissing", "BatchesNoCost"],
            Kinds(await AlertsAsync(nursery.Owner)));
        Assert.Equal(["JobsDue", "NotCountedLong"], Kinds(await AlertsAsync(nursery.Staff)));
    }

    [Fact]
    public async Task Batches_with_no_cost_are_raised_for_the_owner_after_a_week_until_each_is_answered()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ReportBackupsAsync(nursery, TimeSpan.Zero);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Primula", xylellaHost = false, protectedVariety = false });
        async Task<Guid> StartAsync() =>
            Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow(), plantId = plant, quantity = 20, source = "SeedLot", originCountry = "GB", containerKind = "Tray" })).GetProperty("batchId").GetGuid();
        var first = await StartAsync();
        var second = await StartAsync();
        await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow(), plantId = plant, quantity = 5, source = "Cuttings", originCountry = "GB", containerKind = "Tray" });

        // Given a week, in case the cost is on its way.
        clock.Advance(TimeSpan.FromDays(6));
        Assert.DoesNotContain("BatchesNoCost", Kinds(await AlertsAsync(nursery.Owner)), StringComparer.Ordinal);

        clock.Advance(TimeSpan.FromDays(2));
        await ReportBackupsAsync(nursery, TimeSpan.Zero);
        var noCost = Assert.Single(await AlertsAsync(nursery.Owner), alert => string.Equals(alert.GetProperty("kind").GetString(), "BatchesNoCost", StringComparison.Ordinal));
        Assert.Equal("2 batches have no cost yet", noCost.GetProperty("title").GetString());
        Assert.Equal("costs", noCost.GetProperty("where").GetString());
        Assert.DoesNotContain("BatchesNoCost", Kinds(await AlertsAsync(nursery.Staff)), StringComparer.Ordinal);

        await PostForTextAsync(nursery.Staff, $"/api/batches/{first}/costs", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow(), kind = "Material", answer = "Amount", amount = 2.99m });
        Assert.Equal("1 batch has no cost yet", Assert.Single(await AlertsAsync(nursery.Owner), alert => string.Equals(alert.GetProperty("kind").GetString(), "BatchesNoCost", StringComparison.Ordinal)).GetProperty("title").GetString());

        using (var off = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Costs"), new { on = false }, Cancellation))
        {
            off.EnsureSuccessStatusCode();
        }

        Assert.DoesNotContain("BatchesNoCost", Kinds(await AlertsAsync(nursery.Owner)), StringComparer.Ordinal);

        using (var on = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Costs"), new { on = true }, Cancellation))
        {
            on.EnsureSuccessStatusCode();
        }

        await PostForTextAsync(nursery.Owner, "/api/costs/not-known", new { batchIds = new[] { second } });
        Assert.DoesNotContain("BatchesNoCost", Kinds(await AlertsAsync(nursery.Owner)), StringComparer.Ordinal);
    }

    [Fact]
    public async Task Stopped_backups_are_a_problem_until_they_report_again()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await ReportBackupsAsync(nursery, TimeSpan.FromHours(5));

        var backups = Assert.Single(await AlertsAsync(nursery.Owner));
        Assert.Equal("BackupsStopped", backups.GetProperty("kind").GetString());
        Assert.Equal("Problem", backups.GetProperty("level").GetString());
        Assert.Equal("data", backups.GetProperty("where").GetString());

        await ReportBackupsAsync(nursery, TimeSpan.FromMinutes(5));
        Assert.Empty(await AlertsAsync(nursery.Owner));
    }

    [Fact]
    public async Task Backups_that_never_reported_are_raised_after_a_new_nurserys_first_day()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        Assert.DoesNotContain("BackupsStopped", Kinds(await AlertsAsync(nursery.Owner)), StringComparer.Ordinal);

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        await db.Users.ExecuteUpdateAsync(setters => setters.SetProperty(person => person.CreatedAt, DateTimeOffset.UtcNow.AddDays(-2)), Cancellation);

        var never = Assert.Single(await AlertsAsync(nursery.Owner));
        Assert.Equal("Hortiplanner has never heard from the backups", never.GetProperty("title").GetString());
        Assert.Equal("Problem", never.GetProperty("level").GetString());
    }

    [Fact]
    public async Task Owner_compliance_alerts_surface_holds_registration_checks_provenance_botanical_and_xylella()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await ReportBackupsAsync(nursery, TimeSpan.Zero);

        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Primrose", botanicalName = "Primula", protectedVariety = false });
        var container = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-15),
            plantId = plant,
            quantity = 10,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            costAmount = 5m,
        })).GetProperty("containerId").GetGuid();

        var ownerKinds = Kinds(await AlertsAsync(nursery.Owner));
        Assert.Equal(["OperatorRegistrationMissing", "CropHealthCheckDue", "BatchProvenanceGap", "BotanicalNamesMissing", "XylellaChecksMissing"], ownerKinds);
        Assert.Empty(await AlertsAsync(nursery.Staff));

        // Turning Passports off hides passport/health alerts while keeping BatchProvenanceGap.
        await SwitchPassportsAsync(nursery, on: false);
        Assert.Equal(["BatchProvenanceGap"], Kinds(await AlertsAsync(nursery.Owner)));
        await SwitchPassportsAsync(nursery, on: true);

        // Recording a suspected hold turns CropHealthCheckDue into PlantHealthHold.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{container}/plant-health", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, outcome = "Suspected", findings = "Spot check" }));
        Assert.Contains("PlantHealthHold", Kinds(await AlertsAsync(nursery.Owner)), StringComparer.Ordinal);
        Assert.DoesNotContain("CropHealthCheckDue", Kinds(await AlertsAsync(nursery.Owner)), StringComparer.Ordinal);
    }

    private static async Task SwitchPassportsAsync(TwoPersonNursery nursery, bool on)
    {
        using var response = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Passports"), new { on }, Cancellation);
        response.EnsureSuccessStatusCode();
    }

    private static async Task SendReadingAsync(TwoPersonNursery nursery, string key, decimal temperature)
    {
        using var anyone = Client(nursery.App);
        using var message = new HttpRequestMessage(HttpMethod.Post, Route("/api/sensor-readings"))
        {
            Content = JsonContent.Create(new { temperature }),
        };
        message.Headers.Authorization = new AuthenticationHeaderValue("Bearer", key);
        using var response = await anyone.SendAsync(message, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task Climate_frost_and_heat_alerts_appear_for_owner_and_staff_until_turned_off()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ReportBackupsAsync(nursery, TimeSpan.Zero, clock.GetUtcNow());

        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var greenhouse = await AddAsync(nursery.Owner, "/api/locations", new { name = "Greenhouse 1", kind = "Greenhouse", parentId = site });
        var tunnel = await AddAsync(nursery.Owner, "/api/locations", new { name = "Polytunnel 1", kind = "Polytunnel", parentId = site });

        var frostKey = Json(await PostForTextAsync(nursery.Owner, "/api/sensors", new { name = "Bench probe", locationId = greenhouse })).GetProperty("key").GetString()!;
        var hotKey = Json(await PostForTextAsync(nursery.Owner, "/api/sensors", new { name = "Tunnel probe", locationId = tunnel })).GetProperty("key").GetString()!;

        await SendReadingAsync(nursery, frostKey, 1.2m);
        await SendReadingAsync(nursery, hotKey, 39.5m);
        clock.Advance(TimeSpan.FromMinutes(12));

        var ownerAlerts = await AlertsAsync(nursery.Owner);
        var staffAlerts = await AlertsAsync(nursery.Staff);
        Assert.Equal(["ClimateFrost", "ClimateHot"], Kinds(ownerAlerts));
        Assert.Equal(["ClimateFrost", "ClimateHot"], Kinds(staffAlerts));

        var frost = ownerAlerts[0];
        Assert.Equal("Problem", frost.GetProperty("level").GetString());
        Assert.Equal("climate", frost.GetProperty("where").GetString());
        Assert.Equal(1, frost.GetProperty("count").GetInt32());
        Assert.Equal("Frost risk in Greenhouse 1", frost.GetProperty("title").GetString());
        Assert.Contains("1.2 °C", frost.GetProperty("why").GetString(), StringComparison.Ordinal);
        Assert.Contains("12 minutes ago", frost.GetProperty("why").GetString(), StringComparison.Ordinal);

        var hot = ownerAlerts[1];
        Assert.Equal("Soon", hot.GetProperty("level").GetString());
        Assert.Equal("climate", hot.GetProperty("where").GetString());
        Assert.Equal("High temperature in Polytunnel 1", hot.GetProperty("title").GetString());
        Assert.Contains("39.5 °C", hot.GetProperty("why").GetString(), StringComparison.Ordinal);

        // Turning off Climate suppresses all climate alerts for both owner and staff.
        using (var off = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Climate"), new { on = false }, Cancellation))
        {
            off.EnsureSuccessStatusCode();
        }

        Assert.Empty(await AlertsAsync(nursery.Owner));
        Assert.Empty(await AlertsAsync(nursery.Staff));
    }

    [Fact]
    public async Task Stale_climate_sensors_alert_after_six_hours_while_unpaired_and_archived_stay_quiet()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ReportBackupsAsync(nursery, TimeSpan.Zero, clock.GetUtcNow());

        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var greenhouse = await AddAsync(nursery.Owner, "/api/locations", new { name = "Greenhouse 1", kind = "Greenhouse", parentId = site });
        var coldFrame = await AddAsync(nursery.Owner, "/api/locations", new { name = "Cold frame", kind = "ColdFrame", parentId = site });
        var shed = await AddAsync(nursery.Owner, "/api/locations", new { name = "Potting shed", kind = "Bench", parentId = site });

        var activeKey = Json(await PostForTextAsync(nursery.Owner, "/api/sensors", new { name = "Bench probe", locationId = greenhouse })).GetProperty("key").GetString()!;
        await PostForTextAsync(nursery.Owner, "/api/sensors", new { name = "Unpaired probe", locationId = coldFrame });

        var archived = Json(await PostForTextAsync(nursery.Owner, "/api/sensors", new { name = "Retired probe", locationId = shed }));
        await SendReadingAsync(nursery, archived.GetProperty("key").GetString()!, 0.5m);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/sensors/{archived.GetProperty("id").GetGuid()}/stop", new { }));

        // Neither the unpaired sensor nor the archived freezing sensor raises an alert.
        Assert.Empty(await AlertsAsync(nursery.Owner));

        // After 7 hours, the active sensor raises both frost (within 24h) and stale (> 6h).
        await SendReadingAsync(nursery, activeKey, 1.0m);
        clock.Advance(TimeSpan.FromHours(7));
        await ReportBackupsAsync(nursery, TimeSpan.Zero, clock.GetUtcNow());

        var afterSevenHours = await AlertsAsync(nursery.Staff);
        Assert.Equal(["ClimateFrost", "ClimateStale"], Kinds(afterSevenHours));
        var stale = afterSevenHours[1];
        Assert.Equal("Soon", stale.GetProperty("level").GetString());
        Assert.Equal("climate", stale.GetProperty("where").GetString());
        Assert.Equal(1, stale.GetProperty("count").GetInt32());
        Assert.Equal("1 climate sensor hasn't reported", stale.GetProperty("title").GetString());
        Assert.Contains("Bench probe in Greenhouse 1", stale.GetProperty("why").GetString(), StringComparison.Ordinal);

        // Once the frost reading is over 24 hours old, ClimateFrost stops firing and only ClimateStale remains.
        clock.Advance(TimeSpan.FromHours(18));
        await ReportBackupsAsync(nursery, TimeSpan.Zero, clock.GetUtcNow());
        Assert.Equal(["ClimateStale"], Kinds(await AlertsAsync(nursery.Owner)));
        Assert.Equal(["ClimateStale"], Kinds(await AlertsAsync(nursery.Staff)));

        // A fresh normal reading clears the stale alert.
        await SendReadingAsync(nursery, activeKey, 19.0m);
        Assert.Empty(await AlertsAsync(nursery.Owner));
    }

    [Fact]
    public async Task Multiple_frost_places_and_silent_sensors_use_plural_wording_and_threshold_boundaries()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ReportBackupsAsync(nursery, TimeSpan.Zero, clock.GetUtcNow());

        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var house1 = await AddAsync(nursery.Owner, "/api/locations", new { name = "Greenhouse 1", kind = "Greenhouse", parentId = site });
        var house2 = await AddAsync(nursery.Owner, "/api/locations", new { name = "Greenhouse 2", kind = "Greenhouse", parentId = site });

        var key1 = Json(await PostForTextAsync(nursery.Owner, "/api/sensors", new { name = "House 1 sensor", locationId = house1 })).GetProperty("key").GetString()!;
        var key2 = Json(await PostForTextAsync(nursery.Owner, "/api/sensors", new { name = "House 2 sensor", locationId = house2 })).GetProperty("key").GetString()!;

        // Exact boundary 2.0 C triggers ClimateFrost alongside a colder place.
        await SendReadingAsync(nursery, key1, 0.4m);
        await SendReadingAsync(nursery, key2, 2.0m);

        var frost = Assert.Single(await AlertsAsync(nursery.Owner));
        Assert.Equal("ClimateFrost", frost.GetProperty("kind").GetString());
        Assert.Equal(2, frost.GetProperty("count").GetInt32());
        Assert.Equal("Frost risk in 2 places", frost.GetProperty("title").GetString());
        Assert.Contains("Greenhouse 1 and Greenhouse 2", frost.GetProperty("why").GetString(), StringComparison.Ordinal);
        Assert.Contains("0.4 °C", frost.GetProperty("why").GetString(), StringComparison.Ordinal);

        // Exact boundary 38.0 C triggers ClimateHot.
        clock.Advance(TimeSpan.FromMinutes(2));
        await SendReadingAsync(nursery, key1, 38.0m);
        await SendReadingAsync(nursery, key2, 18.0m);

        var hot = Assert.Single(await AlertsAsync(nursery.Staff));
        Assert.Equal("ClimateHot", hot.GetProperty("kind").GetString());
        Assert.Equal("High temperature in Greenhouse 1", hot.GetProperty("title").GetString());

        // Both sensors silent past 6 hours produce a plural ClimateStale alert.
        clock.Advance(TimeSpan.FromHours(7));
        await ReportBackupsAsync(nursery, TimeSpan.Zero, clock.GetUtcNow());
        var alerts = await AlertsAsync(nursery.Staff);
        Assert.Equal(["ClimateHot", "ClimateStale"], Kinds(alerts));
        Assert.Equal("2 climate sensors haven't reported", alerts[1].GetProperty("title").GetString());
        Assert.Equal(2, alerts[1].GetProperty("count").GetInt32());
    }
}
