using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Unified "Resolve missing details" queue, bell alerts, seed stock balance reconciliation,
/// inline plant matching, feature-flag gating and strict staff/bench redaction.
/// </summary>
public sealed class ResolveQueueTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    private static async Task<Guid> AddPlantAsync(
        HttpClient owner,
        string commonName,
        string? variety = null,
        string? botanicalName = null,
        bool? xylellaHost = false) =>
        Json(await PostForTextAsync(owner, "/api/plants", new
        {
            commonName,
            variety,
            botanicalName,
            xylellaHost,
            vatBand = "Standard",
        })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddSupplierAsync(HttpClient owner, string name) =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name, supplies = "Seeds" }))
            .GetProperty("id")
            .GetGuid();

    private static async Task<(Guid StockId, Guid PurchaseLineId)> AddSeedPurchaseStockAsync(
        HttpClient owner,
        Guid supplierId,
        string reference,
        string description,
        decimal quantity,
        decimal netCost)
    {
        var purchaseId = Json(await PostForTextAsync(owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today,
            reference,
            lines = new object[] { new { description, quantity, netCost, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var stockItem = (await owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation))
            .EnumerateArray()
            .Single();
        return (stockItem.GetProperty("id").GetGuid(), stockItem.GetProperty("purchaseLineId").GetGuid());
    }

    private static async Task SignInOwnerAtBenchAsync(HttpClient owner)
    {
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation))
            .GetProperty("id")
            .GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{ownerId}/pin", new { pin = "9876" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/bench/stations", new { name = "Potting bench" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/bench/sign-in", new { userId = ownerId, pin = "9876" }));
    }

    private static async Task UpdateSeedStockAsync(HttpClient owner, Guid stockId, object body)
    {
        using var response = await owner.PutAsJsonAsync(Route($"/api/seed-stock/{stockId}"), body, Cancellation);
        response.EnsureSuccessStatusCode();
    }

    private static async Task SeedAllSixCategoriesAsync(HttpClient owner, HttpClient staff, TimeProvider clock)
    {
        var supplier = await AddSupplierAsync(owner, "Meadowbank Seeds");
        var cosmos = await AddPlantAsync(owner, "Cosmos", "Purity", "Cosmos bipinnatus");
        var tomato = await AddPlantAsync(owner, "Tomato", "Gardener's Delight", "Solanum lycopersicum");

        var (uncertainStockId, _) = await AddSeedPurchaseStockAsync(
            owner, supplier, "INV-SECRET-99", "Cosmos Purity 100 seeds", 1m, 4.00m);
        await UpdateSeedStockAsync(owner, uncertainStockId, new
        {
            description = "Cosmos Purity 100 seeds",
            unit = "Packets",
            initialAmount = 1m,
            plantId = cosmos,
            supplierId = supplier,
            sourceReference = "INV-SECRET-99",
            originCountry = "GB",
            supplierDocumentRef = "INV-SECRET-99",
        });
        await SowPartAsync(staff, cosmos, uncertainStockId, clock.GetUtcNow().AddDays(-2));

        await SeedUnmatchedAndUnsownStockAsync(owner, staff, supplier, cosmos, clock);

        await PostForTextAsync(owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            plantId = tomato,
            supplierId = supplier,
            description = "Tomato Gardener's Delight 100 seeds",
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
        });

        await SeedUncountedTrayAndStandaloneBatchAsync(staff, cosmos, clock);
    }

    private static async Task SeedUnmatchedAndUnsownStockAsync(
        HttpClient owner,
        HttpClient staff,
        Guid supplier,
        Guid cosmos,
        TimeProvider clock)
    {
        var (unmatchedStockId, _) = await AddSeedPurchaseStockAsync(
            owner, supplier, "INV-SECRET-88", "Unmatched Mystery Seed 50 seeds", 1m, 6.00m);
        await UpdateSeedStockAsync(owner, unmatchedStockId, new
        {
            description = "Unmatched Mystery Seed 50 seeds",
            unit = "Packets",
            initialAmount = 1m,
            supplierId = supplier,
            sourceReference = "INV-SECRET-88",
            originCountry = "GB",
            supplierDocumentRef = "INV-SECRET-88",
        });
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = clock.GetUtcNow().AddDays(-2),
            plantId = cosmos,
            quantity = 20,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Half",
            seedStockId = unmatchedStockId,
        }));

        await AddSeedPurchaseStockAsync(
            owner, supplier, "INV-SECRET-77", "Unsown Shelf Seed 50 seeds", 1m, 3.00m);
    }

    private static async Task SeedUncountedTrayAndStandaloneBatchAsync(HttpClient staff, Guid plantId, TimeProvider clock)
    {
        var uncounted = Json(await PostForTextAsync(staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = clock.GetUtcNow().AddDays(-35),
            plantId,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "About",
            sownAmount = 200m,
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(staff, $"/api/containers/{uncounted.GetProperty("containerId").GetGuid()}/germinated", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = clock.GetUtcNow().AddDays(-22),
        }));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = clock.GetUtcNow().AddDays(-5),
            plantId,
            quantity = 25,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
    }

    private static async Task AssertStaffAndBenchQueueAsync(HttpClient client)
    {
        var raw = await client.GetStringAsync(Route("/api/resolve"), Cancellation);
        Assert.DoesNotContain("INV-SECRET-99", raw, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("INV-SECRET-88", raw, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("Unsown Shelf Seed", raw, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("netCost", raw, StringComparison.OrdinalIgnoreCase);

        var body = Json(raw);
        var counts = body.GetProperty("counts");
        Assert.Equal(1, counts.GetProperty("seedBalanceUncertain").GetInt32());
        Assert.Equal(1, counts.GetProperty("seedPlantUnmatched").GetInt32());
        Assert.Equal(1, counts.GetProperty("trayUncounted").GetInt32());
        Assert.Equal(0, counts.GetProperty("seedPassportMissing").GetInt32());
        Assert.Equal(0, counts.GetProperty("batchProvenanceGap").GetInt32());
        Assert.Equal(0, counts.GetProperty("batchCostMissing").GetInt32());
        Assert.Equal(3, body.GetProperty("totalCount").GetInt32());

        var categories = body.GetProperty("items")
            .EnumerateArray()
            .Select(item => item.GetProperty("category").GetString()!)
            .ToHashSet(StringComparer.Ordinal);
        Assert.Equal(["SeedBalanceUncertain", "SeedPlantUnmatched", "TrayUncounted"], categories);
    }

    [Fact]
    public async Task Resolve_queue_returns_all_six_categories_for_owner_and_strictly_redacts_for_staff_and_bench()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await SeedAllSixCategoriesAsync(nursery.Owner, nursery.Staff, clock);

        var ownerRaw = await nursery.Owner.GetStringAsync(Route("/api/resolve"), Cancellation);
        Assert.DoesNotContain("Unsown Shelf Seed", ownerRaw, StringComparison.OrdinalIgnoreCase);
        var ownerBody = Json(ownerRaw);
        var ownerCounts = ownerBody.GetProperty("counts");
        Assert.Equal(1, ownerCounts.GetProperty("seedBalanceUncertain").GetInt32());
        Assert.Equal(1, ownerCounts.GetProperty("seedPlantUnmatched").GetInt32());
        Assert.Equal(1, ownerCounts.GetProperty("seedPassportMissing").GetInt32());
        Assert.Equal(1, ownerCounts.GetProperty("trayUncounted").GetInt32());
        Assert.True(ownerCounts.GetProperty("batchProvenanceGap").GetInt32() >= 2);
        Assert.True(ownerCounts.GetProperty("batchCostMissing").GetInt32() >= 2);
        Assert.Equal(ownerBody.GetProperty("items").GetArrayLength(), ownerBody.GetProperty("totalCount").GetInt32());

        var categories = ownerBody.GetProperty("items")
            .EnumerateArray()
            .Select(item => item.GetProperty("category").GetString()!)
            .ToHashSet(StringComparer.Ordinal);
        Assert.Contains("SeedBalanceUncertain", categories);
        Assert.Contains("SeedPlantUnmatched", categories);
        Assert.Contains("SeedPassportMissing", categories);
        Assert.Contains("TrayUncounted", categories);
        Assert.Contains("BatchProvenanceGap", categories);
        Assert.Contains("BatchCostMissing", categories);

        await AssertStaffAndBenchQueueAsync(nursery.Staff);

        await SignInOwnerAtBenchAsync(nursery.Owner);
        await AssertStaffAndBenchQueueAsync(nursery.Owner);
    }

    [Fact]
    public async Task Feature_flags_hide_gated_resolve_categories()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await SeedAllSixCategoriesAsync(nursery.Owner, nursery.Staff, clock);

        using (var costsOff = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Costs"), new { on = false }, Cancellation))
        {
            costsOff.EnsureSuccessStatusCode();
        }

        var withoutCosts = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.Equal(0, withoutCosts.GetProperty("counts").GetProperty("batchCostMissing").GetInt32());
        Assert.Equal(1, withoutCosts.GetProperty("counts").GetProperty("seedPassportMissing").GetInt32());

        using (var passportsOff = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Passports"), new { on = false }, Cancellation))
        {
            passportsOff.EnsureSuccessStatusCode();
        }

        var withoutPassports = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.Equal(0, withoutPassports.GetProperty("counts").GetProperty("seedPassportMissing").GetInt32());
        Assert.Equal(1, withoutPassports.GetProperty("counts").GetProperty("seedBalanceUncertain").GetInt32());
    }

    [Fact]
    public async Task Confirm_balance_reconciles_partial_remaining_and_switches_to_proportional_cost_allocation()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Moles Seeds");
        var lavender = await AddPlantAsync(nursery.Owner, "Lavender", "Hidcote", "Lavandula angustifolia");
        var (stockId, _) = await AddSeedPurchaseStockAsync(
            nursery.Owner, supplier, "MS-500", "Lavender Hidcote 500 seeds", 1m, 10.00m);

        var batchId = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = lavender,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Part",
            seedStockId = stockId,
        })).GetProperty("batchId").GetGuid();

        var initialCosting = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/costing"), Cancellation);
        Assert.Equal(10.00m, initialCosting.GetProperty("material").GetProperty("cost").GetProperty("beforeVat").GetDecimal());

        var alertsBefore = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation);
        var detailsAlert = Assert.Single(alertsBefore.EnumerateArray(), a => string.Equals(a.GetProperty("kind").GetString(), "SeedDetailsMissing", StringComparison.Ordinal));
        Assert.Equal("resolve", detailsAlert.GetProperty("where").GetString());

        var confirmBody = new { requestId = Guid.CreateVersion7(), remainingAmount = 0.5m, seedsPerPacket = 200 };
        var confirmRes = await nursery.Staff.PostAsJsonAsync(Route($"/api/seed-stock/{stockId}/confirm-balance"), confirmBody, Cancellation);
        Assert.Equal(HttpStatusCode.OK, confirmRes.StatusCode);

        var stockDetail = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.False(stockDetail.GetProperty("remainingUncertain").GetBoolean());
        Assert.Equal(0.5m, stockDetail.GetProperty("remainingAmount").GetDecimal());
        Assert.Equal(200, stockDetail.GetProperty("seedsPerPacket").GetInt32());
        Assert.Equal("PartlySown", stockDetail.GetProperty("status").GetString());

        var costingAfter = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/costing"), Cancellation);
        Assert.Equal(5.00m, costingAfter.GetProperty("material").GetProperty("cost").GetProperty("beforeVat").GetDecimal());
        Assert.Equal(5.00m, costingAfter.GetProperty("material").GetProperty("cost").GetProperty("withVat").GetDecimal());

        var resolveAfter = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.Equal(0, resolveAfter.GetProperty("counts").GetProperty("seedBalanceUncertain").GetInt32());
        var alertsAfter = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation);
        Assert.DoesNotContain(alertsAfter.EnumerateArray(), a => string.Equals(a.GetProperty("kind").GetString(), "SeedDetailsMissing", StringComparison.Ordinal));

        var duplicate = await nursery.Owner.PostAsJsonAsync(
            Route($"/api/seed-stock/{stockId}/confirm-balance"),
            new { requestId = Guid.CreateVersion7(), remainingAmount = 0.25m },
            Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
        Assert.Equal("AlreadyResolved", (await duplicate.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Confirm_balance_empty_idempotency_validation_and_multi_batch_distribution()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddPlantAsync(nursery.Owner, "Cosmos", "Sensation", "Cosmos bipinnatus");

        var multiStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            plantId = plant,
            description = "Cosmos Sensation 100 seeds",
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        await SowPartAsync(nursery.Staff, plant, multiStockId);
        await SowPartAsync(nursery.Staff, plant, multiStockId);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{multiStockId}/confirm-balance", new { requestId = Guid.Empty, remainingAmount = 0.5m }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{multiStockId}/confirm-balance", new { requestId = Guid.CreateVersion7(), remainingAmount = -0.1m }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{multiStockId}/confirm-balance", new { requestId = Guid.CreateVersion7(), remainingAmount = 1m }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{multiStockId}/confirm-balance", new { requestId = Guid.CreateVersion7(), remainingAmount = 0.999m }));

        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{multiStockId}/confirm-balance", new { requestId = Guid.CreateVersion7(), remainingAmount = 0.3m }));

        var multiDetail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{multiStockId}"), Cancellation);
        Assert.Equal(0.3m, multiDetail.GetProperty("item").GetProperty("remainingAmount").GetDecimal());
        Assert.False(multiDetail.GetProperty("item").GetProperty("remainingUncertain").GetBoolean());
        var batches = multiDetail.GetProperty("batches").EnumerateArray().ToList();
        Assert.Equal(2, batches.Count);
        Assert.All(batches, b => Assert.True(b.GetProperty("used").GetDecimal() > 0m));
        Assert.Equal(0.7m, batches.Sum(b => b.GetProperty("used").GetDecimal()));

        await AssertEmptyFinishAndReplayAsync(nursery, plant);
    }

    private static async Task AssertEmptyFinishAndReplayAsync(TwoPersonNursery nursery, Guid plant)
    {
        var emptyStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            plantId = plant,
            description = "Cosmos Empty Test",
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();
        await SowPartAsync(nursery.Staff, plant, emptyStockId);

        var finishRequestId = Guid.CreateVersion7();
        var finishBody = new { requestId = finishRequestId, remainingAmount = 0m, note = "Packet emptied" };
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{emptyStockId}/confirm-balance", finishBody));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{emptyStockId}/confirm-balance", finishBody));

        var finishedItem = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{emptyStockId}"), Cancellation)).GetProperty("item");
        Assert.Equal("UsedUp", finishedItem.GetProperty("status").GetString());
        Assert.Equal(0m, finishedItem.GetProperty("remainingAmount").GetDecimal());
        Assert.False(finishedItem.GetProperty("remainingUncertain").GetBoolean());

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(
            nursery.Staff,
            $"/api/seed-stock/{emptyStockId}/confirm-balance",
            new { requestId = Guid.CreateVersion7(), remainingAmount = 0m }));
    }

    private static async Task SowPartAsync(HttpClient client, Guid plantId, Guid stockId, DateTimeOffset? occurredAt = null) =>
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(client, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = occurredAt ?? DateTimeOffset.UtcNow,
            plantId,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Part",
            seedStockId = stockId,
        }));

    [Fact]
    public async Task Match_plant_updates_only_plant_and_preserves_redacted_invoice_refs_for_staff()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Simply Seed");
        var sweetPea = await AddPlantAsync(nursery.Owner, "Sweet Pea", "Matucana", "Lathyrus odoratus");

        var (stockId, _) = await AddSeedPurchaseStockAsync(
            nursery.Owner, supplier, "SS-SECRET-12", "Mystery Climber 50 seeds", 1m, 3.50m);
        using (var setDetails = await nursery.Owner.PutAsJsonAsync(Route($"/api/seed-stock/{stockId}"), new
        {
            description = "Mystery Climber 50 seeds",
            unit = "Packets",
            initialAmount = 1m,
            supplierId = supplier,
            sourceReference = "SS-SECRET-12",
            sowBy = new DateOnly(2027, 12, 31),
            originCountry = "GB",
            supplierDocumentRef = "SS-SECRET-12",
            notes = "Store in cool drawer",
        }, Cancellation))
        {
            setDetails.EnsureSuccessStatusCode();
        }

        var resolveBefore = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.Equal(0, resolveBefore.GetProperty("counts").GetProperty("seedPlantUnmatched").GetInt32());
        var alertsBefore = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation);
        Assert.DoesNotContain(alertsBefore.EnumerateArray(), a => string.Equals(a.GetProperty("kind").GetString(), "SeedDetailsMissing", StringComparison.Ordinal));

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{stockId}/match-plant", new { plantId = Guid.Empty }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Staff, $"/api/seed-stock/{stockId}/match-plant", new { plantId = sweetPea }));

        var resolveAfter = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.Equal(0, resolveAfter.GetProperty("counts").GetProperty("seedPlantUnmatched").GetInt32());

        var alertsAfter = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation);
        Assert.DoesNotContain(alertsAfter.EnumerateArray(), a => string.Equals(a.GetProperty("kind").GetString(), "SeedDetailsMissing", StringComparison.Ordinal));

        var ownerItem = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(sweetPea, ownerItem.GetProperty("plantId").GetGuid());
        Assert.Equal("SS-SECRET-12", ownerItem.GetProperty("supplierDocumentRef").GetString());
        Assert.Equal("SS-SECRET-12", ownerItem.GetProperty("sourceReference").GetString());
        Assert.Equal("Store in cool drawer", ownerItem.GetProperty("notes").GetString());
        Assert.Equal("2027-12-31", ownerItem.GetProperty("sowBy").GetString());
        Assert.Equal(supplier, ownerItem.GetProperty("supplierId").GetGuid());
    }

    [Fact]
    public async Task Confirming_own_or_leftover_seed_cost_clears_batch_provenance_gap_and_cost_missing()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (noSupplierBatchId, withSupplierBatchId, unlinkedStockId, linkedBatchId) = await SeedUnlinkedScabiosaLotsAsync(nursery.Owner);

        var before = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.Equal(3, before.GetProperty("counts").GetProperty("batchProvenanceGap").GetInt32());
        Assert.Equal(3, before.GetProperty("counts").GetProperty("batchCostMissing").GetInt32());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/batches/{noSupplierBatchId}/costs", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            kind = "Material",
            answer = "Free",
        }));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/batches/{withSupplierBatchId}/costs", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            kind = "Material",
            answer = "NotKnown",
        }));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{unlinkedStockId}/cost", new
        {
            eventId = Guid.CreateVersion7(),
            answer = "NotKnown",
        }));

        var after = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.Equal(0, after.GetProperty("counts").GetProperty("batchProvenanceGap").GetInt32());
        Assert.Equal(0, after.GetProperty("counts").GetProperty("batchCostMissing").GetInt32());

        var remainingGapIds = after.GetProperty("items").EnumerateArray()
            .Where(item => string.Equals(item.GetProperty("category").GetString(), "BatchProvenanceGap", StringComparison.Ordinal))
            .Select(item => item.GetProperty("batchId").GetGuid())
            .ToList();
        Assert.Empty(remainingGapIds);
        Assert.DoesNotContain(linkedBatchId, remainingGapIds);
    }

    [Fact]
    public async Task A_typed_seed_price_answers_the_cost_but_leaves_the_missing_supplier_and_invoice_flagged()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (noSupplierBatchId, _, unlinkedStockId, _) = await SeedUnlinkedScabiosaLotsAsync(nursery.Owner);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/batches/{noSupplierBatchId}/costs", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            kind = "Material",
            answer = "Amount",
            amount = 2.99m,
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{unlinkedStockId}/cost", new
        {
            eventId = Guid.CreateVersion7(),
            answer = "Amount",
            acquiredOn = DateOnly.FromDateTime(DateTime.UtcNow),
            amount = 3.49m,
            vatBand = "Zero",
            includesVat = true,
        }));

        var after = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        Assert.Equal(3, after.GetProperty("counts").GetProperty("batchProvenanceGap").GetInt32());
        Assert.Equal(1, after.GetProperty("counts").GetProperty("batchCostMissing").GetInt32());
    }

    private static async Task<(Guid NoSupplierBatchId, Guid WithSupplierBatchId, Guid UnlinkedStockId, Guid LinkedBatchId)> SeedUnlinkedScabiosaLotsAsync(HttpClient owner)
    {
        var scabiosa = await AddPlantAsync(owner, "Scabiosa", "Blue Note", "Scabiosa columbaria");
        var supplier = await AddSupplierAsync(owner, "Dobies");

        var noSupplierBatchId = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-5),
            plantId = scabiosa,
            source = "SeedLot",
            originCountry = "GB",
            quantity = 20,
            containerKind = "Tray",
        })).GetProperty("batchId").GetGuid();

        var withSupplierBatchId = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-4),
            plantId = scabiosa,
            supplierId = supplier,
            source = "SeedLot",
            originCountry = "GB",
            quantity = 20,
            containerKind = "Tray",
        })).GetProperty("batchId").GetGuid();

        var unlinkedStockId = Json(await PostForTextAsync(owner, "/api/seed-stock", new
        {
            id = Guid.CreateVersion7(),
            plantId = scabiosa,
            supplierId = supplier,
            description = "Scabiosa leftover seeds",
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        var linkedBatchId = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-3),
            plantId = scabiosa,
            source = "SeedLot",
            seedStockId = unlinkedStockId,
            seedStockUsed = 0.5m,
            originCountry = "GB",
            quantity = 15,
            containerKind = "Tray",
        })).GetProperty("batchId").GetGuid();

        return (noSupplierBatchId, withSupplierBatchId, unlinkedStockId, linkedBatchId);
    }

    [Fact]
    public async Task Resolve_queue_includes_botanical_and_xylella_compliance_for_owner_only_and_clears_inline()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Yorkshire Seeds");
        var rudbeckia = await AddPlantAsync(nursery.Owner, "Black-eyed Susan", null, "Rudbeckia", xylellaHost: null);
        var lavender = await AddPlantAsync(nursery.Owner, "Lavender", "Hidcote", null, xylellaHost: null);
        var cosmos = await AddPlantAsync(nursery.Owner, "Cosmos", null, "Cosmos", xylellaHost: null);
        var (stockId, _) = await AddSeedPurchaseStockAsync(nursery.Owner, supplier, "YS-1", "500x Rudbeckia Hirta Black Eyed Susan Flower Seeds", 1m, 1.50m);
        await UpdateSeedStockAsync(nursery.Owner, stockId, new { description = "500x Rudbeckia Hirta Black Eyed Susan Flower Seeds", unit = "Packets", initialAmount = 1m, plantId = rudbeckia, supplierId = supplier, originCountry = "GB" });
        await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow, plantId = rudbeckia, quantity = 20, source = "SeedLot", originCountry = "GB", containerKind = "Tray", seedStockId = stockId, seedStockUsed = 1m });

        var ownerQueue = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        var counts = ownerQueue.GetProperty("counts");
        Assert.Equal(1, counts.GetProperty("plantBotanicalMissing").GetInt32());
        Assert.Equal(3, counts.GetProperty("plantXylellaUnchecked").GetInt32());

        var items = ownerQueue.GetProperty("items").EnumerateArray().ToList();
        var botanicalItem = Assert.Single(items, i => string.Equals(i.GetProperty("category").GetString(), "PlantBotanicalMissing", StringComparison.Ordinal));
        Assert.Equal("Rudbeckia hirta", botanicalItem.GetProperty("suggestedBotanicalName").GetString());
        Assert.True(items.Single(i => string.Equals(i.GetProperty("category").GetString(), "PlantXylellaUnchecked", StringComparison.Ordinal) && i.GetProperty("plantId").GetGuid() == lavender).GetProperty("xylellaHighRisk").GetBoolean());
        Assert.False(items.Single(i => string.Equals(i.GetProperty("category").GetString(), "PlantXylellaUnchecked", StringComparison.Ordinal) && i.GetProperty("plantId").GetGuid() == rudbeckia).GetProperty("xylellaHighRisk").GetBoolean());

        // Staff never see compliance items.
        var staffCounts = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation)).GetProperty("counts");
        Assert.Equal(0, staffCounts.GetProperty("plantBotanicalMissing").GetInt32());
        Assert.Equal(0, staffCounts.GetProperty("plantXylellaUnchecked").GetInt32());

        await VerifyComplianceMutationsAsync(nursery.Owner, rudbeckia, lavender, cosmos);
    }

    private static async Task VerifyComplianceMutationsAsync(HttpClient owner, Guid rudbeckia, Guid lavender, Guid cosmos)
    {
        using var badPatch = await owner.PatchAsJsonAsync(Route($"/api/plants/{rudbeckia}/compliance"), new { setBotanicalName = true, botanicalName = "Rudbeckia" }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, badPatch.StatusCode);

        using var goodPatch = await owner.PatchAsJsonAsync(Route($"/api/plants/{rudbeckia}/compliance"), new { setBotanicalName = true, botanicalName = "Rudbeckia hirta" }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, goodPatch.StatusCode);
        await AssertPlantXylellaAsync(owner, rudbeckia, false);

        var bulkConfirm = Json(await PostForTextAsync(owner, "/api/plants/confirm-xylella", new { plantIds = new[] { cosmos }, xylellaHost = false }));
        Assert.Equal(1, bulkConfirm.GetProperty("updatedCount").GetInt32());

        using var lavenderPatch = await owner.PatchAsJsonAsync(Route($"/api/plants/{lavender}/compliance"), new { setXylellaHost = true, xylellaHost = true }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, lavenderPatch.StatusCode);

        var finalCounts = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation)).GetProperty("counts");
        Assert.Equal(0, finalCounts.GetProperty("plantBotanicalMissing").GetInt32());
        Assert.Equal(0, finalCounts.GetProperty("plantXylellaUnchecked").GetInt32());
    }

    [Fact]
    public async Task Auto_determines_xylella_host_on_plant_create_and_respects_overrides()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        (string Name, string Botanical, bool? ManualOverride, bool? Expected)[] cases =
        [
            ("Lavender", "Lavandula angustifolia", null, true),
            ("Lavandin", "Lavandula × intermedia", null, true),
            ("Coffee bush", "Coffea", null, true),
            ("Oleander", "Nerium", null, true),
            ("Tomato", "Solanum lycopersicum", null, false),
            ("Rosemary", "Salvia rosmarinus", null, true),
            ("Prostrate Rosemary", "Salvia rosmarinus 'Prostratus'", null, true),
            ("Dotted Rosemary", "Salvia rosmarinus.", null, true),
            ("Sage", "Salvia officinalis", null, false),
            ("Sage sp", "Salvia sp.", null, null),
            ("Cultivar Sage", "Salvia 'Prostratus'", null, null),
            ("Almond", "Prunus dulcis", null, true),
            ("Cherry", "Prunus avium", null, false),
            ("Prunus", "Prunus sp.", null, null),
            ("Olive", "Olea 'Arbequina'", null, null),
            ("Cape Olive", "Olea capensis", null, false),
            ("Box Milkwort", "Polygala chamaebuxus", null, false),
            ("Rosemary bush", "Rosmarinus sp.", null, true),
            ("Manual Tomato", "Solanum lycopersicum", true, true),
        ];

        foreach (var item in cases)
        {
            var id = await AddPlantAsync(nursery.Owner, item.Name, null, item.Botanical, item.ManualOverride);
            await AssertPlantXylellaAsync(nursery.Owner, id, item.Expected);
        }
    }

    [Fact]
    public async Task Auto_determines_xylella_host_on_update_and_bulk_auto_check()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var pansy = await AddPlantAsync(nursery.Owner, "Pansy", "Ruby-Crimson", botanicalName: null, xylellaHost: null);

        Assert.Equal(HttpStatusCode.NoContent, await PutPlantStatusAsync(nursery.Owner, pansy, "Pansy", "Ruby-Crimson", "Viola cornuta", xylellaHost: null));
        await AssertPlantXylellaAsync(nursery.Owner, pansy, false);

        // Explicitly clearing an already-checked plant stays unchecked.
        Assert.Equal(HttpStatusCode.NoContent, await PutPlantStatusAsync(nursery.Owner, pansy, "Pansy", "Ruby-Crimson", "Viola cornuta", xylellaHost: null));
        await AssertPlantXylellaAsync(nursery.Owner, pansy, null);

        var legacyMarigold = await AddPlantAsync(nursery.Owner, "French Marigold", null, "Tagetes patula", xylellaHost: false);
        Assert.Equal(HttpStatusCode.NoContent, await PutPlantStatusAsync(nursery.Owner, legacyMarigold, "French Marigold", null, "Tagetes patula", xylellaHost: null));

        var legacyLav = await AddPlantAsync(nursery.Owner, "English Lavender", null, "Lavandula angustifolia", xylellaHost: true);
        Assert.Equal(HttpStatusCode.NoContent, await PutPlantStatusAsync(nursery.Owner, legacyLav, "English Lavender", null, "Lavandula angustifolia", xylellaHost: null));

        var ambiguousOlive = await AddPlantAsync(nursery.Owner, "Olive mix", null, "Olea sp.", xylellaHost: null);

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, "/api/plants/auto-check-xylella", new { }));

        var response = Json(await PostForTextAsync(nursery.Owner, "/api/plants/auto-check-xylella", new { }));
        Assert.Equal(3, response.GetProperty("updatedCount").GetInt32());
        Assert.Equal(1, response.GetProperty("hostCount").GetInt32());
        Assert.Equal(2, response.GetProperty("nonHostCount").GetInt32());
        Assert.Equal(1, response.GetProperty("remainingUncheckedCount").GetInt32());

        await AssertPlantXylellaAsync(nursery.Owner, pansy, false);
        await AssertPlantXylellaAsync(nursery.Owner, legacyMarigold, false);
        await AssertPlantXylellaAsync(nursery.Owner, legacyLav, true);
        await AssertPlantXylellaAsync(nursery.Owner, ambiguousOlive, null);
    }

    private static async Task<HttpStatusCode> PutPlantStatusAsync(
        HttpClient owner,
        Guid plantId,
        string commonName,
        string? variety,
        string? botanicalName,
        bool? xylellaHost)
    {
        using var response = await owner.PutAsJsonAsync(Route($"/api/plants/{plantId}"), new
        {
            commonName,
            variety,
            botanicalName,
            xylellaHost,
            protectedVariety = false,
        }, Cancellation);
        return response.StatusCode;
    }

    [Fact]
    public async Task Auto_determines_xylella_host_on_csv_import()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var import = Json(await PostForTextAsync(nursery.Owner, "/api/import/Plants", new
        {
            save = true,
            rows = new[]
            {
                new { row = 1, values = new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase) { ["commonName"] = "Rosemary", ["botanicalName"] = "Salvia rosmarinus" } },
                new { row = 2, values = new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase) { ["commonName"] = "Tomato", ["botanicalName"] = "Solanum lycopersicum" } },
                new { row = 3, values = new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase) { ["commonName"] = "Salvia", ["botanicalName"] = "Salvia sp." } },
                new { row = 4, values = new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase) { ["commonName"] = "Lavender", ["botanicalName"] = "Lavandula angustifolia", ["xylellaHost"] = "no" } },
            },
        }));
        Assert.True(import.GetProperty("saved").GetBoolean());

        var imported = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/plants"), Cancellation)).EnumerateArray()
            .ToDictionary(
                p => p.GetProperty("commonName").GetString()!,
                p => p.TryGetProperty("xylellaHost", out var prop) && prop.ValueKind != JsonValueKind.Null ? prop.GetBoolean() : (bool?)null,
                StringComparer.OrdinalIgnoreCase);
        Assert.Equal(true, imported["Rosemary"]);
        Assert.Equal(false, imported["Tomato"]);
        Assert.Null(imported["Salvia"]);
        Assert.Equal(false, imported["Lavender"]);
    }

    private static async Task AssertPlantXylellaAsync(HttpClient owner, Guid plantId, bool? expected)
    {
        var plants = await owner.GetFromJsonAsync<JsonElement>(Route("/api/plants"), Cancellation);
        var plant = plants.EnumerateArray().Single(entry => entry.GetProperty("id").GetGuid() == plantId);
        bool? actual = plant.TryGetProperty("xylellaHost", out var prop) && prop.ValueKind != JsonValueKind.Null
            ? prop.GetBoolean()
            : null;
        Assert.Equal(expected, actual);
    }
}
