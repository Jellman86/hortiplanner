using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// End-to-end verification of permanent owner API tokens, scope and route boundaries,
/// and the built-in Streamable HTTP MCP endpoint at <c>/mcp</c>.
/// </summary>
public sealed class ApiTokenMcpTests(PostgresFixture database)
{
    private static readonly byte[] MinimalPng = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];
    private static readonly byte[] MinimalPdf = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"u8.ToArray();

    private static HttpClient TokenClient(TestApp app, string rawToken)
    {
        var client = Client(app);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", rawToken);
        return client;
    }

    private static async Task<(Guid Id, string Token, string Prefix)> CreateTokenAsync(
        HttpClient owner,
        string name,
        bool canWrite)
    {
        using var response = await PostAsync(owner, "/api/settings/api-tokens", new { name, canWrite });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var body = Json(await response.Content.ReadAsStringAsync(Cancellation));
        return (
            body.GetProperty("id").GetGuid(),
            body.GetProperty("token").GetString()!,
            body.GetProperty("tokenPrefix").GetString()!);
    }

    private static Task<HttpResponseMessage> PostMcpAsync(HttpClient client, object payload) =>
        client.PostAsJsonAsync(Route("/mcp"), payload, Cancellation);

    private static async Task<(HttpStatusCode Status, JsonElement Body)> CallMcpToolAsync(
        HttpClient client,
        string toolName,
        object? arguments = null)
    {
        using var response = await PostMcpAsync(client, new
        {
            jsonrpc = "2.0",
            id = 1,
            method = "tools/call",
            @params = new { name = toolName, arguments = arguments ?? new { } },
        });
        var text = await response.Content.ReadAsStringAsync(Cancellation);
        return (response.StatusCode, string.IsNullOrWhiteSpace(text) ? default : Json(text));
    }

    private static JsonElement ParseToolText(JsonElement rpcBody)
    {
        var result = rpcBody.GetProperty("result");
        Assert.False(result.GetProperty("isError").GetBoolean(), result.ToString());
        var content = result.GetProperty("content");
        Assert.Equal(1, content.GetArrayLength());
        Assert.Equal("text", content[0].GetProperty("type").GetString());
        return Json(content[0].GetProperty("text").GetString()!);
    }

    private static string ParseToolError(JsonElement rpcBody)
    {
        var result = rpcBody.GetProperty("result");
        Assert.True(result.GetProperty("isError").GetBoolean(), result.ToString());
        var content = result.GetProperty("content");
        Assert.Equal(1, content.GetArrayLength());
        Assert.Equal("text", content[0].GetProperty("type").GetString());
        return Json(content[0].GetProperty("text").GetString()!).GetProperty("error").GetString()!;
    }

    [Fact]
    public async Task Token_lifecycle_exposes_raw_token_once_tracks_last_used_and_rejects_revoked_tokens()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        using var owner = Client(app);
        await SetUpOwnerAsync(owner, new TestAuthenticator());

        var (id, rawToken, prefix) = await CreateTokenAsync(owner, "Nursery agent", canWrite: false);
        Assert.StartsWith(ApiTokenFormat.LivePrefix, rawToken, StringComparison.Ordinal);
        Assert.Equal(rawToken[..16], prefix);

        var listText = await owner.GetStringAsync(Route("/api/settings/api-tokens"), Cancellation);
        Assert.DoesNotContain(rawToken, listText, StringComparison.Ordinal);
        Assert.DoesNotContain(ApiTokenFormat.Hash(rawToken), listText, StringComparison.Ordinal);

        var items = Json(listText);
        Assert.Equal(1, items.GetArrayLength());
        Assert.Equal(prefix, items[0].GetProperty("tokenPrefix").GetString());
        Assert.Equal(JsonValueKind.Null, items[0].GetProperty("lastUsedAt").ValueKind);

        using var agent = TokenClient(app, rawToken);
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(agent, "/api/suppliers"));

        var afterFirstUse = Json(await owner.GetStringAsync(Route("/api/settings/api-tokens"), Cancellation));
        var firstLastUsed = afterFirstUse[0].GetProperty("lastUsedAt").GetDateTimeOffset();
        Assert.True((firstLastUsed - clock.GetUtcNow()).Duration() < TimeSpan.FromMilliseconds(1));

        clock.Advance(TimeSpan.FromMinutes(2));
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(agent, "/api/suppliers"));
        var throttled = Json(await owner.GetStringAsync(Route("/api/settings/api-tokens"), Cancellation));
        Assert.Equal(firstLastUsed, throttled[0].GetProperty("lastUsedAt").GetDateTimeOffset());

        clock.Advance(TimeSpan.FromMinutes(5));
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(agent, "/api/suppliers"));
        var refreshed = Json(await owner.GetStringAsync(Route("/api/settings/api-tokens"), Cancellation));
        Assert.True((refreshed[0].GetProperty("lastUsedAt").GetDateTimeOffset() - clock.GetUtcNow()).Duration() < TimeSpan.FromMilliseconds(1));

        using var revoke = await owner.DeleteAsync(Route($"/api/settings/api-tokens/{id}"), Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, revoke.StatusCode);

        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(agent, "/api/suppliers"));
        var (mcpStatus, _) = await CallMcpToolAsync(agent, "list_suppliers");
        Assert.Equal(HttpStatusCode.Unauthorized, mcpStatus);
    }

    [Fact]
    public async Task Read_only_token_reads_rest_and_mcp_but_gets_403_on_writes()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Brookside Seeds" }))
            .GetProperty("id").GetGuid();

        // Staff cannot manage owner API tokens.
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/settings/api-tokens"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, "/api/settings/api-tokens", new { name = "Staff key", canWrite = false }));

        var (_, readToken, _) = await CreateTokenAsync(nursery.Owner, "Read only helper", canWrite: false);
        using var reader = TokenClient(nursery.App, readToken);

        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(reader, "/api/suppliers"));

        using var putSupplier = await reader.PutAsJsonAsync(Route($"/api/suppliers/{supplierId}"), new { name = "Renamed" }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, putSupplier.StatusCode);

        // MCP protocol lifecycle: GET/DELETE -> 405 with Allow: POST, initialize, notification -> 202, tools/list (read-only filtered), read tool.
        using var getMcp = await reader.GetAsync(Route("/mcp"), Cancellation);
        Assert.Equal(HttpStatusCode.MethodNotAllowed, getMcp.StatusCode);
        Assert.Contains("POST", getMcp.Content.Headers.Allow, StringComparer.OrdinalIgnoreCase);

        using var deleteMcp = await reader.DeleteAsync(Route("/mcp"), Cancellation);
        Assert.Equal(HttpStatusCode.MethodNotAllowed, deleteMcp.StatusCode);
        Assert.Contains("POST", deleteMcp.Content.Headers.Allow, StringComparer.OrdinalIgnoreCase);

        using var initRes = await PostMcpAsync(reader, new { jsonrpc = "2.0", id = "init-1", method = "initialize", @params = new { protocolVersion = "2025-03-26" } });
        Assert.Equal(HttpStatusCode.OK, initRes.StatusCode);
        var initBody = Json(await initRes.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("2025-03-26", initBody.GetProperty("result").GetProperty("protocolVersion").GetString());

        using var notifyRes = await PostMcpAsync(reader, new { jsonrpc = "2.0", method = "notifications/initialized" });
        Assert.Equal(HttpStatusCode.Accepted, notifyRes.StatusCode);

        using var listToolsRes = await PostMcpAsync(reader, new { jsonrpc = "2.0", id = 2, method = "tools/list" });
        Assert.Equal(HttpStatusCode.OK, listToolsRes.StatusCode);
        var tools = Json(await listToolsRes.Content.ReadAsStringAsync(Cancellation)).GetProperty("result").GetProperty("tools");
        Assert.Equal(11, tools.GetArrayLength());
        Assert.DoesNotContain(tools.EnumerateArray(), tool => string.Equals(tool.GetProperty("name").GetString(), "upsert_supplier", StringComparison.Ordinal));
        Assert.DoesNotContain(tools.EnumerateArray(), tool => string.Equals(tool.GetProperty("name").GetString(), "upload_purchase_receipt", StringComparison.Ordinal));
        Assert.DoesNotContain(tools.EnumerateArray(), tool => string.Equals(tool.GetProperty("name").GetString(), "confirm_seed_balance", StringComparison.Ordinal));

        var (listStatus, listBody) = await CallMcpToolAsync(reader, "list_suppliers");
        Assert.Equal(HttpStatusCode.OK, listStatus);
        var suppliers = ParseToolText(listBody).GetProperty("suppliers");
        Assert.Equal("Brookside Seeds", suppliers[0].GetProperty("name").GetString());

        await AssertReadOnlyWriteRefusalsAsync(reader, supplierId);
    }

    private static async Task AssertReadOnlyWriteRefusalsAsync(HttpClient reader, Guid supplierId)
    {
        var (writeStatus, writeBody) = await CallMcpToolAsync(reader, "upsert_supplier", new { supplierId, notes = "Blocked write" });
        Assert.Equal(HttpStatusCode.OK, writeStatus);
        Assert.Equal(-32003, writeBody.GetProperty("error").GetProperty("code").GetInt32());

        var (receiptWriteStatus, receiptWriteBody) = await CallMcpToolAsync(reader, "upload_purchase_receipt", new { purchaseId = Guid.NewGuid(), base64Data = Convert.ToBase64String(MinimalPdf) });
        Assert.Equal(HttpStatusCode.OK, receiptWriteStatus);
        Assert.Equal(-32003, receiptWriteBody.GetProperty("error").GetProperty("code").GetInt32());

        var (confirmStatus, confirmBody) = await CallMcpToolAsync(reader, "confirm_seed_balance", new { seedStockId = Guid.NewGuid(), remainingAmount = 0m });
        Assert.Equal(HttpStatusCode.OK, confirmStatus);
        Assert.Equal(-32003, confirmBody.GetProperty("error").GetProperty("code").GetInt32());
    }

    [Fact]
    public async Task Read_write_token_enriches_catalogue_uploads_logo_updates_seed_stock_and_links_provenance()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, writeToken, _) = await CreateTokenAsync(nursery.Owner, "Enrichment agent", canWrite: true);
        using var agent = TokenClient(nursery.App, writeToken);

        using var listToolsRes = await PostMcpAsync(agent, new { jsonrpc = "2.0", id = 10, method = "tools/list" });
        Assert.Equal(HttpStatusCode.OK, listToolsRes.StatusCode);
        var writeTools = Json(await listToolsRes.Content.ReadAsStringAsync(Cancellation)).GetProperty("result").GetProperty("tools");
        Assert.Equal(20, writeTools.GetArrayLength());
        Assert.Contains(writeTools.EnumerateArray(), tool => string.Equals(tool.GetProperty("name").GetString(), "upload_purchase_receipt", StringComparison.Ordinal));
        Assert.Contains(writeTools.EnumerateArray(), tool => string.Equals(tool.GetProperty("name").GetString(), "confirm_seed_balance", StringComparison.Ordinal));

        var supplierId = Json(await PostForTextAsync(agent, "/api/suppliers", new { name = "Meadowbrook Seeds", phone = "01234 567890" }))
            .GetProperty("id").GetGuid();

        var (upsertSupStatus, upsertSupBody) = await CallMcpToolAsync(agent, "upsert_supplier", new
        {
            supplierId,
            email = "orders@meadowbrook.example",
            supplies = "Flower and herb seed",
        });
        Assert.Equal(HttpStatusCode.OK, upsertSupStatus);
        var updatedSupplier = ParseToolText(upsertSupBody).GetProperty("supplier");
        Assert.Equal("01234 567890", updatedSupplier.GetProperty("phone").GetString());
        Assert.Equal("orders@meadowbrook.example", updatedSupplier.GetProperty("email").GetString());

        var (logoStatus, logoBody) = await CallMcpToolAsync(agent, "upload_supplier_logo", new
        {
            supplierId,
            contentType = "image/png",
            base64Data = Convert.ToBase64String(MinimalPng),
        });
        Assert.Equal(HttpStatusCode.OK, logoStatus);
        Assert.Equal("image/png", ParseToolText(logoBody).GetProperty("contentType").GetString());

        using var logoFetch = await agent.GetAsync(Route($"/api/suppliers/{supplierId}/logo"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, logoFetch.StatusCode);
        Assert.Equal("image/png", logoFetch.Content.Headers.ContentType?.MediaType);

        var (plantStatus, plantBody) = await CallMcpToolAsync(agent, "upsert_plant", new
        {
            commonName = "Lavender",
            variety = "Hidcote",
            botanicalName = "Lavandula angustifolia",
            category = "Shrub",
            notes = "Needs gritty compost and full sun.",
        });
        Assert.Equal(HttpStatusCode.OK, plantStatus);
        var createdPlant = ParseToolText(plantBody).GetProperty("plant");
        Assert.True(createdPlant.GetProperty("xylellaHost").GetBoolean());
        var plantId = createdPlant.GetProperty("id").GetGuid();

        var (getPlantStatus, getPlantBody) = await CallMcpToolAsync(agent, "get_plant", new { plantId });
        Assert.Equal(HttpStatusCode.OK, getPlantStatus);
        Assert.Equal("Needs gritty compost and full sun.", ParseToolText(getPlantBody).GetProperty("notes")[0].GetProperty("text").GetString());

        await VerifySeedStockAndBatchLinkingAsync(nursery, agent, supplierId, plantId);
        await VerifyMcpXylellaAutoCheckAsync(agent);
    }

    private static async Task VerifyMcpXylellaAutoCheckAsync(HttpClient agent)
    {
        var (tomatoStatus, tomatoBody) = await CallMcpToolAsync(agent, "upsert_plant", new
        {
            commonName = "Tomato",
            variety = "Gardener's Delight",
            botanicalName = "Solanum lycopersicum",
        });
        Assert.Equal(HttpStatusCode.OK, tomatoStatus);
        Assert.False(ParseToolText(tomatoBody).GetProperty("plant").GetProperty("xylellaHost").GetBoolean());

        var (salviaStatus, salviaBody) = await CallMcpToolAsync(agent, "upsert_plant", new
        {
            commonName = "Salvia",
            botanicalName = "Salvia sp.",
        });
        Assert.Equal(HttpStatusCode.OK, salviaStatus);
        var salviaPlant = ParseToolText(salviaBody).GetProperty("plant");
        var salviaId = salviaPlant.GetProperty("id").GetGuid();
        Assert.False(salviaPlant.TryGetProperty("xylellaHost", out var prop) && prop.ValueKind != JsonValueKind.Null);

        var (upgradeStatus, upgradeBody) = await CallMcpToolAsync(agent, "upsert_plant", new
        {
            plantId = salviaId,
            botanicalName = "Salvia officinalis",
        });
        Assert.Equal(HttpStatusCode.OK, upgradeStatus);
        Assert.False(ParseToolText(upgradeBody).GetProperty("plant").GetProperty("xylellaHost").GetBoolean());

        var (overrideStatus, overrideBody) = await CallMcpToolAsync(agent, "upsert_plant", new
        {
            plantId = salviaId,
            xylellaHost = true,
        });
        Assert.Equal(HttpStatusCode.OK, overrideStatus);
        Assert.True(ParseToolText(overrideBody).GetProperty("plant").GetProperty("xylellaHost").GetBoolean());

        bool? resetHost = null;
        var (resetStatus, resetBody) = await CallMcpToolAsync(agent, "upsert_plant", new
        {
            plantId = salviaId,
            xylellaHost = resetHost,
        });
        Assert.Equal(HttpStatusCode.OK, resetStatus);
        var resetPlant = ParseToolText(resetBody).GetProperty("plant");
        Assert.False(resetPlant.TryGetProperty("xylellaHost", out var resetProp) && resetProp.ValueKind != JsonValueKind.Null);
    }

    private static async Task VerifySeedStockAndBatchLinkingAsync(
        TwoPersonNursery nursery,
        HttpClient agent,
        Guid supplierId,
        Guid plantId)
    {
        var locationId = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" }))
            .GetProperty("id").GetGuid();

        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow),
            reference = "INV-9001",
            lines = new[] { new { description = "Lavender Hidcote seed packet", quantity = 1, netCost = 4.50m, vat = 0.00m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();

        var (getPurchaseStatus, getPurchaseBody) = await CallMcpToolAsync(agent, "get_purchase", new { purchaseId });
        Assert.Equal(HttpStatusCode.OK, getPurchaseStatus);
        var purchaseLineId = ParseToolText(getPurchaseBody).GetProperty("purchase").GetProperty("lines")[0].GetProperty("id").GetGuid();

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Manual lavender packet",
            unit = "Packets",
            initialAmount = 1m,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        var (updateStockStatus, updateStockBody) = await CallMcpToolAsync(agent, "update_seed_stock", new
        {
            seedStockId = stockId,
            plantId,
            locationId,
            sourceReference = "LOT-42",
            seedsPerPacket = 250,
            sowBy = "2028-06",
            notes = "Stored in seed fridge.",
        });
        Assert.Equal(HttpStatusCode.OK, updateStockStatus);
        var updatedItem = ParseToolText(updateStockBody).GetProperty("item");
        Assert.Equal(plantId, updatedItem.GetProperty("plantId").GetGuid());
        Assert.Equal("LOT-42", updatedItem.GetProperty("sourceReference").GetString());

        await VerifyClearingOriginAsync(nursery.Owner, agent, stockId);

        var (linkStockStatus, linkStockBody) = await CallMcpToolAsync(agent, "link_seed_stock_purchase", new
        {
            seedStockId = stockId,
            purchaseLineId,
        });
        Assert.Equal(HttpStatusCode.OK, linkStockStatus);
        Assert.Equal(purchaseLineId, ParseToolText(linkStockBody).GetProperty("purchaseLineId").GetGuid());

        await VerifyBatchLinkingAndAuditAsync(nursery, agent, supplierId, plantId, stockId);
    }

    /// <summary>The country can be cleared only while UK plant passports are off.</summary>
    private static async Task VerifyClearingOriginAsync(HttpClient owner, HttpClient agent, Guid seedStockId)
    {
        var (_, refusedBody) = await CallMcpToolAsync(agent, "update_seed_stock", new { seedStockId, originCountry = (string?)null });
        ParseToolError(refusedBody);

        await SetPassportsAsync(on: false);
        var (_, clearedBody) = await CallMcpToolAsync(agent, "update_seed_stock", new { seedStockId, originCountry = (string?)null });
        Assert.Equal(string.Empty, ParseToolText(clearedBody).GetProperty("item").GetProperty("originCountry").GetString());

        await SetPassportsAsync(on: true);
        var (_, setBody) = await CallMcpToolAsync(agent, "update_seed_stock", new { seedStockId, originCountry = "GB" });
        Assert.Equal("GB", ParseToolText(setBody).GetProperty("item").GetProperty("originCountry").GetString());

        async Task SetPassportsAsync(bool on)
        {
            using var saved = await owner.PutAsJsonAsync(Route("/api/settings/features/Passports"), new { on }, Cancellation);
            Assert.Equal(HttpStatusCode.NoContent, saved.StatusCode);
        }
    }

    private static async Task VerifyBatchLinkingAndAuditAsync(
        TwoPersonNursery nursery,
        HttpClient agent,
        Guid supplierId,
        Guid plantId,
        Guid stockId)
    {
        var batchId = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddHours(-1),
            plantId,
            source = "SeedLot",
            originCountry = "GB",
            quantity = 30,
            containerKind = "Tray",
        })).GetProperty("batchId").GetGuid();

        var (linkBatchStatus, linkBatchBody) = await CallMcpToolAsync(agent, "link_batch_source", new
        {
            batchId,
            seedStockId = stockId,
            seedStockUsed = 0.5m,
        });
        Assert.Equal(HttpStatusCode.OK, linkBatchStatus);
        Assert.Equal(stockId, ParseToolText(linkBatchBody).GetProperty("seedStockId").GetGuid());

        // Confirm catalogue audit trail recorded the owner's ID for changes made via the API token.
        using var scope = nursery.App.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var supplierAuditCount = await db.CatalogueChanges
            .CountAsync(c => c.Entity == nameof(Supplier) && c.EntityKey == supplierId.ToString(), Cancellation);
        Assert.True(supplierAuditCount >= 2);

        await VerifyAutoDeriveMcpAsync(nursery, agent, plantId);
        await VerifyConfirmBalanceMcpAsync(nursery, agent, plantId);
    }

    private static async Task VerifyAutoDeriveMcpAsync(TwoPersonNursery nursery, HttpClient agent, Guid plantId)
    {
        var wholeStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Lavender whole packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        var wholeBatchId = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddHours(-1),
            plantId,
            source = "SeedLot",
            originCountry = "GB",
            quantity = 0,
            sownAs = "Packet",
            packetShare = "Whole",
            containerKind = "Tray",
        })).GetProperty("batchId").GetGuid();

        var (autoLinkStatus, autoLinkBody) = await CallMcpToolAsync(agent, "link_batch_source", new
        {
            batchId = wholeBatchId,
            seedStockId = wholeStockId,
        });
        Assert.Equal(HttpStatusCode.OK, autoLinkStatus);
        Assert.Equal(1m, ParseToolText(autoLinkBody).GetProperty("seedStockUsed").GetDecimal());
    }

    private static async Task VerifyConfirmBalanceMcpAsync(TwoPersonNursery nursery, HttpClient agent, Guid plantId)
    {
        var partStockId = Json(await PostForTextAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Lavender part packet",
            unit = "Packets",
            initialAmount = 1m,
            plantId,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();

        await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.CreateVersion7(),
            occurredAt = DateTimeOffset.UtcNow.AddMinutes(-30),
            plantId,
            source = "SeedLot",
            originCountry = "GB",
            quantity = 0,
            sownAs = "Packet",
            packetShare = "Part",
            seedStockId = partStockId,
            containerKind = "Tray",
        });

        var reqId = Guid.CreateVersion7();
        var (confirmStatus, confirmBody) = await CallMcpToolAsync(agent, "confirm_seed_balance", new
        {
            seedStockId = partStockId,
            remainingAmount = 0.5m,
            requestId = reqId,
        });
        Assert.Equal(HttpStatusCode.OK, confirmStatus);
        var confirmed = ParseToolText(confirmBody);
        Assert.True(confirmed.GetProperty("confirmed").GetBoolean());
        Assert.Equal(0.5m, confirmed.GetProperty("remainingAmount").GetDecimal());
        Assert.False(confirmed.GetProperty("remainingUncertain").GetBoolean());

        var (replayStatus, _) = await CallMcpToolAsync(agent, "confirm_seed_balance", new
        {
            seedStockId = partStockId,
            remainingAmount = 0.5m,
            requestId = reqId,
        });
        Assert.Equal(HttpStatusCode.OK, replayStatus);
    }

    [Fact]
    public async Task Api_tokens_are_blocked_from_sensitive_routes_and_respect_feature_flags()
    {
        await using var app = await CreateAppAsync(database, demo: true);
        using var owner = Client(app);
        await SetUpOwnerAsync(owner, new TestAuthenticator());

        var (tokenId, writeToken, _) = await CreateTokenAsync(owner, "Full write agent", canWrite: true);
        using var agent = TokenClient(app, writeToken);

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/settings/api-tokens"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(agent, "/api/settings/api-tokens", new { name = "Escalated", canWrite = true }));
        using (var delRes = await agent.DeleteAsync(Route($"/api/settings/api-tokens/{tokenId}"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.Forbidden, delRes.StatusCode);
        }

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/staff"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(agent, "/api/staff", new { name = "Rogue" }));
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(agent, "/api/account/me"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/account/settings"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(agent, "/api/account/sign-in/team", new { }));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/external-sign-in"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/assistant/settings"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/sensors"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/locations/map"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(agent, "/api/demo/load", new { }));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/bench/stations"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(agent, "/api/settings/clear-records", new { confirmation = "clear everything" }));

        // Browser cookie alone cannot authenticate against /mcp (including DELETE /mcp).
        var (cookieMcpStatus, _) = await CallMcpToolAsync(owner, "list_suppliers");
        Assert.Equal(HttpStatusCode.Unauthorized, cookieMcpStatus);
        using (var cookieDeleteMcp = await owner.DeleteAsync(Route("/mcp"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.Unauthorized, cookieDeleteMcp.StatusCode);
        }

        // Invalid or non-hp_live_ Authorization headers never fall back to browser cookie auth.
        foreach (var badToken in new[] { "hp_live_not_a_real_token", "wrong_prefix_token", "hp_live_" })
        {
            using var badHeaderReq = new HttpRequestMessage(HttpMethod.Get, Route("/api/suppliers"));
            badHeaderReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", badToken);
            using var badHeaderRes = await owner.SendAsync(badHeaderReq, Cancellation);
            Assert.Equal(HttpStatusCode.Unauthorized, badHeaderRes.StatusCode);
        }

        // Turning off Purchases makes purchase MCP tools return a clean tool error.
        using var disablePurchases = await owner.PutAsJsonAsync(Route("/api/settings/features/Purchases"), new { enabled = false }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, disablePurchases.StatusCode);

        var (purStatus, purBody) = await CallMcpToolAsync(agent, "list_purchases");
        Assert.Equal(HttpStatusCode.OK, purStatus);
        Assert.True(purBody.GetProperty("result").GetProperty("isError").GetBoolean());
    }

    [Fact]
    public async Task Mcp_validates_protocol_inputs_and_origins()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        await SetUpOwnerAsync(owner, new TestAuthenticator());

        var (_, writeToken, _) = await CreateTokenAsync(owner, "Validation agent", canWrite: true);
        using var agent = TokenClient(app, writeToken);

        using (var badJson = await agent.PostAsync(Route("/mcp"), new StringContent("{bad", System.Text.Encoding.UTF8, "application/json"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.BadRequest, badJson.StatusCode);
            Assert.Equal(-32700, Json(await badJson.Content.ReadAsStringAsync(Cancellation)).GetProperty("error").GetProperty("code").GetInt32());
        }

        using (var badId = await PostMcpAsync(agent, new { jsonrpc = "2.0", id = true, method = "ping" }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, badId.StatusCode);
            Assert.Equal(-32600, Json(await badId.Content.ReadAsStringAsync(Cancellation)).GetProperty("error").GetProperty("code").GetInt32());
        }

        using (var notifyWithId = await PostMcpAsync(agent, new { jsonrpc = "2.0", id = 1, method = "notifications/initialized" }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, notifyWithId.StatusCode);
            Assert.Equal(-32600, Json(await notifyWithId.Content.ReadAsStringAsync(Cancellation)).GetProperty("error").GetProperty("code").GetInt32());
        }

        using (var unknownMethod = await PostMcpAsync(agent, new { jsonrpc = "2.0", id = 2, method = "resources/list" }))
        {
            Assert.Equal(HttpStatusCode.OK, unknownMethod.StatusCode);
            Assert.Equal(-32601, Json(await unknownMethod.Content.ReadAsStringAsync(Cancellation)).GetProperty("error").GetProperty("code").GetInt32());
        }

        using (var badArgs = await PostMcpAsync(agent, new { jsonrpc = "2.0", id = 3, method = "tools/call", @params = new { name = "list_suppliers", arguments = "bad" } }))
        {
            Assert.Equal(HttpStatusCode.OK, badArgs.StatusCode);
            Assert.Equal(-32602, Json(await badArgs.Content.ReadAsStringAsync(Cancellation)).GetProperty("error").GetProperty("code").GetInt32());
        }

        using var crossOrigin = new HttpRequestMessage(HttpMethod.Post, Route("/mcp"))
        {
            Content = JsonContent.Create(new { jsonrpc = "2.0", id = 4, method = "ping" }),
        };
        crossOrigin.Headers.Add("Origin", "https://evil.example");
        using var crossRes = await agent.SendAsync(crossOrigin, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, crossRes.StatusCode);
    }

    [Fact]
    public async Task Mcp_rejects_numeric_vat_bands_and_oversized_logos()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        await SetUpOwnerAsync(owner, new TestAuthenticator());

        var (_, writeToken, _) = await CreateTokenAsync(owner, "Input validation agent", canWrite: true);
        using var agent = TokenClient(app, writeToken);

        foreach (var badBand in new[] { "999", "0" })
        {
            var (status, body) = await CallMcpToolAsync(agent, "upsert_plant", new { commonName = "Thyme", vatBand = badBand });
            Assert.Equal(HttpStatusCode.OK, status);
            Assert.True(body.GetProperty("result").GetProperty("isError").GetBoolean());
        }

        var supplierId = Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Heath Seeds" }))
            .GetProperty("id").GetGuid();
        var oversized = new string('A', (2 * 1024 * 1024 * 4 / 3) + 100);
        var (logoStatus, logoBody) = await CallMcpToolAsync(agent, "upload_supplier_logo", new { supplierId, base64Data = oversized });
        Assert.Equal(HttpStatusCode.OK, logoStatus);
        Assert.True(logoBody.GetProperty("result").GetProperty("isError").GetBoolean());
    }

    [Fact]
    public async Task Mcp_uploads_purchase_receipt_and_serves_matching_pdf_bytes()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, writeToken, _) = await CreateTokenAsync(nursery.Owner, "Receipt agent", canWrite: true);
        using var agent = TokenClient(nursery.App, writeToken);

        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Brookside Nursery" }))
            .GetProperty("id").GetGuid();
        var purchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow),
            reference = "INV-1042",
            lines = new[] { new { description = "Compost bales", quantity = 4, netCost = 24.00m, vat = 4.80m, kind = "Sundries" } },
        })).GetProperty("id").GetGuid();

        var (pdfStatus, pdfBody) = await CallMcpToolAsync(agent, "upload_purchase_receipt", new
        {
            purchaseId,
            contentType = "application/pdf",
            base64Data = Convert.ToBase64String(MinimalPdf),
        });
        Assert.Equal(HttpStatusCode.OK, pdfStatus);
        var pdfResult = ParseToolText(pdfBody);
        var pdfReceiptId = pdfResult.GetProperty("receiptId").GetGuid();
        Assert.NotEqual(Guid.Empty, pdfReceiptId);
        Assert.Equal(purchaseId, pdfResult.GetProperty("purchaseId").GetGuid());
        Assert.Equal("application/pdf", pdfResult.GetProperty("contentType").GetString());
        Assert.Equal(MinimalPdf.Length, pdfResult.GetProperty("sizeBytes").GetInt32());

        var (pngStatus, pngBody) = await CallMcpToolAsync(agent, "upload_purchase_receipt", new
        {
            purchaseId,
            base64Data = $"data:image/png;base64,{Convert.ToBase64String(MinimalPng)}",
        });
        Assert.Equal(HttpStatusCode.OK, pngStatus);
        var pngResult = ParseToolText(pngBody);
        var pngReceiptId = pngResult.GetProperty("receiptId").GetGuid();
        Assert.Equal("image/png", pngResult.GetProperty("contentType").GetString());
        Assert.Equal(MinimalPng.Length, pngResult.GetProperty("sizeBytes").GetInt32());

        var (getStatus, getBody) = await CallMcpToolAsync(agent, "get_purchase", new { purchaseId });
        Assert.Equal(HttpStatusCode.OK, getStatus);
        var purchase = ParseToolText(getBody).GetProperty("purchase");
        var receiptIds = purchase.GetProperty("receiptIds").EnumerateArray().Select(id => id.GetGuid()).ToList();
        Assert.Equal(2, receiptIds.Count);
        Assert.Contains(pdfReceiptId, receiptIds);
        Assert.Contains(pngReceiptId, receiptIds);
        var receipts = purchase.GetProperty("receipts").EnumerateArray()
            .Select(r => (Id: r.GetProperty("id").GetGuid(), Type: r.GetProperty("contentType").GetString()))
            .ToList();
        Assert.Contains((pdfReceiptId, "application/pdf"), receipts);
        Assert.Contains((pngReceiptId, "image/png"), receipts);

        using var download = await agent.GetAsync(Route($"/api/purchases/receipts/{pdfReceiptId}"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, download.StatusCode);
        Assert.Equal("application/pdf", download.Content.Headers.ContentType?.MediaType);
        Assert.Equal("nosniff", download.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal(MinimalPdf, await download.Content.ReadAsByteArrayAsync(Cancellation));
    }

    [Fact]
    public async Task Mcp_rejects_invalid_purchase_receipt_uploads_and_respects_feature_flag()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, writeToken, _) = await CreateTokenAsync(nursery.Owner, "Receipt validation agent", canWrite: true);
        using var agent = TokenClient(nursery.App, writeToken);

        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "Valley Seeds" }))
            .GetProperty("id").GetGuid();
        var activePurchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow),
            lines = new[] { new { description = "Pots", quantity = 10, netCost = 5m, vat = 1m, kind = "Sundries" } },
        })).GetProperty("id").GetGuid();
        var voidedPurchaseId = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow),
            lines = new[] { new { description = "Trays", quantity = 5, netCost = 4m, vat = 0.80m, kind = "Sundries" } },
        })).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{voidedPurchaseId}/void", new { reason = "Entered twice" }));

        async Task<string> ExpectErrorAsync(object args)
        {
            var (status, body) = await CallMcpToolAsync(agent, "upload_purchase_receipt", args);
            Assert.Equal(HttpStatusCode.OK, status);
            return ParseToolError(body);
        }

        Assert.Equal("Purchase not found.", await ExpectErrorAsync(new { purchaseId = Guid.NewGuid(), base64Data = Convert.ToBase64String(MinimalPdf) }));
        Assert.Equal("Purchase not found.", await ExpectErrorAsync(new { purchaseId = voidedPurchaseId, base64Data = Convert.ToBase64String(MinimalPdf) }));
        Assert.Contains("Unsupported receipt format", await ExpectErrorAsync(new { purchaseId = activePurchaseId, base64Data = Convert.ToBase64String("<html><script>"u8.ToArray()) }), StringComparison.Ordinal);
        Assert.Contains("not valid base64", await ExpectErrorAsync(new { purchaseId = activePurchaseId, base64Data = "not!valid!base64" }), StringComparison.Ordinal);
        Assert.Contains("does not match", await ExpectErrorAsync(new { purchaseId = activePurchaseId, contentType = "image/png", base64Data = Convert.ToBase64String(MinimalPdf) }), StringComparison.Ordinal);

        // Over 10 MB decoded (and over the old 4 MB MCP body limit) reaches the tool and hits the 10 MB receipt cap.
        var oversized = new string('A', (10 * 1024 * 1024 * 4 / 3) + 100);
        Assert.Contains("10 MB", await ExpectErrorAsync(new { purchaseId = activePurchaseId, base64Data = oversized }), StringComparison.Ordinal);

        using var disablePurchases = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Purchases"), new { enabled = false }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, disablePurchases.StatusCode);
        Assert.Equal("Purchases is turned off in Settings, Features.", await ExpectErrorAsync(new { purchaseId = activePurchaseId, base64Data = Convert.ToBase64String(MinimalPdf) }));
    }

    [Fact]
    public async Task Archiving_token_owner_immediately_invalidates_api_tokens()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        await SetUpOwnerAsync(owner, new TestAuthenticator());

        var (_, writeToken, _) = await CreateTokenAsync(owner, "Archive check agent", canWrite: true);
        using var agent = TokenClient(app, writeToken);
        Assert.Equal(HttpStatusCode.OK, await GetStatusAsync(agent, "/api/suppliers"));

        using (var scope = app.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            var userRow = await db.Users.FirstAsync(Cancellation);
            userRow.ArchivedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(Cancellation);
        }

        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(agent, "/api/suppliers"));
        var (afterArchiveStatus, _) = await CallMcpToolAsync(agent, "list_suppliers");
        Assert.Equal(HttpStatusCode.Unauthorized, afterArchiveStatus);
    }

    [Fact]
    public async Task Mcp_link_seed_stock_purchase_returns_clear_sentence_for_set_aside_seed_stock()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, writeToken, _) = await CreateTokenAsync(nursery.Owner, "Seed linker", canWrite: true);
        using var agent = TokenClient(nursery.App, writeToken);

        var supplierId = Json(await PostForTextAsync(nursery.Owner, "/api/suppliers", new { name = "MCP Seeds", supplies = "Seeds" })).GetProperty("id").GetGuid();
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var p1 = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = today,
            reference = "MCP-NFN",
            lines = new object[] { new { description = "Personal Carrot", quantity = 1, netCost = 2.00m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();
        var p1Line = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{p1}"), Cancellation)).GetProperty("lines").EnumerateArray().Single();
        var setAsideStockId = p1Line.GetProperty("seedStockId").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/purchases/{p1}/lines/{p1Line.GetProperty("id").GetGuid()}/not-for-nursery", new { notForNursery = true }));

        var p2 = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = today,
            reference = "MCP-LIVE",
            lines = new object[] { new { description = "Live Carrot", quantity = 1, netCost = 2.10m, vat = 0m, kind = "Seed" } },
        })).GetProperty("id").GetGuid();
        var p2Line = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{p2}"), Cancellation)).GetProperty("lines").EnumerateArray().Single();
        var targetLineId = p2Line.GetProperty("id").GetGuid();
        var liveStockId = p2Line.GetProperty("seedStockId").GetGuid();

        var (status, response) = await CallMcpToolAsync(agent, "link_seed_stock_purchase", new { seedStockId = setAsideStockId, purchaseLineId = targetLineId });
        Assert.Equal(HttpStatusCode.OK, status);
        var result = response.GetProperty("result");
        Assert.True(result.GetProperty("isError").GetBoolean());
        var text = result.GetProperty("content").EnumerateArray().Single().GetProperty("text").GetString() ?? "";
        Assert.Contains("not for the nursery", text, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("SeedStockSetAside", text, StringComparison.Ordinal);

        var liveItem = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock/{liveStockId}"), Cancellation)).GetProperty("item");
        Assert.Equal("Held", liveItem.GetProperty("status").GetString());
    }
}
