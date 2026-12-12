using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Lookup;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class SeedPicturesTests(PostgresFixture database)
{
    private static Species Saved(string name, string? accepted = null) => new()
    {
        ScientificName = name,
        AcceptedName = accepted,
        ScientificNameSource = "Example",
        SearchText = name.ToLowerInvariant(),
        Rank = name.Contains(' ') ? "species" : "genus",
        PhotoUrl = "https://example.org/photo",
    };

    [Fact]
    public async Task Matching_only_sets_the_link_and_remembers_misses()
    {
        using var world = new SpeciesLookupTests.OutsideWorld();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: world);
        using var scope = nursery.App.Services.CreateScope();
        await using var db = database.CreateContext(scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>().Database.GetConnectionString());
        var sources = scope.ServiceProvider.GetRequiredService<SpeciesSources>();
        var species = Saved("Rosa alba", "Rosa minor");
        var genus = Saved("Rosa");
        db.Species.AddRange(species, genus, Saved("Rosa prima", "Rosa dubia"), Saved("Rosa altera", "Rosa dubia"));
        var cases = new Dictionary<string, Guid?>(StringComparer.Ordinal)
        {
            ["ROSA alba"] = species.Id,
            ["Rosa minor"] = species.Id,
            ["Rosa alba var. minor"] = species.Id,
            ["Rosa alba subsp. minor"] = species.Id,
            ["Rosa alba f. minor"] = species.Id,
            ["Rosa sp."] = genus.Id,
            ["Rosa dubia"] = null,
            ["Rosa rara"] = null,
        };
        foreach (var (name, expected) in cases)
        {
            var plant = new Plant { CommonName = name, BotanicalName = name, Watering = "Keep moist.", XylellaHost = false };
            db.Plants.Add(plant);
            await db.SaveChangesAsync(Cancellation);
            await SpeciesMatcher.MatchAsync(name, db, sources, false, TimeProvider.System, Cancellation);
            await db.Entry(plant).ReloadAsync(Cancellation);
            Assert.Equal(expected, plant.SpeciesId);
            Assert.Equal(name, plant.BotanicalName);
            Assert.Equal("Keep moist.", plant.Watering);
            Assert.False(plant.XylellaHost);
        }

        Assert.Equal(0, world.Count("https"));
        world.Down = true;
        await SpeciesMatcher.MatchAsync("Rosa rara", db, sources, true, TimeProvider.System, Cancellation);
        Assert.Empty(await db.SpeciesSearches.ToListAsync(Cancellation));
        world.Down = false;
        await SpeciesMatcher.MatchAsync("Rosa rara", db, sources, true, TimeProvider.System, Cancellation);
        var count = world.Count("https");
        Assert.True(count > 0);
        await SpeciesMatcher.MatchAsync("Rosa rara", db, sources, true, TimeProvider.System, Cancellation);
        Assert.Equal(count, world.Count("https"));
    }

    [Fact]
    public async Task Online_matching_uses_only_the_botanical_name_and_leaves_existing_links_alone()
    {
        using var world = new SpeciesLookupTests.OutsideWorld
        {
            Autocomplete = $$"""{"results":[{{SpeciesLookupTests.Taxon(7, "Rosa canina", "Dog rose", "cc-by")}}]}""",
        };
        await using var db = await database.CreateMigratedDatabaseAsync();
        using var http = new HttpClient(world, disposeHandler: false);
        using var throttle = new SpeciesThrottle();
        var sources = new SpeciesSources(http, throttle);
        var saved = Saved("Rosa");
        var plant = new Plant { CommonName = "Nursery selection", BotanicalName = "Rosa canina" };
        var chosen = new Plant { CommonName = "Another selection", BotanicalName = "Rosa canina", SpeciesId = saved.Id };
        db.AddRange(saved, plant, chosen);
        await db.SaveChangesAsync(Cancellation);
        await SpeciesMatcher.MatchAsync("Rosa canina", db, sources, true, TimeProvider.System, Cancellation);
        await db.Entry(plant).ReloadAsync(Cancellation);
        await db.Entry(chosen).ReloadAsync(Cancellation);
        Assert.Equal(saved.Id, chosen.SpeciesId);
        Assert.Equal("Rosa canina", (await db.Species.SingleAsync(s => s.Id == plant.SpeciesId, Cancellation)).ScientificName);
        Assert.Equal(0, world.Count("selection"));
    }

    private static async Task<HttpStatusCode> UploadAsync(HttpClient client, string path, byte marker = 255)
    {
        using var content = new ByteArrayContent([marker, 216, 255, 224]);
        using var result = await client.PostAsync(Route(path), content, Cancellation);
        return result.StatusCode;
    }

    [Fact]
    public async Task Packet_photos_take_priority_and_only_blank_details_are_filled()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var scope = nursery.App.Services.CreateScope();
        await using var db = database.CreateContext(scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>().Database.GetConnectionString());
        var species = Saved("Rosa alba");
        var plant = new Plant { CommonName = "Rose", SpeciesId = species.Id };
        var stock = new SeedStock { Description = "White rose", InitialAmount = 1, OriginCountry = "GB", CreatedBy = nursery.StaffId, PlantId = plant.Id, PacketSays = "Keep dry." };
        db.AddRange(species, plant, stock);
        await db.SaveChangesAsync(Cancellation);
        var path = $"/api/seed-stock/{stock.Id}";
        async Task<JsonElement> ItemAsync() => (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route(path), Cancellation)).GetProperty("item");
        Assert.Equal("Species", (await ItemAsync()).GetProperty("picture").GetProperty("source").GetString());
        Assert.Equal(HttpStatusCode.Created, await UploadAsync(nursery.Owner, $"/api/plants/{plant.Id}/photos"));
        Assert.Equal("Plant", (await ItemAsync()).GetProperty("picture").GetProperty("source").GetString());
        var first = Guid.NewGuid();
        var second = Guid.NewGuid();
        var url = $"{path}/photos?photoId={first}";
        Assert.Equal(HttpStatusCode.UnsupportedMediaType, await UploadAsync(nursery.Owner, url, 1));
        Assert.Equal(HttpStatusCode.Created, await UploadAsync(nursery.Owner, url));
        Assert.Equal(HttpStatusCode.Created, await UploadAsync(nursery.Owner, url));
        Assert.Equal(HttpStatusCode.Created, await UploadAsync(nursery.Staff, $"{path}/photos?photoId={second}"));
        var photos = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"{path}/photos"), Cancellation);
        Assert.Equal(2, photos.GetArrayLength());
        Assert.False(photos[0].GetProperty("canRemove").GetBoolean());
        Assert.Equal("Packet", (await ItemAsync()).GetProperty("picture").GetProperty("source").GetString());
        using var denied = await nursery.Staff.DeleteAsync(Route($"/api/seed-stock-photos/{first}"), Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, denied.StatusCode);
        var photo = $"/api/seed-stock-photos/{second}";
        using var main = await nursery.Staff.PutAsync(Route($"{photo}/main"), null, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, main.StatusCode);
        Assert.Equal(second, (await ItemAsync()).GetProperty("picture").GetProperty("photoId").GetGuid());
        foreach (var size in new[] { "Small", "Medium" })
        {
            using var image = await nursery.Staff.GetAsync(Route($"{photo}?size={size}"), Cancellation);
            Assert.Equal(HttpStatusCode.OK, image.StatusCode);
            Assert.NotNull(image.Headers.ETag);
        }

        using var removed = await nursery.Staff.DeleteAsync(Route(photo), Cancellation);
        Assert.Equal(first, (await ItemAsync()).GetProperty("picture").GetProperty("photoId").GetGuid());
        var fields = new { packetSays = "Replace", seedsPerPacket = 30, sourceReference = "Lot A", sowBy = "2030-01-01" };
        var filled = Json(await PostForTextAsync(nursery.Staff, $"{path}/fill-blanks", fields));
        Assert.Equal(3, filled.GetProperty("filled").GetArrayLength());
        Assert.Equal("Keep dry.", (await ItemAsync()).GetProperty("packetSays").GetString());
        Assert.Equal(0, Json(await PostForTextAsync(nursery.Staff, $"{path}/fill-blanks", fields)).GetProperty("filled").GetArrayLength());
    }
}
