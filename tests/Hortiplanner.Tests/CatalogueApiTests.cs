using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class CatalogueApiTests(PostgresFixture database)
{
    private static object PlantBody(string commonName, object[]? prices = null) => new
    {
        commonName,
        variety = "Hidcote",
        xylellaHost = true,
        protectedVariety = false,
        prices = prices ?? [],
    };

    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static Task<JsonElement> ListAsync(HttpClient client, string path) =>
        client.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);

    private static async Task<HttpStatusCode> PutStatusAsync(HttpClient client, string path, object body)
    {
        using var response = await client.PutAsJsonAsync(Route(path), body, Cancellation);
        return response.StatusCode;
    }

    private static List<Guid> Ids(JsonElement list) =>
        [.. list.EnumerateArray().Select(entry => entry.GetProperty("id").GetGuid())];

    [Fact]
    public async Task A_plant_is_added_with_its_prices_and_listed()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var potSize = await AddAsync(nursery.Owner, "/api/pot-sizes", new { name = "9cm" });

        await AddAsync(nursery.Owner, "/api/plants", PlantBody("Lavender", [new { potSizeId = potSize, price = 4.5m }]));

        var plant = (await ListAsync(nursery.Owner, "/api/plants")).EnumerateArray().Single();
        Assert.Equal("Lavender", plant.GetProperty("commonName").GetString());
        Assert.True(plant.GetProperty("xylellaHost").GetBoolean());
        Assert.Equal(4.5m, plant.GetProperty("prices")[0].GetProperty("price").GetDecimal());
    }

    [Fact]
    public async Task Someone_not_signed_in_cannot_see_or_change_the_catalogue()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var stranger = Client(nursery.App);

        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(stranger, "/api/plants"));
        Assert.Equal(HttpStatusCode.Unauthorized, await PostStatusAsync(stranger, "/api/plants", PlantBody("Lavender")));
    }

    [Fact]
    public async Task Staff_can_add_entries_but_only_the_owner_can_change_or_archive_them()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        var id = await AddAsync(nursery.Staff, "/api/plants", PlantBody("Lavender"));

        Assert.Equal(HttpStatusCode.Forbidden, await PutStatusAsync(nursery.Staff, $"/api/plants/{id}", PlantBody("Renamed")));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, $"/api/plants/{id}/archive"));
        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(nursery.Owner, $"/api/plants/{id}", PlantBody("Renamed")));
    }

    [Fact]
    public async Task Adding_a_duplicate_answers_with_a_conflict()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await AddAsync(nursery.Owner, "/api/plants", PlantBody("Lavender"));

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, "/api/plants", PlantBody("LAVENDER")));
    }

    [Fact]
    public async Task Invalid_entries_are_refused()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var potSize = await AddAsync(nursery.Owner, "/api/pot-sizes", new { name = "9cm" });

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/plants", PlantBody("   ")));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/plants", PlantBody("Geum", [new { potSizeId = potSize, price = -1m }])));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/plants", PlantBody("Geum", [new { potSizeId = Guid.NewGuid(), price = 1m }])));
        Assert.Equal(
            HttpStatusCode.BadRequest,
            await PostStatusAsync(nursery.Owner, "/api/plants", PlantBody("Geum", [new { potSizeId = potSize, price = 1m }, new { potSizeId = potSize, price = 2m }])));
    }

    [Fact]
    public async Task Updating_a_plant_replaces_its_prices()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var small = await AddAsync(nursery.Owner, "/api/pot-sizes", new { name = "9cm" });
        var large = await AddAsync(nursery.Owner, "/api/pot-sizes", new { name = "2L" });
        var id = await AddAsync(nursery.Owner, "/api/plants", PlantBody("Lavender", [new { potSizeId = small, price = 4m }]));

        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(nursery.Owner, $"/api/plants/{id}", PlantBody("Lavender", [new { potSizeId = large, price = 9m }])));

        var price = (await ListAsync(nursery.Owner, "/api/plants")).EnumerateArray().Single().GetProperty("prices").EnumerateArray().Single();
        Assert.Equal(large, price.GetProperty("potSizeId").GetGuid());
        Assert.Equal(9m, price.GetProperty("price").GetDecimal());
    }

    private static async Task<string?> VatBandAsync(HttpClient client, Guid id) =>
        (await ListAsync(client, "/api/plants")).EnumerateArray().Single(plant => plant.GetProperty("id").GetGuid() == id).GetProperty("vatBand").GetString();

    [Fact]
    public async Task A_plant_is_standard_rate_until_the_owner_says_otherwise()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddAsync(nursery.Owner, "/api/plants", PlantBody("Lavender"));

        Assert.Equal("Standard", await VatBandAsync(nursery.Owner, id));

        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(nursery.Owner, $"/api/plants/{id}", new { commonName = "Lavender", variety = "Hidcote", protectedVariety = false, vatBand = "Zero" }));
        Assert.Equal("Zero", await VatBandAsync(nursery.Owner, id));

        // An older app's save doesn't name the rate, so it stays as it was.
        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(nursery.Owner, $"/api/plants/{id}", PlantBody("Lavender")));
        Assert.Equal("Zero", await VatBandAsync(nursery.Owner, id));

        var owners = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Thyme", protectedVariety = false, vatBand = "Reduced" });
        Assert.Equal("Reduced", await VatBandAsync(nursery.Owner, owners));
    }

    [Fact]
    public async Task A_plant_someone_else_adds_is_standard_rate_whatever_it_asks_for()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        var id = await AddAsync(nursery.Staff, "/api/plants", new { commonName = "Basil", protectedVariety = false, vatBand = "Zero" });

        Assert.Equal("Standard", await VatBandAsync(nursery.Owner, id));
        Assert.Equal(HttpStatusCode.Forbidden, await PutStatusAsync(nursery.Staff, $"/api/plants/{id}", new { commonName = "Basil", protectedVariety = false, vatBand = "Zero" }));
    }

    [Fact]
    public async Task A_VAT_rate_that_isnt_one_of_the_three_is_refused()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/plants", new { commonName = "Basil", protectedVariety = false, vatBand = "Luxury" }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/plants", new { commonName = "Basil", protectedVariety = false, vatBand = 7 }));

        var id = await AddAsync(nursery.Owner, "/api/plants", PlantBody("Lavender"));
        Assert.Equal(HttpStatusCode.BadRequest, await PutStatusAsync(nursery.Owner, $"/api/plants/{id}", new { commonName = "Lavender", protectedVariety = false, vatBand = 7 }));
    }

    [Fact]
    public async Task Changing_a_plants_VAT_rate_is_kept_in_the_change_history()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddAsync(nursery.Owner, "/api/plants", PlantBody("Lavender"));
        await PutStatusAsync(nursery.Owner, $"/api/plants/{id}", new { commonName = "Lavender", variety = "Hidcote", xylellaHost = true, protectedVariety = false, vatBand = "Zero" });

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var change = await db.CatalogueChanges.Where(c => c.EntityKey == id.ToString() && c.Action == "Modified").SingleAsync(Cancellation);

        var band = Json(change.Changes).GetProperty("VatBand");
        Assert.Equal("Standard", band.GetProperty("before").GetString());
        Assert.Equal("Zero", band.GetProperty("after").GetString());
        Assert.Single(Json(change.Changes).EnumerateObject());
    }

    [Fact]
    public async Task An_archived_entry_leaves_the_list_and_can_be_restored()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Hillside Plants" });

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/suppliers/{id}/archive"));
        Assert.Empty(Ids(await ListAsync(nursery.Owner, "/api/suppliers")));
        Assert.Equal([id], Ids(await ListAsync(nursery.Owner, "/api/suppliers?includeArchived=true")));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/suppliers/{id}/restore"));
        Assert.Equal([id], Ids(await ListAsync(nursery.Owner, "/api/suppliers")));
    }

    private static async Task AssertArchivedNameReuseAndRestoreConflictAsync(HttpClient owner, string path, object body)
    {
        var first = await AddAsync(owner, path, body);
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(owner, path, body));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"{path}/{first}/archive"));

        var second = await AddAsync(owner, path, body);
        Assert.NotEqual(first, second);

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(owner, $"{path}/{first}/restore"));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"{path}/{second}/archive"));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"{path}/{first}/restore"));
    }

    [Fact]
    public async Task Archived_catalogue_and_customer_names_can_be_reused_and_conflicting_restores_are_refused()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        await AssertArchivedNameReuseAndRestoreConflictAsync(nursery.Owner, "/api/plants", PlantBody("Lavender"));
        await AssertArchivedNameReuseAndRestoreConflictAsync(nursery.Owner, "/api/plants", new { commonName = "Thyme", protectedVariety = false });
        await AssertArchivedNameReuseAndRestoreConflictAsync(nursery.Owner, "/api/pot-sizes", new { name = "9cm" });
        await AssertArchivedNameReuseAndRestoreConflictAsync(nursery.Owner, "/api/suppliers", new { name = "Hillside Plants" });
        await AssertArchivedNameReuseAndRestoreConflictAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });

        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Main Site", kind = "Site" });
        await AssertArchivedNameReuseAndRestoreConflictAsync(nursery.Owner, "/api/locations", new { name = "Greenhouse 1", kind = "Greenhouse", parentId = site });

        await AssertArchivedNameReuseAndRestoreConflictAsync(
            nursery.Owner,
            "/api/customers",
            new { name = "Hilltop Garden Centre", address = (string?)null, email = (string?)null, phone = (string?)null, vatNumber = (string?)null });
    }

    [Fact]
    public async Task Lists_show_what_was_used_most_recently_first_then_by_name()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var aster = await AddAsync(nursery.Owner, "/api/plants", PlantBody("Aster"));
        var geum = await AddAsync(nursery.Owner, "/api/plants", PlantBody("Geum"));
        var salvia = await AddAsync(nursery.Owner, "/api/plants", PlantBody("Salvia"));
        var small = await AddAsync(nursery.Owner, "/api/pot-sizes", new { name = "9cm" });
        var large = await AddAsync(nursery.Owner, "/api/pot-sizes", new { name = "2L" });
        var owner = await nursery.OwnerIdAsync();

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var batch = new Batch { PlantId = salvia, TraceabilityCode = "B-1", Source = BatchSource.SeedLot, OriginCountry = "GB" };
        var container = new Container { LabelCode = "C-1", Kind = ContainerKind.Tray };
        db.AddRange(batch, container);
        await db.SaveChangesAsync(Cancellation);

        var sown = new Event { Id = Guid.NewGuid(), Type = EventType.Sown, OccurredAt = DateTimeOffset.UtcNow, RecordedBy = owner, ContainerId = container.Id, PotSizeId = small };
        sown.Lines.Add(new EventLine { ContainerId = container.Id, BatchId = batch.Id, QuantityChange = 5 });
        Assert.Equal(AppendResult.Stored, await scope.ServiceProvider.GetRequiredService<EventStore>().AppendAsync(sown, Cancellation));

        Assert.Equal([salvia, aster, geum], Ids(await ListAsync(nursery.Staff, "/api/plants")));
        Assert.Equal([small, large], Ids(await ListAsync(nursery.Staff, "/api/pot-sizes")));
    }

    [Theory]
    [InlineData("Greenhouse", false)]
    [InlineData("Bench", false)]
    [InlineData("Site", true)]
    public async Task A_location_must_sit_at_the_right_level(string kind, bool underSite)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });

        var status = await PostStatusAsync(nursery.Owner, "/api/locations", new { name = "Wrong", kind, parentId = underSite ? site : (Guid?)null });

        Assert.Equal(HttpStatusCode.BadRequest, status);
    }

    [Fact]
    public async Task A_bench_can_sit_on_a_site_but_a_site_stands_alone_and_others_need_a_place()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/locations", new { name = "Bench 1", kind = "Bench", parentId = site }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/locations", new { name = "Other farm", kind = "Site", parentId = site }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/locations", new { name = "Loose bench", kind = "Bench" }));
    }

    [Fact]
    public async Task Locations_build_from_site_to_greenhouse_to_bench()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var greenhouse = await AddAsync(nursery.Owner, "/api/locations", new { name = "Greenhouse 2", kind = "Greenhouse", parentId = site });
        var bench = await AddAsync(nursery.Owner, "/api/locations", new { name = "Bench 1", kind = "Bench", parentId = greenhouse });

        var listed = (await ListAsync(nursery.Staff, "/api/locations")).EnumerateArray().Single(l => l.GetProperty("id").GetGuid() == bench);

        Assert.Equal("Bench", listed.GetProperty("kind").GetString());
        Assert.Equal(greenhouse, listed.GetProperty("parentId").GetGuid());
    }

    [Fact]
    public async Task Every_change_records_who_made_it_and_what_changed()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddAsync(nursery.Owner, "/api/plants", PlantBody("Lavender"));
        await PutStatusAsync(nursery.Owner, $"/api/plants/{id}", PlantBody("English Lavender"));
        await PostStatusAsync(nursery.Owner, $"/api/plants/{id}/archive");
        var owner = await nursery.OwnerIdAsync();

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var changes = await db.CatalogueChanges.Where(c => c.EntityKey == id.ToString()).OrderBy(c => c.Id).ToListAsync(Cancellation);

        Assert.Equal("Added,Modified,Modified", string.Join(',', changes.Select(c => c.Action)));
        Assert.All(changes, c => Assert.Equal(owner, c.ChangedBy));

        var rename = Json(changes[1].Changes).GetProperty("CommonName");
        Assert.Equal("Lavender", rename.GetProperty("before").GetString());
        Assert.Equal("English Lavender", rename.GetProperty("after").GetString());
        Assert.Single(Json(changes[1].Changes).EnumerateObject());
    }

    [Fact]
    public async Task A_suppliers_contact_details_are_not_kept_in_the_change_history()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Hillside Plants", contactName = "Jo Private", email = "jo@private.example", phone = "07700900123", address = "1 Private Lane" });

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var change = await db.CatalogueChanges.SingleAsync(c => c.EntityKey == id.ToString(), Cancellation);

        Assert.Contains("Hillside Plants", change.Changes, StringComparison.Ordinal);
        Assert.DoesNotContain("Private", change.Changes, StringComparison.Ordinal);
        Assert.DoesNotContain("07700900123", change.Changes, StringComparison.Ordinal);
        Assert.DoesNotContain("private.example", change.Changes, StringComparison.Ordinal);
    }

    [Fact]
    public async Task The_change_history_cannot_be_altered()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await AddAsync(nursery.Owner, "/api/plants", PlantBody("Lavender"));

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();

        var update = await Assert.ThrowsAsync<PostgresException>(() =>
            db.CatalogueChanges.ExecuteUpdateAsync(set => set.SetProperty(c => c.Action, "Forged"), Cancellation));
        var delete = await Assert.ThrowsAsync<PostgresException>(() => db.CatalogueChanges.ExecuteDeleteAsync(Cancellation));
        var truncate = await Assert.ThrowsAsync<PostgresException>(() =>
            db.Database.ExecuteSqlRawAsync("TRUNCATE catalogue_changes", Cancellation));

        Assert.Contains("append-only", update.MessageText, StringComparison.Ordinal);
        Assert.Contains("append-only", delete.MessageText, StringComparison.Ordinal);
        Assert.Contains("append-only", truncate.MessageText, StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_supplier_logo_is_owner_managed_and_spend_summary_is_hidden_from_staff()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Hillside Seeds", supplies = "Vegetable seed" });

        byte[] png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];
        using (var staffTry = await nursery.Staff.PutAsync(Route($"/api/suppliers/{supplier}/logo"), new ByteArrayContent(png), Cancellation))
        {
            Assert.Equal(HttpStatusCode.Forbidden, staffTry.StatusCode);
        }

        using (var badType = await nursery.Owner.PutAsync(Route($"/api/suppliers/{supplier}/logo"), new ByteArrayContent("not an image"u8.ToArray()), Cancellation))
        {
            Assert.Equal(HttpStatusCode.UnsupportedMediaType, badType.StatusCode);
        }

        using (var saved = await nursery.Owner.PutAsync(Route($"/api/suppliers/{supplier}/logo"), new ByteArrayContent(png), Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, saved.StatusCode);
        }

        using (var fetched = await nursery.Staff.GetAsync(Route($"/api/suppliers/{supplier}/logo"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.OK, fetched.StatusCode);
            Assert.Equal("image/png", fetched.Content.Headers.ContentType?.MediaType);
            Assert.Equal("nosniff", Assert.Single(fetched.Headers.GetValues("X-Content-Type-Options")));
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = today,
            lines = new[] { new { description = "Tomato seed", netCost = 25m, vat = 5m, kind = "Seed" } },
        });

        var ownerView = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/suppliers"), Cancellation)).EnumerateArray());
        Assert.True(ownerView.GetProperty("hasLogo").GetBoolean());
        Assert.Equal(1, ownerView.GetProperty("purchaseCount").GetInt32());
        Assert.Equal(30m, ownerView.GetProperty("totalSpend").GetDecimal());
        Assert.Equal(today.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture), ownerView.GetProperty("lastPurchaseOn").GetString());

        var staffView = Assert.Single((await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/suppliers"), Cancellation)).EnumerateArray());
        Assert.True(staffView.GetProperty("hasLogo").GetBoolean());
        Assert.Equal(0, staffView.GetProperty("purchaseCount").GetInt32());
        Assert.Equal(JsonValueKind.Null, staffView.GetProperty("totalSpend").ValueKind);
        Assert.Equal(JsonValueKind.Null, staffView.GetProperty("lastPurchaseOn").ValueKind);

        using (var removed = await nursery.Owner.DeleteAsync(Route($"/api/suppliers/{supplier}/logo"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, removed.StatusCode);
        }

        using var afterDelete = await nursery.Owner.GetAsync(Route($"/api/suppliers/{supplier}/logo"), Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, afterDelete.StatusCode);
    }
}
