using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Data;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.AssistantTests;

namespace Hortiplanner.Tests;

public sealed class AssistantTieredAccessTests(PostgresFixture database)
{
    private static readonly string[] ExpectedAboutKinds = ["seed-stock", "lifecycle", "batch", "supplier", "purchase", "money", "figures"];

    private sealed record SeededNursery(
        Guid PlantId,
        Guid SupplierId,
        Guid LocationId,
        Guid MotherId,
        Guid PurchaseId,
        Guid SeedStockId,
        Guid BatchId,
        string TrayLabel,
        Guid CustomerId);

    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<SeededNursery> SeedNurseryAsync(HttpClient owner)
    {
        var site = await AddAsync(owner, "/api/locations", new { name = "Meadowbrook Nursery", kind = "Site", parentId = (Guid?)null });
        var house = await AddAsync(owner, "/api/locations", new { name = "House 1", kind = "Greenhouse", parentId = site });
        var plant = await AddAsync(owner, "/api/plants", new { commonName = "Lavender", variety = "Hidcote", botanicalName = "Lavandula angustifolia", xylellaHost = true, protectedVariety = false });
        var pot = await AddAsync(owner, "/api/pot-sizes", new { name = "9cm" });
        using (var priced = await owner.PutAsJsonAsync(Route($"/api/plants/{plant}"), new { commonName = "Lavender", variety = "Hidcote", botanicalName = "Lavandula angustifolia", xylellaHost = true, protectedVariety = false, prices = new[] { new { potSizeId = pot, price = 3.50m } } }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, priced.StatusCode);
        }

        var supplier = await AddAsync(owner, "/api/suppliers", new { name = "Moles Seeds", supplies = "Seed", email = "orders@moles.invalid", phone = "01234567890", address = "1 Seed Way", passportRegistrationNumber = "112233", typicalLeadTimeDays = 3 });
        var mother = await AddAsync(owner, "/api/mother-plants", new { plantId = plant, name = "Hidcote Mother 1", locationId = house, notes = "Stock plant" });
        var day = DateOnly.FromDateTime(DateTime.UtcNow).AddDays(-5);
        var purchase = await AddAsync(owner, "/api/purchases", new { supplierId = supplier, purchasedOn = day, reference = "INV-99881", notes = "Autumn order", lines = new[] { new { description = "Lavender seed", quantity = 2, netCost = 24.00m, vat = 4.80m, kind = "Seed" } } });
        var purchaseDetail = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchase}"), Cancellation);
        var lineId = purchaseDetail.GetProperty("lines").EnumerateArray().First().GetProperty("id").GetGuid();

        var seedStock = await AddAsync(owner, "/api/seed-stock", new { description = "Lavender Hidcote 2g", unit = "Packets", initialAmount = 2m, plantId = plant, supplierId = supplier, locationId = house, sourceReference = "INV-99881", supplierDocumentRef = "INV-99881", originCountry = "GB" });
        using (var linked = await owner.PostAsJsonAsync(Route($"/api/seed-stock/{seedStock}/link-purchase-line"), new { purchaseLineId = lineId }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.OK, linked.StatusCode);
        }

        var started = Json(await PostForTextAsync(owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-2), plantId = plant, seedStockId = seedStock, seedStockUsed = 1m, quantity = 50, source = "SeedLot", originCountry = "GB", containerKind = "Tray", locationId = house }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var containerId = started.GetProperty("containerId").GetGuid();
        var trayLabel = started.GetProperty("labelCode").GetString()!;
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{containerId}/plant-health", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddHours(-2), outcome = "Suspected", findings = "Check foliage" }));

        await NameNurseryAsync(owner);
        var customer = await AddAsync(owner, "/api/customers", new { name = "Hilltop Garden Centre", address = "9 Market Lane", email = "buyer@hilltop.invalid", phone = "07700900111", vatNumber = "" });
        using var inv = await PostAsync(owner, "/api/invoices", new { customerId = customer, notes = "Spring delivery", lines = new[] { new { description = "Lavender 9cm", quantity = 10, unitPrice = 3.50m, vatRate = 0m } } });
        Assert.Equal(HttpStatusCode.Created, inv.StatusCode);

