using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.Extensions.DependencyInjection;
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
    public async Task Timeline_enriches_multi_packet_progress_work_details_receipts_and_place_media()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (siteId, benchId, otherSiteId) = await SetupPlacePhotoAndOutlinesAsync(nursery.Owner);

        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Kings Seeds", supplies = "Seeds" })).GetProperty("id").GetGuid();
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Tomato", variety = "Alicante", botanicalName = "Solanum lycopersicum", xylellaHost = true, protectedVariety = false, vatBand = "Zero" })).GetProperty("id").GetGuid();
        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today.AddDays(-10),
            reference = "KS-3PK",
            lines = new object[] { new { description = "Tomato Alicante 100 Seeds", quantity = 3, netCost = 9.00m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        Guid receiptId;
        using (var receipt = new ByteArrayContent([0x25, 0x50, 0x44, 0x46, 0x2D, 1]))
        {
            using var uploaded = await nursery.Owner.PostAsync(Route($"/api/purchases/{purchaseId}/receipts"), receipt, Cancellation);
            Assert.Equal(HttpStatusCode.Created, uploaded.StatusCode);
            receiptId = Json(await uploaded.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();
        }

        var stockId = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation)).EnumerateArray())
            .GetProperty("id").GetGuid();

        var (batch1Id, container1Id) = await SowWholePacketAsync(nursery.Owner, plantId, stockId, daysAgo: 8);
        _ = await SowWholePacketAsync(nursery.Owner, plantId, stockId, daysAgo: 7);

        await RecordRichWorkEventsAsync(nursery.Owner, container1Id, batch1Id, benchId, stockId);

        var ownerTimeline = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation))
            .GetProperty("timeline").EnumerateArray().ToList();
        var staffTimeline = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation))
            .GetProperty("timeline").EnumerateArray().ToList();

        AssertRichTimeline(ownerTimeline, staffTimeline, purchaseId, receiptId, benchId, siteId, otherSiteId);

        // The Production list says where the crop's trays are now, with the same photo and map as the timeline.
        var listed = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles"), Cancellation)).EnumerateArray()
            .Single(item => item.GetProperty("id").GetGuid() == stockId);
        var bench = listed.GetProperty("places").EnumerateArray().Single(place => place.GetProperty("locationId").GetGuid() == benchId);
        Assert.Equal("Bench A", bench.GetProperty("name").GetString());
        Assert.Equal("Glasshouse 1, Bench A", bench.GetProperty("path").GetString());
        Assert.Equal(1, bench.GetProperty("trays").GetInt32());
        Assert.NotEqual(JsonValueKind.Null, bench.GetProperty("media").GetProperty("photoId").ValueKind);
        Assert.False(listed.GetProperty("onPlantHealthHold").GetBoolean());
    }

    private static async Task<(Guid BatchId, Guid ContainerId)> SowWholePacketAsync(HttpClient owner, Guid plantId, Guid stockId, int daysAgo)
    {
        var payload = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-daysAgo),
            plantId,
            source = "SeedLot",
            originCountry = "GB",
            quantity = 40,
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Whole",
            seedStockId = stockId,
            seedStockUsed = 1m,
        }));
        return (payload.GetProperty("batchId").GetGuid(), payload.GetProperty("containerId").GetGuid());
    }

    private static async Task<(Guid SiteId, Guid BenchId, Guid OtherSiteId)> SetupPlacePhotoAndOutlinesAsync(HttpClient owner)
    {
        var siteId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Glasshouse 1", kind = "Site" })).GetProperty("id").GetGuid();
        var benchId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Bench A", kind = "Bench", parentId = siteId })).GetProperty("id").GetGuid();
        var otherSiteId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Far Site", kind = "Site" })).GetProperty("id").GetGuid();
        using (var photo = new ByteArrayContent([0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3]))
        {
            Assert.Equal(HttpStatusCode.Created, (await owner.PostAsync(Route($"/api/catalogue-photos/Location/{siteId}"), photo, Cancellation)).StatusCode);
        }

        using (var siteOutline = await owner.PutAsJsonAsync(Route($"/api/locations/{siteId}/outline"), new
        {
            points = new double[][] { [53.0823, -1.5432], [53.0824, -1.5428], [53.0821, -1.5427], [53.0820, -1.5431] },
            onPicture = false,
        }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, siteOutline.StatusCode);
        }

        using (var benchOutline = await owner.PutAsJsonAsync(Route($"/api/locations/{benchId}/outline"), new
        {
            points = new double[][] { [53.08232, -1.54310], [53.08236, -1.54295], [53.08222, -1.54290], [53.08218, -1.54305] },
            onPicture = false,
        }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, benchOutline.StatusCode);
        }

        using (var otherOutline = await owner.PutAsJsonAsync(Route($"/api/locations/{otherSiteId}/outline"), new
        {
            points = new double[][] { [54.1, -2.5], [54.11, -2.49], [54.09, -2.48], [54.08, -2.5] },
            onPicture = false,
        }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, otherOutline.StatusCode);
        }

        return (siteId, benchId, otherSiteId);
    }

    private static async Task RecordRichWorkEventsAsync(HttpClient owner, Guid containerId, Guid batchId, Guid benchId, Guid stockId)
    {
        var baseTime = DateTimeOffset.UtcNow;
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/move", new { eventId = Guid.CreateVersion7(), occurredAt = baseTime.AddDays(-6), locationId = benchId }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/treatments", new { eventId = Guid.CreateVersion7(), occurredAt = baseTime.AddDays(-5), product = "SB Plant Invigorator", dose = "5 ml/L", area = "Bench A" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/notes", new { eventId = Guid.CreateVersion7(), occurredAt = baseTime.AddDays(-4), note = "Strong true leaves" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/plant-health", new { eventId = Guid.CreateVersion7(), occurredAt = baseTime.AddDays(-3), outcome = "Suspected", findings = "Spot check on lower leaf" }));
        var holdId = (await owner.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{containerId}/plant-health"), Cancellation)).GetProperty("releaseHoldId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/plant-health", new { eventId = Guid.CreateVersion7(), occurredAt = baseTime.AddDays(-2), outcome = "Released", findings = "Lab check clear", holdId }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/count", new { eventId = Guid.CreateVersion7(), occurredAt = baseTime.AddDays(-2).AddHours(6), batchId, counted = 40 }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/losses", new { eventId = Guid.CreateVersion7(), occurredAt = baseTime.AddDays(-1), batchId, quantity = 2, reason = "DampingOff" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/seed-stock/{stockId}/adjust", new { adjustmentId = Guid.CreateVersion7(), kind = "Finish", note = "All done" }));
    }

    private static void AssertRichTimeline(List<JsonElement> ownerTimeline, List<JsonElement> staffTimeline, Guid purchaseId, Guid receiptId, Guid benchId, Guid siteId, Guid otherSiteId)
    {
        var ownerPurchase = ownerTimeline.Single(item => string.Equals(item.GetProperty("kind").GetString(), "Purchase", StringComparison.Ordinal));
        Assert.Equal(purchaseId, ownerPurchase.GetProperty("purchaseId").GetGuid());
        Assert.Equal(receiptId, ownerPurchase.GetProperty("receiptId").GetGuid());

        var staffPurchase = staffTimeline.Single(item => string.Equals(item.GetProperty("kind").GetString(), "Purchase", StringComparison.Ordinal));
        Assert.Equal(JsonValueKind.Null, staffPurchase.GetProperty("purchaseId").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffPurchase.GetProperty("receiptId").ValueKind);

        var sownItems = ownerTimeline.Where(item => string.Equals(item.GetProperty("eventType").GetString(), "Sown", StringComparison.Ordinal)).ToList();
        Assert.Equal(2, sownItems.Count);
        Assert.Contains(sownItems, item => string.Equals(item.GetProperty("packetProgress").GetString(), "Packet 1 of 3", StringComparison.Ordinal) && string.Equals(item.GetProperty("stockBalanceAfter").GetString(), "2 packets left", StringComparison.Ordinal));
        Assert.Contains(sownItems, item => string.Equals(item.GetProperty("packetProgress").GetString(), "Packet 2 of 3", StringComparison.Ordinal) && string.Equals(item.GetProperty("stockBalanceAfter").GetString(), "1 packet left", StringComparison.Ordinal) && item.GetProperty("canUndo").GetBoolean());

        var staffMoved = staffTimeline.Single(item => string.Equals(item.GetProperty("eventType").GetString(), "Moved", StringComparison.Ordinal));
        var media = staffMoved.GetProperty("locationMedia");
        Assert.Equal(benchId, media.GetProperty("locationId").GetGuid());
        Assert.NotEqual(JsonValueKind.Null, media.GetProperty("photoId").ValueKind);
        Assert.True(media.GetProperty("photoFromParent").GetBoolean());
        Assert.Equal("Glasshouse 1", media.GetProperty("photoSourceName").GetString());
        var shapes = media.GetProperty("mapShapes").EnumerateArray().ToList();
        Assert.Contains(shapes, shape => shape.GetProperty("locationId").GetGuid() == benchId && shape.GetProperty("highlighted").GetBoolean());
        Assert.Contains(shapes, shape => shape.GetProperty("locationId").GetGuid() == siteId && !shape.GetProperty("highlighted").GetBoolean());
        Assert.DoesNotContain(shapes, shape => shape.GetProperty("locationId").GetGuid() == otherSiteId);

        var treated = ownerTimeline.Single(item => string.Equals(item.GetProperty("eventType").GetString(), "Treated", StringComparison.Ordinal));
        Assert.Contains("SB Plant Invigorator", treated.GetProperty("headline").GetString());
        Assert.Equal("5 ml/L", treated.GetProperty("delta").GetString());
        Assert.Contains("Bench A", treated.GetProperty("detail").GetString());
        Assert.Contains("Strong true leaves", ownerTimeline.Single(item => string.Equals(item.GetProperty("eventType").GetString(), "Note", StringComparison.Ordinal)).GetProperty("detail").GetString());
        var examined = ownerTimeline.Where(item => string.Equals(item.GetProperty("eventType").GetString(), "Examined", StringComparison.Ordinal)).ToList();
        Assert.Contains(examined, item => string.Equals(item.GetProperty("healthOutcome").GetString(), "Suspected", StringComparison.Ordinal));
        Assert.Contains(examined, item => string.Equals(item.GetProperty("healthOutcome").GetString(), "Released", StringComparison.Ordinal));
        Assert.Contains("Damping off", ownerTimeline.Single(item => string.Equals(item.GetProperty("eventType").GetString(), "Lost", StringComparison.Ordinal)).GetProperty("detail").GetString());
        Assert.Contains(ownerTimeline, item => string.Equals(item.GetProperty("kind").GetString(), "SeedAdjustment", StringComparison.Ordinal)
            && string.Equals(item.GetProperty("adjustmentKind").GetString(), "Finish", StringComparison.Ordinal)
            && string.Equals(item.GetProperty("headline").GetString(), "Seed lot marked finished", StringComparison.Ordinal));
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

    [Fact]
    public async Task Own_or_leftover_seed_batch_clears_missing_invoice_and_aligns_passport_readiness()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterNurseryAsync(nursery.Owner, "GB-123456");
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new
        {
            commonName = "Courgette",
            variety = "Romanesco",
            botanicalName = "Cucurbita pepo",
            vatBand = "Standard",
        })).GetProperty("id").GetGuid();

        var (freeBatchId, freeTrayId) = await StartSeedBatchAsync(nursery.Owner, plantId, 25);
        var (unknownBatchId, unknownTrayId) = await StartSeedBatchAsync(nursery.Owner, plantId, 25);

        await AssertInitialSeedGapAndDraftAsync(nursery.Owner, freeBatchId, freeTrayId);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/batches/{freeBatchId}/costs", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            kind = "Material",
            answer = "Free",
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/batches/{unknownBatchId}/costs", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            kind = "Material",
            answer = "NotKnown",
        }));

        var remainingGaps = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles?gapsOnly=true"), Cancellation);
        Assert.Empty(remainingGaps.EnumerateArray());

        await AssertConfirmedSeedBatchOwnerViewAsync(nursery.Owner, freeBatchId, freeTrayId, "Confirmed own or leftover seed", "£0.00", 0m);
        await AssertConfirmedSeedBatchOwnerViewAsync(nursery.Owner, unknownBatchId, unknownTrayId, "Recorded with no supplier invoice", "Cost unknown", null);
        await AssertConfirmedSeedBatchStaffRedactionAsync(nursery.Staff, freeBatchId);
        await AssertConfirmedSeedBatchStaffRedactionAsync(nursery.Staff, unknownBatchId);
    }

    [Fact]
    public async Task Unlinked_seed_stock_with_supplier_clears_missing_invoice_once_standalone_cost_is_recorded()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Chiltern Seeds", supplies = "Seeds" })).GetProperty("id").GetGuid();
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Salvia", variety = "Blue", botanicalName = "Salvia splendens", vatBand = "Standard" })).GetProperty("id").GetGuid();

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Salvia Blue leftover packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            supplierId,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        await AssertSeedStockMissingInvoiceAsync(nursery.Owner, stockId);
        await AssertSeedStockMissingInvoiceAsync(nursery.Staff, stockId);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{stockId}/cost", new
        {
            eventId = Guid.CreateVersion7(),
            answer = "Free",
        }));

        var ownerDetail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
        var ownerSummary = ownerDetail.GetProperty("summary");
        Assert.False(ownerSummary.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal(JsonValueKind.Null, ownerSummary.GetProperty("provenanceGapReason").ValueKind);
        Assert.True(ownerSummary.GetProperty("provenanceComplete").GetBoolean());
        Assert.Equal("Free", ownerDetail.GetProperty("seedStock").GetProperty("costAnswer").GetString());
        Assert.DoesNotContain(ownerDetail.GetProperty("timeline").EnumerateArray(), item => string.Equals(item.GetProperty("kind").GetString(), "ProvenanceGap", StringComparison.Ordinal));

        await AssertSeedStockConfirmedRedactedAsync(nursery.Staff, stockId);
        await SignInOwnerAtBenchAsync(nursery.Owner);
        await AssertSeedStockConfirmedRedactedAsync(nursery.Owner, stockId);
    }

    [Fact]
    public async Task Regulated_seed_batch_never_reports_passport_ready_without_received_passport()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterNurseryAsync(nursery.Owner, "GB-123456");
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new
        {
            name = "Tomato Seed Co",
            supplies = "Seeds",
            passportRegistrationNumber = "GB-77777",
        })).GetProperty("id").GetGuid();
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new
        {
            commonName = "Tomato",
            variety = "Gardener's Delight",
            botanicalName = "Solanum lycopersicum",
            vatBand = "Standard",
        })).GetProperty("id").GetGuid();

        var (batchId, _) = await StartSeedBatchAsync(nursery.Owner, plantId, 30);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/batches/{batchId}/costs", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            kind = "Material",
            answer = "Free",
        }));

        await AssertRegulatedPassportStateAsync(nursery.Owner, batchId, expectedComplete: false, expectedReady: false);
        await AssertRegulatedPassportStateAsync(nursery.Staff, batchId, expectedComplete: false, expectedReady: false);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/received-passports", new
        {
            batchId,
            supplierId,
            receivedOn = Today,
            partA = "Solanum lycopersicum",
            partB = "GB-77777",
            partC = "TOM-2026-1",
            partD = "GB",
            copiedFromLabelConfirmed = true,
        }));

        await AssertRegulatedPassportStateAsync(nursery.Owner, batchId, expectedComplete: true, expectedReady: true);
        await AssertRegulatedPassportStateAsync(nursery.Staff, batchId, expectedComplete: true, expectedReady: true);
    }

    private static async Task RegisterNurseryAsync(HttpClient owner, string registrationNumber)
    {
        using var response = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            address = "Nursery Lane",
            phone = "",
            email = "",
            website = "",
            registrationNumber,
            passportAuthorisationStatus = "Yes",
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 30,
        }, Cancellation);
        response.EnsureSuccessStatusCode();
    }

    private static async Task<(Guid BatchId, Guid ContainerId)> StartSeedBatchAsync(HttpClient client, Guid plantId, int quantity)
    {
        var started = Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            plantId,
            source = "SeedLot",
            originCountry = "GB",
            quantity,
            containerKind = "Tray",
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    private static async Task AssertInitialSeedGapAndDraftAsync(HttpClient owner, Guid batchId, Guid containerId)
    {
        var detail = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        var summary = detail.GetProperty("summary");
        Assert.True(summary.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal("MissingInvoice", summary.GetProperty("provenanceGapReason").GetString());
        Assert.False(summary.GetProperty("provenanceComplete").GetBoolean());
        Assert.True(summary.GetProperty("passportReady").GetBoolean());

        var draft = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/passport-draft?containerId={containerId}"), Cancellation);
        Assert.Empty(draft.GetProperty("problems").EnumerateArray());

        var gap = detail.GetProperty("timeline").EnumerateArray().First();
        Assert.Equal("ProvenanceGap", gap.GetProperty("kind").GetString());
        Assert.Equal("No supplier invoice linked yet", gap.GetProperty("headline").GetString());
        Assert.Equal("Link a supplier invoice or seed packet, or confirm this was own or leftover seed with no invoice.", gap.GetProperty("detail").GetString());
    }

    private static async Task AssertConfirmedSeedBatchOwnerViewAsync(
        HttpClient owner,
        Guid batchId,
        Guid containerId,
        string expectedHeadline,
        string expectedDelta,
        decimal? expectedAmount)
    {
        var detail = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        var summary = detail.GetProperty("summary");
        Assert.False(summary.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("provenanceGapReason").ValueKind);
        Assert.True(summary.GetProperty("provenanceComplete").GetBoolean());
        Assert.True(summary.GetProperty("passportReady").GetBoolean());

        var draft = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/passport-draft?containerId={containerId}"), Cancellation);
        Assert.Empty(draft.GetProperty("problems").EnumerateArray());

        var timeline = detail.GetProperty("timeline").EnumerateArray().ToList();
        Assert.DoesNotContain(timeline, item => string.Equals(item.GetProperty("kind").GetString(), "ProvenanceGap", StringComparison.Ordinal));
        var originItem = Assert.Single(timeline, item => string.Equals(item.GetProperty("kind").GetString(), "BatchCost", StringComparison.Ordinal));
        Assert.Equal("Seed origin", originItem.GetProperty("stageLabel").GetString());
        Assert.Equal(expectedHeadline, originItem.GetProperty("headline").GetString());
        Assert.Equal(expectedDelta, originItem.GetProperty("delta").GetString());
        if (expectedAmount is { } amt)
        {
            Assert.Equal(amt, originItem.GetProperty("costAmount").GetDecimal());
        }
        else
        {
            Assert.Equal(JsonValueKind.Null, originItem.GetProperty("costAmount").ValueKind);
        }
    }

    private static async Task AssertConfirmedSeedBatchStaffRedactionAsync(HttpClient staff, Guid batchId)
    {
        var raw = await staff.GetStringAsync(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        Assert.DoesNotContain("Seed origin", raw, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("Confirmed own or leftover seed", raw, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("Cost unknown", raw, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("£0.00", raw, StringComparison.OrdinalIgnoreCase);

        var detail = Json(raw);
        var summary = detail.GetProperty("summary");
        Assert.False(summary.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("provenanceGapReason").ValueKind);
        Assert.True(summary.GetProperty("provenanceComplete").GetBoolean());
        Assert.True(summary.GetProperty("passportReady").GetBoolean());
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("totalCost").ValueKind);
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("unitCost").ValueKind);
        Assert.DoesNotContain(detail.GetProperty("timeline").EnumerateArray(), item => string.Equals(item.GetProperty("kind").GetString(), "BatchCost", StringComparison.Ordinal));
    }

    private static async Task AssertSeedStockMissingInvoiceAsync(HttpClient client, Guid stockId)
    {
        var detail = await client.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
        var summary = detail.GetProperty("summary");
        Assert.True(summary.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal("MissingInvoice", summary.GetProperty("provenanceGapReason").GetString());
        Assert.False(summary.GetProperty("provenanceComplete").GetBoolean());
        var first = detail.GetProperty("timeline").EnumerateArray().First();
        Assert.Equal("ProvenanceGap", first.GetProperty("kind").GetString());
    }

    private static async Task AssertSeedStockConfirmedRedactedAsync(HttpClient client, Guid stockId)
    {
        var raw = await client.GetStringAsync(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
        Assert.DoesNotContain("\"Free\"", raw, StringComparison.Ordinal);

        var detail = Json(raw);
        var summary = detail.GetProperty("summary");
        Assert.False(summary.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("provenanceGapReason").ValueKind);
        Assert.True(summary.GetProperty("provenanceComplete").GetBoolean());
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("totalCost").ValueKind);
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("unitCost").ValueKind);

        var seedStock = detail.GetProperty("seedStock");
        Assert.Equal(JsonValueKind.Null, seedStock.GetProperty("costAnswer").ValueKind);
        Assert.Equal(JsonValueKind.Null, seedStock.GetProperty("netCost").ValueKind);
        Assert.Equal(JsonValueKind.Null, seedStock.GetProperty("vat").ValueKind);
        Assert.Equal(JsonValueKind.Null, seedStock.GetProperty("acquiredOn").ValueKind);
        Assert.DoesNotContain(detail.GetProperty("timeline").EnumerateArray(), item => string.Equals(item.GetProperty("kind").GetString(), "BatchCost", StringComparison.Ordinal));
    }

    private static async Task AssertRegulatedPassportStateAsync(HttpClient client, Guid batchId, bool expectedComplete, bool expectedReady)
    {
        var detail = await client.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        var summary = detail.GetProperty("summary");
        Assert.False(summary.GetProperty("hasProvenanceGap").GetBoolean());
        Assert.Equal(JsonValueKind.Null, summary.GetProperty("provenanceGapReason").ValueKind);
        Assert.Equal(expectedComplete, summary.GetProperty("provenanceComplete").GetBoolean());
        Assert.Equal(expectedReady, summary.GetProperty("passportReady").GetBoolean());
    }

    [Fact]
    public async Task Retrospective_seed_stock_sits_before_germination_keeps_latest_activity_honest_and_flags_uncertain_balance()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var tomato = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new
        {
            commonName = "Tomato",
            variety = "Sungold",
            botanicalName = "Solanum lycopersicum",
            vatBand = "Zero",
        })).GetProperty("id").GetGuid();

        var sownAt = DateTimeOffset.UtcNow.AddDays(-35);
        var germAt = DateTimeOffset.UtcNow.AddDays(-20);
        var batchRes = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = sownAt,
            plantId = tomato,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Part",
        }));
        var batchId = batchRes.GetProperty("batchId").GetGuid();
        var trayId = batchRes.GetProperty("containerId").GetGuid();
        await PostForTextAsync(nursery.Staff, $"/api/containers/{trayId}/germinated", new { eventId = Guid.CreateVersion7(), occurredAt = germAt, countEventId = Guid.CreateVersion7(), batchId, counted = 12 });

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Tomato Sungold packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId = tomato,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/batches/{batchId}/link-source", new { seedStockId = stockId, leaveUnmeasured = true }));

        var seedFiltered = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles?stage=seed"), Cancellation);
        Assert.DoesNotContain(seedFiltered.EnumerateArray(), row => row.GetProperty("id").GetGuid() == stockId);

        var detail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
        var summary = detail.GetProperty("summary");
        Assert.True(summary.GetProperty("seedRemainingUncertain").GetBoolean());
        Assert.True(summary.GetProperty("needsSeedPassport").GetBoolean());
        Assert.True(summary.GetProperty("startedAt").GetDateTimeOffset() <= summary.GetProperty("latestActivityAt").GetDateTimeOffset());
        Assert.True(summary.GetProperty("latestActivityAt").GetDateTimeOffset() <= germAt.AddSeconds(1));

        var timeline = detail.GetProperty("timeline").EnumerateArray().ToList();
        var stockIdx = timeline.FindIndex(item => string.Equals(item.GetProperty("kind").GetString(), "SeedStock", StringComparison.Ordinal));
        var sownIdx = timeline.FindIndex(item => string.Equals(item.GetProperty("kind").GetString(), "WorkEvent", StringComparison.Ordinal));
        Assert.True(stockIdx >= 0 && sownIdx > stockIdx);
        Assert.Equal("Check packet", timeline[stockIdx].GetProperty("delta").GetString());
        Assert.Equal("UncertainBalance", timeline[stockIdx].GetProperty("actionNeeded").GetString());
    }

    [Fact]
    public async Task Set_aside_seed_stock_has_no_provenance_gap_or_invoice_or_passport_prompt_in_lifecycles()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Set Aside Seeds", supplies = "Seeds" })).GetProperty("id").GetGuid();
        var tomatoId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Tomato", variety = "Moneymaker", botanicalName = "Solanum lycopersicum", vatBand = "Zero" })).GetProperty("id").GetGuid();

        var p1 = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = Today.AddDays(-5),
            reference = "SA-LC-1",
            lines = new object[]
            {
                new { description = "Tomato Moneymaker removed", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed", plantId = tomatoId },
                new { description = "Basil kept", quantity = 1, netCost = 1.50m, vat = 0m, kind = "Seed" },
                new { description = "Parsley personal", quantity = 1, netCost = 1.20m, vat = 0m, kind = "Seed" },
            },
        })).GetProperty("id").GetGuid();
        var p1Lines = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{p1}"), Cancellation)).GetProperty("lines").EnumerateArray().ToList();
        var removedStockId = p1Lines.Single(l => string.Equals(l.GetProperty("description").GetString(), "Tomato Moneymaker removed", StringComparison.Ordinal)).GetProperty("seedStockId").GetGuid();
        var keptLineId = p1Lines.Single(l => string.Equals(l.GetProperty("description").GetString(), "Basil kept", StringComparison.Ordinal)).GetProperty("id").GetGuid();
        var personalLineId = p1Lines.Single(l => string.Equals(l.GetProperty("description").GetString(), "Parsley personal", StringComparison.Ordinal)).GetProperty("id").GetGuid();
        var personalStockId = p1Lines.Single(l => string.Equals(l.GetProperty("description").GetString(), "Parsley personal", StringComparison.Ordinal)).GetProperty("seedStockId").GetGuid();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/purchases/{p1}/correct", new
        {
            supplierId,
            purchasedOn = Today.AddDays(-5),
            reference = "SA-LC-1",
            lines = new object[]
            {
                new { replacesLineId = keptLineId, description = "Basil kept", quantity = 1, netCost = 1.50m, vat = 0m, kind = "Seed" },
                new { replacesLineId = personalLineId, description = "Parsley personal", quantity = 1, netCost = 1.20m, vat = 0m, kind = "Seed", notForNursery = true },
            },
        }));

        var gapsList = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles?gapsOnly=true&includeFinished=true"), Cancellation);
        Assert.DoesNotContain(gapsList.EnumerateArray(), row => row.GetProperty("id").GetGuid() == removedStockId);
        Assert.DoesNotContain(gapsList.EnumerateArray(), row => row.GetProperty("id").GetGuid() == personalStockId);

        foreach (var stockId in new[] { removedStockId, personalStockId })
        {
            var detail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
            var summary = detail.GetProperty("summary");
            Assert.False(summary.GetProperty("hasProvenanceGap").GetBoolean());
            Assert.Equal(JsonValueKind.Null, summary.GetProperty("provenanceGapReason").ValueKind);
            Assert.False(summary.GetProperty("needsSeedPassport").GetBoolean());
            Assert.DoesNotContain(detail.GetProperty("timeline").EnumerateArray(), item =>
                string.Equals(item.GetProperty("kind").GetString(), "ProvenanceGap", StringComparison.Ordinal)
                || string.Equals(item.GetProperty("editKind").GetString(), "link-seed-stock", StringComparison.Ordinal));
        }
    }

    [Fact]
    public async Task Emptied_legacy_tray_hides_saved_pot_size_on_lifecycle_branch_chip_while_pot_group_keeps_it()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Site", kind = "Site" })).GetProperty("id").GetGuid();
        var gh = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "GH1", kind = "Greenhouse", parentId = site })).GetProperty("id").GetGuid();
        var pot1L = Json(await PostForTextAsync(nursery.Owner, "/api/pot-sizes", new { name = "1L" })).GetProperty("id").GetGuid();
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", variety = "Hidcote", botanicalName = "Lavandula angustifolia", vatBand = "Standard" })).GetProperty("id").GetGuid();

        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-10),
            plantId,
            quantity = 120,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            locationId = gh,
        }));
        var (batchId, sourceTrayId) = (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());

        Guid legacyTrayId;
        await using (var scope = nursery.App.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            var tray = new Container { LabelCode = "C968255", Kind = ContainerKind.Tray, Trays = 1m, CellsPerTray = 72, CellsUsed = 67 };
            db.Containers.Add(tray);
            var ev = new Event { Id = Guid.CreateVersion7(), Type = EventType.PrickedOut, OccurredAt = DateTimeOffset.UtcNow.AddDays(-6), RecordedBy = nursery.StaffId, ContainerId = tray.Id, LocationId = gh, PotSizeId = pot1L };
            ev.Lines.Add(new EventLine { ContainerId = sourceTrayId, BatchId = batchId, QuantityChange = -67 });
            ev.Lines.Add(new EventLine { ContainerId = tray.Id, BatchId = batchId, QuantityChange = 67 });
            db.Events.Add(ev);
            await db.SaveChangesAsync(Cancellation);
            legacyTrayId = tray.Id;
        }

        // Empty the legacy tray and also pot on and empty a real PotGroup so both hit the non-live branch fallback.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{legacyTrayId}/sold", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow.AddDays(-2), batchId, quantity = 67, priceEach = 1.50m }));
        var potted = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{sourceTrayId}/transfer", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-4),
            type = "PottedOn",
            batchId,
            quantity = 20,
            containerKind = "PotGroup",
            potSizeId = pot1L,
            locationId = gh,
        }));
        var potGroupId = potted.GetProperty("containerId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{potGroupId}/sold", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow.AddDays(-1), batchId, quantity = 20, priceEach = 4.50m }));

        var detail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        var chips = detail.GetProperty("timeline").EnumerateArray().SelectMany(item => item.GetProperty("branches").EnumerateArray()).ToList();
        var trayChip = chips.Single(chip => chip.GetProperty("containerId").GetGuid() == legacyTrayId);
        var potChip = chips.Single(chip => chip.GetProperty("containerId").GetGuid() == potGroupId);
        Assert.Equal(JsonValueKind.Null, trayChip.GetProperty("potSizeName").ValueKind);
        Assert.Equal("1L", potChip.GetProperty("potSizeName").GetString());
    }
}
