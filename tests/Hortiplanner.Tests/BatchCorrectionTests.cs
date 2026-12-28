using System.Net;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>Changing what a batch is for or which plant it is, and what other records say afterwards.</summary>
public sealed class BatchCorrectionTests(PostgresFixture database)
{
    private static readonly DateTimeOffset Now = new(2026, 12, 10, 10, 0, 0, TimeSpan.Zero);

    private static Task<HttpResponseMessage> EditAsync(HttpClient owner, Guid batch, Guid plant, string purpose) =>
        PutAsync(owner, $"/api/batches/{batch}", new { plantId = plant, source = "SeedLot", originCountry = "GB", purpose });

    private static Task<Guid> AddPlantAsync(HttpClient owner, string name) =>
        AddAsync(owner, "/api/plants", new { commonName = name, botanicalName = "Salvia officinalis", xylellaHost = false });

    private static async Task<Guid> PlantOfAsync(TwoPersonNursery nursery, Guid batch)
    {
        await using var scope = nursery.App.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>().Batches.Where(row => row.Id == batch).Select(row => row.PlantId).SingleAsync(Cancellation);
    }

    [Theory]
    [InlineData("PersonalUse")]
    [InlineData("DisplayOrSeedSaving")]
    [InlineData("ForSale")]
    public async Task Recent_work_says_what_a_batch_was_started_for(string purpose)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: new TestClock(Now));
        var plant = await AddPlantAsync(nursery.Owner, "Sage");
        await PostForTextAsync(nursery.Owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = Now, plantId = plant, quantity = 4, source = "SeedLot", originCountry = "GB", containerKind = "Tray", purpose });

        var line = (await GetAsync(nursery.Owner, "/api/events/recent"))[0].GetProperty("lines")[0];
        Assert.Equal(purpose, line.Text("purpose"));
    }

    [Fact]
    public async Task A_batch_that_was_already_ready_when_it_was_recorded_can_change_purpose()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: new TestClock(Now));
        var plant = await AddPlantAsync(nursery.Owner, "Sage");
        async Task<(Guid Batch, Guid Tray)> StartReadyAsync()
        {
            var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = Now.AddHours(-3), plantId = plant, quantity = 4, source = "SeedLot", originCountry = "GB", containerKind = "Tray", startingStage = "Ready" }));
            return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
        }

        var (batch, _) = await StartReadyAsync();
        using (var changed = await EditAsync(nursery.Owner, batch, plant, "PersonalUse"))
        {
            Assert.Equal(HttpStatusCode.NoContent, changed.StatusCode);
        }

        // A ready step recorded since can still be undone, so it has to be.
        var (marked, tray) = await StartReadyAsync();
        await PostForTextAsync(nursery.Owner, $"/api/containers/{tray}/ready", new { eventId = Guid.NewGuid(), occurredAt = Now.AddHours(-1) });
        await RefusedAsync("BatchIsReady", await EditAsync(nursery.Owner, marked, plant, "PersonalUse"));
    }

    [Fact]
    public async Task A_passport_that_was_not_used_does_not_stop_a_change_of_purpose()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: new TestClock(Now));
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", Now.AddDays(-5));
        var plant = await PlantOfAsync(nursery, batch);
        var passport = Guid.NewGuid();
        await PostForTextAsync(nursery.Owner, "/api/passports", new { passportId = passport, batchId = batch, containerId = tray, quantity = 2, issuedTo = "Hilltop", examined = true });
        await RefusedAsync("BatchHasIssuedPassports", await EditAsync(nursery.Owner, batch, plant, "PersonalUse"));

        await PostForTextAsync(nursery.Owner, $"/api/passports/{passport}/not-used", new { reason = "Not needed" });
        using var changed = await EditAsync(nursery.Owner, batch, plant, "PersonalUse");
        Assert.Equal(HttpStatusCode.NoContent, changed.StatusCode);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Treatments_show_the_corrected_plant_and_the_history_keeps_what_was_written(bool savedWithNamesOnly)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: new TestClock(Now));
        var (batch, tray) = await StartAsync(nursery, "Geranium", Now.AddDays(-5));
        var work = Guid.NewGuid();
        await PostForTextAsync(nursery.Owner, $"/api/containers/{tray}/treatments", new { eventId = work, occurredAt = Now.AddDays(-1), product = "Approved Spray", mappNumber = "MAPP 11111", dose = "5ml/L", area = "House 1" });
        if (savedWithNamesOnly)
        {
            // Treatments recorded before now kept the names of the plants and not which batches they were.
            await using var scope = nursery.App.Services.CreateAsyncScope();
            await scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>().Database.ExecuteSqlAsync($"""
                ALTER TABLE events DISABLE TRIGGER USER;
                UPDATE events SET payload = payload - 'batches' WHERE type = 'Treated';
                ALTER TABLE events ENABLE TRIGGER USER;
                """, Cancellation);
        }

        Assert.Equal("Geranium", (await GetAsync(nursery.Owner, "/api/treatments"))[0].Text("crop"));
        var foxglove = await AddPlantAsync(nursery.Owner, "Foxglove");
        using (var changed = await EditAsync(nursery.Owner, batch, foxglove, "ForSale"))
        {
            Assert.Equal(HttpStatusCode.NoContent, changed.StatusCode);
        }

        Assert.Equal("Foxglove", (await GetAsync(nursery.Owner, "/api/treatments"))[0].Text("crop"));
        var csv = await nursery.Owner.GetStringAsync(Route("/api/treatments/export.csv"), Cancellation);
        Assert.Contains("Foxglove", csv, StringComparison.Ordinal);
        Assert.DoesNotContain("Geranium", csv, StringComparison.Ordinal);
        var written = (await GetAsync(nursery.Owner, $"/api/containers/{tray}/history")).EnumerateArray().Single(entry => entry.GetProperty("eventId").GetGuid() == work);
        Assert.Contains("Geranium", written.GetProperty("details").GetProperty("crops").GetRawText(), StringComparison.Ordinal);
    }
}
