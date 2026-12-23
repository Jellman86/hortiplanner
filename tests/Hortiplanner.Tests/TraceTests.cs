using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class TraceTests(PostgresFixture database)
{
    private static readonly DateTimeOffset Start = DateTimeOffset.UtcNow.AddHours(-12);

    private static DateTimeOffset At(int hours) => Start.AddHours(hours);

    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<(Guid Batch, Guid Tray, string TrayLabel, string BatchCode)> SowAsync(TwoPersonNursery nursery)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", variety = "Hidcote", xylellaHost = true, protectedVariety = false });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = At(0), plantId = plant, quantity = 40, source = "SeedLot", sourceReference = "Lot 7", originCountry = "GB", containerKind = "Tray" }));
        var batch = started.GetProperty("batchId").GetGuid();
        var trace = await TraceAsync(nursery.Owner, batch);

        return (batch, started.GetProperty("containerId").GetGuid(), started.GetProperty("labelCode").GetString()!, trace.GetProperty("traceabilityCode").GetString()!);
    }

    private static Task<string> TreatAsync(TwoPersonNursery nursery, Guid container, DateTimeOffset at, string product) =>
        PostForTextAsync(nursery.Staff, $"/api/containers/{container}/treatments", new { eventId = Guid.NewGuid(), occurredAt = at, product, dose = "5ml/L", area = "Whole tray" });

    private static async Task<Guid> LoseAsync(TwoPersonNursery nursery, Guid container, Guid batch, DateTimeOffset at, int quantity)
    {
        var eventId = Guid.NewGuid();
        await PostForTextAsync(nursery.Staff, $"/api/containers/{container}/losses", new { eventId, occurredAt = at, batchId = batch, quantity, reason = "Frost" });
        return eventId;
    }

    private static async Task<(Guid Id, string Label)> PrickOutAsync(TwoPersonNursery nursery, Guid tray, Guid batch, DateTimeOffset at, int quantity)
    {
        var moved = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", new { eventId = Guid.NewGuid(), occurredAt = at, type = "PrickedOut", batchId = batch, quantity, containerKind = "Tray" }));
        return (moved.GetProperty("containerId").GetGuid(), moved.GetProperty("labelCode").GetString()!);
    }

    private static async Task<Guid> SellAsync(TwoPersonNursery nursery, Guid container, Guid batch, int quantity)
    {
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop Garden Centre", address = "1 High Street", email = "", phone = "", vatNumber = "" });
        var lines = new[] { new { description = "Lavender", quantity, unitPrice = 3m, vatRate = 0m, containerId = container, batchId = batch } };
        return Json(await PostForTextAsync(nursery.Owner, "/api/invoices", new { customerId = customer, notes = "", lines })).GetProperty("id").GetGuid();
    }

    private static Task<JsonElement> TraceAsync(HttpClient client, Guid batch) =>
        client.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/trace"), Cancellation);

    private static async Task<List<Guid>> FindAsync(HttpClient client, string q) =>
        (await client.GetFromJsonAsync<JsonElement>(Route($"/api/trace?q={Uri.EscapeDataString(q)}"), Cancellation))
            .EnumerateArray()
            .Select(match => match.GetProperty("batchId").GetGuid())
            .ToList();

    [Fact]
    public async Task A_batch_traces_back_to_its_source_and_forward_to_who_bought_it()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, trayLabel, _) = await SowAsync(nursery);

        await TreatAsync(nursery, tray, At(1), "Neem oil");
        var (pots, potsLabel) = await PrickOutAsync(nursery, tray, batch, At(2), 30);
        await LoseAsync(nursery, pots, batch, At(3), 4);
        var undone = await LoseAsync(nursery, pots, batch, At(4), 2);
        await PostForTextAsync(nursery.Staff, $"/api/events/{undone}/correct", new { eventId = Guid.NewGuid(), occurredAt = At(5) });
        await LoseAsync(nursery, tray, batch, At(6), 10);
        await TreatAsync(nursery, tray, At(7), "After they left");
        await SellAsync(nursery, pots, batch, 20);

        var trace = await TraceAsync(nursery.Owner, batch);

        Assert.Equal("Lavender", trace.GetProperty("plant").GetProperty("commonName").GetString());
        Assert.True(trace.GetProperty("plant").GetProperty("xylellaHost").GetBoolean());
        Assert.Equal("Lot 7", trace.GetProperty("sourceReference").GetString());
        Assert.Equal(
            ["Sown", "Treated", "PrickedOut", "Lost", "Lost", "Sold"],
            trace.GetProperty("steps").EnumerateArray().Select(step => step.GetProperty("type").GetString()!).ToArray());

        var pricked = trace.GetProperty("steps")[2];
        Assert.Equal(30, pricked.GetProperty("quantity").GetInt32());
        Assert.Equal(trayLabel, pricked.GetProperty("fromLabelCode").GetString());
        Assert.Equal(potsLabel, pricked.GetProperty("labelCode").GetString());
        Assert.Equal(-20, trace.GetProperty("steps")[5].GetProperty("quantity").GetInt32());

        var totals = trace.GetProperty("totals");
        Assert.Equal((14, 20, 6), (totals.GetProperty("lost").GetInt32(), totals.GetProperty("sold").GetInt32(), totals.GetProperty("now").GetInt32()));
        Assert.Equal(2, trace.GetProperty("containers").GetArrayLength());

        var sale = Assert.Single(trace.GetProperty("sales").EnumerateArray());
        Assert.Equal("Hilltop Garden Centre", sale.GetProperty("customerName").GetString());
        Assert.Equal(20, sale.GetProperty("quantity").GetInt32());
        Assert.False(sale.GetProperty("cancelled").GetBoolean());
    }

    [Fact]
    public async Task A_sale_is_reversed_only_by_a_credit_note()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, _, _) = await SowAsync(nursery);
        await SellAsync(nursery, tray, batch, 15);
        var sold = (await TraceAsync(nursery.Owner, batch)).GetProperty("steps").EnumerateArray().Single(step => string.Equals(step.GetProperty("type").GetString(), "Sold", StringComparison.Ordinal));

        using var undo = await PostAsync(nursery.Staff, $"/api/events/{sold.GetProperty("eventId").GetGuid()}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow });
        Assert.Equal(HttpStatusCode.Conflict, undo.StatusCode);
        Assert.Equal("SoldByInvoice", Json(await undo.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task A_credit_note_shows_the_sale_as_cancelled_and_the_plants_as_back()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, _, _) = await SowAsync(nursery);
        var invoice = await SellAsync(nursery, tray, batch, 15);
        await PostForTextAsync(nursery.Owner, $"/api/invoices/{invoice}/credit");

        var trace = await TraceAsync(nursery.Owner, batch);

        Assert.True(Assert.Single(trace.GetProperty("sales").EnumerateArray()).GetProperty("cancelled").GetBoolean());
        Assert.Equal(0, trace.GetProperty("totals").GetProperty("sold").GetInt32());
        Assert.Equal(40, trace.GetProperty("totals").GetProperty("now").GetInt32());
    }

    [Fact]
    public async Task A_batch_is_found_by_its_code_a_tray_it_was_in_or_its_plant()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray, trayLabel, code) = await SowAsync(nursery);
        var (_, potsLabel) = await PrickOutAsync(nursery, tray, batch, At(1), 10);

        Assert.Equal([batch], await FindAsync(nursery.Owner, code.ToLowerInvariant()));
        Assert.Equal([batch], await FindAsync(nursery.Owner, trayLabel));
        Assert.Equal([batch], await FindAsync(nursery.Owner, potsLabel));
        Assert.Equal([batch], await FindAsync(nursery.Owner, "hidc"));
        Assert.Equal([batch], await FindAsync(nursery.Owner, ""));
        Assert.Empty(await FindAsync(nursery.Owner, "Salvia"));
    }

    [Fact]
    public async Task Only_the_owner_can_trace_and_an_unknown_batch_is_not_found()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, _, _, _) = await SowAsync(nursery);

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, $"/api/batches/{batch}/trace"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/trace"));
        Assert.Equal(HttpStatusCode.NotFound, await GetStatusAsync(nursery.Owner, $"/api/batches/{Guid.NewGuid()}/trace"));
    }

    private static async Task<JsonElement> StartBatchAsync(
        HttpClient client,
        Guid plant,
        int quantity,
        string source,
        int daysAgo,
        Guid? supplier = null,
        Guid? parentBatchId = null,
        Guid? seedStockId = null,
        Guid? locationId = null,
        object? seedPassport = null) =>
        Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-daysAgo),
            plantId = plant,
            quantity,
            source,
            supplierId = supplier,
            parentBatchId,
            seedStockId,
            originCountry = "GB",
            containerKind = "Tray",
            locationId,
            seedPassport,
        }));

    [Fact]
    public async Task Tracing_from_a_supplier_passport_code_finds_multi_generation_descendants_places_and_recipients()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456" }, Cancellation);
        settings.EnsureSuccessStatusCode();
        var site = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Croft", kind = "Site" })).GetProperty("id").GetGuid();
        var house = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Glasshouse 2", kind = "Greenhouse", parentId = site })).GetProperty("id").GetGuid();
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Rosemary", botanicalName = "Salvia rosmarinus", xylellaHost = true, protectedVariety = false })).GetProperty("id").GetGuid();
        var supplier = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Heritage Plugs", passportRegistrationNumber = "GB-88776" })).GetProperty("id").GetGuid();

        var parent = await StartBatchAsync(nursery.Owner, plant, 20, "BoughtIn", 20, supplier: supplier, locationId: house,
            seedPassport: new { receivedOn = DateOnly.FromDateTime(DateTime.Today.AddDays(-20)), partA = "Salvia rosmarinus", partB = "88776", partC = "SUP-TRACE-99", partD = "GB" });
        var (parentId, parentCode) = (parent.GetProperty("batchId").GetGuid(), parent.GetProperty("traceabilityCode").GetString()!);
        var child = await StartBatchAsync(nursery.Owner, plant, 15, "Cuttings", 10, parentBatchId: parentId, locationId: house);
        var (childId, childCode) = (child.GetProperty("batchId").GetGuid(), child.GetProperty("traceabilityCode").GetString()!);
        var grandchild = await StartBatchAsync(nursery.Owner, plant, 12, "Cuttings", 2, parentBatchId: childId, locationId: house);
        var (grandchildId, grandchildCode) = (grandchild.GetProperty("batchId").GetGuid(), grandchild.GetProperty("traceabilityCode").GetString()!);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/passports", new
        {
            passportId = Guid.NewGuid(),
            batchId = grandchildId,
            containerId = grandchild.GetProperty("containerId").GetGuid(),
            quantity = 6,
            issuedTo = "Meadowbrook Garden Centre",
            examined = true,
        }));

        var found = (await FindAsync(nursery.Owner, "SUP-TRACE-99")).ToHashSet();
        Assert.Contains(parentId, found);
        Assert.Contains(childId, found);
        Assert.Contains(grandchildId, found);

        var trace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{parentId}/trace"), Cancellation);
        var descendants = trace.GetProperty("descendants").EnumerateArray().ToList();
        Assert.Equal(2, descendants.Count);
        var childEntry = descendants.Single(d => string.Equals(d.GetProperty("traceabilityCode").GetString(), childCode, StringComparison.Ordinal));
        Assert.Equal((1, parentCode), (childEntry.GetProperty("depth").GetInt32(), childEntry.GetProperty("parentCode").GetString()));

        var grandchildEntry = descendants.Single(d => string.Equals(d.GetProperty("traceabilityCode").GetString(), grandchildCode, StringComparison.Ordinal));
        Assert.Equal((2, childCode, 12), (grandchildEntry.GetProperty("depth").GetInt32(), grandchildEntry.GetProperty("parentCode").GetString(), grandchildEntry.GetProperty("now").GetInt32()));
        Assert.Contains(grandchildEntry.GetProperty("places").EnumerateArray(), p => p.GetString()!.Contains("Glasshouse 2", StringComparison.Ordinal));
        Assert.Contains(grandchildEntry.GetProperty("recipients").EnumerateArray(), r => string.Equals(r.GetString(), "Meadowbrook Garden Centre", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Own_saved_seed_descendants_are_covered_by_both_holds_and_trace_forward()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = Json(await PostForTextAsync(nursery.Owner, "/api/plants", new { commonName = "Tomato", botanicalName = "Solanum lycopersicum", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        var supplier = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Seed Co", passportRegistrationNumber = "55443" })).GetProperty("id").GetGuid();

        var parent = await StartBatchAsync(nursery.Owner, plant, 20, "BoughtIn", 40, supplier: supplier,
            seedPassport: new { receivedOn = DateOnly.FromDateTime(DateTime.Today.AddDays(-40)), partA = "Solanum lycopersicum", partB = "55443", partC = "SAVED-PARENT-1", partD = "GB" });
        var (parentId, parentTray) = (parent.GetProperty("batchId").GetGuid(), parent.GetProperty("containerId").GetGuid());

        var savedStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.NewGuid(),
            description = "Saved tomato seed",
            plantId = plant,
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
            ownSavedSeed = true,
            parentBatchId = parentId,
        })).GetProperty("id").GetGuid();

        var sown = await StartBatchAsync(nursery.Staff, plant, 15, "SeedLot", 5, seedStockId: savedStockId);
        var (childId, childTray) = (sown.GetProperty("batchId").GetGuid(), sown.GetProperty("containerId").GetGuid());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "OwnSite",
            overTenMiles = false,
            sentTo = "South Paddock",
            packages = new[] { new { lines = new[] { new { containerId = childTray, batchId = childId, quantity = 5 } } } },
        }));

        var found = (await FindAsync(nursery.Owner, "SAVED-PARENT-1")).ToHashSet();
        Assert.Contains(parentId, found);
        Assert.Contains(childId, found);

        var parentTrace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{parentId}/trace"), Cancellation);
        var descendant = Assert.Single(parentTrace.GetProperty("descendants").EnumerateArray());
        Assert.Equal(childId, descendant.GetProperty("id").GetGuid());
        Assert.Contains(descendant.GetProperty("recipients").EnumerateArray(), r => string.Equals(r.GetString(), "South Paddock", StringComparison.Ordinal));

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{parentTray}/plant-health",
            new { eventId = Guid.NewGuid(), outcome = "Suspected", findings = "Suspected quarantine pest." }));
        var site = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Croft", kind = "Site" })).GetProperty("id").GetGuid();
        var bench = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Bench 1", kind = "Bench", parentId = site })).GetProperty("id").GetGuid();
        using var moveChild = await PostAsync(nursery.Staff, $"/api/containers/{childTray}/move", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, locationId = bench });
        Assert.Equal(HttpStatusCode.Conflict, moveChild.StatusCode);
        Assert.Equal("PlantHealthHold", Json(await moveChild.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Tracing_finds_batches_by_seed_lot_number_and_supplier_seed_marketing_registration()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Calendula", botanicalName = "Calendula officinalis", xylellaHost = false, protectedVariety = false });
        var seedSupplier = await AddAsync(nursery.Owner, "/api/suppliers", new
        {
            name = "Meadow Seed House",
            otherRegistrations = "APHA Seed Packer 7297",
        });
        var nurserySupplier = await AddAsync(nursery.Owner, "/api/suppliers", new
        {
            name = "Valley Plugs",
            passportRegistrationNumber = "GB-40557",
        });

        var stockId = await AddAsync(nursery.Owner, "/api/seed-stock", new
        {
            id = Guid.NewGuid(),
            description = "Calendula English Marigold",
            plantId = plant,
            supplierId = seedSupplier,
            unit = "Packets",
            initialAmount = 2m,
            sourceReference = "PKT-LOT-9042",
            originCountry = "GB",
        });

        // Sow from the seed stock without repeating sourceReference or supplierId on the batch request.
        var sown = await StartBatchAsync(nursery.Staff, plant, 25, "SeedLot", 12, seedStockId: stockId);
        var sownId = sown.GetProperty("batchId").GetGuid();
        var cutting = await StartBatchAsync(nursery.Staff, plant, 10, "Cuttings", 2, parentBatchId: sownId);
        var cuttingId = cutting.GetProperty("batchId").GetGuid();

        var bought = await StartBatchAsync(nursery.Owner, plant, 15, "BoughtIn", 8, supplier: nurserySupplier);
        var boughtId = bought.GetProperty("batchId").GetGuid();

        var bySeedLot = (await FindAsync(nursery.Owner, "PKT-LOT-9042")).ToHashSet();
        Assert.Contains(sownId, bySeedLot);
        Assert.Contains(cuttingId, bySeedLot);
        Assert.DoesNotContain(boughtId, bySeedLot);

        var byPackerNumber = (await FindAsync(nursery.Owner, "7297")).ToHashSet();
        Assert.Contains(sownId, byPackerNumber);
        Assert.Contains(cuttingId, byPackerNumber);
        Assert.DoesNotContain(boughtId, byPackerNumber);

        var byPassportRegistration = (await FindAsync(nursery.Owner, "40557")).ToHashSet();
        Assert.Contains(boughtId, byPassportRegistration);
        Assert.DoesNotContain(sownId, byPassportRegistration);

        var trace = await TraceAsync(nursery.Owner, sownId);
        Assert.Equal("PKT-LOT-9042", trace.GetProperty("sourceReference").GetString());
        var supplier = trace.GetProperty("supplier");
        Assert.Equal("Meadow Seed House", supplier.GetProperty("name").GetString());
        Assert.Equal("APHA Seed Packer 7297", supplier.GetProperty("otherRegistrations").GetString());
    }
}