        return new SeededNursery(plant, supplier, house, mother, purchase, seedStock, batchId, trayLabel, customer);
    }

    private static async Task<string> RunToolAsync(HttpClient client, PretendOpenRouter openRouter, string tool, string args = "{}")
    {
        openRouter.Questions.Clear();
        openRouter.Tool = tool;
        openRouter.ToolArguments = args;
        using var res = await client.PostAsJsonAsync(Route("/api/assistant/ask"), new { messages = new[] { new { role = "user", text = $"Check {tool}" } } }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return openRouter.Questions.Last().Body;
    }

    [Fact]
    public async Task Tier_a_tools_return_operational_records_without_financial_customer_or_staff_leakage()
    {
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, shareBusinessData: false);
        var data = await SeedNurseryAsync(nursery.Owner);

        foreach (var (tool, args) in new[]
        {
            ("product_help", """{"query":"plant passport"}"""),
            ("seed_stock", """{"filter":"all"}"""),
            ("seed_stock", $$"""{"seed_stock_id":"{{data.SeedStockId}}"}"""),
            ("lifecycles", $$"""{"kind":"seed-stock","id":"{{data.SeedStockId}}"}"""),
            ("mother_plants", "{}"),
            ("plant_health", """{"scope":"holds"}"""),
            ("suppliers", "{}"),
            ("growing_figures", "{}"),
            ("nursery_status", "{}"),
            ("plant", $$"""{"plant_id":"{{data.PlantId}}"}"""),
            ("tray", $$"""{"label":"{{data.TrayLabel}}"}"""),
            ("place", $$"""{"place_id":"{{data.LocationId}}"}"""),
        })
        {
            var body = await RunToolAsync(nursery.Owner, openRouter, tool, args);
            if (string.Equals(tool, "seed_stock", StringComparison.Ordinal) && args.Contains("\"filter\"", StringComparison.Ordinal))
            {
                var listResult = ToolResult(body);
                Assert.Contains("\"initialAmount\":", listResult, StringComparison.Ordinal);
                Assert.Contains("\"usedAmount\":", listResult, StringComparison.Ordinal);
            }

            Assert.DoesNotContain("INV-99881", body, StringComparison.Ordinal);
            Assert.DoesNotContain("orders@moles.invalid", body, StringComparison.Ordinal);
            Assert.DoesNotContain("01234567890", body, StringComparison.Ordinal);
            Assert.DoesNotContain("24.00", body, StringComparison.Ordinal);
            Assert.DoesNotContain("Hilltop", body, StringComparison.Ordinal);
            Assert.DoesNotContain("Alex Moss", body, StringComparison.Ordinal);
            Assert.DoesNotContain("Sam Fielding", body, StringComparison.Ordinal);
        }
    }

    [Fact]
    public async Task Tier_b_requires_owner_opt_in_and_strictly_exposes_financial_tools_only_when_enabled()
    {
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, shareBusinessData: false);
        var data = await SeedNurseryAsync(nursery.Owner);

        var defaultStatus = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/assistant/status"), Cancellation);
        Assert.False(defaultStatus.GetProperty("canAskBusinessData").GetBoolean());

        var refusedBody = await RunToolAsync(nursery.Owner, openRouter, "money_summary", "{}");
        var defaultToolNames = JsonNode.Parse(refusedBody)!["tools"]!.AsArray().Select(t => t!["function"]!["name"]!.GetValue<string>()).ToList();
        Assert.DoesNotContain("money_summary", defaultToolNames, StringComparer.Ordinal);
        Assert.DoesNotContain("purchases", defaultToolNames, StringComparer.Ordinal);
        Assert.DoesNotContain("invoices_summary", defaultToolNames, StringComparer.Ordinal);
        Assert.DoesNotContain("costing_figures", defaultToolNames, StringComparer.Ordinal);
        Assert.Contains("isn't available here", ProblemText(refusedBody), StringComparison.Ordinal);

        await SetUpAsync(nursery, openRouter, shareBusinessData: true);
        var optedInStatus = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/assistant/status"), Cancellation);
        Assert.True(optedInStatus.GetProperty("canAskBusinessData").GetBoolean());

        var moneyBody = await RunToolAsync(nursery.Owner, openRouter, "money_summary", """{"period":"12m","vat_mode":"ex"}""");
        Assert.Contains("\"netPosition\":", ToolResult(moneyBody), StringComparison.Ordinal);
        var summary = JsonNode.Parse(ToolResult(moneyBody))!;
        Assert.Equal(28.80m, summary["owedToSuppliers"]!.GetValue<decimal>());
        Assert.Equal(24m, summary["totalSpending"]!.GetValue<decimal>());
        var purchaseBody = await RunToolAsync(nursery.Owner, openRouter, "purchases", $$"""{"purchase_id":"{{data.PurchaseId}}"}""");
        Assert.Contains("INV-99881", ToolResult(purchaseBody), StringComparison.Ordinal);
        var invoiceBody = await RunToolAsync(nursery.Owner, openRouter, "invoices_summary", "{}");
        Assert.Contains("Hilltop Garden Centre", ToolResult(invoiceBody), StringComparison.Ordinal);
        Assert.DoesNotContain("buyer@hilltop.invalid", invoiceBody, StringComparison.Ordinal);
        Assert.DoesNotContain("07700900111", invoiceBody, StringComparison.Ordinal);
        Assert.DoesNotContain("9 Market Lane", invoiceBody, StringComparison.Ordinal);
        Assert.DoesNotContain("Alex Moss", invoiceBody, StringComparison.Ordinal);
        var costingBody = await RunToolAsync(nursery.Owner, openRouter, "costing_figures", "{}");
        Assert.Contains("\"totals\":", ToolResult(costingBody), StringComparison.Ordinal);
        var issuedBody = await RunToolAsync(nursery.Owner, openRouter, "plant_health", """{"scope":"issued"}""");
        Assert.Contains("issuedPassports", ToolResult(issuedBody), StringComparison.Ordinal);
    }

    [Fact]
    public async Task Staff_and_owner_at_bench_pin_session_never_get_business_data_even_when_opted_in()
    {
        var openRouter = new PretendOpenRouter();
        await using var app = await CreateAppAsync(database, outsideWorld: openRouter);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var staffId = await AddAsync(owner, "/api/staff", new { name = "Alex Moss", pin = "4821" });
        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(owner, "/api/assistant/settings", new { key = Key, model = "test/model", forStaff = true, shareBusinessData = true }));
        var data = await SeedNurseryAsync(owner);

        using var staffBench = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(staffBench, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staffBench, "/api/bench/stations", new { name = "Bench 1" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staffBench, "/api/bench/sign-in", new { userId = staffId, pin = "4821" }));

        var ownerId = (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{ownerId}/pin", new { pin = "9876" }));
        using var ownerAtBench = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(ownerAtBench, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(ownerAtBench, "/api/bench/stations", new { name = "Bench 2" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(ownerAtBench, "/api/bench/sign-in", new { userId = ownerId, pin = "9876" }));

        foreach (var nonOwner in new[] { staffBench, ownerAtBench })
        {
            var status = await nonOwner.GetFromJsonAsync<JsonElement>(Route("/api/assistant/status"), Cancellation);
            Assert.False(status.GetProperty("canAskBusinessData").GetBoolean());
            var moneyReply = await RunToolAsync(nonOwner, openRouter, "money_summary", "{}");
            Assert.Contains("isn't available here", ProblemText(moneyReply), StringComparison.Ordinal);
            Assert.DoesNotContain("\"purchases\"", moneyReply, StringComparison.Ordinal);
            using var aboutMoney = await nonOwner.PostAsJsonAsync(Route("/api/assistant/ask"), new { messages = new[] { new { role = "user", text = "Profit?" } }, about = new { topic = "money", purchaseId = data.PurchaseId } }, Cancellation);
            Assert.Equal(HttpStatusCode.OK, aboutMoney.StatusCode);
            Assert.DoesNotContain("24.00", openRouter.Questions[^1].Body, StringComparison.Ordinal);
        }
    }

    [Fact]
    public async Task Contextual_ask_about_preloads_records_and_saves_about_kind()
    {
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, shareBusinessData: true);
        var data = await SeedNurseryAsync(nursery.Owner);

        foreach (var about in new object[]
        {
            new { seedStockId = data.SeedStockId },
            new { lifecycleKind = "seed-stock", lifecycleId = data.SeedStockId },
            new { batchId = data.BatchId },
            new { supplierId = data.SupplierId },
            new { purchaseId = data.PurchaseId },
            new { topic = "money" },
            new { topic = "figures" },
        })
        {
            openRouter.Questions.Clear();
            using var res = await nursery.Owner.PostAsJsonAsync(Route("/api/assistant/ask"), new { messages = new[] { new { role = "user", text = "Summarise this" } }, about }, Cancellation);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
            Assert.True(JsonNode.Parse(openRouter.Questions[0].Body)!["messages"]!.AsArray().Count >= 3);
        }

        var convs = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/assistant/conversations"), Cancellation);
        var kinds = convs.EnumerateArray().Select(item => item.GetProperty("aboutKind").GetString()).ToHashSet(StringComparer.Ordinal);
        Assert.All(ExpectedAboutKinds, expected => Assert.Contains(expected, kinds));
    }

    [Fact]
    public async Task Growing_figures_tool_reports_count_adjustments_by_supplier_place_and_season()
    {
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, shareBusinessData: false);
        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook Nursery", kind = "Site", parentId = (Guid?)null });
        var house = await AddAsync(nursery.Owner, "/api/locations", new { name = "Glasshouse 1", kind = "Greenhouse", parentId = site });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Thyme", variety = "Common", botanicalName = "Thymus vulgaris", xylellaHost = false, protectedVariety = false });
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Chiltern Seeds", supplies = "Seed" });
        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-2), plantId = plant, supplierId = supplier, quantity = 100, source = "SeedLot", originCountry = "GB", containerKind = "Tray", locationId = house }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var containerId = started.GetProperty("containerId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{containerId}/count", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-1), batchId, counted = 10, rough = false }));

        var body = await RunToolAsync(nursery.Owner, openRouter, "growing_figures", "{}");
        var result = JsonNode.Parse(ToolResult(body))!;
        Assert.Equal(-90, result["bySupplier"]!.AsArray().Single()!["adjusted"]!.GetValue<int>());
        Assert.Equal(-90, result["byPlace"]!.AsArray().Single()!["adjusted"]!.GetValue<int>());
        Assert.Equal(-90, result["bySeason"]!.AsArray().Single()!["adjusted"]!.GetValue<int>());
    }

    [Fact]
    public async Task Seed_stock_and_lifecycles_tools_mark_set_aside_lots_and_exclude_them_from_gaps()
    {
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, shareBusinessData: true);
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Ask Seeds", supplies = "Seeds" });
        var p1 = await AddAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow),
            reference = "ASK-SA",
            lines = new object[] { new { description = "Set Aside Dill", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" } },
        });
        var line = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{p1}"), Cancellation)).GetProperty("lines").EnumerateArray().Single();
        var stockId = line.GetProperty("seedStockId").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{p1}/lines/{line.GetProperty("id").GetGuid()}/not-for-nursery", new { notForNursery = true }));

        var stockReply = JsonNode.Parse(ToolResult(await RunToolAsync(nursery.Owner, openRouter, "seed_stock", "{\"filter\":\"finished\"}")))!;
        var stockRow = Assert.Single(stockReply["items"]!.AsArray());
        Assert.True(stockRow!["setAside"]!.GetValue<bool>());

        var gapReply = JsonNode.Parse(ToolResult(await RunToolAsync(nursery.Owner, openRouter, "lifecycles", "{\"gaps_only\":true,\"include_finished\":true}")))!;
        Assert.DoesNotContain(gapReply["lifecycles"]!.AsArray(), item => string.Equals(item?["id"]?.GetValue<string>(), stockId.ToString(), StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task Assistant_tools_do_not_invent_start_dates_or_age_for_existing_stock_with_unknown_start()
    {
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, shareBusinessData: true);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Rosemary", botanicalName = "Salvia rosmarinus" });

        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 10,
            source = "Cuttings",
            originCountry = "GB",
            containerKind = "PotGroup",
            startingStage = "Ready",
            startDateUnknown = true,
        }));
        var label = started.GetProperty("labelCode").GetString()!;

        var stockReply = JsonNode.Parse(ToolResult(await RunToolAsync(nursery.Owner, openRouter, "stock", "{}")))!;
        Assert.Null(Assert.Single(stockReply["rows"]!.AsArray())!["daysAtStage"]);

        var trayReply = JsonNode.Parse(ToolResult(await RunToolAsync(nursery.Owner, openRouter, "tray", $"{{\"label\":\"{label}\"}}")))!;
        Assert.Null(Assert.Single(trayReply["holds"]!.AsArray())!["since"]);
        var historyItem = Assert.Single(trayReply["history"]!.AsArray())!;
        Assert.Equal("RecordedAlreadyGrowing", historyItem["what"]!.GetValue<string>());
        Assert.Null(historyItem["when"]);
        Assert.True(historyItem["startDateUnknown"]!.GetValue<bool>());

        var figuresReply = JsonNode.Parse(ToolResult(await RunToolAsync(nursery.Owner, openRouter, "growing_figures", "{}")))!;
        Assert.Empty(figuresReply["bySeason"]!.AsArray());

        var lifeReply = JsonNode.Parse(ToolResult(await RunToolAsync(nursery.Owner, openRouter, "lifecycles", "{}")))!;
        Assert.Null(Assert.Single(lifeReply["lifecycles"]!.AsArray())!["startedAt"]);
    }

    private static (string Tool, string Args)[] AllToolsFor(SeededNursery data, Guid voidedPurchaseId) =>
    [
        ("product_help", """{"query":"plant passport"}"""),
        ("places", "{}"),
        ("find_plants", """{"query":"Lavender"}"""),
        ("plant", $$"""{"plant_id":"{{data.PlantId}}"}"""),
        ("stock", "{}"),
        ("tray", $$"""{"label":"{{data.TrayLabel}}"}"""),
        ("place", $$"""{"place_id":"{{data.LocationId}}"}"""),
        ("seed_stock", """{"filter":"all"}"""),
        ("seed_stock", $$"""{"seed_stock_id":"{{data.SeedStockId}}"}"""),
        ("lifecycles", "{}"),
        ("lifecycles", $$"""{"kind":"seed-stock","id":"{{data.SeedStockId}}"}"""),
        ("mother_plants", "{}"),
        ("plant_health", """{"scope":"overview"}"""),
        ("plant_health", """{"scope":"holds"}"""),
        ("plant_health", """{"scope":"examinations"}"""),
        ("plant_health", """{"scope":"received"}"""),
        ("plant_health", """{"scope":"issued"}"""),
        ("plant_health", """{"scope":"consignments"}"""),
        ("suppliers", "{}"),
        ("growing_figures", "{}"),
        ("nursery_status", "{}"),
        ("losses", """{"days":30}"""),
        ("treatments", """{"days":30}"""),
        ("climate", """{"days":7}"""),
        ("needs_a_look", "{}"),
        ("jobs", "{}"),
        ("my_earlier_conversations", """{"query":"lavender"}"""),
        ("money_summary", """{"period":"12m"}"""),
        ("purchases", """{"include_voided":true}"""),
        ("purchases", $$"""{"purchase_id":"{{voidedPurchaseId}}"}"""),
        ("invoices_summary", "{}"),
        ("costing_figures", "{}"),
    ];

    [Fact]
    public async Task Every_assistant_tool_omits_staff_names_including_voided_purchases()
    {
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, shareBusinessData: true);
        var data = await SeedNurseryAsync(nursery.Owner);

        // Create and void a second purchase as the owner ("Sam Fielding"), and record staff work ("Alex Moss").
        var voidable = await AddAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = data.SupplierId,
            purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow).AddDays(-1),
            reference = "VOID-CHECK",
            lines = new[] { new { description = "Compost", quantity = 1, netCost = 10.00m, vat = 2.00m, kind = "Sundries" } },
        });
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{voidable}/void", new { reason = "Duplicate entry" }));
        await AddAsync(nursery.Owner, "/api/jobs", new { title = "Check benches", everyDays = 7, firstDue = DateOnly.FromDateTime(DateTime.UtcNow) });

        var containerId = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{data.TrayLabel}"), Cancellation)).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{containerId}/losses", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = data.BatchId, quantity = 2, reason = "Pest" }));

        foreach (var (tool, args) in AllToolsFor(data, voidable))
        {
            var body = await RunToolAsync(nursery.Owner, openRouter, tool, args);
            Assert.DoesNotContain("Sam Fielding", body, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("Alex Moss", body, StringComparison.OrdinalIgnoreCase);
        }
    }

    [Fact]
    public async Task Seed_stock_list_summaries_include_initial_and_used_amounts_for_owner_and_staff()
    {
        var openRouter = new PretendOpenRouter();
        await using var app = await CreateAppAsync(database, outsideWorld: openRouter);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var staffId = await AddAsync(owner, "/api/staff", new { name = "Alex Moss", pin = "4821" });
        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(owner, "/api/assistant/settings", new { key = Key, model = "test/model", forStaff = true, shareBusinessData = false }));

        var data = await SeedNurseryAsync(owner);
        var finishedId = await AddAsync(owner, "/api/seed-stock", new { description = "Finished Basil", unit = "Packets", initialAmount = 3m, plantId = data.PlantId, supplierId = data.SupplierId, originCountry = "GB" });
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-1), plantId = data.PlantId, seedStockId = finishedId, seedStockUsed = 3m, quantity = 40, source = "SeedLot", originCountry = "GB", containerKind = "Tray", locationId = data.LocationId }));

        using var staffBench = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await SignInAsync(staffBench, ownerKey));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staffBench, "/api/bench/stations", new { name = "Bench 1" }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(staffBench, "/api/bench/sign-in", new { userId = staffId, pin = "4821" }));

        static void AssertSeedQuantities(string toolResult, Guid activeId, Guid closedId, bool expectBusinessData)
        {
            var items = JsonNode.Parse(toolResult)!["items"]!.AsArray();
            var active = items.Single(row => string.Equals(row!["id"]!.GetValue<string>(), activeId.ToString(), StringComparison.OrdinalIgnoreCase))!;
            Assert.Equal(2m, active["initialAmount"]!.GetValue<decimal>());
            Assert.Equal(1m, active["usedAmount"]!.GetValue<decimal>());
            Assert.Equal(1m, active["remainingAmount"]!.GetValue<decimal>());
            Assert.Equal(expectBusinessData, active["purchaseId"] is not null);
            Assert.Equal(expectBusinessData, active["purchaseLineQuantity"] is not null);

            var closed = items.Single(row => string.Equals(row!["id"]!.GetValue<string>(), closedId.ToString(), StringComparison.OrdinalIgnoreCase))!;
            Assert.Equal(3m, closed["initialAmount"]!.GetValue<decimal>());
            Assert.Equal(3m, closed["usedAmount"]!.GetValue<decimal>());
            Assert.Equal(0m, closed["remainingAmount"]!.GetValue<decimal>());
        }

        AssertSeedQuantities(ToolResult(await RunToolAsync(owner, openRouter, "seed_stock", """{"filter":"all"}""")), data.SeedStockId, finishedId, expectBusinessData: false);
        AssertSeedQuantities(ToolResult(await RunToolAsync(staffBench, openRouter, "seed_stock", """{"filter":"all"}""")), data.SeedStockId, finishedId, expectBusinessData: false);

        Assert.Equal(HttpStatusCode.NoContent, await PutStatusAsync(owner, "/api/assistant/settings", new { key = Key, model = "test/model", forStaff = true, shareBusinessData = true }));
        AssertSeedQuantities(ToolResult(await RunToolAsync(owner, openRouter, "seed_stock", """{"filter":"all"}""")), data.SeedStockId, finishedId, expectBusinessData: true);
        AssertSeedQuantities(ToolResult(await RunToolAsync(staffBench, openRouter, "seed_stock", """{"filter":"all"}""")), data.SeedStockId, finishedId, expectBusinessData: false);
    }

    private static string ToolResult(string body) =>
        JsonNode.Parse(body)!["messages"]!.AsArray().Last(m => string.Equals(m?["role"]?.GetValue<string>(), "tool", StringComparison.Ordinal))!["content"]!.GetValue<string>();

    private static string ProblemText(string body) =>
        JsonNode.Parse(ToolResult(body))!["problem"]!.GetValue<string>();

    private static async Task<HttpStatusCode> PutStatusAsync(HttpClient client, string path, object body)
    {
        using var response = await client.PutAsJsonAsync(Route(path), body, Cancellation);
        return response.StatusCode;
    }
}
