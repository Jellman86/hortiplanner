using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class NotForNurseryTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    private static async Task<Guid> AddSupplierAsync(HttpClient owner) =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Family Seeds" })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddPlantAsync(HttpClient owner, string commonName) =>
        Json(await PostForTextAsync(owner, "/api/plants", new { commonName, protectedVariety = false })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddPurchaseAsync(HttpClient owner, Guid supplier, string? reference, params object[] lines) =>
        Json(await PostForTextAsync(owner, "/api/purchases", new { supplierId = supplier, purchasedOn = Today, reference, lines })).GetProperty("id").GetGuid();

    private static async Task<JsonElement> PurchaseAsync(HttpClient owner, Guid id) =>
        await owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{id}"), Cancellation);

    private static JsonElement Line(JsonElement purchase, string description) =>
        purchase.GetProperty("lines").EnumerateArray().Single(line => string.Equals(line.GetProperty("description").GetString(), description, StringComparison.Ordinal));

    private static Task<HttpStatusCode> MarkAsync(HttpClient owner, Guid purchase, Guid line, bool notForNursery) =>
        PostStatusAsync(owner, $"/api/purchases/{purchase}/lines/{line}/not-for-nursery", new { notForNursery });

    private static async Task<string> SeedStatusAsync(HttpClient owner, Guid stockId) =>
        (await owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item").GetProperty("status").GetString()!;

    private static async Task<JsonElement> SummaryAsync(HttpClient owner) =>
        await owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);

    private static object Sowing(Guid plant, Guid stockId) => new
    {
        eventId = Guid.CreateVersion7(),
        occurredAt = DateTimeOffset.UtcNow,
        plantId = plant,
        quantity = 20,
        source = "SeedLot",
        originCountry = "GB",
        containerKind = "Tray",
        sownAs = "Counted",
        seedStockId = stockId,
        seedStockUsed = 1m,
    };

    [Fact]
    public async Task A_marked_seed_line_makes_no_stock_and_unmarking_and_marking_again_puts_its_seed_in_and_sets_it_aside()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var id = await AddPurchaseAsync(nursery.Owner, supplier, "SS1",
            new { description = "Garlic Provence Wight", quantity = 2, netCost = 6.07m, vat = 0m, kind = "Plants", notForNursery = true },
            new { description = "Chilli Jalapeno", quantity = 4, netCost = 3.66m, vat = 0m, kind = "Seed" },
            new { description = "Pepper Sweet Family", quantity = 1, netCost = 2m, vat = 0m, kind = "Seed", notForNursery = true });

        var purchase = await PurchaseAsync(nursery.Owner, id);
        var family = Line(purchase, "Pepper Sweet Family");
        Assert.True(family.GetProperty("notForNursery").GetBoolean());
        Assert.Equal(JsonValueKind.Null, family.GetProperty("seedStockId").ValueKind);
        Assert.True(Line(purchase, "Garlic Provence Wight").GetProperty("notForNursery").GetBoolean());
        Assert.False(Line(purchase, "Chilli Jalapeno").GetProperty("notForNursery").GetBoolean());
        Assert.Equal(11.73m, purchase.GetProperty("netTotal").GetDecimal());

        // The seed was for the nursery after all: it goes into stock.
        var familyLine = family.GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await MarkAsync(nursery.Owner, id, familyLine, notForNursery: false));
        var stockId = Line(await PurchaseAsync(nursery.Owner, id), "Pepper Sweet Family").GetProperty("seedStockId").GetGuid();
        Assert.Equal("Held", await SeedStatusAsync(nursery.Owner, stockId));

        // Marked again, its seed is set aside, and unmarking brings the same seed back.
        Assert.Equal(HttpStatusCode.NoContent, await MarkAsync(nursery.Owner, id, familyLine, notForNursery: true));
        Assert.Equal("Discarded", await SeedStatusAsync(nursery.Owner, stockId));
        Assert.Equal(HttpStatusCode.NoContent, await MarkAsync(nursery.Owner, id, familyLine, notForNursery: false));
        Assert.Equal("Held", await SeedStatusAsync(nursery.Owner, stockId));
        Assert.Equal(stockId, Line(await PurchaseAsync(nursery.Owner, id), "Pepper Sweet Family").GetProperty("seedStockId").GetGuid());

        Assert.Equal(HttpStatusCode.Forbidden, await MarkAsync(nursery.Staff, id, familyLine, notForNursery: true));
        Assert.Equal(HttpStatusCode.NotFound, await MarkAsync(nursery.Owner, id, Guid.NewGuid(), notForNursery: true));
    }

    [Fact]
    public async Task Nursery_stock_cant_be_marked_and_a_marked_line_cant_start_a_batch()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Chilli Pepper");
        var id = await AddPurchaseAsync(nursery.Owner, supplier, "SS2",
            new { description = "Chilli Jalapeno", quantity = 4, netCost = 3.66m, vat = 0m, kind = "Seed" },
            new { description = "Lavender plugs", quantity = 10, netCost = 10m, vat = 2m, kind = "Plants" },
            new { description = "Family roses", quantity = 2, netCost = 20m, vat = 4m, kind = "Plants", notForNursery = true });
        var purchase = await PurchaseAsync(nursery.Owner, id);

        var seedLine = Line(purchase, "Chilli Jalapeno");
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/batches", Sowing(plant, seedLine.GetProperty("seedStockId").GetGuid())));
        using (var refused = await nursery.Owner.PostAsJsonAsync(Route($"/api/purchases/{id}/lines/{seedLine.GetProperty("id").GetGuid()}/not-for-nursery"), new { notForNursery = true }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
            Assert.Equal("LineInUse", (await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("reason").GetString());
        }

        object BoughtIn(Guid line) => new
        {
            eventId = Guid.NewGuid(),
            plantId = plant,
            occurredAt = DateTimeOffset.UtcNow,
            quantity = 2,
            source = "BoughtIn",
            originCountry = "GB",
            containerKind = "Tray",
            purchaseLineId = line,
        };

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/batches", BoughtIn(Line(purchase, "Family roses").GetProperty("id").GetGuid())));
        var plugs = Line(purchase, "Lavender plugs").GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/batches", BoughtIn(plugs)));
        Assert.Equal(HttpStatusCode.Conflict, await MarkAsync(nursery.Owner, id, plugs, notForNursery: true));
    }

    [Fact]
    public async Task Marked_lines_are_left_out_of_spending_unless_the_nursery_counts_them_but_are_always_owed()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        await AddPurchaseAsync(nursery.Owner, supplier, "SS3",
            new { description = "Chilli Jalapeno", quantity = 4, netCost = 10m, vat = 0m, kind = "Seed" },
            new { description = "Garlic for the garden", quantity = 2, netCost = 20m, vat = 4m, kind = "Plants", notForNursery = true });

        var summary = await SummaryAsync(nursery.Owner);
        var month = summary.GetProperty("months")[0];
        Assert.Equal(10m, month.GetProperty("spending").GetDecimal());
        Assert.Equal(0m, month.GetProperty("spendingByKind").GetProperty("plants").GetDecimal());
        Assert.Equal(24m, summary.GetProperty("notForNurseryLeftOut").GetDecimal());
        Assert.Equal(20m, summary.GetProperty("notForNurseryLeftOutNet").GetDecimal());
        Assert.Equal(34m, summary.GetProperty("owed").GetDecimal());
        Assert.False(summary.GetProperty("countsNotForNursery").GetBoolean());

        var csv = await nursery.Owner.GetStringAsync(Route("/api/money/export.csv"), Cancellation);
        Assert.Contains("\"Garlic for the garden\",20.00,4.00,24.00,,No", csv, StringComparison.Ordinal);
        Assert.Contains("\"Chilli Jalapeno\",10.00,0.00,10.00,,Yes", csv, StringComparison.Ordinal);

        using (var counted = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", hasLogo = false, vatRegistered = false, paymentTermsDays = 30, countNotForNurserySpending = true }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, counted.StatusCode);
        }

        summary = await SummaryAsync(nursery.Owner);
        Assert.Equal(34m, summary.GetProperty("months")[0].GetProperty("spending").GetDecimal());
        Assert.Equal(0m, summary.GetProperty("notForNurseryLeftOut").GetDecimal());
        Assert.True(summary.GetProperty("countsNotForNursery").GetBoolean());

        // An app that doesn't know about the setting leaves it as it is.
        using (var older = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", hasLogo = false, vatRegistered = false, paymentTermsDays = 30 }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, older.StatusCode);
        }

        var details = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/nursery"), Cancellation);
        Assert.True(details.GetProperty("countNotForNurserySpending").GetBoolean());
    }

    [Fact]
    public async Task Voiding_needs_a_reason_and_is_refused_while_its_seed_is_the_only_record_but_a_duplicate_can_go()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        object[] lines = [new { description = "Chilli Jalapeno", quantity = 4, netCost = 3.66m, vat = 0m, kind = "Seed" }];
        var first = await AddPurchaseAsync(nursery.Owner, supplier, "SS299422", lines);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, $"/api/purchases/{first}/void", new { reason = "  " }));
        using (var refused = await nursery.Owner.PostAsJsonAsync(Route($"/api/purchases/{first}/void"), new { reason = "Family use" }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
            Assert.Equal("SeedHeld", (await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("reason").GetString());
        }

        // Entered twice: the copy can be voided, and its seed is set aside so it isn't in stock twice.
        var copy = await AddPurchaseAsync(nursery.Owner, supplier, "ss299422 ", lines);
        var copyStock = Line(await PurchaseAsync(nursery.Owner, copy), "Chilli Jalapeno").GetProperty("seedStockId").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{copy}/void", new { reason = "Entered twice" }));
        Assert.Equal("Discarded", await SeedStatusAsync(nursery.Owner, copyStock));
        var keptStock = Line(await PurchaseAsync(nursery.Owner, first), "Chilli Jalapeno").GetProperty("seedStockId").GetGuid();
        Assert.Equal("Held", await SeedStatusAsync(nursery.Owner, keptStock));

        var voided = await PurchaseAsync(nursery.Owner, copy);
        Assert.True(voided.GetProperty("voided").GetBoolean());
        Assert.Equal("Entered twice", voided.GetProperty("voidReason").GetString());
        Assert.False(string.IsNullOrEmpty(voided.GetProperty("voidedByName").GetString()));
        Assert.False(voided.GetProperty("corrected").GetBoolean());

        // Now the only copy left, the first can't go.
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/purchases/{first}/void", new { reason = "Entered twice" }));

        // Supplies with no stock can be voided with a reason.
        var sundries = await AddPurchaseAsync(nursery.Owner, supplier, null, new { description = "Compost", netCost = 5m, vat = 1m, kind = "Sundries" });
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{sundries}/void", new { reason = "Wrong supplier" }));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Voiding_refuses_a_matching_invoice_reference_without_matching_nursery_seed(bool setAsideMatchingStock)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var owner = nursery.Owner;
        var supplier = await AddSupplierAsync(owner);
        var seed = new { description = "Chilli Jalapeno", quantity = 4, netCost = 3.66m, vat = 0m, kind = "Seed" };
        var original = await AddPurchaseAsync(owner, supplier, "SS299422", seed);
        if (setAsideMatchingStock)
        {
            var copy = await AddPurchaseAsync(owner, supplier, "ss299422 ", seed);
            var line = Line(await PurchaseAsync(owner, copy), seed.description);
            Assert.Equal(HttpStatusCode.NoContent, await MarkAsync(owner, copy, line.GetProperty("id").GetGuid(), true));
        }
        else
        {
            await AddPurchaseAsync(owner, supplier, "ss299422 ", new { description = "Compost", netCost = 5m, vat = 1m, kind = "Sundries" });
        }

        using var refused = await PostAsync(owner, $"/api/purchases/{original}/void", new { reason = "Entered twice" });
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal("SeedHeld", (await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("reason").GetString());
        var purchase = await PurchaseAsync(owner, original);
        Assert.False(purchase.GetProperty("voided").GetBoolean());
        Assert.Equal("Held", await SeedStatusAsync(owner, Line(purchase, seed.description).GetProperty("seedStockId").GetGuid()));
    }

    [Fact]
    public async Task Changing_an_invoice_keeps_the_mark_records_why_and_refuses_marking_stock_in_use()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Chilli Pepper");
        var id = await AddPurchaseAsync(nursery.Owner, supplier, "SS5",
            new { description = "Chilli Jalapeno", quantity = 4, netCost = 3.66m, vat = 0m, kind = "Seed" },
            new { description = "Onion sets", quantity = 1, netCost = 12.91m, vat = 0m, kind = "Seed" });
        var purchase = await PurchaseAsync(nursery.Owner, id);
        var chilli = Line(purchase, "Chilli Jalapeno");
        var onion = Line(purchase, "Onion sets");
        var onionStock = onion.GetProperty("seedStockId").GetGuid();

        var correctedId = Json(await PostForTextAsync(nursery.Owner, $"/api/purchases/{id}/correct", new
        {
            supplierId = supplier,
            purchasedOn = Today,
            reference = "SS5",
            lines = new object[]
            {
                new { replacesLineId = chilli.GetProperty("id").GetGuid(), description = "Chilli Jalapeno", quantity = 4, netCost = 3.66m, vat = 0m, kind = "Seed" },
                new { replacesLineId = onion.GetProperty("id").GetGuid(), description = "Onion sets", quantity = 1, netCost = 12.91m, vat = 0m, kind = "Seed", notForNursery = true },
            },
        })).GetProperty("id").GetGuid();

        var corrected = await PurchaseAsync(nursery.Owner, correctedId);
        Assert.True(Line(corrected, "Onion sets").GetProperty("notForNursery").GetBoolean());
        Assert.Equal(onionStock, Line(corrected, "Onion sets").GetProperty("seedStockId").GetGuid());
        Assert.Equal("Discarded", await SeedStatusAsync(nursery.Owner, onionStock));
        var old = await PurchaseAsync(nursery.Owner, id);
        Assert.Equal("Changed", old.GetProperty("voidReason").GetString());
        Assert.True(old.GetProperty("corrected").GetBoolean());

        // Once its seed is sown, a line is nursery stock and a change can't mark it.
        var chilliStock = Line(corrected, "Chilli Jalapeno").GetProperty("seedStockId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/batches", Sowing(plant, chilliStock)));
        using var inUse = await nursery.Owner.PostAsJsonAsync(Route($"/api/purchases/{correctedId}/correct"), new
        {
            supplierId = supplier,
            purchasedOn = Today,
            reference = "SS5",
            lines = new object[]
            {
                new { replacesLineId = Line(corrected, "Chilli Jalapeno").GetProperty("id").GetGuid(), description = "Chilli Jalapeno", quantity = 4, netCost = 3.66m, vat = 0m, kind = "Seed", notForNursery = true },
                new { replacesLineId = Line(corrected, "Onion sets").GetProperty("id").GetGuid(), description = "Onion sets", quantity = 1, netCost = 12.91m, vat = 0m, kind = "Seed", notForNursery = true },
            },
        }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, inUse.StatusCode);
        Assert.Equal("LineInUse", (await inUse.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("reason").GetString());
    }
}
