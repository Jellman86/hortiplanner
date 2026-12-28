using System.Text.Json;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>Seed that needs a UK plant passport, for tests about received passports.</summary>
internal static class SeedRecords
{
    /// <summary>One packet of bought tomato seed, which is regulated, with no passport recorded.</summary>
    public static async Task<Guid> AddTomatoPacketAsync(HttpClient owner)
    {
        var supplier = await AddAsync(owner, "/api/suppliers", new { name = "Seed House" });
        var plant = await AddAsync(owner, "/api/plants", new { commonName = "Tomato", variety = "Moneymaker", botanicalName = "Solanum lycopersicum", xylellaHost = false });
        return await AddAsync(owner, "/api/seed-stock", new
        {
            description = "Tomato Moneymaker",
            plantId = plant,
            supplierId = supplier,
            initialAmount = 1m,
            unit = "Packets",
            originCountry = "GB",
        });
    }

    /// <summary>Sows the whole packet, so none of it is left in the store.</summary>
    public static async Task<(Guid Batch, Guid Tray)> SowWholePacketAsync(HttpClient owner, Guid stock, DateTimeOffset at, string purpose = "ForSale")
    {
        var plant = (await GetAsync(owner, $"/api/seed-stock/{stock}")).GetProperty("item").GetProperty("plantId").GetGuid();
        var sown = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = at,
            plantId = plant,
            quantity = 30,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Counted",
            seedStockId = stock,
            seedStockUsed = 1m,
            purpose,
        }));
        return (sown.GetProperty("batchId").GetGuid(), sown.GetProperty("containerId").GetGuid());
    }

    public static bool HasSeed(JsonElement report, Guid stock) => report.GetRawText().Contains(stock.ToString(), StringComparison.OrdinalIgnoreCase);
}
