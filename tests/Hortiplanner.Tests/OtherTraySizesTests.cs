using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>One lot of plants pricked out into several sizes of tray at once, each size with a label of its own.</summary>
public sealed class OtherTraySizesTests(PostgresFixture database)
{
    private static readonly string[] NothingMoved = ["Sown"];

    private static async Task<(Guid Batch, Guid Tray, string Label)> SowAsync(TwoPersonNursery nursery, int quantity)
    {
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Cosmos", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        // Nothing to count when the seed was sown as "about" so many.
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", quantity > 0
            ? new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-10), plantId = plant, quantity, source = "SeedLot", originCountry = "GB", containerKind = "Tray" }
            : (object)new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-10), plantId = plant, quantity, source = "SeedLot", originCountry = "GB", containerKind = "Tray", sownAs = "About", sownAmount = 150m }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid(), started.GetProperty("labelCode").GetString()!);
    }

    private static Dictionary<string, object?> PrickOut(Guid batch, int quantity, object[] otherSizes, string kind = "Tray") => new(StringComparer.Ordinal)
    {
        ["eventId"] = Guid.NewGuid(),
        ["occurredAt"] = DateTimeOffset.UtcNow,
        ["type"] = "PrickedOut",
        ["batchId"] = batch,
        ["quantity"] = quantity,
        ["containerKind"] = kind,
        ["trays"] = 1m,
        ["cellsPerTray"] = 104,
        ["otherSizes"] = otherSizes,
    };

    private static object Other(int quantity, decimal trays, int? cellsPerTray, Guid? eventId = null) => new { eventId = eventId ?? Guid.NewGuid(), quantity, trays, cellsPerTray };

    private static Task<JsonElement> ContainerAsync(TwoPersonNursery nursery, string? label) =>
        nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{label}"), Cancellation);

    private static async Task<(int Quantity, int? Cells, int? Used)> HeldAsync(TwoPersonNursery nursery, JsonElement created)
    {
        var tray = await ContainerAsync(nursery, created.GetProperty("labelCode").GetString());
        return (tray.GetProperty("contents")[0].GetProperty("quantity").GetInt32(), Number(tray.GetProperty("cellsPerTray")), Number(tray.GetProperty("cellsUsed")));
    }

    private static int? Number(JsonElement value) => value.ValueKind == JsonValueKind.Null ? null : value.GetInt32();

    private static async Task<string[]> HistoryAsync(TwoPersonNursery nursery, Guid tray) =>
        [.. (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{tray}/history"), Cancellation)).EnumerateArray().Select(entry => entry.GetProperty("type").GetString()!)];

    [Fact]
    public async Task Each_size_gets_its_own_label_count_and_layout()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, label) = await SowAsync(nursery, 130);

        var made = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", PrickOut(batch, 80, [Other(24, 1m, 30), Other(10, 0.5m, null)])));
        var others = made.GetProperty("otherSizes").EnumerateArray().ToArray();

        Assert.Equal((80, 104, 80), await HeldAsync(nursery, made));
        Assert.Equal((24, 30, 24), await HeldAsync(nursery, others[0]));
        Assert.Equal((10, null, null), await HeldAsync(nursery, others[1]));
        Assert.Equal(3, others.Append(made).Select(one => one.GetProperty("labelCode").GetString()).Distinct(StringComparer.Ordinal).Count());
        Assert.Equal(16, (await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());

        // Each can be undone without the others.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/events/{others[0].GetProperty("eventId").GetGuid()}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow }));
        Assert.Equal(40, (await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());
        Assert.Equal((80, 104, 80), await HeldAsync(nursery, made));
    }

    [Fact]
    public async Task Sending_the_same_work_again_makes_nothing_more()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, label) = await SowAsync(nursery, 130);
        var body = PrickOut(batch, 80, [Other(24, 1m, 30)]);

        using var first = await PostAsync(nursery.Staff, $"/api/containers/{tray}/transfer", body);
        using var again = await PostAsync(nursery.Staff, $"/api/containers/{tray}/transfer", body);

        Assert.Equal((HttpStatusCode.Created, HttpStatusCode.OK), (first.StatusCode, again.StatusCode));
        Assert.Equal(await first.Content.ReadAsStringAsync(Cancellation), await again.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal(26, (await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());
    }

    [Fact]
    public async Task More_than_the_tray_holds_records_none_of_the_sizes()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, label) = await SowAsync(nursery, 100);

        using var refused = await PostAsync(nursery.Staff, $"/api/containers/{tray}/transfer", PrickOut(batch, 80, [Other(24, 1m, 30)]));

        Assert.Equal("BelowZero", Json(await refused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
        Assert.Equal(100, (await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());
        Assert.Equal(NothingMoved, await HistoryAsync(nursery, tray));
    }

    [Fact]
    public async Task An_identifier_already_used_records_none_of_the_sizes()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, label) = await SowAsync(nursery, 130);
        var used = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/transfer", PrickOut(batch, 10, [Other(5, 1m, 30, used)])));

        using var refused = await PostAsync(nursery.Staff, $"/api/containers/{tray}/transfer", PrickOut(batch, 20, [Other(5, 1m, 30, used)]));

        Assert.Equal("IdInUse", Json(await refused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
        Assert.Equal(115, (await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());
    }

    [Fact]
    public async Task A_tray_nobody_counted_is_counted_from_everything_taken_and_what_is_left()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, label) = await SowAsync(nursery, 0);
        var body = PrickOut(batch, 80, [Other(24, 1m, 30)]);
        body["leftInTray"] = 7;
        body["countEventId"] = Guid.NewGuid();

        var made = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", body));

        Assert.Equal((24, 30, 24), await HeldAsync(nursery, made.GetProperty("otherSizes")[0]));
        Assert.Equal(7, (await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());
        var count = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{tray}/history"), Cancellation)).EnumerateArray()
            .Single(entry => string.Equals(entry.GetProperty("type").GetString(), "StockCounted", StringComparison.Ordinal));
        Assert.Equal(111, count.GetProperty("details").GetProperty("counted").GetInt32());
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task The_rest_of_the_tray_can_be_left_uncounted(bool roughlyCountedFirst)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, label) = await SowAsync(nursery, 0);
        if (roughlyCountedFirst)
        {
            Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/count", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddHours(-1), batchId = batch, counted = 60, rough = true }));
        }
        var body = PrickOut(batch, 80, [Other(24, 1m, 30)]);
        body["keepUncounted"] = true;
        body["countEventId"] = roughlyCountedFirst ? Guid.NewGuid() : null;

        var made = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", body));

        Assert.Equal((80, 104, 80), await HeldAsync(nursery, made));
        Assert.Equal((24, 30, 24), await HeldAsync(nursery, made.GetProperty("otherSizes")[0]));
        Assert.True((await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("notCounted").GetBoolean());

        // Undoing one size puts its plants back among those nobody has counted, and pricking out still works the same way.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/events/{made.GetProperty("otherSizes")[0].GetProperty("eventId").GetGuid()}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow }));
        var left = (await ContainerAsync(nursery, label)).GetProperty("contents")[0];
        Assert.Equal((true, 0), (left.GetProperty("notCounted").GetBoolean(), left.GetProperty("quantity").GetInt32()));
        var again = PrickOut(batch, 12, [Other(6, 1m, 30)]);
        again["leftInTray"] = 3;
        again["countEventId"] = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/transfer", again));
        Assert.Equal(3, (await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());
    }

    [Fact]
    public async Task Other_sizes_are_refused_where_they_make_no_sense()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, label) = await SowAsync(nursery, 130);
        var same = Guid.NewGuid();
        var noLayout = PrickOut(batch, 10, [Other(5, 1m, 30)]);
        noLayout["trays"] = null;
        noLayout["cellsPerTray"] = null;

        Dictionary<string, object?>[] wrong =
        [
            PrickOut(batch, 10, []),
            PrickOut(batch, 10, [Other(0, 1m, 30)]),
            PrickOut(batch, 10, [Other(5, 1.3m, 30)]),
            PrickOut(batch, 10, [Other(5, 1m, 1)]),
            PrickOut(batch, 10, [Other(5, 1m, 30, same), Other(5, 1m, 45, same)]),
            PrickOut(batch, 10, [.. Enumerable.Range(0, 6).Select(_ => Other(1, 1m, 30))]),
            PrickOut(batch, 10, [Other(5, 1m, 30)], kind: "PotGroup"),
            noLayout,
        ];
        foreach (var body in wrong)
        {
            Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/transfer", body));
        }

        Assert.Equal(130, (await ContainerAsync(nursery, label)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());
    }
}
