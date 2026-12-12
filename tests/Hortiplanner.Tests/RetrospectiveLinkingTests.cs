using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Buying;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Retrospective linking of already-sown/germinated batches and manual seed stock to purchases/stock,
/// plus opt-in AI invoice reading parsing and configuration gating.
/// </summary>
public sealed class RetrospectiveLinkingTests(PostgresFixture database)
{
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    private static readonly byte[] MinimalPng = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];

    private static async Task<Guid> AddSupplierAsync(HttpClient owner, string name = "Oakridge Seeds") =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name, supplies = "Seeds" })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddPlantAsync(HttpClient owner, string commonName, string? variety = null) =>
        Json(await PostForTextAsync(owner, "/api/plants", new { commonName, variety, vatBand = "Standard" })).GetProperty("id").GetGuid();

    private static async Task<(Guid BatchId, Guid ContainerId)> StartBatchAsync(
        HttpClient client,
        Guid plantId,
        string source = "SeedLot",
        Guid? supplierId = null,
        Guid? seedStockId = null,
        decimal? seedStockUsed = null)
    {
        var started = Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddHours(-2),
            plantId,
            source,
            supplierId,
            seedStockId,
            seedStockUsed,
            originCountry = "GB",
            quantity = 40,
            containerKind = "Tray",
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    private static JsonObject SampleAiInvoiceReply()
    {
        var toolArgs = new JsonObject
        {
            ["supplierName"] = "Oakridge Seeds Ltd",
            ["reference"] = "INV-4421",
            ["date"] = "2026-11-12",
            ["printedSubtotal"] = 28.00m,
            ["printedVat"] = 4.60m,
            ["printedTotal"] = 32.60m,
            ["lines"] = new JsonArray(
                new JsonObject { ["description"] = "Cosmos Sonata Pink 100 seeds", ["quantity"] = 2, ["unitPrice"] = 10.00m, ["lineNet"] = 20.00m, ["lineVat"] = 4.00m, ["vatCode"] = "20%" },
                new JsonObject { ["description"] = "Tomato Gardener's Delight 50 seeds", ["quantity"] = 1, ["unitPrice"] = 5.00m, ["lineNet"] = 5.00m, ["lineVat"] = 0.00m, ["vatCode"] = "0%" },
                new JsonObject { ["description"] = "Royal Mail Tracked Delivery", ["quantity"] = 1, ["lineNet"] = 3.00m, ["lineVat"] = 0.60m, ["vatCode"] = "20%", ["isCarriage"] = true }),
        };

        return new JsonObject
        {
            ["choices"] = new JsonArray(new JsonObject
            {
                ["message"] = new JsonObject
                {
                    ["tool_calls"] = new JsonArray(new JsonObject
                    {
                        ["function"] = new JsonObject { ["name"] = "read_invoice", ["arguments"] = toolArgs.ToJsonString() },
                    }),
                },
            }),
        };
    }

    [Fact]
    public void Ai_invoice_tool_reply_parses_and_reconciles_to_the_penny()
    {
        var reading = AiInvoiceReader.ParseReply(SampleAiInvoiceReply(), "");
        Assert.NotNull(reading);
        Assert.Equal("Oakridge Seeds Ltd", reading.SupplierName);
        Assert.Equal("INV-4421", reading.Reference);
        Assert.Equal(new DateOnly(2026, 11, 12), reading.Date);
        Assert.Equal(3, reading.Lines.Count);
        Assert.True(reading.Lines[2].IsCarriage);

        var draft = InvoiceReconciler.Reconcile(reading, new VatPercentages(20m, 5m), "Ai");
        Assert.Equal("Ai", draft.Source);
        Assert.Equal(28.00m, draft.Totals.Net);
        Assert.Equal(4.60m, draft.Totals.Vat);
        Assert.Equal(32.60m, draft.Totals.Total);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public async Task Ai_invoice_read_is_refused_when_no_upstream_llm_is_configured()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        using var aiReq = new HttpRequestMessage(HttpMethod.Post, Route("/api/purchases/read-invoice?engine=ai"))
        {
            Content = new ByteArrayContent(MinimalPng),
        };
        using var aiRes = await nursery.Owner.SendAsync(aiReq, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, aiRes.StatusCode);
        Assert.Equal(AiInvoiceReader.NotSetUpReason, Json(await aiRes.Content.ReadAsStringAsync(Cancellation)).GetProperty("reason").GetString());

        using var badReq = new HttpRequestMessage(HttpMethod.Post, Route("/api/purchases/read-invoice?engine=unknown"))
        {
            Content = new ByteArrayContent(MinimalPng),
        };
        using var badRes = await nursery.Owner.SendAsync(badReq, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, badRes.StatusCode);
    }

    [Fact]
    public void Ai_invoice_request_adapts_output_tokens_reasoning_and_temperature_to_model_limits()
    {
        var reasoningModel = OpenRouter.ModelChoice.From(JsonNode.Parse("""
            {
              "id": "openai/gpt-5-mini",
              "name": "GPT-5 Mini",
              "architecture": { "input_modalities": ["text", "image"] },
              "pricing": { "prompt": "0.00000025", "completion": "0.000002" },
              "context_length": 400000,
              "top_provider": { "max_completion_tokens": 128000 },
              "supported_parameters": ["max_tokens", "reasoning", "reasoning_effort", "tools", "tool_choice"]
            }
            """));
        Assert.NotNull(reasoningModel);
        Assert.True(reasoningModel.SupportsReasoning);
        Assert.False(reasoningModel.SupportsTemperature);
        Assert.Equal(24_000, AiInvoiceReader.OutputTokenLimit(reasoningModel));

        var reasoningRequest = AiInvoiceReader.BuildTextRequest("Sample invoice", reasoningModel.Id, reasoningModel);
        Assert.Equal(24_000, reasoningRequest["max_tokens"]!.GetValue<int>());
        Assert.Null(reasoningRequest["temperature"]);
        Assert.Equal("low", reasoningRequest["reasoning"]?["effort"]?.GetValue<string>());
        Assert.True(reasoningRequest["reasoning"]?["exclude"]?.GetValue<bool>());

        var cappedModel = OpenRouter.ModelChoice.From(JsonNode.Parse("""
            {
              "id": "example/small-model",
              "name": "Small Model",
              "architecture": { "input_modalities": ["text"] },
              "pricing": { "prompt": "0.000001", "completion": "0.000002" },
              "context_length": 32000,
              "top_provider": { "max_completion_tokens": 8192 },
              "supported_parameters": ["max_tokens", "temperature", "tools", "tool_choice"]
            }
            """));
        Assert.NotNull(cappedModel);
        Assert.False(cappedModel.SupportsReasoning);
        Assert.True(cappedModel.SupportsTemperature);
        Assert.Equal(8_192, AiInvoiceReader.OutputTokenLimit(cappedModel));

        var cappedRequest = AiInvoiceReader.BuildTextRequest("Sample invoice", cappedModel.Id, cappedModel);
        Assert.Equal(8_192, cappedRequest["max_tokens"]!.GetValue<int>());
        Assert.Equal(0, cappedRequest["temperature"]!.GetValue<int>());
        Assert.Null(cappedRequest["reasoning"]);
    }

    [Fact]
    public void Ai_invoice_merge_readings_combines_chunked_pages_and_keeps_header_and_final_totals()
    {
        var page1 = new InvoiceReading(
            "INV-900",
            new DateOnly(2026, 10, 25),
            "Yorkshire Seeds",
            [new ReadLine("Clary Sage Seeds", 1, 2.98m, 2.98m)],
            new PrintedTotals(),
            [],
            true);
        var page2 = new InvoiceReading(
            null,
            null,
            null,
            [new ReadLine("Dwarf Scarlet Sage Seeds", 1, 1.59m, 1.59m)],
            new PrintedTotals { Net = 4.57m, Vat = 0m, Total = 4.57m, Discount = new InvoiceDiscount(1.00m, null) },
            [new InvoiceDiscount(1.00m, null)],
            true);

        var merged = AiInvoiceReader.MergeReadings([page1, page2], "page 1\npage 2");
        Assert.NotNull(merged);
        Assert.Equal("Yorkshire Seeds", merged.SupplierName);
        Assert.Equal("INV-900", merged.Reference);
        Assert.Equal(new DateOnly(2026, 10, 25), merged.Date);
        Assert.Equal(2, merged.Lines.Count);
        Assert.Equal(4.57m, merged.Totals.Total);
        Assert.Equal(1.00m, merged.Totals.Discount?.Amount);
        Assert.Single(merged.Discounts);
    }

    [Fact]
    public async Task Ai_invoice_read_splits_multi_page_digital_pdf_when_single_pass_truncates()
    {
        var chatCalls = 0;
        using var handler = new StubOpenRouterHandler(request => RespondForChunkedTest(request, () => ++chatCalls));

        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: handler);
        using var saved = await nursery.Owner.PutAsJsonAsync(Route("/api/assistant/settings"), new
        {
            key = "sk-or-test-chunking-key",
            model = "test/model",
            forStaff = false,
        }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, saved.StatusCode);

        var pdf = await InvoiceFixtures.PdfAsync("two-pages");
        using var req = new HttpRequestMessage(HttpMethod.Post, Route("/api/purchases/read-invoice?engine=ai"))
        {
            Content = new ByteArrayContent(pdf),
        };
        using var res = await nursery.Owner.SendAsync(req, Cancellation);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);

        var draft = Json(await res.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("Ai", draft.GetProperty("source").GetString());
        Assert.Equal("MP-5521", draft.GetProperty("reference").GetString());
        Assert.Equal(2, draft.GetProperty("lines").GetArrayLength());
        Assert.Equal(24.00m, draft.GetProperty("totals").GetProperty("total").GetDecimal());
        Assert.Equal(3, chatCalls);
    }

    private static HttpResponseMessage RespondForChunkedTest(HttpRequestMessage request, Func<int> nextCall)
    {
        if (request.Method == HttpMethod.Get && request.RequestUri!.AbsolutePath.EndsWith("/models", StringComparison.Ordinal))
        {
            return JsonResponse("""
                {
                  "data": [
                    {
                      "id": "test/model",
                      "name": "Chunk Test Model",
                      "architecture": { "input_modalities": ["text", "image"] },
                      "pricing": { "prompt": "0.000001", "completion": "0.000002" },
                      "context_length": 128000,
                      "top_provider": { "max_completion_tokens": 32768 },
                      "supported_parameters": ["max_tokens", "reasoning", "tools", "tool_choice"]
                    },
                    {
                      "id": "test/reasoning",
                      "name": "Test reasoning",
                      "architecture": { "input_modalities": ["text", "image"] },
                      "pricing": { "prompt": "0.000002", "completion": "0.000004" },
                      "context_length": 100000,
                      "top_provider": { "max_completion_tokens": 8192 },
                      "supported_parameters": ["tools", "reasoning"]
                    }
                  ]
                }
                """);
        }

        if (request.Method == HttpMethod.Get && request.RequestUri!.AbsolutePath.EndsWith("/key", StringComparison.Ordinal))
        {
            return JsonResponse("""{"data":{"usage":0,"limit":10}}""");
        }

        var call = nextCall();
        if (call == 1)
        {
            return JsonResponse("""{"choices":[{"finish_reason":"length","message":{"content":""}}],"usage":{"completion_tokens":24000,"cost":0.01}}""");
        }

        if (call == 2)
        {
            return JsonResponse(WrapToolReply(new JsonObject
            {
                ["supplierName"] = "Moorland Plugs Ltd",
                ["reference"] = "MP-5521",
                ["date"] = "2026-10-12",
                ["lines"] = new JsonArray(
                    new JsonObject { ["description"] = "Geranium 'Rozanne' 1L pot, tray 1", ["quantity"] = 1, ["lineNet"] = 10.00m, ["vatCode"] = "S" }),
            }, 0.005));
        }

        return JsonResponse(WrapToolReply(new JsonObject
        {
            ["printedSubtotal"] = 20.00m,
            ["printedVat"] = 4.00m,
            ["printedTotal"] = 24.00m,
            ["lines"] = new JsonArray(
                new JsonObject { ["description"] = "Geranium 'Rozanne' 1L pot, tray 2", ["quantity"] = 1, ["lineNet"] = 10.00m, ["vatCode"] = "S" }),
        }, 0.005));
    }

    private static string WrapToolReply(JsonObject toolArgs, double cost) =>
        new JsonObject
        {
            ["choices"] = new JsonArray(new JsonObject
            {
                ["finish_reason"] = "tool_calls",
                ["message"] = new JsonObject
                {
                    ["tool_calls"] = new JsonArray(new JsonObject
                    {
                        ["function"] = new JsonObject { ["name"] = "read_invoice", ["arguments"] = toolArgs.ToJsonString() },
                    }),
                },
            }),
            ["usage"] = new JsonObject { ["cost"] = cost },
        }.ToJsonString();

    private static HttpResponseMessage JsonResponse(string json) =>
        new(HttpStatusCode.OK) { Content = new StringContent(json, Encoding.UTF8, "application/json") };

    private sealed class StubOpenRouterHandler(Func<HttpRequestMessage, HttpResponseMessage> respond) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
            Task.FromResult(respond(request));
    }

    [Fact]
    public async Task Already_germinated_batch_can_be_linked_to_seed_stock_updating_balance_details_and_costing()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Meadow Seeds");
        var tomato = await AddPlantAsync(nursery.Owner, "Tomato", "Sungold");
        var cosmos = await AddPlantAsync(nursery.Owner, "Cosmos", "Purity");

        var (batchId, containerId) = await StartBatchAsync(nursery.Owner, tomato);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{containerId}/germinated", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow,
            batchId,
            quantity = 34,
        }));

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today.AddDays(-5),
            reference = "MS-77",
            lines = new object[] { new { description = "Tomato Sungold 50 seeds Lot SG-22 Sow by Dec 2028", quantity = 2, netCost = 10.00m, vat = 0.00m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var stockId = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={purchaseId}"), Cancellation)).EnumerateArray()).GetProperty("id").GetGuid();
        var cosmosStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Cosmos Purity packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId = cosmos,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        using var mismatch = await nursery.Owner.PostAsJsonAsync(Route($"/api/batches/{batchId}/link-source"), new { seedStockId = cosmosStockId, seedStockUsed = 0.5m }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, mismatch.StatusCode);
        Assert.Equal("PlantMismatch", Json(await mismatch.Content.ReadAsStringAsync(Cancellation)).GetProperty("reason").GetString());

        using var linked = await nursery.Owner.PostAsJsonAsync(Route($"/api/batches/{batchId}/link-source"), new { seedStockId = stockId, seedStockUsed = 1m, fillMissingDetails = true }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, linked.StatusCode);

        await AssertSeedLinkOutcomeAsync(nursery.Owner, batchId, stockId, supplier);
    }

    private static async Task AssertSeedLinkOutcomeAsync(HttpClient owner, Guid batchId, Guid stockId, Guid supplier)
    {
        var batchDetails = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}"), Cancellation);
        Assert.Equal(stockId, batchDetails.GetProperty("seedStockId").GetGuid());
        Assert.Equal(1m, batchDetails.GetProperty("seedStockUsed").GetDecimal());
        Assert.Equal(supplier, batchDetails.GetProperty("supplierId").GetGuid());
        Assert.Equal("SG-22", batchDetails.GetProperty("sourceReference").GetString());
        Assert.Equal("2028-12-31", batchDetails.GetProperty("sowBy").GetString());

        var stockDetail = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{stockId}"), Cancellation);
        Assert.Equal(1m, stockDetail.GetProperty("item").GetProperty("remainingAmount").GetDecimal());
        Assert.Equal(1, stockDetail.GetProperty("item").GetProperty("batchCount").GetInt32());

        var costing = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/costing"), Cancellation);
        Assert.Equal(stockId, costing.GetProperty("seedStockId").GetGuid());
        Assert.Equal(5.00m, costing.GetProperty("material").GetProperty("cost").GetProperty("beforeVat").GetDecimal());

        using var again = await owner.PostAsJsonAsync(Route($"/api/batches/{batchId}/link-source"), new { seedStockId = stockId, seedStockUsed = 0.5m }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, again.StatusCode);

        var trace = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/trace"), Cancellation);
        Assert.Contains(trace.GetProperty("corrections").EnumerateArray(), entry => entry.ToString().Contains("Seed stock", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Bought_in_batch_can_link_to_purchase_line_for_owner_only()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Wessex Plugs");
        var lavender = await AddPlantAsync(nursery.Owner, "Lavender", "Hidcote");
        var (batchId, _) = await StartBatchAsync(nursery.Owner, lavender, source: "BoughtIn", supplierId: supplier);

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today.AddDays(-2),
            reference = "WP-901",
            lines = new object[] { new { description = "Lavender Hidcote 84 plug tray", quantity = 1, netCost = 24.00m, vat = 4.80m, kind = "Plants" } },
        })).GetProperty("id").GetGuid();

        var purchase = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation);
        var lineId = purchase.GetProperty("lines")[0].GetProperty("id").GetGuid();

        // Staff cannot retrospectively link purchase lines (owner-only buying data).
        using var staffRes = await nursery.Staff.PostAsJsonAsync(Route($"/api/batches/{batchId}/link-source"), new { purchaseLineId = lineId }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, staffRes.StatusCode);

        // Linking a purchase from a different supplier refuses unless replaceSupplier is explicitly opted in.
        var otherSupplier = await AddSupplierAsync(nursery.Owner, "Other Nursery");
        var otherPurchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = otherSupplier,
            purchasedOn = Today.AddDays(-2),
            reference = "ON-1",
            lines = new object[] { new { description = "Lavender plugs", quantity = 1, netCost = 12.00m, vat = 2.40m, kind = "Plants" } },
        })).GetProperty("id").GetGuid();
        var otherLineId = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{otherPurchaseId}"), Cancellation)).GetProperty("lines")[0].GetProperty("id").GetGuid();
        using var mismatchSupplier = await nursery.Owner.PostAsJsonAsync(Route($"/api/batches/{batchId}/link-source"), new { purchaseLineId = otherLineId, fillMissingDetails = true }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, mismatchSupplier.StatusCode);
        Assert.Equal("SupplierMismatch", Json(await mismatchSupplier.Content.ReadAsStringAsync(Cancellation)).GetProperty("reason").GetString());

        using var ownerRes = await nursery.Owner.PostAsJsonAsync(Route($"/api/batches/{batchId}/link-source"), new { purchaseLineId = lineId }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, ownerRes.StatusCode);

        // Staff batch details expose hasPurchaseLink without leaking owner-only purchaseLineId.
        var staffDetails = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}"), Cancellation);
        Assert.True(staffDetails.GetProperty("hasPurchaseLink").GetBoolean());
        Assert.Equal(JsonValueKind.Null, staffDetails.GetProperty("purchaseLineId").ValueKind);

        // Editing an unrelated field preserves the batch's recorded arrival date even when the invoice is dated earlier.
        using var unrelatedEdit = await nursery.Owner.PutAsJsonAsync(Route($"/api/batches/{batchId}"), new
        {
            plantId = lavender,
            source = "BoughtIn",
            sourceReference = "LOT-901",
            supplierId = supplier,
            originCountry = "GB",
        }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, unrelatedEdit.StatusCode);

        var costing = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/costing"), Cancellation);
        Assert.Equal(lineId, costing.GetProperty("purchaseLineId").GetGuid());
        Assert.Equal(24.00m, costing.GetProperty("material").GetProperty("cost").GetProperty("beforeVat").GetDecimal());
    }

    [Fact]
    public async Task Sub_thousandth_seed_amount_is_rejected_and_maintained_placeholder_is_protected()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Border Seeds");
        var sage = await AddPlantAsync(nursery.Owner, "Sage", "Officinalis");
        var locationId = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Seed Cupboard", kind = "Site" })).GetProperty("id").GetGuid();

        var (batchId, _) = await StartBatchAsync(nursery.Owner, sage);
        var manualStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Sage manual packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId = sage,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        // 0.0004 rounds to 0.000 and must be refused with 400 rather than hitting the DB check constraint.
        using var tinyAmount = await nursery.Owner.PostAsJsonAsync(Route($"/api/batches/{batchId}/link-source"), new
        {
            seedStockId = manualStockId,
            seedStockUsed = 0.0004m,
        }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, tinyAmount.StatusCode);

        // If the user has maintained the auto-created placeholder (e.g. set a storage location), merging is refused.
        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today,
            reference = "BS-12",
            lines = new object[] { new { description = "Sage Officinalis seeds", quantity = 1, netCost = 4.00m, vat = 0.00m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var seedLine = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation)).GetProperty("lines")[0];
        var lineId = seedLine.GetProperty("id").GetGuid();
        var placeholderId = seedLine.GetProperty("seedStockId").GetGuid();

        using var editPlaceholder = await nursery.Owner.PutAsJsonAsync(Route($"/api/seed-stock/{placeholderId}"), new
        {
            description = "Sage Officinalis seeds",
            unit = "Packets",
            initialAmount = 1m,
            plantId = sage,
            supplierId = supplier,
            locationId,
            originCountry = "GB",
        }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, editPlaceholder.StatusCode);

        using var refusedMerge = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{manualStockId}/link-purchase-line"), new
        {
            purchaseLineId = lineId,
        }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, refusedMerge.StatusCode);
        Assert.Equal("LineAlreadyUsed", Json(await refusedMerge.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Linking_preserves_an_invoice_packet_when_its_only_change_is_a_photo()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Example Seeds");
        var manual = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Example packet",
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();
        var purchase = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today,
            reference = "TEST-42",
            lines = new object[] { new { description = "Example packet", quantity = 1, netCost = 2m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();
        var line = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchase}"), Cancellation)).GetProperty("lines")[0];
        var placeholder = line.GetProperty("seedStockId").GetGuid();
        var photo = Guid.NewGuid();
        using var content = new ByteArrayContent([255, 216, 255, 224]);
        using var upload = await nursery.Staff.PostAsync(Route($"/api/seed-stock/{placeholder}/photos?photoId={photo}"), content, Cancellation);
        Assert.Equal(HttpStatusCode.Created, upload.StatusCode);

        using var link = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{manual}/link-purchase-line"),
            new { purchaseLineId = line.GetProperty("id").GetGuid() }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, link.StatusCode);
        Assert.Equal("LineAlreadyUsed", Json(await link.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
        var saved = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{placeholder}"), Cancellation);
        Assert.Equal(photo, saved.GetProperty("item").GetProperty("picture").GetProperty("photoId").GetGuid());
    }

    [Fact]
    public async Task Manual_seed_stock_with_sown_batch_can_link_to_new_purchase_line_retiring_unused_placeholder()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner, "Pennine Seed Co");
        var basil = await AddPlantAsync(nursery.Owner, "Basil", "Genovese");

        var manualStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Basil Genovese manual packet",
            unit = "Packets",
            initialAmount = 2m,
            plantId = basil,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        var (batchId, _) = await StartBatchAsync(nursery.Owner, basil, seedStockId: manualStockId, seedStockUsed: 1m);

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Today.AddDays(-7),
            reference = "PS-55",
            lines = new object[] { new { description = "Basil Genovese seeds", quantity = 2, netCost = 6.00m, vat = 0.00m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var seedLine = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation)).GetProperty("lines")[0];
        var lineId = seedLine.GetProperty("id").GetGuid();
        var placeholderId = seedLine.GetProperty("seedStockId").GetGuid();
        Assert.NotEqual(manualStockId, placeholderId);

        using var linkRes = await nursery.Owner.PostAsJsonAsync(Route($"/api/seed-stock/{manualStockId}/link-purchase-line"), new { purchaseLineId = lineId, fillMissingDetails = true }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, linkRes.StatusCode);
        Assert.True(Json(await linkRes.Content.ReadAsStringAsync(Cancellation)).GetProperty("replacedPlaceholder").GetBoolean());

        using var oldCheck = await nursery.Owner.GetAsync(Route($"/api/seed-stock/{placeholderId}"), Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, oldCheck.StatusCode);

        var linkedStock = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{manualStockId}"), Cancellation)).GetProperty("item");
        Assert.Equal(lineId, linkedStock.GetProperty("purchaseLineId").GetGuid());
        Assert.Equal(supplier, linkedStock.GetProperty("supplierId").GetGuid());
        Assert.Equal("PS-55", linkedStock.GetProperty("supplierDocumentRef").GetString());
        Assert.Equal(6.00m, linkedStock.GetProperty("netCost").GetDecimal());

        var costing = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}/costing"), Cancellation);
        Assert.Equal(3.00m, costing.GetProperty("material").GetProperty("cost").GetProperty("beforeVat").GetDecimal());
    }

    [Fact]
    public async Task Retrospective_seed_stock_linking_derives_unambiguous_usage_unless_left_unmeasured()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var cornflower = await AddPlantAsync(nursery.Owner, "Cornflower", "Blackball");

        var (wholeStockId, wholeBatch) = await CreatePacketStockAndBatchAsync(nursery, cornflower, "Cornflower Blackball packet", "Whole");
        using var autoLink = await nursery.Staff.PostAsJsonAsync(Route($"/api/batches/{wholeBatch}/link-source"), new { seedStockId = wholeStockId }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, autoLink.StatusCode);
        Assert.Equal(1m, Json(await autoLink.Content.ReadAsStringAsync(Cancellation)).GetProperty("seedStockUsed").GetDecimal());

        var stockItem = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{wholeStockId}"), Cancellation)).GetProperty("item");
        Assert.Equal("UsedUp", stockItem.GetProperty("status").GetString());
        Assert.Equal(0m, stockItem.GetProperty("remainingAmount").GetDecimal());
        Assert.False(stockItem.GetProperty("remainingUncertain").GetBoolean());

        var (halfStockId, unmeasuredBatch) = await CreatePacketStockAndBatchAsync(nursery, cornflower, "Cornflower half packet", "Half");
        using var manualSkip = await nursery.Staff.PostAsJsonAsync(Route($"/api/batches/{unmeasuredBatch}/link-source"), new { seedStockId = halfStockId, leaveUnmeasured = true }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, manualSkip.StatusCode);
        Assert.Equal(JsonValueKind.Null, Json(await manualSkip.Content.ReadAsStringAsync(Cancellation)).GetProperty("seedStockUsed").ValueKind);
        var uncertainStock = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{halfStockId}"), Cancellation)).GetProperty("item");
        Assert.True(uncertainStock.GetProperty("remainingUncertain").GetBoolean());

        var overBatch = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-6),
            plantId = cornflower,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare = "Part",
        })).GetProperty("batchId").GetGuid();

        using var overLink = await nursery.Staff.PostAsJsonAsync(Route($"/api/batches/{overBatch}/link-source"), new { seedStockId = wholeStockId, seedStockUsed = 0.5m }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, overLink.StatusCode);
        Assert.Equal("ExceedsRemainingSeed", Json(await overLink.Content.ReadAsStringAsync(Cancellation)).GetProperty("reason").GetString());
    }

    private static async Task<(Guid StockId, Guid BatchId)> CreatePacketStockAndBatchAsync(
        TwoPersonNursery nursery,
        Guid plantId,
        string description,
        string packetShare)
    {
        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description,
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        var batchId = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-7),
            plantId,
            quantity = 0,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            sownAs = "Packet",
            packetShare,
        })).GetProperty("batchId").GetGuid();

        return (stockId, batchId);
    }
}
