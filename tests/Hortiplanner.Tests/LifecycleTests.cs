using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Provenance-first plant lifecycles: overview filtering/lookup, seed-to-sale timeline stitching,
/// provenance gap detection, and owner-only cost/purchase redaction for staff.
/// </summary>
public sealed class LifecycleTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    [Fact]
    public async Task Seed_to_growing_lifecycle_stitches_invoice_seed_stock_events_and_redacts_costs_for_staff()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (stockId, batchId) = await SeedAndGrowSalviaAsync(nursery.Owner);
        await AssertLifecycleViewsAsync(nursery, stockId, batchId);
    }

    private static async Task<(Guid StockId, Guid BatchId)> SeedAndGrowSalviaAsync(HttpClient owner)
    {
        var supplierId = Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Yorkshire Seeds", supplies = "Seeds" })).GetProperty("id").GetGuid();
        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Salvia", variety = "Piccolo", vatBand = "Standard" })).GetProperty("id").GetGuid();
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
        }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, matched.StatusCode);

        var started = Json(await PostForTextAsync(owner, "/api/batches/start", new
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

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/germinated", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow.AddDays(-2), batchId, quantity = 78 }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/losses", new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow.AddDays(-1), batchId, quantity = 6, reason = "PoorQuality", all = false }));
        return (stockId, batchId);
    }

    private static async Task AssertLifecycleViewsAsync(TwoPersonNursery nursery, Guid stockId, Guid batchId)
    {
        var found = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles?q=YS17389"), Cancellation);
        var row = Assert.Single(found.EnumerateArray());
        Assert.Equal("seed-stock", row.GetProperty("kind").GetString());
        Assert.Equal(stockId, row.GetProperty("id").GetGuid());
        Assert.Equal("YS17389", row.GetProperty("purchaseReference").GetString());
        Assert.Equal(72, row.GetProperty("growingNow").GetInt32());
        Assert.Equal(78, row.GetProperty("germinatedTotal").GetInt32());
        Assert.Equal(6, row.GetProperty("lostTotal").GetInt32());
        Assert.True(row.GetProperty("passportReady").GetBoolean());
        Assert.False(row.GetProperty("hasProvenanceGap").GetBoolean());

        // Opening via the child batch id resolves to the parent seed-stock lifecycle with full history.
        var byBatch = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        Assert.Equal("seed-stock", byBatch.GetProperty("summary").GetProperty("kind").GetString());
        Assert.Equal(batchId, byBatch.GetProperty("focusedBatchId").GetGuid());
        var kinds = byBatch.GetProperty("timeline").EnumerateArray().Select(item => item.GetProperty("kind").GetString()).ToList();
        Assert.Contains("Purchase", kinds, StringComparer.Ordinal);
        Assert.Contains("SeedStock", kinds, StringComparer.Ordinal);
        Assert.Contains("WorkEvent", kinds, StringComparer.Ordinal);

        // Staff can view the lifecycle timeline without seeing purchase ids, references or costs.
        var staffDetail = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/seed-stock/{stockId}"), Cancellation);
        var staffSummary = staffDetail.GetProperty("summary");
        Assert.Equal(JsonValueKind.Null, staffSummary.GetProperty("purchaseId").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffSummary.GetProperty("purchaseReference").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffSummary.GetProperty("totalCost").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffSummary.GetProperty("unitCost").ValueKind);
    }

    [Fact]
    public async Task Unlinked_sown_batch_surfaces_provenance_gap_on_overview_and_timeline()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plantId = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Courgette", variety = "Romanesco", vatBand = "Standard" })).GetProperty("id").GetGuid();

        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches/start", new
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
}
