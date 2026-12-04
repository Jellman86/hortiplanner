using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Buying;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class SeedStockTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    private static async Task<Guid> AddSupplierAsync(HttpClient owner, string name = "Moles Seeds", string? supplies = "Vegetable and flower seed") =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name, supplies, passportRegistrationNumber = "UK-12345" })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddPlantAsync(HttpClient owner, string commonName, string? variety = null, string? botanicalName = null) =>
        Json(await PostForTextAsync(owner, "/api/plants", new { commonName, variety, botanicalName, vatBand = "Standard" })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddSiteAsync(HttpClient owner, string name = "Seed Fridge") =>
        Json(await PostForTextAsync(owner, "/api/locations", new { name, kind = "Site" })).GetProperty("id").GetGuid();

    [Fact]
    public async Task Purchase_seed_lines_create_seed_stock_with_parsed_cues_and_matched_plant()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var tomato = await AddPlantAsync(nursery.Owner, "Tomato", "Moneymaker", "Solanum lycopersicum");

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today,
            reference = "MS-100",
            lines = new object[]
            {
                new { description = "Tomato Moneymaker - 250 seeds Lot AB-99 Sow by Dec 2027", quantity = 2, netCost = 10.00m, vat = 0m, kind = "Seed" },
                new { description = "Seed compost 60L", quantity = 1, netCost = 8.00m, vat = 1.60m, kind = "Sundries" },
            },
        })).GetProperty("id").GetGuid();

        var stock = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation);
        var item = Assert.Single(stock.EnumerateArray());
        Assert.Equal(tomato, item.GetProperty("plantId").GetGuid());
        Assert.Equal(2m, item.GetProperty("initialAmount").GetDecimal());
        Assert.Equal(2m, item.GetProperty("remainingAmount").GetDecimal());
        Assert.Equal(250, item.GetProperty("seedsPerPacket").GetInt32());
        Assert.Equal("AB-99", item.GetProperty("sourceReference").GetString());
        Assert.Equal("2027-12-31", item.GetProperty("sowBy").GetString());
        Assert.Equal("Held", item.GetProperty("status").GetString());
        Assert.Equal("Required", item.GetProperty("passportRequirement").GetString());
        Assert.False(item.GetProperty("hasValidPassport").GetBoolean());
        Assert.Equal(10.00m, item.GetProperty("netCost").GetDecimal());

        var purchase = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        var seedLine = purchase.GetProperty("lines").EnumerateArray().First(l => string.Equals(l.GetProperty("kind").GetString(), "Seed", StringComparison.Ordinal));
        Assert.Equal(item.GetProperty("id").GetGuid(), seedLine.GetProperty("seedStockId").GetGuid());
    }

    private static async Task<(Guid StockId, Guid PurchaseLineId)> AddSeedPurchaseStockAsync(
        HttpClient owner,
        Guid supplierId,
        string description,
        int quantity,
        decimal netCost)
    {
        var purchaseId = Json(await PostForTextAsync(owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today,
            lines = new object[] { new { description, quantity, netCost, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var stockItem = (await owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation)).EnumerateArray().Single();
        return (stockItem.GetProperty("id").GetGuid(), stockItem.GetProperty("purchaseLineId").GetGuid());
    }

    private static async Task<JsonElement> SowFromStockAsync(HttpClient client, Guid plantId, Guid stockId, decimal? used, Guid? eventId = null, string? packetShare = null) =>
        Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = eventId ?? Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId,
            quantity = packetShare is null ? 50 : 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = packetShare is null ? "Counted" : "Packet",
            packetShare,
            seedStockId = stockId,
            seedStockUsed = used,
        }));

    [Fact]
    public async Task Sowing_from_seed_stock_draws_down_and_allocates_exact_half_packet_cost_and_undo_restores_stock()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Lavender", "Hidcote", "Lavandula angustifolia");
        var (stockId, purchaseLineId) = await AddSeedPurchaseStockAsync(nursery.Owner, supplier, "Lavender Hidcote 500 seeds", 1, 10.00m);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 100,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            purchaseLineId,
        }));

        var sowEventId = Guid.CreateVersion7();
        var batchId = (await SowFromStockAsync(nursery.Owner, plant, stockId, 0.5m, sowEventId, "Half")).GetProperty("batchId").GetGuid();

        var item = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(0.5m, item.GetProperty("remainingAmount").GetDecimal());
        Assert.Equal("PartlySown", item.GetProperty("status").GetString());
        Assert.True(item.GetProperty("unitLocked").GetBoolean());

        var unitEdit = await nursery.Owner.PutAsJsonAsync(Route($"/api/seed-stock/{stockId}"), new
        {
            description = "Lavender Hidcote 500 seeds",
            unit = "Grams",
            initialAmount = 1m,
            plantId = plant,
            originCountry = "GB",
        }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, unitEdit.StatusCode);

        var costing = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/costing"), Cancellation);
        Assert.Equal(5.00m, costing.GetProperty("material").GetProperty("cost").GetProperty("beforeVat").GetDecimal());
        Assert.Equal(5.00m, costing.GetProperty("material").GetProperty("cost").GetProperty("withVat").GetDecimal());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/events/{sowEventId}/correct", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow }));

        var afterUndo = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(1m, afterUndo.GetProperty("remainingAmount").GetDecimal());
        Assert.Equal("Held", afterUndo.GetProperty("status").GetString());
        Assert.False(afterUndo.GetProperty("unitLocked").GetBoolean());
    }

    [Fact]
    public async Task Unmeasured_sowing_marks_remaining_uncertain_until_finished_and_rejects_further_sowing()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner, "Cosmos", "Purity", "Cosmos bipinnatus");

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            plantId = plant,
            description = "Cosmos Purity 100 seeds",
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        // Unmeasured sowing (seedStockUsed omitted).
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Part",
            seedStockId = stockId,
        }));

        var afterSow = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.True(afterSow.GetProperty("remainingUncertain").GetBoolean());
        Assert.Equal("PartlySown", afterSow.GetProperty("status").GetString());

        // Reconcile via Finish (and retry idempotently).
        var adjustId = Guid.CreateVersion7();
        var adjustBody = new { adjustmentId = adjustId, kind = "Finish", note = "Packet emptied" };
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{stockId}/adjust", adjustBody));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{stockId}/adjust", adjustBody));

        var finished = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal("UsedUp", finished.GetProperty("status").GetString());
        Assert.False(finished.GetProperty("remainingUncertain").GetBoolean());
        Assert.Equal(0m, finished.GetProperty("remainingAmount").GetDecimal());

        // Further sowing is refused.
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 20,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            seedStockId = stockId,
            seedStockUsed = 0.25m,
        }));
    }

    [Fact]
    public async Task Purchase_void_marks_financial_voided_and_correction_moves_stock_without_duplicating()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Basil", "Genovese", "Ocimum basilicum");
        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today,
            lines = new object[] { new { description = "Basil Genovese 500 seeds", quantity = 2, netCost = 6.00m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var purchase = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        var oldLineId = purchase.GetProperty("lines")[0].GetProperty("id").GetGuid();
        var stockId = purchase.GetProperty("lines")[0].GetProperty("seedStockId").GetGuid();

        await SowFromStockAsync(nursery.Owner, plant, stockId, 1m);

        var badCorrect = await nursery.Owner.PostAsJsonAsync(Route($"/api/purchases/{purchaseId}/correct"), new
        {
            supplierId = supplier,
            purchasedOn = Today,
            lines = new object[] { new { replacesLineId = oldLineId, description = "Basil Genovese", quantity = 2, netCost = 6.00m, vat = 0m, kind = "Sundries" } },
        }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, badCorrect.StatusCode);
        Assert.Equal("SeedStockLineNotSeed", (await badCorrect.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("reason").GetString());

        var correctedId = Json(await PostForTextAsync(nursery.Owner, $"/api/purchases/{purchaseId}/correct", new
        {
            supplierId = supplier,
            purchasedOn = Today,
            lines = new object[] { new { replacesLineId = oldLineId, description = "Basil Genovese 500 seeds", quantity = 2, netCost = 8.00m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var only = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/seed-stock?includeFinished=true"), Cancellation)).EnumerateArray());
        Assert.Equal(stockId, only.GetProperty("id").GetGuid());
        Assert.Equal(correctedId, only.GetProperty("purchaseId").GetGuid());
        Assert.Equal(8.00m, only.GetProperty("netCost").GetDecimal());

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{correctedId}/void"));
        var voidedItem = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.True(voidedItem.GetProperty("financialVoided").GetBoolean());
        Assert.Equal("PartlySown", voidedItem.GetProperty("status").GetString());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{stockId}/cost", new
        {
            eventId = Guid.CreateVersion7(),
            answer = "Amount",
            acquiredOn = Today,
            amount = 12.00m,
            vatBand = "Zero",
            includesVat = true,
        }));
        Assert.Equal(12.00m, (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item").GetProperty("netCost").GetDecimal());
    }

    [Fact]
    public async Task Staff_cannot_see_or_set_seed_stock_costs_and_active_stock_blocks_archiving_place()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var placeId = await AddSiteAsync(nursery.Owner, "Seed Cupboard");
        var plantId = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Spencer", "Lathyrus odoratus");

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            plantId,
            locationId = placeId,
            description = "Sweet Pea Spencer 40 seeds",
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
            cost = new { eventId = Guid.CreateVersion7(), answer = "Amount", acquiredOn = Today, amount = 4.50m, vatBand = "Zero", includesVat = true },
        })).GetProperty("id").GetGuid();

        // Owner sees cost; staff does not.
        var ownerView = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(4.50m, ownerView.GetProperty("netCost").GetDecimal());

        var staffView = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(JsonValueKind.Null, staffView.GetProperty("netCost").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffView.GetProperty("vat").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffView.GetProperty("costAnswer").ValueKind);

        // Staff cannot post standalone cost.
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{stockId}/cost", new
        {
            eventId = Guid.CreateVersion7(),
            answer = "Free",
            acquiredOn = Today,
        }));

        // Archiving the place while seed stock is held there is refused (HasSeedStock).
        var archive = await nursery.Owner.PostAsync(Route($"/api/locations/{placeId}/archive"), null, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, archive.StatusCode);
        Assert.Equal("HasSeedStock", (await archive.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Seed_stock_received_passport_is_immutable_and_inherited_by_sown_batches_in_trace()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var tomato = await AddPlantAsync(nursery.Owner, "Tomato", "Gardener's Delight", "Solanum lycopersicum");

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            plantId = tomato,
            supplierId = supplier,
            description = "Tomato Gardener's Delight 100 seeds",
            unit = "Packets",
            initialAmount = 1m,
            sourceReference = "TOM-88",
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        var passportId = Json(await PostForTextAsync(nursery.Owner, "/api/received-passports", new
        {
            seedStockId = stockId,
            supplierId = supplier,
            receivedOn = Today,
            partA = "Solanum lycopersicum",
            partB = "UK-12345",
            partC = "TOM-88",
            partD = "GB",
        })).GetProperty("id").GetGuid();

        // Immutability trigger blocks changing seed_stock_id on received_passports.
        using (var scope = nursery.App.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            var ex = await Assert.ThrowsAsync<PostgresException>(() =>
                db.Database.ExecuteSqlInterpolatedAsync($"UPDATE received_passports SET seed_stock_id = {Guid.CreateVersion7()} WHERE id = {passportId}", Cancellation));
            Assert.Contains("append-only", ex.Message, StringComparison.OrdinalIgnoreCase);
        }

        // Sow a batch from the stock and verify Trace shows the inherited seed stock passport.
        var batchId = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = tomato,
            quantity = 30,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            seedStockId = stockId,
            seedStockUsed = 0.5m,
        })).GetProperty("batchId").GetGuid();

        var trace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/trace"), Cancellation);
        var passports = trace.GetProperty("receivedPassports").EnumerateArray().ToList();
        Assert.Contains(passports, p => string.Equals(p.GetProperty("partC").GetString(), "TOM-88", StringComparison.Ordinal));
    }

    [Fact]
    public void Seed_passport_rules_and_line_parser_follow_exact_specifications()
    {
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate("Solanum lycopersicum", "Tomato"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate("Capsicum annuum", "Sweet pepper"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate("Phaseolus vulgaris", "French bean"));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Vicia faba", "Broad bean"));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate(null, "Tomato"));
        Assert.Equal(SeedPassportRequirement.NotRequired, SeedPassportRules.Evaluate("Lavandula angustifolia", "Lavender"));

        Assert.False(SeedLineParser.IsSeedCue("Seed compost 60L"));
        Assert.False(SeedLineParser.IsSeedCue("Seed trays pack of 10"));
        Assert.True(SeedLineParser.IsSeedCue("Tomato Sungold 250 seeds"));
        var bare = SeedLineParser.Parse("Cosmos Purity - 200");
        Assert.Equal(200, bare.SeedsPerPacket);
        Assert.Contains("seedsPerPacket", bare.UnsureFields, StringComparer.Ordinal);
    }
}
