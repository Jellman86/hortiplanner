using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class PacketSyncAndSeedIngestionTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);
    private static readonly byte[] PngReceipt = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3];
    private static readonly string[] SampleSeedDescriptions =
    [
        "Sweet Pea 'Mammoth Mixed' 50 Seeds",
        "Tomatoes Sungold 20 Seeds",
    ];

    private static async Task<Guid> AddSupplierAsync(HttpClient owner, string name = "Moles Seeds") =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name, supplies = "Seed" })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddPlantAsync(HttpClient owner, string commonName, string? variety = null, string? botanical = null) =>
        Json(await PostForTextAsync(owner, "/api/plants", new { commonName, variety, botanicalName = botanical, xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();

    private static async Task<(Guid PurchaseId, Guid LineId, Guid StockId)> CreateSeedPurchaseAsync(
        HttpClient owner,
        Guid supplierId,
        Guid plantId,
        int quantity = 2,
        string reference = "SO017329825",
        decimal netCost = 6.00m,
        decimal vat = 1.20m)
    {
        var purchaseId = Json(await PostForTextAsync(owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today.AddDays(-5),
            reference,
            lines = new object[]
            {
                new { description = "Sweet Pea Mammoth Mixed 50 seeds", quantity, netCost, vat, kind = "Seed", plantId },
                new { description = "Compost 75L", quantity = 1, netCost = 10.00m, vat = 2.00m, kind = "Sundries" },
            },
        })).GetProperty("id").GetGuid();

        var purchase = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        var seedLine = purchase.GetProperty("lines").EnumerateArray().Single(l => string.Equals(l.GetProperty("kind").GetString(), "Seed", StringComparison.Ordinal));
        var stockList = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation);
        var stockId = Assert.Single(stockList.EnumerateArray()).GetProperty("id").GetGuid();
        return (purchaseId, seedLine.GetProperty("id").GetGuid(), stockId);
    }

    private static Task<HttpResponseMessage> SowPacketsAsync(HttpClient client, Guid plantId, Guid stockId, int packetCount = 1) =>
        client.PostAsJsonAsync(
            Route("/api/batches"),
            new
            {
                eventId = Guid.CreateVersion7(),
                occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
                plantId,
                quantity = 0,
                source = "SeedLot",
                originCountry = "GB",
                containerKind = "Tray",
                sownAs = "Packet",
                sownAmount = packetCount,
                packetShare = "Whole",
                seedStockId = stockId,
            },
            Cancellation);

    private static Task<HttpResponseMessage> PutSeedStockAsync(
        HttpClient client,
        Guid stockId,
        decimal initialAmount,
        string unit = "Packets",
        bool? syncPurchaseLineQuantity = null,
        Guid? plantId = null,
        Guid? supplierId = null) =>
        client.PutAsJsonAsync(
            Route($"/api/seed-stock/{stockId}"),
            new
            {
                description = "Sweet Pea Mammoth Mixed",
                unit,
                initialAmount,
                plantId,
                supplierId,
                originCountry = "GB",
                syncPurchaseLineQuantity,
            },
            Cancellation);

    [Fact]
    public async Task Parse_seed_lines_returns_structured_plant_suggestions_and_matches_by_name_and_variety()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var sungold = await AddPlantAsync(nursery.Owner, "Tomato", "Sungold", "Solanum lycopersicum");

        var text = await PostForTextAsync(nursery.Owner, "/api/purchases/parse-seed-lines", new
        {
            descriptions = SampleSeedDescriptions,
        });

        var items = Json(text).EnumerateArray().ToList();
        Assert.Equal(2, items.Count);
        Assert.Equal("Sweet Pea", items[0].GetProperty("suggestedCommonName").GetString());
        Assert.Equal("Mammoth Mixed", items[0].GetProperty("suggestedVariety").GetString());
        Assert.Equal("Climber", items[0].GetProperty("suggestedCategory").GetString());
        Assert.Equal("Standard", items[0].GetProperty("suggestedVatBand").GetString());
        Assert.Equal(JsonValueKind.Null, items[0].GetProperty("suggestedPlantId").ValueKind);

        Assert.Equal("Tomato", items[1].GetProperty("suggestedCommonName").GetString());
        Assert.Equal("Sungold", items[1].GetProperty("suggestedVariety").GetString());
        Assert.Equal("Vegetable", items[1].GetProperty("suggestedCategory").GetString());
        Assert.Equal("Zero", items[1].GetProperty("suggestedVatBand").GetString());
        Assert.Equal(sungold, items[1].GetProperty("suggestedPlantId").GetGuid());
    }

    [Fact]
    public async Task Purchase_line_quantity_is_exposed_for_owner_and_redacted_for_staff()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Mammoth Mixed", "Lathyrus odoratus");
        var (_, _, stockId) = await CreateSeedPurchaseAsync(nursery.Owner, supplier, plant, quantity: 3);

        var ownerDetail = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(3m, ownerDetail.GetProperty("purchaseLineQuantity").GetDecimal());

        var ownerLifecycle = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation)).GetProperty("seedStock");
        Assert.Equal(3m, ownerLifecycle.GetProperty("purchaseLineQuantity").GetDecimal());

        var staffDetail = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(JsonValueKind.Null, staffDetail.GetProperty("purchaseLineQuantity").ValueKind);

        var staffList = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/seed-stock"), Cancellation);
        var staffRow = staffList.EnumerateArray().Single(row => row.GetProperty("id").GetGuid() == stockId);
        Assert.Equal(JsonValueKind.Null, staffRow.GetProperty("purchaseLineQuantity").ValueKind);

        var staffLifecycle = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation)).GetProperty("seedStock");
        Assert.Equal(JsonValueKind.Null, staffLifecycle.GetProperty("purchaseLineQuantity").ValueKind);
    }

    [Fact]
    public async Task Purchase_correction_syncs_initial_amount_on_sown_packets_and_refuses_below_used()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Mammoth Mixed", "Lathyrus odoratus");
        var (purchaseId, lineId, stockId) = await CreateSeedPurchaseAsync(nursery.Owner, supplier, plant, quantity: 3);

        using var sown = await SowPacketsAsync(nursery.Owner, plant, stockId, packetCount: 2);
        Assert.Equal(HttpStatusCode.Created, sown.StatusCode);

        // Reducing invoice quantity below measured usage (2) is refused cleanly with 409 SeedStockBelowUsed.
        using var tooLow = await nursery.Owner.PostAsJsonAsync(
            Route($"/api/purchases/{purchaseId}/correct"),
            new
            {
                supplierId = supplier,
                purchasedOn = Today.AddDays(-5),
                reference = "SO017329825",
                lines = new object[]
                {
                    new { replacesLineId = lineId, description = "Sweet Pea Mammoth Mixed 50 seeds", quantity = 1, netCost = 6.00m, vat = 1.20m, kind = "Seed" },
                },
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, tooLow.StatusCode);
        var refused = Json(await tooLow.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("SeedStockBelowUsed", refused.GetProperty("reason").GetString());
        Assert.Contains("2", refused.GetProperty("message").GetString(), StringComparison.Ordinal);

        // Raising invoice quantity from 3 to 5 syncs the sown seed stock's InitialAmount to 5.
        using var raised = await nursery.Owner.PostAsJsonAsync(
            Route($"/api/purchases/{purchaseId}/correct"),
            new
            {
                supplierId = supplier,
                purchasedOn = Today.AddDays(-5),
                reference = "SO017329825",
                lines = new object[]
                {
                    new { replacesLineId = lineId, description = "Sweet Pea Mammoth Mixed 50 seeds", quantity = 5, netCost = 6.00m, vat = 1.20m, kind = "Seed" },
                },
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.Created, raised.StatusCode);

        var updatedStock = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(5m, updatedStock.GetProperty("initialAmount").GetDecimal());
        Assert.Equal(3m, updatedStock.GetProperty("remainingAmount").GetDecimal());
        Assert.Equal(5m, updatedStock.GetProperty("purchaseLineQuantity").GetDecimal());
    }

    [Fact]
    public async Task Purchase_correction_preserves_manually_diverged_closed_or_confirmed_seed_stock()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Mammoth Mixed", "Lathyrus odoratus");
        var (purchaseId, lineId, stockId) = await CreateSeedPurchaseAsync(nursery.Owner, supplier, plant, quantity: 2);

        // Manually diverge seed stock initial amount to 4 without touching the invoice.
        using var manualEdit = await PutSeedStockAsync(nursery.Owner, stockId, initialAmount: 4m, plantId: plant, supplierId: supplier);
        Assert.Equal(HttpStatusCode.NoContent, manualEdit.StatusCode);

        using var corrected = await nursery.Owner.PostAsJsonAsync(
            Route($"/api/purchases/{purchaseId}/correct"),
            new
            {
                supplierId = supplier,
                purchasedOn = Today.AddDays(-5),
                reference = "SO017329825",
                lines = new object[]
                {
                    new { replacesLineId = lineId, description = "Sweet Pea Mammoth Mixed 50 seeds", quantity = 3, netCost = 6.00m, vat = 1.20m, kind = "Seed" },
                },
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.Created, corrected.StatusCode);

        var afterDiverged = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(4m, afterDiverged.GetProperty("initialAmount").GetDecimal());
        Assert.Equal(3m, afterDiverged.GetProperty("purchaseLineQuantity").GetDecimal());

        // Second stock: mark closed via Finish, then correct purchase -> InitialAmount remains untouched.
        var (p2, l2, s2) = await CreateSeedPurchaseAsync(nursery.Owner, supplier, plant, quantity: 2, reference: "SO-CLOSED");
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{s2}/adjust", new { adjustmentId = Guid.CreateVersion7(), kind = "Finish" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/purchases/{p2}/correct", new
        {
            supplierId = supplier,
            purchasedOn = Today.AddDays(-5),
            reference = "SO-CLOSED",
            lines = new object[] { new { replacesLineId = l2, description = "Sweet Pea Mammoth Mixed 50 seeds", quantity = 4, netCost = 6.00m, vat = 1.20m, kind = "Seed" } },
        }));
        var afterClosed = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{s2}"), Cancellation)).GetProperty("item");
        Assert.Equal(2m, afterClosed.GetProperty("initialAmount").GetDecimal());
    }

    [Fact]
    public async Task Purchase_correction_skips_balance_confirmed_seed_stock()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Mammoth Mixed", "Lathyrus odoratus");
        var (purchaseId, lineId, stockId) = await CreateSeedPurchaseAsync(nursery.Owner, supplier, plant, quantity: 2, reference: "SO-CONFIRMED");

        // Unmeasured part-packet sowing makes remaining uncertain, then confirm remaining = 1.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
            plantId = plant,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Part",
            seedStockId = stockId,
        }));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{stockId}/confirm-balance", new
        {
            requestId = Guid.CreateVersion7(),
            remainingAmount = 1m,
        }));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/purchases/{purchaseId}/correct", new
        {
            supplierId = supplier,
            purchasedOn = Today.AddDays(-5),
            reference = "SO-CONFIRMED",
            lines = new object[]
            {
                new { replacesLineId = lineId, description = "Sweet Pea Mammoth Mixed 50 seeds", quantity = 4, netCost = 6.00m, vat = 1.20m, kind = "Seed" },
            },
        }));

        var afterConfirmed = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(2m, afterConfirmed.GetProperty("initialAmount").GetDecimal());
        Assert.Equal(4m, afterConfirmed.GetProperty("purchaseLineQuantity").GetDecimal());
    }

    [Fact]
    public async Task Seed_stock_update_with_sync_purchase_line_quantity_atomically_replaces_purchase_and_preserves_receipts_and_totals()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Mammoth Mixed", "Lathyrus odoratus");
        var (purchaseId, _, stockId) = await CreateSeedPurchaseAsync(nursery.Owner, supplier, plant, quantity: 1, netCost: 8.00m, vat: 1.60m);

        // Mark paid and attach a receipt so we verify both survive lockstep replacement.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{purchaseId}/paid", new { paidOn = Today.AddDays(-2) }));
        using var receiptContent = new ByteArrayContent(PngReceipt);
        receiptContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
        using var upload = await nursery.Owner.PostAsync(Route($"/api/purchases/{purchaseId}/receipts"), receiptContent, Cancellation);
        Assert.Equal(HttpStatusCode.Created, upload.StatusCode);

        using var update = await PutSeedStockAsync(nursery.Owner, stockId, initialAmount: 4m, syncPurchaseLineQuantity: true, plantId: plant, supplierId: supplier);
        Assert.Equal(HttpStatusCode.NoContent, update.StatusCode);

        var stockItem = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        var newPurchaseId = stockItem.GetProperty("purchaseId").GetGuid();
        Assert.NotEqual(purchaseId, newPurchaseId);
        Assert.Equal(4m, stockItem.GetProperty("initialAmount").GetDecimal());
        Assert.Equal(4m, stockItem.GetProperty("purchaseLineQuantity").GetDecimal());

        var oldPurchase = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        Assert.True(oldPurchase.GetProperty("voided").GetBoolean());

        var newPurchase = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{newPurchaseId}"), Cancellation);
        Assert.False(newPurchase.GetProperty("voided").GetBoolean());
        Assert.Equal(18.00m, newPurchase.GetProperty("netTotal").GetDecimal());
        Assert.Equal(3.60m, newPurchase.GetProperty("vatTotal").GetDecimal());
        Assert.NotEqual(JsonValueKind.Null, newPurchase.GetProperty("paidOn").ValueKind);
        Assert.Equal(1, newPurchase.GetProperty("receiptIds").GetArrayLength());
        var updatedSeedLine = newPurchase.GetProperty("lines").EnumerateArray().Single(l => string.Equals(l.GetProperty("kind").GetString(), "Seed", StringComparison.Ordinal));
        Assert.Equal(4, updatedSeedLine.GetProperty("quantity").GetInt32());
        Assert.Equal(8.00m, updatedSeedLine.GetProperty("netCost").GetDecimal());
        Assert.Equal(1.60m, updatedSeedLine.GetProperty("vat").GetDecimal());
    }

    [Fact]
    public async Task Sync_purchase_line_quantity_enforces_owner_only_and_refuses_ineligible_stock()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Mammoth Mixed", "Lathyrus odoratus");
        var (_, _, linkedStockId) = await CreateSeedPurchaseAsync(nursery.Owner, supplier, plant, quantity: 1);

        // Staff cannot sync linked purchase quantity.
        using var staffAttempt = await PutSeedStockAsync(nursery.Staff, linkedStockId, initialAmount: 3m, syncPurchaseLineQuantity: true, plantId: plant, supplierId: supplier);
        Assert.Equal(HttpStatusCode.Forbidden, staffAttempt.StatusCode);

        // Fractional packet count is refused with 409 PurchaseQuantityMustBeWhole.
        using var fractional = await PutSeedStockAsync(nursery.Owner, linkedStockId, initialAmount: 2.5m, syncPurchaseLineQuantity: true, plantId: plant, supplierId: supplier);
        Assert.Equal(HttpStatusCode.Conflict, fractional.StatusCode);
        Assert.Equal("PurchaseQuantityMustBeWhole", Json(await fractional.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        // Non-Packets unit is refused with 409 PurchaseSyncRequiresPackets.
        using var nonPackets = await PutSeedStockAsync(nursery.Owner, linkedStockId, initialAmount: 50m, unit: "Seeds", syncPurchaseLineQuantity: true, plantId: plant, supplierId: supplier);
        Assert.Equal(HttpStatusCode.Conflict, nonPackets.StatusCode);
        Assert.Equal("PurchaseSyncRequiresPackets", Json(await nonPackets.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        // Unlinked stock is refused with 409 NotLinkedToActivePurchase.
        var unlinkedId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Unlinked Sweet Pea",
            unit = "Packets",
            initialAmount = 2,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();
        using var unlinkedAttempt = await PutSeedStockAsync(nursery.Owner, unlinkedId, initialAmount: 3m, syncPurchaseLineQuantity: true);
        Assert.Equal(HttpStatusCode.Conflict, unlinkedAttempt.StatusCode);
        Assert.Equal("NotLinkedToActivePurchase", Json(await unlinkedAttempt.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Purchase_correction_skips_manually_adjusted_seed_stock()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var plant = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Mammoth Mixed", "Lathyrus odoratus");
        var (purchaseId, lineId, stockId) = await CreateSeedPurchaseAsync(nursery.Owner, supplier, plant, quantity: 3, reference: "SO-ADJUSTED");

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{stockId}/adjust", new
        {
            adjustmentId = Guid.CreateVersion7(),
            kind = "Adjust",
            amount = 1m,
            note = "Found one extra packet",
        }));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/purchases/{purchaseId}/correct", new
        {
            supplierId = supplier,
            purchasedOn = Today.AddDays(-5),
            reference = "SO-ADJUSTED",
            lines = new object[]
            {
                new { replacesLineId = lineId, description = "Sweet Pea Mammoth Mixed 50 seeds", quantity = 4, netCost = 6.00m, vat = 1.20m, kind = "Seed" },
            },
        }));

        var afterAdjusted = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(3m, afterAdjusted.GetProperty("initialAmount").GetDecimal());
        Assert.Equal(4m, afterAdjusted.GetProperty("remainingAmount").GetDecimal());
        Assert.Equal(4m, afterAdjusted.GetProperty("purchaseLineQuantity").GetDecimal());
    }
}
