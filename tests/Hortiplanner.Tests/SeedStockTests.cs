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

    /// <summary>Recent says which packet the seed came from, so "Do it again" takes the same number out of it.</summary>
    [Fact]
    public async Task Recent_work_names_the_packet_so_sowing_again_takes_seed_from_it()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner, "Lavender", "Hidcote", "Lavandula angustifolia");
        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new { description = "Lavender Hidcote", plantId = plant, initialAmount = 120m, unit = "Seeds", originCountry = "GB" })).GetProperty("id").GetGuid();
        await SowFromStockAsync(nursery.Owner, plant, stockId, used: null);

        var line = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/events/recent"), Cancellation))[0].GetProperty("lines")[0];
        Assert.Equal(stockId, line.GetProperty("seedStockId").GetGuid());

        await SowFromStockAsync(nursery.Owner, plant, line.GetProperty("seedStockId").GetGuid(), used: null);
        var item = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(20m, item.GetProperty("remainingAmount").GetDecimal());
    }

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

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/purchases/{correctedId}/void", new { reason = "Entered twice" }));
        await LegacyVoids.VoidAsync(nursery, correctedId);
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
            copiedFromLabelConfirmed = true,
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
    public async Task Initial_amount_can_increase_or_trim_above_used_amount_while_closed_lots_and_unit_changes_are_guarded()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var tomato = await AddPlantAsync(nursery.Owner, "Tomato", "Moneymaker", "Solanum lycopersicum");
        var (stockId, _) = await AddSeedPurchaseStockAsync(nursery.Owner, supplier, "Tomato Moneymaker - 100 seeds", quantity: 1, netCost: 3.50m);

        var sown = await SowFromStockAsync(nursery.Owner, tomato, stockId, used: 1m, packetShare: "Whole");
        var batchId = sown.GetProperty("batchId").GetGuid();

        Assert.Equal(HttpStatusCode.NoContent, await UpdateSeedStockAmountAsync(nursery.Owner, stockId, tomato, supplier, "Packets", 3m));
        var detail = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(3m, detail.GetProperty("initialAmount").GetDecimal());
        Assert.Equal(2m, detail.GetProperty("remainingAmount").GetDecimal());

        Assert.Equal(HttpStatusCode.Conflict, await UpdateSeedStockAmountAsync(nursery.Owner, stockId, tomato, supplier, "Packets", 0.5m, expectedReason: "BelowUsedAmount"));
        Assert.Equal(HttpStatusCode.Conflict, await UpdateSeedStockAmountAsync(nursery.Owner, stockId, tomato, supplier, "Seeds", 3m, expectedReason: "UnitLocked"));

        using (var belowZero = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{stockId}/adjust"), new { adjustmentId = Guid.CreateVersion7(), kind = "Adjust", amount = -3m, note = "Too low" }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Conflict, belowZero.StatusCode);
            Assert.Equal("BelowZero", (await belowZero.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
        }

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{stockId}/adjust", new { adjustmentId = Guid.CreateVersion7(), kind = "Finish", note = "Season done" }));
        Assert.Equal(HttpStatusCode.Conflict, await UpdateSeedStockAmountAsync(nursery.Owner, stockId, tomato, supplier, "Packets", 4m, expectedReason: "LotClosed"));

        using (var adjustClosed = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{stockId}/adjust"), new { adjustmentId = Guid.CreateVersion7(), kind = "Adjust", amount = 1m }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Conflict, adjustClosed.StatusCode);
            Assert.Equal("LotClosed", (await adjustClosed.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
        }

        using (var batchEditClosed = await nursery.Owner.PutAsJsonAsync(Route($"/api/batches/{batchId}"), new { plantId = tomato, source = "SeedLot", originCountry = "GB", updateSeedStockUsed = true, seedStockUsed = 0.5m }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Conflict, batchEditClosed.StatusCode);
            Assert.Equal("SeedStockClosed", (await batchEditClosed.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
        }
    }

    private static async Task<HttpStatusCode> UpdateSeedStockAmountAsync(
        HttpClient owner,
        Guid stockId,
        Guid plantId,
        Guid supplierId,
        string unit,
        decimal initialAmount,
        string? expectedReason = null)
    {
        using var response = await owner.PutAsJsonAsync(Route($"/api/seed-stock/{stockId}"), new
        {
            description = "Tomato Moneymaker - 100 seeds",
            unit,
            initialAmount,
            plantId,
            supplierId,
            originCountry = "GB",
        }, Cancellation);
        if (expectedReason is not null)
        {
            Assert.Equal(expectedReason, (await response.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
        }

        return response.StatusCode;
    }

    [Fact]
    public async Task Purchase_correction_updates_carried_unsown_packets_and_sown_undo_clears_seed_stock_used()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Cosmos", "Purity", "Cosmos bipinnatus");

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new { supplierId = supplier, purchasedOn = Today, reference = "COS-1", lines = new object[] { new { description = "Cosmos Purity 100 Seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" } } })).GetProperty("id").GetGuid();
        var line = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation)).GetProperty("lines").EnumerateArray());
        var lineId = line.GetProperty("id").GetGuid();
        var stockId = line.GetProperty("seedStockId").GetGuid();

        var correctedId = Json(await PostForTextAsync(nursery.Owner, $"/api/purchases/{purchaseId}/correct", new { supplierId = supplier, purchasedOn = Today, reference = "COS-1A", lines = new object[] { new { description = "Cosmos Purity 100 Seeds", quantity = 3, netCost = 6.00m, vat = 0m, kind = "Seed", replacesLineId = lineId } } })).GetProperty("id").GetGuid();
        Assert.NotEqual(purchaseId, correctedId);

        var stockAfterCorrection = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(3m, stockAfterCorrection.GetProperty("initialAmount").GetDecimal());
        Assert.Equal(3m, stockAfterCorrection.GetProperty("remainingAmount").GetDecimal());

        var correctedLineId = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{correctedId}"), Cancellation)).GetProperty("lines").EnumerateArray()).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await UpdateSeedStockAmountAsync(nursery.Owner, stockId, plant, supplier, "Packets", 5m));
        _ = await PostForTextAsync(nursery.Owner, $"/api/purchases/{correctedId}/correct", new { supplierId = supplier, purchasedOn = Today, reference = "COS-1B", lines = new object[] { new { description = "Cosmos Purity 100 Seeds", quantity = 3, netCost = 6.00m, vat = 0m, kind = "Seed", replacesLineId = correctedLineId } } });
        Assert.Equal(5m, (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item").GetProperty("initialAmount").GetDecimal());

        var sowEventId = Guid.CreateVersion7();
        var batchId = (await SowFromStockAsync(nursery.Owner, plant, stockId, used: 1m, eventId: sowEventId, packetShare: "Whole")).GetProperty("batchId").GetGuid();
        Assert.Equal(4m, (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item").GetProperty("remainingAmount").GetDecimal());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/events/{sowEventId}/correct", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow }));
        Assert.Equal(5m, (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item").GetProperty("remainingAmount").GetDecimal());

        using var scope = nursery.App.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        Assert.Null(await db.Batches.Where(b => b.Id == batchId).Select(b => b.SeedStockUsed).SingleAsync(Cancellation));
    }

    [Fact]
    public async Task Confirmed_balance_locks_starting_amount_edits_with_balance_confirmed()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Spencer", "Lathyrus odoratus");
        var (stockId, _) = await AddSeedPurchaseStockAsync(nursery.Owner, supplier, "Sweet Pea Spencer", quantity: 2, netCost: 4.00m);

        _ = await SowFromStockAsync(nursery.Owner, plant, stockId, used: null, packetShare: "Part");
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{stockId}/confirm-balance", new
        {
            requestId = Guid.CreateVersion7(),
            remainingAmount = 1.5m,
            note = "Half of first packet left",
        }));

        var confirmed = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.True(confirmed.GetProperty("balanceConfirmed").GetBoolean());
        Assert.False(confirmed.GetProperty("isClosed").GetBoolean());
        Assert.Equal(HttpStatusCode.Conflict, await UpdateSeedStockAmountAsync(nursery.Owner, stockId, plant, supplier, "Packets", 3m, expectedReason: "BalanceConfirmed"));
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

    [Fact]
    public void Seed_passport_rules_detect_description_markers_and_avoid_sweet_pea_false_positives()
    {
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate(null, null, "(PP A:Solanum lycopersicum)"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate(null, "Sunflower", "(PP A.Helianthus annuus B.GB40557 C.Lot D.GB)"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate(null, null, "(PLANT PASSPORT GB 40557)"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate(null, null, "Tomato Moneymaker PPPORT 123"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate(null, null, "Onion Bedfordshire PPP"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate(null, null, "Helianthus annuus Giant 50 seeds"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate(null, null, "Capsicum annuum Jalapeno"));
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate(null, null, "Allium cepa Ailsa Craig"));

        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate(null, "Tomato"));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Allium", "Onion"));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Solanum", null));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Brassica", null));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Phaseolus", null));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Pisum", null));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Vicia", null));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Allium sp.", "Ornamental allium"));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate(null, "Foxglove", "approx. 250 seeds"));

        Assert.Equal(SeedPassportRequirement.NotRequired, SeedPassportRules.Evaluate("Allium schoenoprasum", "Chives"));
        Assert.Equal(SeedPassportRequirement.NotRequired, SeedPassportRules.Evaluate("Brassica oleracea", "Cabbage"));
        Assert.Equal(SeedPassportRequirement.NotRequired, SeedPassportRules.Evaluate("Lathyrus", "Sweet peas and vetchlings", "SWE 004 SWEET PEA Mammoth Mixed"));
        Assert.Equal(SeedPassportRequirement.NotRequired, SeedPassportRules.Evaluate("Rudbeckia", "Coneflower", "Rudbeckia spp. approx. 250 seeds"));
        Assert.Equal(SeedPassportRequirement.NotRequired, SeedPassportRules.Evaluate("Primula", "Primrose"));
        Assert.Equal(SeedPassportRequirement.NotRequired, SeedPassportRules.Evaluate("Scabiosa", "Scabious"));

        Assert.False(SeedPassportRules.HasRegulatedDescription("approx. 250 seeds"));
        Assert.False(SeedPassportRules.HasRegulatedDescription("Rudbeckia spp."));
        Assert.False(SeedPassportRules.HasRegulatedHint("Sweet pea", "SWE 408 SWEET PEA Old Spice"));
        Assert.False(SeedPassportRules.HasRegulatedHint("Chickpea", "Chickpeas 100 seeds"));
        Assert.True(SeedPassportRules.HasRegulatedHint("Garden pea", "Peas Kelvedon Wonder"));
        Assert.True(SeedPassportRules.HasRegulatedHint(null, "Tomatoes mixed"));
    }

    [Fact]
    public async Task Filling_seeds_per_packet_later_backfills_unmeasured_counted_batches_within_pool()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plantId = await AddPlantAsync(nursery.Owner, "Cornflower", "Blackball", "Centaurea cyanus");

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Cornflower Blackball packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        var batchId = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-5),
            plantId,
            quantity = 50,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Counted",
            seedStockId = stockId,
        })).GetProperty("batchId").GetGuid();

        var before = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.True(before.GetProperty("remainingUncertain").GetBoolean());

        using var updateRes = await nursery.Owner.PutAsJsonAsync(Route($"/api/seed-stock/{stockId}"), new
        {
            description = "Cornflower Blackball packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            seedsPerPacket = 100,
            originCountry = "GB",
        }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, updateRes.StatusCode);

        var afterDetail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation);
        Assert.False(afterDetail.GetProperty("item").GetProperty("remainingUncertain").GetBoolean());
        Assert.Equal(0.5m, afterDetail.GetProperty("item").GetProperty("remainingAmount").GetDecimal());
        Assert.Equal(0.5m, afterDetail.GetProperty("batches").EnumerateArray().Single().GetProperty("used").GetDecimal());

        var batch = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}"), Cancellation);
        Assert.Equal(0.5m, batch.GetProperty("seedStockUsed").GetDecimal());
    }

    [Fact]
    public async Task Confirm_balance_distributes_empty_usage_idempotently_replays_partial_and_blocks_confirm_adjust()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plantId = await AddPlantAsync(nursery.Owner, "Cosmos", "Purity", "Cosmos bipinnatus");

        var emptyStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Cosmos 1 packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        var batchId = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            plantId,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Unknown",
            seedStockId = emptyStockId,
        })).GetProperty("batchId").GetGuid();

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{emptyStockId}/adjust", new
        {
            adjustmentId = Guid.CreateVersion7(),
            kind = "Confirm",
            amount = 0.5m,
        }));

        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{emptyStockId}/confirm-balance", new
        {
            requestId = Guid.CreateVersion7(),
            remainingAmount = 0m,
        }));

        var emptyBatch = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}"), Cancellation);
        Assert.Equal(1m, emptyBatch.GetProperty("seedStockUsed").GetDecimal());

        await AssertPartialConfirmReplayAsync(nursery, plantId);
    }

    private static async Task AssertPartialConfirmReplayAsync(TwoPersonNursery nursery, Guid plantId)
    {
        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Cosmos partial packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
            plantId,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Part",
            seedStockId = stockId,
        });

        var reqId = Guid.CreateVersion7();
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{stockId}/confirm-balance", new { requestId = reqId, remainingAmount = 0.5m }));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{stockId}/confirm-balance", new { requestId = reqId, remainingAmount = 0.5m }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{stockId}/confirm-balance", new { requestId = reqId, remainingAmount = 0.25m }));

        using var overStart = await nursery.Staff.PostAsJsonAsync(Route("/api/batches"), new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Part",
            seedStockId = stockId,
            seedStockUsed = 0.8m,
        }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, overStart.StatusCode);
        Assert.Equal("ExceedsRemainingSeed", Json(await overStart.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Staff_seed_stock_views_redact_invoice_references_and_start_batch_passport_attaches_to_stock()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var tomato = await AddPlantAsync(nursery.Owner, "Tomato", "Alicante", "Solanum lycopersicum");

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today.AddDays(-3),
            reference = "INV-SECRET-9",
            lines = new object[]
            {
                new { description = "Tomato Alicante 100 seeds INV-SECRET-9", quantity = 2, netCost = 6.00m, vat = 0m, kind = "Seed" },
            },
        })).GetProperty("id").GetGuid();

        var ownerList = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation);
        var ownerStock = Assert.Single(ownerList.EnumerateArray());
        var stockId = ownerStock.GetProperty("id").GetGuid();
        Assert.Equal("INV-SECRET-9", ownerStock.GetProperty("supplierDocumentRef").GetString());

        var staffList = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/seed-stock"), Cancellation);
        var staffRow = staffList.EnumerateArray().Single(r => r.GetProperty("id").GetGuid() == stockId);
        Assert.Equal(JsonValueKind.Null, staffRow.GetProperty("purchaseId").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffRow.GetProperty("purchaseLineId").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffRow.GetProperty("supplierDocumentRef").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffRow.GetProperty("acquiredOn").ValueKind);

        var staffDetail = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(JsonValueKind.Null, staffDetail.GetProperty("purchaseLineId").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffDetail.GetProperty("supplierDocumentRef").ValueKind);

        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
            plantId = tomato,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Whole",
            seedStockId = stockId,
            seedPassport = new { receivedOn = Today.AddDays(-2), partA = "Solanum lycopersicum", partB = "UK-12345", partC = "TOM-LOT", partD = "gb" },
        }));
        var batchId = started.GetProperty("batchId").GetGuid();

        var afterStock = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.True(afterStock.GetProperty("hasValidPassport").GetBoolean());

        var batchPassports = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/received-passports?batchId={batchId}"), Cancellation);
        var storedPassport = Assert.Single(batchPassports.EnumerateArray());
        Assert.Equal(stockId, storedPassport.GetProperty("seedStockId").GetGuid());
        Assert.Equal("GB", storedPassport.GetProperty("partD").GetString());

        var queue = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.DoesNotContain(queue.GetProperty("items").EnumerateArray(), i =>
            string.Equals(i.GetProperty("category").GetString(), "SeedPassportMissing", StringComparison.Ordinal)
            && i.GetProperty("seedStockId").GetGuid() == stockId);
    }

    [Fact]
    public async Task Purchase_ingestion_cleans_seed_stock_description_moves_noise_to_notes_and_honors_explicit_match()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Moles Seeds");
        var explicitPlant = await AddPlantAsync(nursery.Owner, "Sunflower", "Dwarf Sunray Yellow F1", "Helianthus annuus");

        const string rawRegulatedLine =
            "GGTOM 107 TOMATO Sweet Aperitif (PPP A.Solanum lycopersicum B. GB40557 C.lot no below D. NL)";
        const string rawExplicitLine =
            "HEL 040 SP SUNFLOWER DWARF SUNRAY YELLOW F1 250 SEEDS (LOWER GERM)";

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today,
            reference = "MS-INGEST-1",
            lines = new object[]
            {
                new { description = rawRegulatedLine, quantity = 1, netCost = 4.20m, vat = 0m, kind = "Seed" },
                new
                {
                    description = rawExplicitLine,
                    quantity = 2,
                    netCost = 6.00m,
                    vat = 1.20m,
                    kind = "Seed",
                    plantId = explicitPlant,
                    seedStockDescription = "Sunflower 'Dwarf Sunray Yellow F1'",
                },
            },
        })).GetProperty("id").GetGuid();

        var purchase = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        var lineDescriptions = purchase.GetProperty("lines").EnumerateArray()
            .Select(line => line.GetProperty("description").GetString())
            .ToList();
        Assert.Contains(rawRegulatedLine, lineDescriptions, StringComparer.Ordinal);
        Assert.Contains(rawExplicitLine, lineDescriptions, StringComparer.Ordinal);

        var stockList = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation);
        var items = stockList.EnumerateArray().ToList();
        Assert.Equal(2, items.Count);

        var unmatchedRegulated = items.Single(i => i.GetProperty("plantId").ValueKind == JsonValueKind.Null);
        Assert.Equal("Tomato Sweet Aperitif", unmatchedRegulated.GetProperty("description").GetString());
        Assert.Equal("NL", unmatchedRegulated.GetProperty("originCountry").GetString());
        Assert.Null(unmatchedRegulated.GetProperty("sourceReference").GetString());
        Assert.Equal("Required", unmatchedRegulated.GetProperty("passportRequirement").GetString());
        var regulatedNotes = unmatchedRegulated.GetProperty("notes").GetString() ?? string.Empty;
        Assert.Contains("Supplier code: GGTOM 107", regulatedNotes, StringComparison.Ordinal);
        Assert.Contains("Inline passport: A.Solanum lycopersicum B. GB40557 C.lot no below D. NL", regulatedNotes, StringComparison.Ordinal);

        var matchedLine = items.Single(i => i.GetProperty("plantId").ValueKind == JsonValueKind.String);
        Assert.Equal(explicitPlant, matchedLine.GetProperty("plantId").GetGuid());
        Assert.Equal("Sunflower 'Dwarf Sunray Yellow F1'", matchedLine.GetProperty("description").GetString());
        Assert.Equal("GB", matchedLine.GetProperty("originCountry").GetString());
        var explicitNotes = matchedLine.GetProperty("notes").GetString() ?? string.Empty;
        Assert.Contains("Supplier code: HEL 040 SP", explicitNotes, StringComparison.Ordinal);
        Assert.Contains("Note: LOWER GERM", explicitNotes, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Correcting_a_purchase_to_remove_or_reclassify_a_seed_line_sets_the_old_seed_aside()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);

        // Case 1: "Carriage" £4.50 read as Seed, corrected to Sundries.
        var carriage = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "COR04-CARRIAGE", [new { description = "Carriage", quantity = 1, netCost = 4.50m, vat = 0m, kind = "Seed" }]);
        await CorrectPurchaseAsync(nursery.Owner, carriage.Id, supplier, "COR04-CARRIAGE", [new { replacesLineId = carriage.Lines["Carriage"], description = "Carriage", quantity = 1, netCost = 4.50m, vat = 0m, kind = "Sundries" }]);

        // Case 2: "Cosmos 100 seeds" removed and added again in one correction (replacesLineId omitted).
        var cosmos = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "COR04-COSMOS", [new { description = "Cosmos 100 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" }]);
        await CorrectPurchaseAsync(nursery.Owner, cosmos.Id, supplier, "COR04-COSMOS", [new { description = "Cosmos 100 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" }]);

        // Case 3: Two-line invoice with the tomato line removed.
        var twoLine = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "COR04-TWO",
        [
            new { description = "Tomato 50 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" },
            new { description = "Basil 300 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" },
        ]);
        await CorrectPurchaseAsync(nursery.Owner, twoLine.Id, supplier, "COR04-TWO", [new { replacesLineId = twoLine.Lines["Basil 300 seeds"], description = "Basil 300 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" }]);

        static bool HasRef(JsonElement item, string docRef) =>
            string.Equals(item.GetProperty("supplierDocumentRef").GetString(), docRef, StringComparison.Ordinal);

        var active = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/seed-stock"), Cancellation)).EnumerateArray().ToList();
        Assert.DoesNotContain(active, item => HasRef(item, "COR04-CARRIAGE"));
        var activeCosmos = Assert.Single(active, item => HasRef(item, "COR04-COSMOS"));
        Assert.False(activeCosmos.GetProperty("financialVoided").GetBoolean());
        var activeTwo = Assert.Single(active, item => HasRef(item, "COR04-TWO"));
        Assert.Contains("Basil", activeTwo.GetProperty("description").GetString()!, StringComparison.Ordinal);

        var all = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/seed-stock?includeFinished=true"), Cancellation)).EnumerateArray().ToList();
        var carriageStock = Assert.Single(all, item => HasRef(item, "COR04-CARRIAGE"));
        Assert.Equal("Discarded", carriageStock.GetProperty("status").GetString());
        Assert.Equal(0m, carriageStock.GetProperty("remainingAmount").GetDecimal());
        Assert.True(carriageStock.GetProperty("financialVoided").GetBoolean());
        Assert.True(carriageStock.GetProperty("setAside").GetBoolean());

        var allCosmos = all.Where(item => HasRef(item, "COR04-COSMOS")).ToList();
        Assert.Equal(2, allCosmos.Count);
        var oldCosmos = Assert.Single(allCosmos, item => item.GetProperty("setAside").GetBoolean());
        Assert.Equal("Discarded", oldCosmos.GetProperty("status").GetString());
        Assert.Equal(0m, oldCosmos.GetProperty("remainingAmount").GetDecimal());
        Assert.True(oldCosmos.GetProperty("financialVoided").GetBoolean());
        var liveCosmos = Assert.Single(allCosmos, item => !item.GetProperty("setAside").GetBoolean());
        Assert.Equal("Held", liveCosmos.GetProperty("status").GetString());
        Assert.False(liveCosmos.GetProperty("financialVoided").GetBoolean());

        var allTwo = all.Where(item => HasRef(item, "COR04-TWO")).ToList();
        Assert.Equal(2, allTwo.Count);
        var oldTomato = Assert.Single(allTwo, item => item.GetProperty("description").GetString()!.Contains("Tomato", StringComparison.Ordinal));
        Assert.Equal("Discarded", oldTomato.GetProperty("status").GetString());
        Assert.Equal(0m, oldTomato.GetProperty("remainingAmount").GetDecimal());
        Assert.True(oldTomato.GetProperty("financialVoided").GetBoolean());
        Assert.True(oldTomato.GetProperty("setAside").GetBoolean());
        var liveBasil = Assert.Single(allTwo, item => item.GetProperty("description").GetString()!.Contains("Basil", StringComparison.Ordinal));
        Assert.Equal("Held", liveBasil.GetProperty("status").GetString());
        Assert.False(liveBasil.GetProperty("setAside").GetBoolean());
    }

    [Fact]
    public async Task Set_aside_seed_stock_cannot_be_linked_or_given_a_cost_while_manually_discarded_or_finished_lots_can()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);

        // Purchase P1 has Tomato and Basil; correct P1 to remove Tomato, setting that lot aside.
        var p1 = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "SETASIDE-P1",
        [
            new { description = "Tomato 50 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" },
            new { description = "Basil 300 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" },
        ]);
        var p1Saved = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{p1.Id}"), Cancellation);
        var oldTomatoStockId = p1Saved.GetProperty("lines").EnumerateArray()
            .Single(l => string.Equals(l.GetProperty("description").GetString(), "Tomato 50 seeds", StringComparison.Ordinal))
            .GetProperty("seedStockId").GetGuid();
        await CorrectPurchaseAsync(nursery.Owner, p1.Id, supplier, "SETASIDE-P1",
            [new { replacesLineId = p1.Lines["Basil 300 seeds"], description = "Basil 300 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" }]);

        // Buy Tomato again on P2, creating its own live lot.
        var p2 = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "SETASIDE-P2",
            [new { description = "Tomato 50 seeds", quantity = 1, netCost = 2.25m, vat = 0m, kind = "Seed" }]);
        var p2Line = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{p2.Id}"), Cancellation)).GetProperty("lines").EnumerateArray().Single();
        var (p2LineId, liveTomatoStockId) = (p2Line.GetProperty("id").GetGuid(), p2Line.GetProperty("seedStockId").GetGuid());

        // Linking or costing the set-aside lot must be refused and leave P2's live lot intact.
        using var linkRefused = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{oldTomatoStockId}/link-purchase-line"), new { purchaseLineId = p2LineId, fillMissingDetails = true }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, linkRefused.StatusCode);
        Assert.Equal("SeedStockSetAside", (await linkRefused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());

        var liveDetail = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{liveTomatoStockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(("Held", 1m, false), (liveDetail.GetProperty("status").GetString(), liveDetail.GetProperty("remainingAmount").GetDecimal(), liveDetail.GetProperty("setAside").GetBoolean()));

        var oldDetail = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{oldTomatoStockId}"), Cancellation)).GetProperty("item");
        Assert.True(oldDetail.GetProperty("setAside").GetBoolean());
        Assert.NotEqual(p2LineId, oldDetail.GetProperty("purchaseLineId").GetGuid());

        using var costRefused = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{oldTomatoStockId}/cost"), new { eventId = Guid.NewGuid(), answer = "Amount", acquiredOn = Today, amount = 2.00m, vatBand = "Zero", includesVat = true }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, costRefused.StatusCode);
        Assert.Equal("SeedStockSetAside", (await costRefused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());

        // Lots a person discarded or finished themselves (SetAsideAt == null) can still be linked and costed.
        var manualDiscardedId = await AddManualClosedLotAsync(nursery.Owner, "Manual discarded tomato", "Discard");
        var manualDetail = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{manualDiscardedId}"), Cancellation)).GetProperty("item");
        Assert.Equal(("Discarded", false), (manualDetail.GetProperty("status").GetString(), manualDetail.GetProperty("setAside").GetBoolean()));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{manualDiscardedId}/link-purchase-line", new { purchaseLineId = p2LineId, fillMissingDetails = true }));

        var manualCostedDiscard = await AddManualClosedLotAsync(nursery.Owner, "Manual discarded basil", "Discard");
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{manualCostedDiscard}/cost", new { eventId = Guid.NewGuid(), answer = "Amount", acquiredOn = Today, amount = 1.95m, vatBand = "Zero", includesVat = true }));

        var manualFinished = await AddManualClosedLotAsync(nursery.Owner, "Manual finished parsley", "Finish");
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{manualFinished}/cost", new { eventId = Guid.NewGuid(), answer = "Amount", acquiredOn = Today, amount = 1.50m, vatBand = "Zero", includesVat = true }));
    }

    [Fact]
    public async Task Set_aside_seed_stock_from_not_for_nursery_or_voided_duplicate_refuses_linking_and_costing_with_clear_reason()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Set Aside Ways Ltd", supplies = "Seeds" })).GetProperty("id").GetGuid();

        // Case 1: set aside via NotForNursery.
        var pNotForNursery = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "NFN-1",
            [new { description = "Runner Bean Personal", quantity = 1, netCost = 2.50m, vat = 0m, kind = "Seed" }]);
        var nfnLineId = pNotForNursery.Lines["Runner Bean Personal"];
        var nfnStockId = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{pNotForNursery.Id}"), Cancellation))
            .GetProperty("lines").EnumerateArray().Single().GetProperty("seedStockId").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{pNotForNursery.Id}/lines/{nfnLineId}/not-for-nursery", new { notForNursery = true }));

        // Case 2: set aside via voiding a duplicate purchase.
        var pLive = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "DUP-REF",
            [new { description = "Sweet Pea Duplicate", quantity = 1, netCost = 3.00m, vat = 0m, kind = "Seed" }]);
        var pDup = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "DUP-REF",
            [new { description = "Sweet Pea Duplicate", quantity = 1, netCost = 3.00m, vat = 0m, kind = "Seed" }]);
        var dupStockId = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{pDup.Id}"), Cancellation))
            .GetProperty("lines").EnumerateArray().Single().GetProperty("seedStockId").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{pDup.Id}/void", new { reason = "Duplicate entry" }));

        var pTarget = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "TARGET-LIVE",
            [new { description = "Target Fresh Seed", quantity = 1, netCost = 4.00m, vat = 0m, kind = "Seed" }]);
        var targetLine = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{pTarget.Id}"), Cancellation))
            .GetProperty("lines").EnumerateArray().Single();
        var (targetLineId, targetStockId) = (targetLine.GetProperty("id").GetGuid(), targetLine.GetProperty("seedStockId").GetGuid());

        foreach (var setAsideId in new[] { nfnStockId, dupStockId })
        {
            using var linkRes = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{setAsideId}/link-purchase-line"), new { purchaseLineId = targetLineId, fillMissingDetails = true }, Cancellation);
            Assert.Equal(HttpStatusCode.Conflict, linkRes.StatusCode);
            var linkBody = await linkRes.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
            Assert.Equal("SeedStockSetAside", linkBody.GetProperty("problem").GetString());
            Assert.Contains("not for the nursery", linkBody.GetProperty("message").GetString(), StringComparison.OrdinalIgnoreCase);

            using var costRes = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{setAsideId}/cost"), new { eventId = Guid.NewGuid(), answer = "Amount", acquiredOn = Today, amount = 2.50m, vatBand = "Zero", includesVat = true }, Cancellation);
            Assert.Equal(HttpStatusCode.Conflict, costRes.StatusCode);
            var costBody = await costRes.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
            Assert.Equal("SeedStockSetAside", costBody.GetProperty("problem").GetString());
            Assert.Contains("not for the nursery", costBody.GetProperty("message").GetString(), StringComparison.OrdinalIgnoreCase);
        }

        // Target live lot must remain untouched.
        var targetItem = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{targetStockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(("Held", 1m, false), (targetItem.GetProperty("status").GetString(), targetItem.GetProperty("remainingAmount").GetDecimal(), targetItem.GetProperty("setAside").GetBoolean()));
        Assert.NotEqual(Guid.Empty, pLive.Id);
    }

    [Fact]
    public async Task Supplier_invoice_seed_origin_defaults_to_GB_only_when_passports_are_on()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Border Seeds");
        var plant = await AddPlantAsync(nursery.Owner, "Foxglove");
        var store = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Seed Cupboard", kind = "Site" })).GetProperty("id").GetGuid();

        // With UK plant passports on, invoice seed without an inline passport defaults to GB while inline origin is kept.
        var pOn = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "PASS-ON-1",
        [
            new { description = "Foxglove Plain Seed 200 seeds", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" },
            new { description = "Basil (PP A: Ocimum basilicum B: NL-123 C: LOT-1 D: NL)", quantity = 1, netCost = 2.50m, vat = 0m, kind = "Seed" },
        ]);
        Assert.Equal("GB", await SeedOriginForPurchaseLineAsync(nursery.Owner, pOn.Id, "Foxglove Plain Seed 200 seeds"));
        Assert.Equal("NL", await SeedOriginForPurchaseLineAsync(nursery.Owner, pOn.Id, "Basil (PP A: Ocimum basilicum B: NL-123 C: LOT-1 D: NL)"));

        // Turn UK plant passports off: invoice seed must not default to GB, while explicit inline origin is still kept.
        await SetPassportsFeatureAsync(nursery.Owner, on: false);
        var pOff = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "PASS-OFF-1",
        [
            new { description = "Plain Seed While Passports Off", quantity = 2, netCost = 3.00m, vat = 0m, kind = "Seed" },
            new { description = "Thyme (PP A: Thymus vulgaris B: FR-456 C: LOT-2 D: FR)", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" },
            new { description = "Unmarked Later Seed", quantity = 1, netCost = 1.50m, vat = 0m, kind = "Seed", notForNursery = true },
        ]);
        var (blankStockId, blankOrigin) = await SeedForPurchaseLineAsync(nursery.Owner, pOff.Id, "Plain Seed While Passports Off");
        Assert.Equal(string.Empty, blankOrigin);
        Assert.Equal("FR", await SeedOriginForPurchaseLineAsync(nursery.Owner, pOff.Id, "Thyme (PP A: Thymus vulgaris B: FR-456 C: LOT-2 D: FR)"));

        // Unmarking Not-for-the-nursery and adding a seed line via purchase correction also leave origin blank.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{pOff.Id}/lines/{pOff.Lines["Unmarked Later Seed"]}/not-for-nursery", new { notForNursery = false }));
        Assert.Equal(string.Empty, await SeedOriginForPurchaseLineAsync(nursery.Owner, pOff.Id, "Unmarked Later Seed"));
        var correctedId = Json(await PostForTextAsync(nursery.Owner, $"/api/purchases/{pOff.Id}/correct", new
        {
            supplierId = supplier,
            purchasedOn = Today,
            reference = "PASS-OFF-1",
            lines = new object[]
            {
                new { replacesLineId = pOff.Lines["Plain Seed While Passports Off"], description = "Plain Seed While Passports Off", quantity = 2, netCost = 3.00m, vat = 0m, kind = "Seed" },
                new { description = "Added On Correction Seed", quantity = 1, netCost = 1.00m, vat = 0m, kind = "Seed" },
            },
        })).GetProperty("id").GetGuid();
        Assert.Equal(string.Empty, await SeedOriginForPurchaseLineAsync(nursery.Owner, correctedId, "Added On Correction Seed"));

        // Updating plant, location and packet details succeeds while passports are off, and lifecycles omit MissingOrigin.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{blankStockId}/match-plant", new { plantId = plant }));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{blankStockId}/fill-blanks", new { seedsPerPacket = 150 }));
        using (var updated = await nursery.Owner.PutAsJsonAsync(Route($"/api/seed-stock/{blankStockId}"), new { description = "Plain Seed While Passports Off", unit = "Packets", initialAmount = 2m, plantId = plant, supplierId = supplier, locationId = store, originCountry = "" }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, updated.StatusCode);
        }

        Assert.Null(await LifecycleGapReasonAsync(nursery.Owner, blankStockId));

        // Turning passports back on restores the GB default for new invoices and flags the earlier blank packet.
        await SetPassportsFeatureAsync(nursery.Owner, on: true);
        var pBackOn = await CreatePurchaseLinesAsync(nursery.Owner, supplier, "PASS-ON-2",
            [new { description = "Seed After Passports Re-enabled", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" }]);
        Assert.Equal("GB", await SeedOriginForPurchaseLineAsync(nursery.Owner, pBackOn.Id, "Seed After Passports Re-enabled"));
        Assert.Equal("MissingOrigin", await LifecycleGapReasonAsync(nursery.Owner, blankStockId));
    }

    [Fact]
    public async Task Changing_a_packet_without_mentioning_its_country_leaves_the_country_as_it_was()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await SetPassportsFeatureAsync(nursery.Owner, on: false);
        var french = await AddSeedAsync("Thyme", "FR");
        var unknown = await AddSeedAsync("Foxglove", "");

        await RenameAsync(french);
        Assert.Equal("FR", await OriginAsync(french));

        await SetPassportsFeatureAsync(nursery.Owner, on: true);
        await RenameAsync(french);
        await RenameAsync(unknown);
        Assert.Equal("FR", await OriginAsync(french));
        Assert.Equal(string.Empty, await OriginAsync(unknown));

        async Task<Guid> AddSeedAsync(string description, string originCountry) =>
            Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new { description, unit = "Packets", initialAmount = 1m, originCountry })).GetProperty("id").GetGuid();

        async Task RenameAsync(Guid id)
        {
            using var renamed = await nursery.Owner.PutAsJsonAsync(Route($"/api/seed-stock/{id}"), new { description = "Renamed", unit = "Packets", initialAmount = 1m }, Cancellation);
            Assert.Equal(HttpStatusCode.NoContent, renamed.StatusCode);
        }

        async Task<string?> OriginAsync(Guid id) =>
            (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{id}"), Cancellation)).GetProperty("item").GetProperty("originCountry").GetString();
    }

    private static async Task SetPassportsFeatureAsync(HttpClient owner, bool on)
    {
        using var res = await owner.PutAsJsonAsync(Route("/api/settings/features/Passports"), new { on }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
    }

    private static async Task<string?> LifecycleGapReasonAsync(HttpClient owner, Guid stockId)
    {
        var list = await owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles"), Cancellation);
        var row = list.EnumerateArray().Single(item => item.GetProperty("id").GetGuid() == stockId);
        var prop = row.GetProperty("provenanceGapReason");
        return prop.ValueKind == JsonValueKind.Null ? null : prop.GetString();
    }

    private static async Task<(Guid StockId, string Origin)> SeedForPurchaseLineAsync(HttpClient owner, Guid purchaseId, string description)
    {
        var purchase = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        var stockId = purchase.GetProperty("lines").EnumerateArray()
            .Single(line => string.Equals(line.GetProperty("description").GetString(), description, StringComparison.Ordinal))
            .GetProperty("seedStockId").GetGuid();
        var detail = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation);
        return (stockId, detail.GetProperty("item").GetProperty("originCountry").GetString()!);
    }

    private static async Task<string> SeedOriginForPurchaseLineAsync(HttpClient owner, Guid purchaseId, string description) =>
        (await SeedForPurchaseLineAsync(owner, purchaseId, description)).Origin;

    private static async Task<Guid> AddManualClosedLotAsync(HttpClient owner, string description, string kind)
    {
        var id = Json(await PostForTextAsync(owner, "/api/seed-stock", new { description, unit = "Packets", initialAmount = 1m, originCountry = "GB" })).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/seed-stock/{id}/adjust", new { adjustmentId = Guid.NewGuid(), kind, note = "Manual close" }));
        return id;
    }

    private static async Task<(Guid Id, Dictionary<string, Guid> Lines)> CreatePurchaseLinesAsync(HttpClient owner, Guid supplier, string reference, object[] lines)
    {
        var id = Json(await PostForTextAsync(owner, "/api/purchases", new { supplierId = supplier, purchasedOn = Today, reference, lines })).GetProperty("id").GetGuid();
        var saved = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{id}"), Cancellation);
        var lineIds = saved.GetProperty("lines").EnumerateArray()
            .ToDictionary(line => line.GetProperty("description").GetString()!, line => line.GetProperty("id").GetGuid(), StringComparer.Ordinal);
        return (id, lineIds);
    }

    private static async Task CorrectPurchaseAsync(HttpClient owner, Guid purchaseId, Guid supplier, string reference, object[] lines) =>
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/purchases/{purchaseId}/correct", new { supplierId = supplier, purchasedOn = Today, reference, lines }));
}
