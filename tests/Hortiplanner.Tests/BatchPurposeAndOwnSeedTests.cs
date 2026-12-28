using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class BatchPurposeAndOwnSeedTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    [Fact]
    public async Task Non_sale_batches_refuse_ready_tray_sale_and_trade_invoice()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var placeId = await AddPlaceAsync(nursery.Owner);
        var plantId = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Matucana", "Lathyrus odoratus");
        var customerId = await AddCustomerAsync(nursery.Owner);

        foreach (var purpose in new[] { "DisplayOrSeedSaving", "PersonalUse" })
        {
            var started = await StartBatchAsync(nursery.Owner, plantId, placeId, quantity: 20, purpose: purpose);
            var containerId = started.ContainerId;
            var batchId = started.BatchId;

            var readyResponse = await nursery.Owner.PostAsJsonAsync(
                Route($"/api/containers/{containerId}/ready"),
                new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow },
                Cancellation);
            Assert.Equal(HttpStatusCode.Conflict, readyResponse.StatusCode);
            Assert.Equal("NotForSale", Json(await readyResponse.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

            var soldResponse = await nursery.Owner.PostAsJsonAsync(
                Route($"/api/containers/{containerId}/sold"),
                new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow, batchId, quantity = 2, priceEach = 4.50m },
                Cancellation);
            Assert.Equal(HttpStatusCode.Conflict, soldResponse.StatusCode);
            Assert.Equal("NotForSale", Json(await soldResponse.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

            var invoiceResponse = await nursery.Owner.PostAsJsonAsync(
                Route("/api/invoices"),
                new
                {
                    id = Guid.CreateVersion7(),
                    customerId,
                    lines = new object[]
                    {
                        new { description = "Sweet Pea", quantity = 2, unitPrice = 5.00m, vatRate = 0m, plantId, containerId, batchId },
                    },
                },
                Cancellation);
            Assert.Equal(HttpStatusCode.Conflict, invoiceResponse.StatusCode);
            Assert.Equal("NotForSale", Json(await invoiceResponse.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
        }
    }

    [Fact]
    public async Task Editing_purpose_refuses_ready_sold_and_passported_batches_and_allows_after_undo_ready()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await ConfigureNurseryRegistrationAsync(nursery.Owner);
        var placeId = await AddPlaceAsync(nursery.Owner);
        var plantId = await AddPlantAsync(nursery.Owner, "Foxglove", "Alba", "Digitalis purpurea");

        var readyBatch = await StartBatchAsync(nursery.Owner, plantId, placeId, quantity: 10);
        var readyEventId = Guid.CreateVersion7();
        await PostForTextAsync(nursery.Owner, $"/api/containers/{readyBatch.ContainerId}/ready", new { eventId = readyEventId, occurredAt = DateTimeOffset.UtcNow });

        var readyConflict = await EditBatchPurposeAsync(nursery.Owner, readyBatch.BatchId, plantId, "DisplayOrSeedSaving");
        Assert.Equal(HttpStatusCode.Conflict, readyConflict.StatusCode);
        Assert.Equal("BatchIsReady", Json(await readyConflict.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        await PostForTextAsync(nursery.Owner, $"/api/events/{readyEventId}/correct", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow });
        var allowedAfterUndo = await EditBatchPurposeAsync(nursery.Owner, readyBatch.BatchId, plantId, "DisplayOrSeedSaving");
        Assert.Equal(HttpStatusCode.NoContent, allowedAfterUndo.StatusCode);

        var soldBatch = await StartBatchAsync(nursery.Owner, plantId, placeId, quantity: 10);
        await PostForTextAsync(nursery.Owner, $"/api/containers/{soldBatch.ContainerId}/sold", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow, batchId = soldBatch.BatchId, quantity = 1, priceEach = 3.00m });
        var soldConflict = await EditBatchPurposeAsync(nursery.Owner, soldBatch.BatchId, plantId, "PersonalUse");
        Assert.Equal(HttpStatusCode.Conflict, soldConflict.StatusCode);
        Assert.Equal("BatchHasSales", Json(await soldConflict.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        var passportBatch = await StartBatchAsync(nursery.Owner, plantId, placeId, quantity: 10);
        await PostForTextAsync(nursery.Owner, "/api/passports", new
        {
            passportId = Guid.CreateVersion7(),
            containerId = passportBatch.ContainerId,
            batchId = passportBatch.BatchId,
            quantity = 4,
            issuedTo = "Trade Buyer",
            examined = true,
        });
        var passportConflict = await EditBatchPurposeAsync(nursery.Owner, passportBatch.BatchId, plantId, "DisplayOrSeedSaving");
        Assert.Equal(HttpStatusCode.Conflict, passportConflict.StatusCode);
        Assert.Equal("BatchHasIssuedPassports", Json(await passportConflict.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Display_stays_in_health_checks_while_personal_use_is_excluded_from_commercial_queues()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 1, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureNurseryRegistrationAsync(nursery.Owner);
        var placeId = await AddPlaceAsync(nursery.Owner);
        var personalPlantId = await AddPlantAsync(nursery.Owner, "Mystery Herb", variety: null, botanicalName: null);

        var personal = await StartBatchAsync(nursery.Owner, personalPlantId, placeId, quantity: 10, purpose: "PersonalUse", occurredAt: clock.GetUtcNow());

        clock.Advance(TimeSpan.FromDays(15));
        Assert.Empty((await GetJsonAsync(nursery.Owner, "/api/costs/missing")).EnumerateArray());
        var personalAlerts = (await GetJsonAsync(nursery.Owner, "/api/alerts")).EnumerateArray().Select(a => a.GetProperty("kind").GetString()).ToList();
        Assert.DoesNotContain("CropHealthCheckDue", personalAlerts, StringComparer.Ordinal);
        Assert.DoesNotContain("BatchesNoCost", personalAlerts, StringComparer.Ordinal);
        Assert.DoesNotContain("BotanicalNamesMissing", personalAlerts, StringComparer.Ordinal);
        Assert.DoesNotContain("BatchProvenanceGap", personalAlerts, StringComparer.Ordinal);

        var personalQueue = await GetJsonAsync(nursery.Owner, "/api/resolve");
        var personalCounts = personalQueue.GetProperty("counts");
        Assert.Equal(0, personalCounts.GetProperty("batchCostMissing").GetInt32());
        Assert.Equal(0, personalCounts.GetProperty("batchProvenanceGap").GetInt32());
        Assert.Equal(0, personalCounts.GetProperty("plantBotanicalMissing").GetInt32());

        var displayPlantId = await AddPlantAsync(nursery.Owner, "Foxglove", "Alba", "Digitalis purpurea");
        _ = await StartBatchAsync(nursery.Owner, displayPlantId, placeId, quantity: 12, purpose: "DisplayOrSeedSaving", occurredAt: clock.GetUtcNow().AddDays(-15));

        var displayAlerts = (await GetJsonAsync(nursery.Owner, "/api/alerts")).EnumerateArray().Select(a => a.GetProperty("kind").GetString()).ToList();
        Assert.Contains("CropHealthCheckDue", displayAlerts, StringComparer.Ordinal);
        Assert.DoesNotContain("BatchesNoCost", displayAlerts, StringComparer.Ordinal);

        var readiness = await GetJsonAsync(nursery.Owner, "/api/inspection-readiness");
        var healthCheck = readiness.GetProperty("checks").EnumerateArray().Single(c => string.Equals(c.GetProperty("key").GetString(), "health-examinations", StringComparison.Ordinal));
        Assert.NotEqual("Pass", healthCheck.GetProperty("status").GetString(), StringComparer.Ordinal);

        // Switching the personal batch back to ForSale brings it back into commercial queues.
        var switchBack = await EditBatchPurposeAsync(nursery.Owner, personal.BatchId, personalPlantId, "ForSale");
        Assert.Equal(HttpStatusCode.NoContent, switchBack.StatusCode);
        Assert.NotEmpty((await GetJsonAsync(nursery.Owner, "/api/costs/missing")).EnumerateArray());
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Own_saved_seed_cannot_name_a_batch_grown_from_it_as_its_parent(bool useDescendant)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var owner = nursery.Owner;
        var plantId = await AddPlantAsync(owner, "Basil", "Genovese", "Ocimum basilicum");
        var placeId = await AddPlaceAsync(owner);
        var lot = new { description = "Saved basil seed", unit = "Packets", initialAmount = 2m, plantId, originCountry = "GB", ownSavedSeed = true, parentBatchId = (Guid?)null };
        var stockId = Json(await PostForTextAsync(owner, "/api/seed-stock", lot)).GetProperty("id").GetGuid();
        var sown = await StartBatchAsync(owner, plantId, placeId, quantity: 6, seedStockId: stockId);
        var parentId = useDescendant
            ? (await StartBatchAsync(owner, plantId, placeId, quantity: 6, parentBatchId: sown.BatchId)).BatchId
            : sown.BatchId;

        using var refused = await owner.PutAsJsonAsync(Route($"/api/seed-stock/{stockId}"), lot with { parentBatchId = parentId }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal("SeedProvenanceCycle", (await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
        var stock = (await GetJsonAsync(owner, $"/api/seed-stock/{stockId}")).GetProperty("item");
        Assert.Equal(JsonValueKind.Null, stock.GetProperty("parentBatchId").ValueKind);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Retrospective_linking_refuses_seed_saved_from_the_batch_or_its_descendant(bool useDescendant)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var owner = nursery.Owner;
        var plantId = await AddPlantAsync(owner, "Basil", "Genovese", "Ocimum basilicum");
        var placeId = await AddPlaceAsync(owner);
        var sown = await StartBatchAsync(owner, plantId, placeId, quantity: 6);
        var parentBatchId = useDescendant
            ? (await StartBatchAsync(owner, plantId, placeId, quantity: 6, parentBatchId: sown.BatchId)).BatchId
            : sown.BatchId;
        var stockId = Json(await PostForTextAsync(owner, "/api/seed-stock",
            new { description = "Saved basil seed", unit = "Packets", initialAmount = 2m, plantId, originCountry = "GB", ownSavedSeed = true, parentBatchId }))
            .GetProperty("id").GetGuid();

        using var refused = await PostAsync(owner, $"/api/batches/{sown.BatchId}/link-source", new { seedStockId = stockId });
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal("SeedProvenanceCycle", (await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("reason").GetString());
        var batch = await GetJsonAsync(owner, $"/api/batches/{sown.BatchId}");
        Assert.Equal(JsonValueKind.Null, batch.GetProperty("seedStockId").ValueKind);
    }

    [Fact]
    public async Task Own_saved_regulated_seed_suppresses_passport_warnings_exposes_parent_batch_and_blocks_purchase_links()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await ConfigureNurseryRegistrationAsync(nursery.Owner);
        var placeId = await AddPlaceAsync(nursery.Owner);
        var tomatoId = await AddPlantAsync(nursery.Owner, "Tomato", "Sungold", "Solanum lycopersicum");
        var supplierId = await AddSupplierAsync(nursery.Owner);

        var parentBatch = await StartBatchAsync(nursery.Owner, tomatoId, placeId, quantity: 6, purpose: "DisplayOrSeedSaving");

        var createdStock = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            description = "Saved Sungold seed 2026",
            unit = "Packets",
            initialAmount = 2m,
            plantId = tomatoId,
            originCountry = "",
            ownSavedSeed = true,
            parentBatchId = parentBatch.BatchId,
        }));
        var stockId = createdStock.GetProperty("id").GetGuid();

        var detail = await GetJsonAsync(nursery.Owner, $"/api/seed-stock/{stockId}");
        var item = detail.GetProperty("item");
        Assert.True(item.GetProperty("ownSavedSeed").GetBoolean());
        Assert.Equal("GB", item.GetProperty("originCountry").GetString());
        Assert.Equal("NotRequired", item.GetProperty("passportRequirement").GetString());
        Assert.Equal(parentBatch.BatchId, item.GetProperty("parentBatchId").GetGuid());
        Assert.Equal(parentBatch.TraceabilityCode, item.GetProperty("parentBatchCode").GetString());

        var alerts = (await GetJsonAsync(nursery.Owner, "/api/alerts")).EnumerateArray().Select(a => a.GetProperty("kind").GetString()).ToList();
        Assert.DoesNotContain("SeedPassportMissing", alerts, StringComparer.Ordinal);
        var queue = await GetJsonAsync(nursery.Owner, "/api/resolve");
        Assert.Equal(0, queue.GetProperty("counts").GetProperty("seedPassportMissing").GetInt32());

        var lifecycle = await GetJsonAsync(nursery.Owner, $"/api/lifecycles/seed-stock/{stockId}");
        var summary = lifecycle.GetProperty("summary");
        Assert.True(summary.GetProperty("ownSavedSeed").GetBoolean());
        Assert.False(summary.GetProperty("needsSeedPassport").GetBoolean());
        Assert.False(summary.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal(parentBatch.TraceabilityCode, summary.GetProperty("parentBatchCode").GetString());

        await AssertOwnSavedPurchaseConflictsAsync(nursery.Owner, stockId, supplierId);
    }

    [Fact]
    public async Task Garden_bed_container_kind_and_mcp_own_saved_seed_round_trip()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var placeId = await AddPlaceAsync(nursery.Owner);
        var plantId = await AddPlantAsync(nursery.Owner, "Chilli", "Jalapeno", "Capsicum annuum");
        var parentBatch = await StartBatchAsync(nursery.Owner, plantId, placeId, quantity: 8, purpose: "DisplayOrSeedSaving", containerKind: "GardenBed");

        var container = await GetJsonAsync(nursery.Owner, $"/api/containers/by-label/{parentBatch.LabelCode}");
        Assert.Equal("GardenBed", container.GetProperty("kind").GetString());
        Assert.Equal("DisplayOrSeedSaving", container.GetProperty("contents")[0].GetProperty("purpose").GetString());

        var transfer = Json(await PostForTextAsync(nursery.Owner, $"/api/containers/{parentBatch.ContainerId}/transfer", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            type = "PottedOn",
            batchId = parentBatch.BatchId,
            quantity = 4,
            containerKind = "GardenBed",
        }));
        var movedContainer = await GetJsonAsync(nursery.Owner, $"/api/containers/by-label/{transfer.GetProperty("labelCode").GetString()}");
        Assert.Equal("GardenBed", movedContainer.GetProperty("kind").GetString());

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            description = "Saved Jalapeno seed",
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            originCountry = "GB",
            ownSavedSeed = false,
        })).GetProperty("id").GetGuid();

        var token = await CreateWriteTokenAsync(nursery.Owner);
        var updateResult = await CallMcpToolAsync(nursery.App, token, "update_seed_stock", new
        {
            seedStockId = stockId,
            ownSavedSeed = true,
            parentBatchId = parentBatch.BatchId,
        });
        Assert.True(updateResult.GetProperty("item").GetProperty("ownSavedSeed").GetBoolean());
        Assert.Equal(parentBatch.TraceabilityCode, updateResult.GetProperty("item").GetProperty("parentBatchCode").GetString());

        var lifecycleResult = await CallMcpToolAsync(nursery.App, token, "get_lifecycle", new { kind = "batch", id = parentBatch.BatchId });
        Assert.Equal("DisplayOrSeedSaving", lifecycleResult.GetProperty("summary").GetProperty("purpose").GetString());
        Assert.Equal("GardenBed", lifecycleResult.GetProperty("containers")[0].GetProperty("kind").GetString());
    }

    private static async Task AssertOwnSavedPurchaseConflictsAsync(HttpClient owner, Guid ownSavedStockId, Guid supplierId)
    {
        var purchaseId = Json(await PostForTextAsync(owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today,
            reference = "INV-OWN-1",
            lines = new object[] { new { description = "Tomato seed commercial", quantity = 1, netCost = 3.50m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var boughtStock = (await GetJsonAsync(owner, $"/api/seed-stock?purchaseId={purchaseId}")).EnumerateArray().Single();
        var boughtStockId = boughtStock.GetProperty("id").GetGuid();
        var purchaseLineId = boughtStock.GetProperty("purchaseLineId").GetGuid();

        var linkOwnResponse = await owner.PostAsJsonAsync(
            Route($"/api/seed-stock/{ownSavedStockId}/link-purchase-line"),
            new { purchaseLineId, fillMissingDetails = true },
            Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, linkOwnResponse.StatusCode);
        Assert.Equal("OwnSavedSeed", Json(await linkOwnResponse.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        var markBoughtOwnResponse = await owner.PutAsJsonAsync(
            Route($"/api/seed-stock/{boughtStockId}"),
            new { description = "Tomato seed commercial", unit = "Packets", initialAmount = 1m, originCountry = "GB", ownSavedSeed = true },
            Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, markBoughtOwnResponse.StatusCode);
        Assert.Equal("LinkedToPurchase", Json(await markBoughtOwnResponse.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }

    private static async Task<Guid> AddPlaceAsync(HttpClient owner)
    {
        var siteId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Main Site", kind = "Site" })).GetProperty("id").GetGuid();
        return Json(await PostForTextAsync(owner, "/api/locations", new { name = "Display Bed", kind = "StandingBed", parentId = siteId })).GetProperty("id").GetGuid();
    }

    private static async Task<Guid> AddPlantAsync(HttpClient owner, string commonName, string? variety, string? botanicalName) =>
        Json(await PostForTextAsync(owner, "/api/plants", new { commonName, variety, botanicalName, vatBand = "Standard" })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddSupplierAsync(HttpClient owner) =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Seed Co", passportRegistrationNumber = "UK-54321" })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddCustomerAsync(HttpClient owner)
    {
        await NameNurseryAsync(owner);
        return Json(await PostForTextAsync(owner, "/api/customers", new { name = "Garden Centre" })).GetProperty("id").GetGuid();
    }

    private static async Task ConfigureNurseryRegistrationAsync(HttpClient owner)
    {
        var response = await owner.PutAsJsonAsync(
            Route("/api/settings/nursery"),
            new
            {
                name = "Test Nursery",
                registrationNumber = "123456",
                passportAuthorisationStatus = "Yes",
                authorisationRenewsOn = Today.AddMonths(6),
                setsRenewal = true,
                vatRegistered = false,
                paymentTermsDays = 30,
            },
            Cancellation);
        Assert.True(response.IsSuccessStatusCode);
    }

    private static async Task<(Guid BatchId, Guid ContainerId, string LabelCode, string TraceabilityCode)> StartBatchAsync(
        HttpClient client,
        Guid plantId,
        Guid locationId,
        int quantity,
        string purpose = "ForSale",
        string containerKind = "Tray",
        Guid? seedStockId = null,
        Guid? parentBatchId = null,
        DateTimeOffset? occurredAt = null)
    {
        var started = Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = occurredAt ?? DateTimeOffset.UtcNow,
            plantId,
            quantity,
            source = "SeedLot",
            originCountry = "GB",
            containerKind,
            locationId,
            purpose,
            seedStockId,
            parentBatchId,
        }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var labelCode = started.GetProperty("labelCode").GetString()!;
        var container = await GetJsonAsync(client, $"/api/containers/by-label/{labelCode}");
        var details = await GetJsonAsync(client, $"/api/batches/{batchId}");
        return (batchId, container.GetProperty("id").GetGuid(), labelCode, details.GetProperty("traceabilityCode").GetString()!);
    }

    private static Task<HttpResponseMessage> EditBatchPurposeAsync(HttpClient client, Guid batchId, Guid plantId, string purpose) =>
        client.PutAsJsonAsync(
            Route($"/api/batches/{batchId}"),
            new { plantId, source = "SeedLot", originCountry = "GB", purpose },
            Cancellation);

    private static async Task<JsonElement> GetJsonAsync(HttpClient client, string path) =>
        await client.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);

    private static async Task<string> CreateWriteTokenAsync(HttpClient owner) =>
        Json(await PostForTextAsync(owner, "/api/settings/api-tokens", new { name = "MCP test", canWrite = true })).GetProperty("token").GetString()!;

    private static async Task<JsonElement> CallMcpToolAsync(TestApp app, string bearerToken, string toolName, object arguments)
    {
        using var client = Client(app);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", bearerToken);
        var response = await client.PostAsJsonAsync(
            Route("/mcp"),
            new { jsonrpc = "2.0", id = 1, method = "tools/call", @params = new { name = toolName, arguments } },
            Cancellation);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var envelope = Json(await response.Content.ReadAsStringAsync(Cancellation));
        var result = envelope.GetProperty("result");
        Assert.False(result.GetProperty("isError").GetBoolean(), result.ToString());
        return Json(result.GetProperty("content")[0].GetProperty("text").GetString()!);
    }
}
