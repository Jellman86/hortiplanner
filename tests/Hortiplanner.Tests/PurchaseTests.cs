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

public sealed class PurchaseTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    private static async Task<Guid> AddSupplierAsync(HttpClient owner) =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Hillside Plants" })).GetProperty("id").GetGuid();

    private static object Body(Guid supplierId, object[]? lines = null, DateOnly? purchasedOn = null) => new
    {
        supplierId,
        purchasedOn = purchasedOn ?? Today,
        reference = "INV-204",
        notes = "Spring order",
        lines = lines ?? [new { description = "Compost", quantity = 10, netCost = 45.50m, vat = 9.10m }, new { description = "Seed", netCost = 12m, vat = 0m }],
    };

    private static async Task<Guid> AddPurchaseAsync(HttpClient owner, Guid supplierId) =>
        Json(await PostForTextAsync(owner, "/api/purchases", Body(supplierId))).GetProperty("id").GetGuid();

    private static Task<JsonElement> ListAsync(HttpClient owner, string query = "") =>
        owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases{query}"), Cancellation);

    [Fact]
    public async Task A_purchase_is_recorded_with_its_lines_and_totals_and_starts_unpaid()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);

        await AddPurchaseAsync(nursery.Owner, supplier);

        var purchase = (await ListAsync(nursery.Owner)).EnumerateArray().Single();
        Assert.Equal("Hillside Plants", purchase.GetProperty("supplierName").GetString());
        Assert.Equal("INV-204", purchase.GetProperty("reference").GetString());
        Assert.Equal(57.50m, purchase.GetProperty("netTotal").GetDecimal());
        Assert.Equal(9.10m, purchase.GetProperty("vatTotal").GetDecimal());
        Assert.Equal(2, purchase.GetProperty("lines").GetArrayLength());
        Assert.Equal(JsonValueKind.Null, purchase.GetProperty("paidOn").ValueKind);
    }

    [Fact]
    public async Task A_purchase_can_be_marked_paid_and_back_to_unpaid()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/paid", new { paidOn = Today }));
        Assert.Equal(Today.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture), (await ListAsync(nursery.Owner))[0].GetProperty("paidOn").GetString());

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/paid", new { paidOn = default(DateOnly?) }));
        Assert.Equal(JsonValueKind.Null, (await ListAsync(nursery.Owner))[0].GetProperty("paidOn").ValueKind);
    }

    [Fact]
    public async Task A_voided_purchase_leaves_the_list_but_is_kept()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/void", new { reason = "Entered twice" }));

        Assert.Equal(0, (await ListAsync(nursery.Owner)).GetArrayLength());
        Assert.True((await ListAsync(nursery.Owner, "?includeVoided=true"))[0].GetProperty("voided").GetBoolean());
    }

    [Fact]
    public async Task A_voided_purchase_cannot_be_marked_paid()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));
        await PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/void", new { reason = "Entered twice" });

        Assert.Equal(HttpStatusCode.NotFound, await PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/paid", new { paidOn = Today }));
    }

    public static TheoryData<decimal, decimal, string> BadLines => new()
    {
        { -1m, 0m, "Compost" },
        { 1m, -1m, "Compost" },
        { 1.005m, 0m, "Compost" },
        { 1m, 0m, "  " },
    };

    [Theory]
    [MemberData(nameof(BadLines))]
    public async Task Invalid_lines_are_refused(decimal netCost, decimal vat, string description)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/purchases", Body(supplier, [new { description, netCost, vat }])));
    }

    [Fact]
    public async Task A_purchase_needs_a_line_a_known_supplier_and_a_real_date()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/purchases", Body(supplier, [])));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/purchases", Body(Guid.NewGuid())));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/purchases", Body(supplier, purchasedOn: Today.AddDays(5))));
    }

    [Fact]
    public async Task Every_change_is_kept_in_the_history()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));
        await PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/paid", new { paidOn = Today });

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var changes = await db.CatalogueChanges.Where(c => c.Entity == nameof(Purchase) && c.EntityKey == id.ToString()).ToListAsync(Cancellation);

        Assert.Equal(2, changes.Count);
        Assert.All(changes, c => Assert.Equal(changes[0].ChangedBy, c.ChangedBy));
    }

    [Fact]
    public async Task The_database_refuses_to_alter_what_was_recorded()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();

        var line = await Assert.ThrowsAsync<PostgresException>(() =>
            db.PurchaseLines.Where(l => l.PurchaseId == id).ExecuteUpdateAsync(set => set.SetProperty(l => l.NetCost, 1m), Cancellation));
        var header = await Assert.ThrowsAsync<PostgresException>(() =>
            db.Purchases.Where(p => p.Id == id).ExecuteUpdateAsync(set => set.SetProperty(p => p.Reference, "changed"), Cancellation));
        var delete = await Assert.ThrowsAsync<PostgresException>(() =>
            db.Purchases.Where(p => p.Id == id).ExecuteDeleteAsync(Cancellation));

        Assert.Contains("append-only", line.MessageText, StringComparison.Ordinal);
        Assert.Contains("append-only", header.MessageText, StringComparison.Ordinal);
        Assert.Contains("append-only", delete.MessageText, StringComparison.Ordinal);
    }

    private static readonly byte[] Png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3];

    private static async Task<HttpResponseMessage> UploadAsync(HttpClient client, Guid purchase, byte[] content, string contentType = "image/png")
    {
        using var body = new ByteArrayContent(content);
        body.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(contentType);
        return await client.PostAsync(Route($"/api/purchases/{purchase}/receipts"), body, Cancellation);
    }

    [Fact]
    public async Task A_receipt_can_be_added_and_viewed()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));

        using var uploaded = await UploadAsync(nursery.Owner, id, Png);
        Assert.Equal(HttpStatusCode.Created, uploaded.StatusCode);

        var receipt = (await ListAsync(nursery.Owner))[0].GetProperty("receiptIds").EnumerateArray().Single().GetGuid();
        using var response = await nursery.Owner.GetAsync(Route($"/api/purchases/receipts/{receipt}"), Cancellation);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("image/png", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal(Png, await response.Content.ReadAsByteArrayAsync(Cancellation));
        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
    }

    [Fact]
    public async Task A_file_is_judged_by_its_contents_not_its_label()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));

        using var html = await UploadAsync(nursery.Owner, id, "<html><script>"u8.ToArray());

        Assert.Equal(HttpStatusCode.UnsupportedMediaType, html.StatusCode);
    }

    [Fact]
    public async Task An_oversized_receipt_is_refused()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));
        var tooBig = new byte[(10 * 1024 * 1024) + 1];
        Png.CopyTo(tooBig, 0);

        using var response = await UploadAsync(nursery.Owner, id, tooBig);

        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
    }

    [Fact]
    public async Task A_receipt_cannot_be_added_to_a_voided_purchase()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));
        await PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/void", new { reason = "Entered twice" });

        using var response = await UploadAsync(nursery.Owner, id, Png);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Staff_cannot_add_or_view_receipts()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));
        using var uploaded = await UploadAsync(nursery.Owner, id, Png);
        var receipt = (await ListAsync(nursery.Owner))[0].GetProperty("receiptIds")[0].GetGuid();

        using var staffUpload = await UploadAsync(nursery.Staff, id, Png);

        Assert.Equal(HttpStatusCode.Forbidden, staffUpload.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, $"/api/purchases/receipts/{receipt}"));
    }

    [Fact]
    public async Task The_database_refuses_to_remove_a_receipt()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));
        using var uploaded = await UploadAsync(nursery.Owner, id, Png);
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();

        var delete = await Assert.ThrowsAsync<PostgresException>(() => db.PurchaseReceipts.ExecuteDeleteAsync(Cancellation));

        Assert.Contains("append-only", delete.MessageText, StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_batch_started_from_a_purchase_line_is_counted_against_it()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        await AddPurchaseAsync(nursery.Owner, supplier);
        var line = (await ListAsync(nursery.Owner))[0].GetProperty("lines")[0];
        Assert.Equal(0, line.GetProperty("batchCount").GetInt32());
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();

        var status = await PostStatusAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, plantId = plant, quantity = 10, source = "BoughtIn", supplierId = supplier, originCountry = "GB", containerKind = "Tray", purchaseLineId = line.GetProperty("id").GetGuid() });

        Assert.Equal(HttpStatusCode.Created, status);
        Assert.Equal(1, (await ListAsync(nursery.Owner))[0].GetProperty("lines")[0].GetProperty("batchCount").GetInt32());
    }

    [Fact]
    public async Task Purchase_linked_batches_take_the_purchase_supplier_and_day_on_start_and_edit()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var purchasedOn = Today.AddDays(-8);
        var purchase = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", Body(supplier,
            [new { description = "Legacy seed line", netCost = 1m, vat = 0m }, new { description = "Compost", netCost = 1m, vat = 0m, isPlants = false }],
            purchasedOn))).GetProperty("id").GetGuid();
        var lines = (await ListAsync(nursery.Owner))[0].GetProperty("lines").EnumerateArray().ToDictionary(
            line => line.GetProperty("description").GetString()!, line => line.GetProperty("id").GetGuid(), StringComparer.Ordinal);
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", protectedVariety = false })).GetProperty("id").GetGuid();

        object Start(Guid purchaseLineId) => new
        {
            eventId = Guid.NewGuid(),
            plantId = plant,
            supplierId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            quantity = 10,
            source = "BoughtIn",
            originCountry = "GB",
            containerKind = "Tray",
            purchaseLineId,
        };

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, "/api/batches", Start(lines["Compost"])));
        var request = Start(lines["Legacy seed line"]);
        var id = Json(await PostForTextAsync(nursery.Staff, "/api/batches", request)).GetProperty("batchId").GetGuid();
        var path = $"/api/batches/{id}";
        var edit = new { plantId = plant, source = "BoughtIn", originCountry = "GB", supplierId = Guid.NewGuid(), startedAt = DateTimeOffset.UtcNow.AddDays(-1), sourceReference = "L3" };
        using (var changed = await nursery.Staff.PutAsJsonAsync(Route(path), edit, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, changed.StatusCode);
        }

        var batch = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);
        Assert.Equal("L3", batch.GetProperty("sourceReference").GetString());
        Assert.Equal(supplier, batch.GetProperty("supplierId").GetGuid());
        Assert.Equal(purchasedOn, DateOnly.FromDateTime(batch.GetProperty("startedAt").GetDateTimeOffset().LocalDateTime));

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/purchases/{purchase}/void", new { reason = "Entered twice" }));
        await LegacyVoids.VoidAsync(nursery, purchase);
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, "/api/batches", request));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, "/api/batches", Start(lines["Legacy seed line"])));
        using var refused = await nursery.Staff.PutAsJsonAsync(Route(path), edit with { sourceReference = "L4" }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
    }

    [Fact]
    public async Task Purchases_are_for_the_owner()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        using var stranger = Client(nursery.App);

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/purchases"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, "/api/purchases", Body(supplier)));
        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(stranger, "/api/purchases"));
    }

    [Fact]
    public async Task Purchase_retries_are_once_only_and_changed_lines_are_refused()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var id = Guid.NewGuid();
        var body = new { id, supplierId = supplier, purchasedOn = Today, lines = new[] { new { description = "Compost", netCost = 15m, vat = 3m } } };
        var replies = await Task.WhenAll(PostAsync(nursery.Owner, "/api/purchases", body), PostAsync(nursery.Owner, "/api/purchases", body));
        foreach (var reply in replies)
        {
            Assert.True(reply.IsSuccessStatusCode);
            reply.Dispose();
        }
        using var changed = await PostAsync(nursery.Owner, "/api/purchases", new { id, supplierId = supplier, purchasedOn = Today, lines = new[] { new { description = "Compost", netCost = 16m, vat = 3m } } });
        Assert.Equal(HttpStatusCode.Conflict, changed.StatusCode);
        Assert.Single((await ListAsync(nursery.Owner)).EnumerateArray());
    }

    private static Task<HttpResponseMessage> CorrectAsync(HttpClient owner, Guid purchase, object body) =>
        PostAsync(owner, $"/api/purchases/{purchase}/correct", body);

    private static async Task<(Guid Purchase, Guid Line, Guid Batch, Guid Plant)> BatchFromPurchaseAsync(TwoPersonNursery nursery, Guid supplier, DateOnly purchasedOn)
    {
        var purchase = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", Body(supplier,
            [new { description = "Lavender plugs", quantity = 10, netCost = 20m, vat = 4m }, new { description = "Compost", quantity = (int?)null, netCost = 5m, vat = 1m, isPlants = false }],
            purchasedOn))).GetProperty("id").GetGuid();
        var line = (await ListAsync(nursery.Owner))[0].GetProperty("lines").EnumerateArray()
            .Single(row => string.Equals(row.GetProperty("description").GetString(), "Lavender plugs", StringComparison.Ordinal)).GetProperty("id").GetGuid();
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", protectedVariety = false })).GetProperty("id").GetGuid();
        var batch = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, plantId = plant, quantity = 10, source = "BoughtIn", supplierId = supplier, originCountry = "GB", containerKind = "Tray", purchaseLineId = line })).GetProperty("batchId").GetGuid();
        return (purchase, line, batch, plant);
    }

    [Fact]
    public async Task A_changed_purchase_takes_the_place_of_the_old_one_keeping_its_payment_and_receipts()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var id = await AddPurchaseAsync(nursery.Owner, supplier);
        await PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/paid", new { paidOn = Today });
        using (var receipt = new ByteArrayContent([0x25, 0x50, 0x44, 0x46, 0x2D, 1]))
        using (var added = await nursery.Owner.PostAsync(Route($"/api/purchases/{id}/receipts"), receipt, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Created, added.StatusCode);
        }

        var changed = Guid.NewGuid();
        var body = new { id = changed, supplierId = supplier, purchasedOn = Today.AddDays(-1), reference = "INV-205", lines = new[] { new { description = "Compost", quantity = 10, netCost = 45.50m, vat = 9.10m } } };
        using (var reply = await CorrectAsync(nursery.Owner, id, body))
        {
            Assert.Equal(HttpStatusCode.Created, reply.StatusCode);
        }

        var purchase = (await ListAsync(nursery.Owner)).EnumerateArray().Single();
        Assert.Equal(changed, purchase.GetProperty("id").GetGuid());
        Assert.Equal("INV-205", purchase.GetProperty("reference").GetString());
        Assert.Equal(45.50m, purchase.GetProperty("netTotal").GetDecimal());
        Assert.NotEqual(JsonValueKind.Null, purchase.GetProperty("paidOn").ValueKind);
        var receipts = purchase.GetProperty("receiptIds").EnumerateArray().ToList();
        Assert.Single(receipts);
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(nursery.Owner, $"/api/purchases/receipts/{receipts[0].GetGuid()}"));

        // The old one is kept, voided, and a retry saves nothing more; a changed retry or a second change of the old one is refused.
        var all = await ListAsync(nursery.Owner, "?includeVoided=true");
        Assert.Equal(2, all.GetArrayLength());
        Assert.True(all.EnumerateArray().Single(row => row.GetProperty("id").GetGuid() == id).GetProperty("voided").GetBoolean());
        using (var retry = await CorrectAsync(nursery.Owner, id, body))
        {
            Assert.Equal(HttpStatusCode.OK, retry.StatusCode);
        }

        using (var different = await CorrectAsync(nursery.Owner, id, body with { reference = "INV-206" }))
        {
            Assert.Equal(HttpStatusCode.Conflict, different.StatusCode);
        }

        using (var again = await CorrectAsync(nursery.Owner, id, body with { id = Guid.NewGuid() }))
        {
            Assert.Equal(HttpStatusCode.NotFound, again.StatusCode);
        }

        Assert.Single((await ListAsync(nursery.Owner)).EnumerateArray());
    }

    [Fact]
    public async Task A_batch_moves_to_the_changed_line_and_takes_its_new_cost()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var purchasedOn = Today.AddDays(-3);
        var (purchase, line, batch, plant) = await BatchFromPurchaseAsync(nursery, supplier, purchasedOn);

        var body = new
        {
            supplierId = supplier,
            purchasedOn,
            lines = new object[] { new { description = "Lavender plugs", quantity = 10, netCost = 30m, vat = 6m, replacesLineId = line } },
        };
        using (var reply = await CorrectAsync(nursery.Owner, purchase, body))
        {
            Assert.Equal(HttpStatusCode.Created, reply.StatusCode);
        }

        var changed = (await ListAsync(nursery.Owner))[0].GetProperty("lines").EnumerateArray().Single();
        Assert.Equal(1, changed.GetProperty("batchCount").GetInt32());
        var costing = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/costing"), Cancellation);
        Assert.Equal("Purchase", costing.GetProperty("material").GetProperty("state").GetString());
        Assert.Equal(36m, costing.GetProperty("material").GetProperty("cost").GetProperty("withVat").GetDecimal());

        // The batch can still be corrected, as its purchase is a live one.
        using var edited = await nursery.Staff.PutAsJsonAsync(Route($"/api/batches/{batch}"), new { plantId = plant, source = "BoughtIn", originCountry = "GB", supplierId = supplier, sourceReference = "L3" }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, edited.StatusCode);
    }

    [Fact]
    public async Task A_line_a_batch_came_from_keeps_its_place_and_its_supplier_and_day()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var purchasedOn = Today.AddDays(-3);
        var (purchase, line, _, _) = await BatchFromPurchaseAsync(nursery, supplier, purchasedOn);

        async Task<string?> RefusedAsync(object body)
        {
            using var reply = await CorrectAsync(nursery.Owner, purchase, body);
            Assert.Equal(HttpStatusCode.Conflict, reply.StatusCode);
            return (await reply.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("reason").GetString();
        }

        var compost = new { description = "Compost", netCost = 5m, vat = 1m, isPlants = (bool?)false, replacesLineId = (Guid?)null };
        Assert.Equal("BatchLineRemoved", await RefusedAsync(new { supplierId = supplier, purchasedOn, lines = new[] { compost } }));
        Assert.Equal("BatchLineNotPlants", await RefusedAsync(new { supplierId = supplier, purchasedOn, lines = new[] { compost with { replacesLineId = line } } }));
        var plugs = new { description = "Lavender plugs", netCost = 20m, vat = 4m, replacesLineId = line };
        Assert.Equal("BatchLocksHeader", await RefusedAsync(new { supplierId = supplier, purchasedOn = purchasedOn.AddDays(-1), lines = new[] { plugs } }));
        var other = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Valley Seeds" })).GetProperty("id").GetGuid();
        Assert.Equal("BatchLocksHeader", await RefusedAsync(new { supplierId = other, purchasedOn, lines = new[] { plugs } }));

        // The compost line, with no batch, can go.
        using var saved = await CorrectAsync(nursery.Owner, purchase, new { supplierId = supplier, purchasedOn, lines = new[] { plugs } });
        Assert.Equal(HttpStatusCode.Created, saved.StatusCode);
    }

    [Fact]
    public async Task A_change_needs_lines_from_this_purchase_and_is_for_the_owner()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var id = await AddPurchaseAsync(nursery.Owner, supplier);
        var otherLine = Guid.NewGuid();
        var line = new { description = "Compost", netCost = 5m, vat = 1m, replacesLineId = (Guid?)null };

        async Task<HttpStatusCode> StatusAsync(Guid purchase, object body)
        {
            using var reply = await CorrectAsync(nursery.Owner, purchase, body);
            return reply.StatusCode;
        }

        Assert.Equal(HttpStatusCode.BadRequest, await StatusAsync(id, new { supplierId = supplier, purchasedOn = Today, lines = Array.Empty<object>() }));
        Assert.Equal(HttpStatusCode.BadRequest, await StatusAsync(id, new { supplierId = supplier, purchasedOn = Today, lines = new[] { line with { replacesLineId = otherLine } } }));
        Assert.Equal(HttpStatusCode.BadRequest, await StatusAsync(id, new { supplierId = supplier, purchasedOn = Today.AddDays(5), lines = new[] { line } }));
        Assert.Equal(HttpStatusCode.BadRequest, await StatusAsync(id, new { supplierId = Guid.NewGuid(), purchasedOn = Today, lines = new[] { line } }));
        Assert.Equal(HttpStatusCode.Conflict, await StatusAsync(id, new { id, supplierId = supplier, purchasedOn = Today, lines = new[] { line } }));
        Assert.Equal(HttpStatusCode.NotFound, await StatusAsync(Guid.NewGuid(), new { supplierId = supplier, purchasedOn = Today, lines = new[] { line } }));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, $"/api/purchases/{id}/correct", new { supplierId = supplier, purchasedOn = Today, lines = new[] { line } }));

        // Nothing was changed by any of them.
        Assert.Equal(id, (await ListAsync(nursery.Owner)).EnumerateArray().Single().GetProperty("id").GetGuid());
    }

    /// <summary>
    /// Holds a purchase as a change does, runs a request that must wait for it, then voids the purchase as the change
    /// would and lets the request go on.
    /// </summary>
    private static async Task<HttpStatusCode> WhileBeingChangedAsync(TwoPersonNursery nursery, Guid id, Func<Task<HttpStatusCode>> request)
    {
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var connectionString = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>().Database.GetConnectionString();
        await using var hold = new NpgsqlConnection(connectionString);
        await hold.OpenAsync(Cancellation);
        await using var transaction = await hold.BeginTransactionAsync(Cancellation);

        async Task<object?> RunAsync(string sql)
        {
            await using var command = new NpgsqlCommand(sql, hold, transaction);
            command.Parameters.AddWithValue("id", id);
            return await command.ExecuteScalarAsync(Cancellation);
        }

        await RunAsync("SELECT 1 FROM purchases WHERE id = @id FOR UPDATE");
        var waiting = request();

        // Until the request is waiting on the purchase.
        for (var tries = 0; tries < 200 && !waiting.IsCompleted; tries++)
        {
            if (Convert.ToInt64(await RunAsync("SELECT count(*) FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock' AND @id IS NOT NULL"), System.Globalization.CultureInfo.InvariantCulture) > 0)
            {
                break;
            }

            await Task.Delay(50, Cancellation);
        }

        await RunAsync("UPDATE purchases SET voided_at = now() WHERE id = @id");
        await transaction.CommitAsync(Cancellation);
        return await waiting;
    }

    [Fact]
    public async Task Paying_a_purchase_being_changed_finds_it_voided()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));

        var status = await WhileBeingChangedAsync(nursery, id, () => PostStatusAsync(nursery.Owner, $"/api/purchases/{id}/paid", new { paidOn = Today }));

        Assert.Equal(HttpStatusCode.NotFound, status);
    }

    [Fact]
    public async Task A_receipt_for_a_purchase_being_changed_finds_it_voided()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var id = await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner));

        var status = await WhileBeingChangedAsync(nursery, id, async () =>
        {
            using var reply = await UploadAsync(nursery.Owner, id, Png);
            return reply.StatusCode;
        });

        Assert.Equal(HttpStatusCode.NotFound, status);
    }

    private static async Task<Dictionary<string, JsonElement>> LinesByDescriptionAsync(HttpClient owner) =>
        (await ListAsync(owner))[0].GetProperty("lines").EnumerateArray()
            .ToDictionary(line => line.GetProperty("description").GetString()!, line => line, StringComparer.Ordinal);

    [Fact]
    public async Task Each_line_is_seed_plants_or_sundries_and_older_apps_still_say_plants_or_not()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        await PostForTextAsync(nursery.Owner, "/api/purchases", Body(supplier,
        [
            new { description = "Sweet pea seed", netCost = 2m, vat = 0m, kind = "Seed" },
            new { description = "Lavender plugs", netCost = 20m, vat = 4m, kind = "Plants" },
            new { description = "Peat-free compost", netCost = 9m, vat = 1.8m, kind = "Sundries" },
            new { description = "Pots, from an older app", netCost = 3m, vat = 0.6m, isPlants = (bool?)false },
            new { description = "Plants, from an older app", netCost = 5m, vat = 1m, isPlants = (bool?)null },
        ]));

        var lines = await LinesByDescriptionAsync(nursery.Owner);
        string KindOf(string description) => lines[description].GetProperty("kind").GetString()!;
        Assert.Equal("Seed", KindOf("Sweet pea seed"));
        Assert.Equal("Plants", KindOf("Lavender plugs"));
        Assert.Equal("Sundries", KindOf("Peat-free compost"));
        Assert.Equal("Sundries", KindOf("Pots, from an older app"));
        Assert.Equal("Plants", KindOf("Plants, from an older app"));
        Assert.True(lines["Sweet pea seed"].GetProperty("isPlants").GetBoolean());
        Assert.False(lines["Peat-free compost"].GetProperty("isPlants").GetBoolean());
    }

    [Fact]
    public async Task A_seed_line_starts_a_seed_lot_sown_on_its_own_day_but_never_before_it_was_bought()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var purchasedOn = Today.AddDays(-8);
        await PostForTextAsync(nursery.Owner, "/api/purchases", Body(supplier,
            [new { description = "Sweet pea seed", netCost = 2m, vat = 0m, kind = "Seed" }, new { description = "Compost", netCost = 9m, vat = 1.8m, kind = "Sundries" }],
            purchasedOn));
        var lines = await LinesByDescriptionAsync(nursery.Owner);
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Sweet pea", protectedVariety = false })).GetProperty("id").GetGuid();

        object SowFromStock(Guid stockId, DateTimeOffset at) => new { eventId = Guid.NewGuid(), occurredAt = at, plantId = plant, quantity = 50, source = "SeedLot", originCountry = "GB", containerKind = "Tray", seedStockId = stockId, seedStockUsed = 0.25m };
        async Task<DateOnly> StartedOnAsync(Guid stockId, DateTimeOffset at)
        {
            var batch = Json(await PostForTextAsync(nursery.Staff, "/api/batches", SowFromStock(stockId, at))).GetProperty("batchId").GetGuid();
            var started = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}"), Cancellation)).GetProperty("startedAt").GetDateTimeOffset();
            return DateOnly.FromDateTime(started.LocalDateTime);
        }

        var seedStock = lines["Sweet pea seed"].GetProperty("seedStockId").GetGuid();
        Assert.Equal(Today.AddDays(-2), await StartedOnAsync(seedStock, DateTimeOffset.Now.AddDays(-2)));
        Assert.Equal(purchasedOn, await StartedOnAsync(seedStock, DateTimeOffset.Now.AddDays(-20)));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.Now, plantId = plant, quantity = 50, source = "SeedLot", originCountry = "GB", containerKind = "Tray", purchaseLineId = lines["Compost"].GetProperty("id").GetGuid() }));
    }

    [Fact]
    public async Task A_line_a_batch_came_from_can_change_between_seed_and_plants_but_not_to_sundries()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var purchasedOn = Today.AddDays(-3);
        var (purchase, line, _, _) = await BatchFromPurchaseAsync(nursery, supplier, purchasedOn);

        using (var sundries = await CorrectAsync(nursery.Owner, purchase, new { supplierId = supplier, purchasedOn, lines = new[] { new { description = "Lavender plugs", netCost = 20m, vat = 4m, kind = "Sundries", replacesLineId = line } } }))
        {
            Assert.Equal(HttpStatusCode.Conflict, sundries.StatusCode);
        }

        using var seed = await CorrectAsync(nursery.Owner, purchase, new { supplierId = supplier, purchasedOn, lines = new[] { new { description = "Lavender seed", netCost = 20m, vat = 4m, kind = "Seed", replacesLineId = line } } });
        Assert.Equal(HttpStatusCode.Created, seed.StatusCode);
        Assert.Equal("Seed", (await ListAsync(nursery.Owner))[0].GetProperty("lines")[0].GetProperty("kind").GetString());
    }

    [Fact]
    public async Task A_purchase_can_be_fetched_by_id_filtered_by_supplier_and_downloaded_as_an_invoice()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var first = await AddSupplierAsync(nursery.Owner);
        var second = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Meadow Seeds" })).GetProperty("id").GetGuid();
        var purchaseId = await AddPurchaseAsync(nursery.Owner, first);
        await AddPurchaseAsync(nursery.Owner, second);

        var filtered = await ListAsync(nursery.Owner, $"?supplierId={first}");
        Assert.Equal(purchaseId, Assert.Single(filtered.EnumerateArray()).GetProperty("id").GetGuid());

        using var webp = new ByteArrayContent([0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x20]);
        using var uploaded = await nursery.Owner.PostAsync(Route($"/api/purchases/{purchaseId}/receipts"), webp, Cancellation);
        Assert.Equal(HttpStatusCode.Created, uploaded.StatusCode);
        var receiptId = Json(await uploaded.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();

        var single = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        var receipt = Assert.Single(single.GetProperty("receipts").EnumerateArray());
        Assert.Equal(receiptId, receipt.GetProperty("id").GetGuid());
        Assert.Equal("image/webp", receipt.GetProperty("contentType").GetString());

        using var download = await nursery.Owner.GetAsync(Route($"/api/purchases/receipts/{receiptId}?download=true"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, download.StatusCode);
        Assert.Equal("image/webp", download.Content.Headers.ContentType?.MediaType);
        Assert.Equal("attachment", download.Content.Headers.ContentDisposition?.DispositionType);
    }

    [Fact]
    public async Task Purchase_lines_and_seed_stock_keep_the_order_they_were_printed_across_saves_and_corrections()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var purchasedOn = Today.AddDays(-2);
        string[] descriptions =
        [
            "Zinnia 'Benary's Giant' seed", "Ammi majus seed", "Carriage",
            "Digitalis 'Dalmatian Peach' seed", "Compost 60L", "Cosmos 'Purity' seed",
            "Basil 'Genovese' seed", "Lobelia 'Crystal Palace' seed", "Labels pack",
            "Antirrhinum 'Appleblossom' seed", "Sweet pea 'Mammoth' seed", "Delivery surcharge",
        ];
        object[] MakeLines(string[] items) => items.Select((description, index) => (object)new
        {
            description,
            quantity = 1,
            netCost = 2.50m + index,
            vat = 0m,
            kind = description.EndsWith("seed", StringComparison.Ordinal) ? "Seed" : "Sundries",
        }).ToArray();

        async Task AssertPrintedOrderAsync(Guid id, string[] expected)
        {
            var single = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{id}"), Cancellation);
            Assert.Equal(expected, single.GetProperty("lines").EnumerateArray().Select(line => line.GetProperty("description").GetString()), StringComparer.Ordinal);
            var seeds = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={id}&includeFinished=true"), Cancellation);
            Assert.Equal(expected.Where(d => d.EndsWith(" seed", StringComparison.Ordinal)).Select(d => d[..^5]), seeds.EnumerateArray().Select(item => item.GetProperty("description").GetString()), StringComparer.Ordinal);
        }

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", Body(supplier, MakeLines(descriptions), purchasedOn))).GetProperty("id").GetGuid();
        await AssertPrintedOrderAsync(purchaseId, descriptions);

        var reordered = descriptions.Reverse().ToArray();
        using var reply = await CorrectAsync(nursery.Owner, purchaseId, new { supplierId = supplier, purchasedOn, lines = MakeLines(reordered) });
        Assert.Equal(HttpStatusCode.Created, reply.StatusCode);
        await AssertPrintedOrderAsync(Json(await reply.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid(), reordered);
    }
}
