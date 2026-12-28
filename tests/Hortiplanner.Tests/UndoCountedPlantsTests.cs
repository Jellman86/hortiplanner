using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>Undoing the work that put plants in a tray, once they've been counted there.</summary>
[Collection(nameof(PostgresFixture))]
public sealed class UndoCountedPlantsTests(PostgresFixture database)
{
    private static async Task<(Guid Plant, Guid Bench)> SetUpAsync(TwoPersonNursery nursery)
    {
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Thyme", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        var site = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Site", kind = "Site" })).GetProperty("id").GetGuid();
        var bench = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Bench", kind = "Bench", parentId = site })).GetProperty("id").GetGuid();
        return (plant, bench);
    }

    private static async Task<(Guid EventId, Guid Tray, Guid Batch)> StartAsync(TwoPersonNursery nursery, Guid plantId, Guid locationId)
    {
        var made = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-9), plantId, quantity = 50, source = "Cuttings", originCountry = "GB", containerKind = "Tray", locationId }));
        return (made.GetProperty("eventId").GetGuid(), made.GetProperty("containerId").GetGuid(), made.GetProperty("batchId").GetGuid());
    }

    private static async Task<Guid> CountAsync(TwoPersonNursery nursery, Guid tray, Guid batchId, int counted)
    {
        var eventId = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/count", new { eventId, occurredAt = DateTimeOffset.UtcNow.AddDays(-2), batchId, counted }));
        return eventId;
    }

    private static Task<HttpResponseMessage> UndoAsync(TwoPersonNursery nursery, Guid eventId) =>
        PostAsync(nursery.Staff, $"/api/events/{eventId}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow });

    private static async Task RefusedAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal("CountedSince", (await response.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
    }

    /// <summary>The plants in each tray that still has any.</summary>
    private static async Task<Dictionary<Guid, int>> TraysAsync(TwoPersonNursery nursery) =>
        (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/containers/active"), Cancellation)).EnumerateArray()
            .ToDictionary(tray => tray.GetProperty("id").GetGuid(), tray => tray.GetProperty("contents").EnumerateArray().Sum(line => line.GetProperty("quantity").GetInt32()));

    [Theory]
    [InlineData("PottedOn")]
    [InlineData("PrickedOut")]
    public async Task Moving_plants_to_a_new_tray_cannot_be_undone_until_their_count_there_is(string type)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, bench) = await SetUpAsync(nursery);
        var (_, tray, batchId) = await StartAsync(nursery, plant, bench);
        var transfer = Guid.NewGuid();
        var newTray = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", new { eventId = transfer, occurredAt = DateTimeOffset.UtcNow.AddDays(-5), type, batchId, quantity = 50, containerKind = "Tray", locationId = bench })).GetProperty("containerId").GetGuid();
        var count = await CountAsync(nursery, newTray, batchId, 48);

        using (var refused = await UndoAsync(nursery, transfer))
        {
            await RefusedAsync(refused);
        }

        Assert.Equal(new Dictionary<Guid, int> { [newTray] = 48 }, await TraysAsync(nursery));

        using var countUndone = await UndoAsync(nursery, count);
        Assert.Equal(HttpStatusCode.Created, countUndone.StatusCode);
        using var undone = await UndoAsync(nursery, transfer);
        Assert.Equal(HttpStatusCode.Created, undone.StatusCode);
        Assert.Equal(new Dictionary<Guid, int> { [tray] = 50 }, await TraysAsync(nursery));
    }

    [Fact]
    public async Task Starting_a_batch_cannot_be_undone_until_its_count_is()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, bench) = await SetUpAsync(nursery);
        var (start, tray, batchId) = await StartAsync(nursery, plant, bench);
        var count = await CountAsync(nursery, tray, batchId, 48);

        using (var refused = await UndoAsync(nursery, start))
        {
            await RefusedAsync(refused);
        }

        using var countUndone = await UndoAsync(nursery, count);
        Assert.Equal(HttpStatusCode.Created, countUndone.StatusCode);
        using var undone = await UndoAsync(nursery, start);
        Assert.Equal(HttpStatusCode.Created, undone.StatusCode);
        Assert.Empty(await TraysAsync(nursery));
    }

    [Fact]
    public async Task Moving_the_new_tray_or_counting_the_old_one_still_leaves_the_transfer_free_to_undo()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, bench) = await SetUpAsync(nursery);
        var (_, tray, batchId) = await StartAsync(nursery, plant, bench);
        var transfer = Guid.NewGuid();
        var newTray = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", new { eventId = transfer, occurredAt = DateTimeOffset.UtcNow.AddDays(-5), type = "PottedOn", batchId, quantity = 30, containerKind = "Tray", locationId = bench })).GetProperty("containerId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{newTray}/move", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-3), locationId = bench }));

        // Nothing was potted on after all: the count found every plant still in the old tray.
        await CountAsync(nursery, tray, batchId, 50);

        using var undone = await UndoAsync(nursery, transfer);
        Assert.Equal(HttpStatusCode.Created, undone.StatusCode);
        Assert.Equal(new Dictionary<Guid, int> { [tray] = 50 }, await TraysAsync(nursery));
    }
}
