using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Provenance-first plant lifecycles: overview filtering/lookup, seed-to-sale timeline stitching,
/// provenance gap detection, undone-start exclusion, and strict redaction for staff and bench sessions.
/// </summary>
public sealed class LifecycleTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    [Fact]
    public async Task Seed_to_growing_lifecycle_stitches_invoice_seed_stock_events_and_redacts_for_staff_and_bench()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (stockId, batchId, purchaseId, plantId, supplierId) = await SeedAndGrowSalviaAsync(nursery.Owner);
        await AssertOwnerLifecycleViewsAsync(nursery.Owner, stockId, batchId);
        await AssertRedactedForAsync(nursery.Staff, stockId, purchaseId);
        await AssertStaffSeedStockEditPreservesInvoiceProvenanceAsync(nursery.Owner, nursery.Staff, stockId, plantId, supplierId);

        await SignInOwnerAtBenchAsync(nursery.Owner);
        await AssertRedactedForAsync(nursery.Owner, stockId, purchaseId);
    }

    private static async Task<(Guid StockId, Guid BatchId, Guid PurchaseId, Guid PlantId, Guid SupplierId)> SeedAndGrowSalviaAsync(HttpClient owner)
    {
        var (stockId, plantId, purchaseId, supplierId) = await CreateMatchedSeedStockAsync(owner);
        var started = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-5),
            plantId,
            source = "SeedLot",
            seedStockId = stockId,
            seedStockUsed = 1m,
            originCountry = "GB",
            quantity = 100,
            containerKind = "Tray",
        }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var containerId = started.GetProperty("containerId").GetGuid();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/germinated", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-3),
            countEventId = Guid.CreateVersion7(),
            batchId,
            counted = 78,
        }));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/transfer", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            type = "PrickedOut",
            batchId,
            quantity = 20,
            containerKind = "PotGroup",
        }));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/losses", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-1),
            batchId,
            quantity = 6,
            reason = "DampingOff",
        }));

        return (stockId, batchId, purchaseId, plantId, supplierId);
    }

    private static async Task<(Guid StockId, Guid PlantId, Guid PurchaseId, Guid SupplierId)> CreateMatchedSeedStockAsync(HttpClient owner)
    {
        var supplierId = Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Yorkshire Seeds", supplies = "Seeds" })).GetProperty("id").GetGuid();
        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Salvia", variety = "Piccolo", botanicalName = "Salvia splendens", vatBand = "Standard" })).GetProperty("id").GetGuid();
        var purchaseId = Json(await PostForTextAsync(owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today.AddDays(-10),
            reference = "YS17389",
            lines = new object[] { new { description = "Salvia Piccolo 100 seeds Lot YS-442", quantity = 2, netCost = 3.18m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var stockId = Assert.Single((await owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation)).EnumerateArray())
            .GetProperty("id").GetGuid();

        using var matched = await owner.PutAsJsonAsync(Route($"/api/seed-stock/{stockId}"), new
        {
            description = "Salvia Piccolo 100 seeds",
            unit = "Packets",
            initialAmount = 2m,
            plantId,
            supplierId,
            seedsPerPacket = 100,
            sourceReference = "YS-442",
            originCountry = "GB",
            supplierDocumentRef = "YS17389",
        }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, matched.StatusCode);
        return (stockId, plantId, purchaseId, supplierId);
    }

    private static async Task AssertOwnerLifecycleViewsAsync(HttpClient owner, Guid stockId, Guid batchId)
    {
        var found = await owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles?q=YS17389"), Cancellation);
        var row = Assert.Single(found.EnumerateArray());
        Assert.Equal("seed-stock", row.GetProperty("kind").GetString());
        Assert.Equal(stockId, row.GetProperty("id").GetGuid());
        Assert.Equal("YS17389", row.GetProperty("purchaseReference").GetString());
        Assert.Equal(72, row.GetProperty("growingNow").GetInt32());
        Assert.Equal(78, row.GetProperty("germinatedTotal").GetInt32());
        Assert.Equal(6, row.GetProperty("lostTotal").GetInt32());
        Assert.True(row.GetProperty("provenanceComplete").GetBoolean());
        Assert.False(row.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.False(row.GetProperty("isFinished").GetBoolean());

        var byBatch = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        Assert.Equal("seed-stock", byBatch.GetProperty("summary").GetProperty("kind").GetString());
        Assert.Equal(batchId, byBatch.GetProperty("focusedBatchId").GetGuid());
        var timeline = byBatch.GetProperty("timeline").EnumerateArray().ToList();
        var kinds = timeline.Select(item => item.GetProperty("kind").GetString()).ToList();
        Assert.Contains("Purchase", kinds, StringComparer.Ordinal);
        Assert.Contains("SeedStock", kinds, StringComparer.Ordinal);
        Assert.Contains("WorkEvent", kinds, StringComparer.Ordinal);

        var pricked = timeline.Single(item => string.Equals(item.GetProperty("eventType").GetString(), "PrickedOut", StringComparison.Ordinal));
        Assert.Equal("Pricked out 20 seedlings", pricked.GetProperty("headline").GetString());
        Assert.Equal("Growing", pricked.GetProperty("segment").GetString());
        Assert.NotEmpty(pricked.GetProperty("branches").EnumerateArray());

        var purchaseEvent = timeline.First();
        Assert.Equal("Purchase", purchaseEvent.GetProperty("kind").GetString());
        Assert.Equal("Office", purchaseEvent.GetProperty("segment").GetString());
    }

    private static async Task AssertRedactedForAsync(HttpClient client, Guid stockId, Guid purchaseId)
    {
        var invoiceSearch = await client.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles?q=YS17389"), Cancellation);
        Assert.Empty(invoiceSearch.EnumerateArray());

        var rawDetail = await client.GetStringAsync(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
        Assert.DoesNotContain("YS17389", rawDetail, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain(purchaseId.ToString(), rawDetail, StringComparison.OrdinalIgnoreCase);

        var detail = Json(rawDetail);
        var summary = detail.GetProperty("summary");
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("purchaseId").ValueKind);
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("purchaseReference").ValueKind);
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("totalCost").ValueKind);
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("unitCost").ValueKind);

        var seedStock = detail.GetProperty("seedStock");
        Assert.Equal(JsonValueKind.Null, seedStock.GetProperty("purchaseId").ValueKind);
        Assert.Equal(JsonValueKind.Null, seedStock.GetProperty("purchaseLineId").ValueKind);
        Assert.Equal(JsonValueKind.Null, seedStock.GetProperty("supplierDocumentRef").ValueKind);
    }

    private static async Task AssertStaffSeedStockEditPreservesInvoiceProvenanceAsync(HttpClient owner, HttpClient staff, Guid stockId, Guid plantId, Guid supplierId)
    {
        using var staffEdit = await staff.PutAsJsonAsync(Route($"/api/seed-stock/{stockId}"), new
        {
            description = "Salvia Piccolo 100 seeds",
            unit = "Packets",
            initialAmount = 2m,
            plantId,
            supplierId,
            seedsPerPacket = 100,
            sourceReference = "YS-442",
            originCountry = "GB",
            supplierDocumentRef = (string?)null,
            notes = "Kept in cold store",
        }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, staffEdit.StatusCode);

        var ownerDetail = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
        Assert.Equal("YS17389", ownerDetail.GetProperty("seedStock").GetProperty("supplierDocumentRef").GetString());
        Assert.Equal("Kept in cold store", ownerDetail.GetProperty("seedStock").GetProperty("notes").GetString());
    }

    private static async Task SignInOwnerAtBenchAsync(HttpClient owner)
    {
        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{ownerId}/pin", new { pin = "9876" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/bench/stations", new { name = "Potting bench" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/bench/sign-in", new { userId = ownerId, pin = "9876" }));
    }

    [Fact]
    public async Task Unlinked_sown_batch_surfaces_provenance_gap_and_excludes_undone_start()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Courgette", variety = "Romanesco", vatBand = "Standard" })).GetProperty("id").GetGuid();

        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-3),
            plantId,
            source = "SeedLot",
            originCountry = "GB",
            quantity = 25,
            containerKind = "Tray",
        }));
        var batchId = started.GetProperty("batchId").GetGuid();

        // Start and immediately undo a second batch; it must not appear as an active lifecycle.
        var undoneEventId = Guid.CreateVersion7();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/batches", new
        {
            eventId = undoneEventId,
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            plantId,
            source = "SeedLot",
            originCountry = "GB",
            quantity = 10,
            containerKind = "Tray",
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/events/{undoneEventId}/correct", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
        }));

        var gaps = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles?gapsOnly=true"), Cancellation);
        var gapRow = Assert.Single(gaps.EnumerateArray());
        Assert.Equal("batch", gapRow.GetProperty("kind").GetString());
        Assert.Equal(batchId, gapRow.GetProperty("id").GetGuid());
        Assert.True(gapRow.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal("MissingInvoice", gapRow.GetProperty("provenanceGapReason").GetString());

        var detail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        var first = detail.GetProperty("timeline").EnumerateArray().First();
        Assert.Equal("ProvenanceGap", first.GetProperty("kind").GetString());
        Assert.Equal("link-source", first.GetProperty("editKind").GetString());
    }

    [Fact]
    public async Task Unmatched_purchased_seed_keeps_invoice_first_and_attaches_plant_match_inline_on_seed_store()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Simply Seed", supplies = "Seeds" })).GetProperty("id").GetGuid();
        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today.AddDays(-20),
            reference = "SS299422",
            lines = new object[] { new { description = "Garlic Provence Wight", quantity = 2, netCost = 6.07m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var stockId = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation)).EnumerateArray())
            .GetProperty("id").GetGuid();

        var detail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
        var timeline = detail.GetProperty("timeline").EnumerateArray().ToList();
        Assert.Equal("Purchase", timeline[0].GetProperty("kind").GetString());
        Assert.Equal("Office", timeline[0].GetProperty("segment").GetString());
        Assert.Equal("SeedStock", timeline[1].GetProperty("kind").GetString());
        Assert.Equal("MissingPlant", timeline[1].GetProperty("actionNeeded").GetString());
        Assert.DoesNotContain(timeline, item => string.Equals(item.GetProperty("kind").GetString(), "ProvenanceGap", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Retrospectively_linked_later_dated_invoice_stays_at_top_of_timeline()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Plug Growers Ltd", supplies = "Plants" })).GetProperty("id").GetGuid();
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Heuchera", variety = "Obsidian", botanicalName = "Heuchera", vatBand = "Standard" })).GetProperty("id").GetGuid();

        var startedAt = DateTimeOffset.UtcNow.AddDays(-10);
        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = startedAt,
            plantId,
            supplierId,
            source = "BoughtIn",
            originCountry = "GB",
            quantity = 40,
            containerKind = "Tray",
        }));
        var batchId = started.GetProperty("batchId").GetGuid();

        // Invoice dated 5 days AFTER the plugs were already potted/recorded.
        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today.AddDays(-5),
            reference = "PG-9001",
            lines = new object[] { new { description = "Heuchera Obsidian 40 plugs", quantity = 40, netCost = 24.00m, vat = 4.80m, kind = "Plants" } },
        })).GetProperty("id").GetGuid();

        var purchase = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        var lineId = Assert.Single(purchase.GetProperty("lines").EnumerateArray()).GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/batches/{batchId}/link-source", new
        {
            purchaseLineId = lineId,
        }));

        var detail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        var timeline = detail.GetProperty("timeline").EnumerateArray().ToList();
        Assert.True(timeline.Count >= 2);
        Assert.Equal("Purchase", timeline[0].GetProperty("kind").GetString());
        Assert.Equal("Office", timeline[0].GetProperty("segment").GetString());
        Assert.Equal("WorkEvent", timeline[1].GetProperty("kind").GetString());
        Assert.Equal("Growing", timeline[1].GetProperty("segment").GetString());
    }
}
