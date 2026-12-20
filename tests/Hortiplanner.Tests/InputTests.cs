using System.IO.Compression;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class InputTests(PostgresFixture database)
{
    private static async Task<Guid> StartAsync(TwoPersonNursery nursery, Guid? startId = null)
    {
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Thyme" })).GetProperty("id").GetGuid();
        var result = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = startId ?? Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId,
            quantity = 50,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        return result.GetProperty("batchId").GetGuid();
    }

    private static Task<JsonElement> GetAsync(HttpClient client, string path = "/api/consumables") =>
        client.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);

    [Fact]
    public async Task Approximate_and_unmeasured_uses_are_optional_replay_safe_and_absorbed_by_a_recount()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var batch = await StartAsync(nursery);
        var path = $"/api/batches/{batch}/inputs";
        var item = new { name = "Seed compost", unit = "litres", quantity = 100 };
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, "/api/consumables", item));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, "/api/consumables", item));
        var consumableId = (await GetAsync(nursery.Staff))[0].GetProperty("id").GetGuid();
        var use = new { requestId = Guid.NewGuid(), consumableId, quantity = 12.5m };
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, path, use));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, path, use));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Staff, path, use with { quantity = 11 }));
        var remaining = (await GetAsync(nursery.Owner))[0];
        Assert.Equal(87.5m, remaining.GetProperty("quantity").GetDecimal());
        Assert.True(remaining.GetProperty("estimated").GetBoolean());
        var unknown = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, path, new { requestId = unknown, consumableId }));
        Assert.True((await GetAsync(nursery.Owner))[0].GetProperty("needsCount").GetBoolean());
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/inputs/{unknown}/undo"));
        Assert.Equal(87.5m, (await GetAsync(nursery.Owner))[0].GetProperty("quantity").GetDecimal());
        using var counted = await nursery.Owner.PutAsJsonAsync(Route($"/api/consumables/{consumableId}"), new { quantity = 55 }, Cancellation);
        counted.EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, $"/api/inputs/{use.requestId}/undo"));
        Assert.Equal(55m, (await GetAsync(nursery.Owner))[0].GetProperty("quantity").GetDecimal());
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, path, use with { requestId = Guid.NewGuid(), quantity = 60 }));
        Assert.True((await GetAsync(nursery.Owner))[0].GetProperty("needsCount").GetBoolean());
    }

    [Fact]
    public async Task Pot_use_requires_whole_pots_and_is_undone_only_by_the_recorder_or_owner()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var batch = await StartAsync(nursery);
        var path = $"/api/batches/{batch}/inputs";
        var potSizeId = Json(await PostForTextAsync(nursery.Owner, "/api/pot-sizes", new { name = "9 cm", quantityInStock = 100 })).GetProperty("id").GetGuid();
        var use = new { requestId = Guid.NewGuid(), potSizeId, quantity = 8m, estimated = false };
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, path, use with { quantity = 1.5m }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, use));
        Assert.Equal(92, (await GetAsync(nursery.Staff, "/api/pot-sizes"))[0].GetProperty("quantityInStock").GetInt32());
        var undo = $"/api/inputs/{use.requestId}/undo";
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, undo));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, undo));
        Assert.Equal(100, (await GetAsync(nursery.Staff, "/api/pot-sizes"))[0].GetProperty("quantityInStock").GetInt32());
    }

    [Fact]
    public async Task Undoing_the_last_start_cannot_leave_stock_usage_without_a_timeline()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var startId = Guid.NewGuid();
        var batch = await StartAsync(nursery, startId);
        var potSizeId = Json(await PostForTextAsync(nursery.Owner, "/api/pot-sizes", new { name = "9 cm" })).GetProperty("id").GetGuid();
        var use = new { requestId = Guid.NewGuid(), potSizeId };
        var path = $"/api/batches/{batch}/inputs";
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, path, use));
        var undo = new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow };
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Staff, $"/api/events/{startId}/correct", undo));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, $"/api/inputs/{use.requestId}/undo"));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/events/{startId}/correct", undo));
        Assert.Equal(HttpStatusCode.NotFound, await PostStatusAsync(nursery.Staff, path, use with { requestId = Guid.NewGuid() }));
    }

    [Fact]
    public async Task Pot_deliveries_use_whole_pots_once_across_corrections_uses_and_recounts()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var batch = await StartAsync(nursery);
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "The Pot Shop" })).GetProperty("id").GetGuid();
        var line = new { description = "Sleeve of pots", quantity = 2, netCost = 25m, vat = 5m, kind = "Sundries", replacesLineId = default(Guid?) };
        var body = new { supplierId, purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow), lines = new[] { line } };
        var invoice = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", body)).GetProperty("id").GetGuid();
        var lineId = (await GetAsync(nursery.Owner, $"/api/purchases/{invoice}")).GetProperty("lines")[0].GetProperty("id").GetGuid();
        var potSizeId = Json(await PostForTextAsync(nursery.Owner, "/api/pot-sizes", new { name = "9 cm", quantityInStock = 12 })).GetProperty("id").GetGuid();
        var path = $"/api/pot-sizes/from-purchase/{lineId}";
        var item = new { potSizeId, quantity = 100 };
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, path, item));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, path, item with { quantity = 0 }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, item));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, path, item));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/consumables/from-purchase/{lineId}", new { name = "Pots", unit = "pots" }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/purchases/{invoice}/void", new { reason = "Duplicate" }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/purchases/{invoice}/lines/{lineId}/not-for-nursery", new { notForNursery = true }));
        var use = new { requestId = Guid.NewGuid(), potSizeId, quantity = 8, estimated = true };
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, $"/api/batches/{batch}/inputs", use));
        var revised = body with { lines = [line with { replacesLineId = lineId, netCost = 30 }] };
        var replacement = Json(await PostForTextAsync(nursery.Owner, $"/api/purchases/{invoice}/correct", revised)).GetProperty("id").GetGuid();
        var moved = (await GetAsync(nursery.Owner, $"/api/purchases/{replacement}")).GetProperty("lines")[0];
        Assert.Equal("9 cm", moved.GetProperty("stockPotSizeName").GetString());
        Assert.Equal(100, moved.GetProperty("potsReceived").GetInt32());
        using var export = await nursery.Owner.GetAsync(Route("/api/export"), Cancellation);
        await using var stream = await export.Content.ReadAsStreamAsync(Cancellation);
        using var zip = new ZipArchive(stream);
        using var purchases = new StreamReader(zip.GetEntry("purchases.csv")!.Open(), System.Text.Encoding.UTF8);
        Assert.Contains($"{potSizeId},9 cm,100", await purchases.ReadToEndAsync(Cancellation), StringComparison.Ordinal);
        var pots = (await GetAsync(nursery.Staff, "/api/pot-sizes"))[0];
        Assert.Equal(104, pots.GetProperty("quantityInStock").GetInt32());
        Assert.True(pots.GetProperty("estimated").GetBoolean());
        using var counted = await nursery.Owner.PutAsJsonAsync(Route($"/api/pot-sizes/{potSizeId}/quantity"), new { quantity = 73 }, Cancellation);
        counted.EnsureSuccessStatusCode();
        var newLine = moved.GetProperty("id").GetGuid();
        using var removed = await nursery.Owner.DeleteAsync(Route($"/api/pot-sizes/from-purchase/{newLine}"), Cancellation);
        removed.EnsureSuccessStatusCode();
        Assert.Equal(73, (await GetAsync(nursery.Staff, "/api/pot-sizes"))[0].GetProperty("quantityInStock").GetInt32());
    }

    [Fact]
    public async Task A_pot_purchase_can_be_linked_without_counting_or_assuming_a_starting_balance()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Pots" })).GetProperty("id").GetGuid();
        var line = new { description = "Pots", quantity = 3, netCost = 10m, vat = 2m, kind = "Sundries" };
        var body = new { supplierId, purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow), lines = new[] { line } };
        var invoice = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", body)).GetProperty("id").GetGuid();
        var lineId = (await GetAsync(nursery.Owner, $"/api/purchases/{invoice}")).GetProperty("lines")[0].GetProperty("id").GetGuid();
        var potSizeId = Json(await PostForTextAsync(nursery.Owner, "/api/pot-sizes", new { name = "12 cm" })).GetProperty("id").GetGuid();
        var path = $"/api/pot-sizes/from-purchase/{lineId}";
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, new { potSizeId }));
        Assert.Equal(JsonValueKind.Null, (await GetAsync(nursery.Owner, "/api/pot-sizes"))[0].GetProperty("quantityInStock").ValueKind);
        using var removed = await nursery.Owner.DeleteAsync(Route(path), Cancellation);
        removed.EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, new { potSizeId, quantity = 150 }));
        var size = (await GetAsync(nursery.Owner, "/api/pot-sizes"))[0];
        Assert.Equal(JsonValueKind.Null, size.GetProperty("quantityInStock").ValueKind);
        Assert.True(size.GetProperty("needsCount").GetBoolean());
        using var unlinked = await nursery.Owner.DeleteAsync(Route(path), Cancellation);
        unlinked.EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, new { potSizeId, quantity = 150, fromEmpty = true }));
        Assert.Equal(150, (await GetAsync(nursery.Owner, "/api/pot-sizes"))[0].GetProperty("quantityInStock").GetInt32());
    }

    [Fact]
    public async Task Imported_supplies_keep_their_own_invoice_through_corrections_without_exposing_it_to_staff()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var batch = await StartAsync(nursery);
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Example Supplies" })).GetProperty("id").GetGuid();
        var line = new { description = "Compost", quantity = 2, netCost = 25m, vat = 5m, kind = "Sundries", replacesLineId = default(Guid?) };
        var body = new { supplierId, purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow), lines = new[] { line } };
        var invoice = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", body)).GetProperty("id").GetGuid();
        var lineId = (await GetAsync(nursery.Owner, $"/api/purchases/{invoice}")).GetProperty("lines")[0].GetProperty("id").GetGuid();
        var path = $"/api/consumables/from-purchase/{lineId}";
        var item = new { name = "Compost", unit = "litres", quantity = 100 };
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, item));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, path, item));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/purchases/{invoice}/lines/{lineId}/not-for-nursery", new { notForNursery = true }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/purchases/{invoice}/void", new { reason = "Duplicate" }));
        var revised = body with { lines = [line with { replacesLineId = lineId, netCost = 30 }] };
        var replacement = Json(await PostForTextAsync(nursery.Owner, $"/api/purchases/{invoice}/correct", revised)).GetProperty("id").GetGuid();
        var supply = (await GetAsync(nursery.Staff))[0];
        Assert.Equal(JsonValueKind.Null, supply.GetProperty("source").ValueKind);
        var source = (await GetAsync(nursery.Owner))[0].GetProperty("source");
        Assert.Equal(replacement, source.GetProperty("id").GetGuid());
        Assert.Equal("Example Supplies", source.GetProperty("supplierName").GetString());
        var use = new { requestId = Guid.NewGuid(), consumableId = supply.GetProperty("id").GetGuid(), quantity = 10 };
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, $"/api/batches/{batch}/inputs", use));
        var timeline = $"/api/lifecycles/batch/{batch}";
        var detail = await GetAsync(nursery.Owner, timeline);
        Assert.Equal(JsonValueKind.Null, detail.GetProperty("summary").GetProperty("purchaseId").ValueKind);
        var entry = detail.GetProperty("timeline").EnumerateArray().Single(t => string.Equals(t.GetProperty("kind").GetString(), "Input", StringComparison.Ordinal));
        Assert.Equal(replacement, entry.GetProperty("purchaseId").GetGuid());
        Assert.Equal("About 10 litres", entry.GetProperty("delta").GetString());
        Assert.DoesNotContain(replacement.ToString(), (await GetAsync(nursery.Staff, timeline)).GetRawText(), StringComparison.Ordinal);
    }
}
