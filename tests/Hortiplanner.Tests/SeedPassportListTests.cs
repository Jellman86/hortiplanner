using System.Net;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>Regulated seed with no passport is asked about on every list, for as long as its plants are growing.</summary>
public sealed class SeedPassportListTests(PostgresFixture database)
{
    private static readonly bool[] OnEveryList = [true, true, true, true];
    private static readonly bool[] OnNoList = [false, false, false, false];

    private static TestClock Clock() => new(new DateTimeOffset(2026, 12, 10, 10, 0, 0, TimeSpan.Zero));

    /// <summary>Whether Where we stand, the alerts, Missing details and the inspection report ask for the packet's passport.</summary>
    private static async Task<bool[]> ListedAsync(HttpClient owner, Guid stock) =>
    [
        (await GetAsync(owner, "/api/where-we-stand")).GetProperty("needsDoingToday").EnumerateArray().Any(item => string.Equals(item.Text("id"), $"received-seed-{stock}", StringComparison.Ordinal)),
        (await GetAsync(owner, "/api/alerts")).EnumerateArray().Any(alert => string.Equals(alert.Text("kind"), "SeedPassportMissing", StringComparison.Ordinal)),
        (await GetAsync(owner, "/api/resolve")).GetRawText().Contains($"SeedPassportMissing:{stock}", StringComparison.Ordinal),
        string.Equals((await GetAsync(owner, "/api/inspection-readiness")).GetProperty("checks").EnumerateArray().Single(check => string.Equals(check.Text("key"), "received-passports", StringComparison.Ordinal)).Text("status"), "Fail", StringComparison.Ordinal),
    ];

    [Fact]
    public async Task Seed_that_is_all_sown_stays_on_every_list_while_its_plants_are_growing()
    {
        var clock = Clock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var stock = await SeedRecords.AddTomatoPacketAsync(nursery.Owner);
        Assert.Equal(OnEveryList, await ListedAsync(nursery.Owner, stock));

        var (batch, tray) = await SeedRecords.SowWholePacketAsync(nursery.Owner, stock, clock.GetUtcNow().AddHours(-2));
        Assert.Equal("UsedUp", (await GetAsync(nursery.Owner, $"/api/seed-stock/{stock}")).GetProperty("item").Text("status"));
        Assert.Equal(OnEveryList, await ListedAsync(nursery.Owner, stock));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/losses", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow().AddHours(-1), batchId = batch, quantity = 30, reason = "Disease" }));
        Assert.Equal(OnNoList, await ListedAsync(nursery.Owner, stock));
    }

    [Fact]
    public async Task Seed_with_a_used_up_passport_and_seed_grown_for_personal_use_are_not_listed_once_sown()
    {
        var clock = Clock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var stock = await SeedRecords.AddTomatoPacketAsync(nursery.Owner);
        await SeedRecords.SowWholePacketAsync(nursery.Owner, stock, clock.GetUtcNow().AddHours(-2), "PersonalUse");
        Assert.Equal(OnNoList, await ListedAsync(nursery.Owner, stock));

        await using var second = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(second.Owner);
        stock = await SeedRecords.AddTomatoPacketAsync(second.Owner);
        await SeedRecords.SowWholePacketAsync(second.Owner, stock, clock.GetUtcNow().AddHours(-2));
        var supplier = (await GetAsync(second.Owner, $"/api/seed-stock/{stock}")).GetProperty("item").GetProperty("supplierId").GetGuid();
        var passport = await AddAsync(second.Owner, "/api/received-passports", new
        {
            seedStockId = stock,
            supplierId = supplier,
            receivedOn = new DateOnly(2026, 12, 1),
            partA = "Solanum lycopersicum",
            partB = "55555",
            partC = "T-1",
            partD = "GB",
            copiedFromLabelConfirmed = true,
        });
        Assert.Equal(OnNoList, await ListedAsync(second.Owner, stock));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(second.Owner, $"/api/received-passports/{passport}/status", new { status = "UsedUp" }));
        Assert.Equal(OnNoList, await ListedAsync(second.Owner, stock));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(second.Owner, $"/api/received-passports/{passport}/status", new { status = "NoLongerValid" }));
        Assert.Equal(OnEveryList, await ListedAsync(second.Owner, stock));
    }
}
