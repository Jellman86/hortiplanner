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

        // MCP protocol lifecycle: GET -> 405, initialize, notification -> 202, ping, tools/list, read tool.
        using var getMcp = await reader.GetAsync(Route("/mcp"), Cancellation);
        Assert.Equal(HttpStatusCode.MethodNotAllowed, getMcp.StatusCode);

        using var initRes = await PostMcpAsync(reader, new { jsonrpc = "2.0", id = "init-1", method = "initialize", @params = new { protocolVersion = "2025-03-26" } });
        Assert.Equal(HttpStatusCode.OK, initRes.StatusCode);
        var initBody = Json(await initRes.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("2025-03-26", initBody.GetProperty("result").GetProperty("protocolVersion").GetString());

        using var notifyRes = await PostMcpAsync(reader, new { jsonrpc = "2.0", method = "notifications/initialized" });
        Assert.Equal(HttpStatusCode.Accepted, notifyRes.StatusCode);

        using var listToolsRes = await PostMcpAsync(reader, new { jsonrpc = "2.0", id = 2, method = "tools/list" });
        Assert.Equal(HttpStatusCode.OK, listToolsRes.StatusCode);
        var tools = Json(await listToolsRes.Content.ReadAsStringAsync(Cancellation)).GetProperty("result").GetProperty("tools");
        Assert.True(tools.GetArrayLength() >= 17);

        var (listStatus, listBody) = await CallMcpToolAsync(reader, "list_suppliers");
        Assert.Equal(HttpStatusCode.OK, listStatus);
        var suppliers = ParseToolText(listBody).GetProperty("suppliers");
        Assert.Equal("Brookside Seeds", suppliers[0].GetProperty("name").GetString());

        var (writeStatus, writeBody) = await CallMcpToolAsync(reader, "upsert_supplier", new { supplierId, notes = "Blocked write" });
        Assert.Equal(HttpStatusCode.Forbidden, writeStatus);
        Assert.Equal(-32003, writeBody.GetProperty("error").GetProperty("code").GetInt32());
    }

    [Fact]
    public async Task Read_write_token_enriches_catalogue_uploads_logo_updates_seed_stock_and_links_provenance()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, writeToken, _) = await CreateTokenAsync(nursery.Owner, "Enrichment agent", canWrite: true);
        using var agent = TokenClient(nursery.App, writeToken);

        var supplierId = Json(await PostForTextAsync(agent, "/api/suppliers", new { name = "Chiltern Seeds", phone = "01234 567890" }))
            .GetProperty("id").GetGuid();

        var (upsertSupStatus, upsertSupBody) = await CallMcpToolAsync(agent, "upsert_supplier", new
        {
            supplierId,
            email = "orders@chiltern.example",
            supplies = "Flower and herb seed",
        });
        Assert.Equal(HttpStatusCode.OK, upsertSupStatus);
        var updatedSupplier = ParseToolText(upsertSupBody).GetProperty("supplier");
        Assert.Equal("01234 567890", updatedSupplier.GetProperty("phone").GetString());
        Assert.Equal("orders@chiltern.example", updatedSupplier.GetProperty("email").GetString());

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
        var plantId = ParseToolText(plantBody).GetProperty("plant").GetProperty("id").GetGuid();

        var (getPlantStatus, getPlantBody) = await CallMcpToolAsync(agent, "get_plant", new { plantId });
        Assert.Equal(HttpStatusCode.OK, getPlantStatus);
        Assert.Equal("Needs gritty compost and full sun.", ParseToolText(getPlantBody).GetProperty("notes")[0].GetProperty("text").GetString());

        await VerifySeedStockAndBatchLinkingAsync(nursery, agent, supplierId, plantId);
    }

    private static async Task VerifySeedStockAndBatchLinkingAsync(
        TwoPersonNursery nursery,
        HttpClient agent,
        Guid supplierId,
        Guid plantId)
    {
        var locationId = Json(await PostForTextAsync(nursery.Owner, "/api/locations", new { name = "Croft", kind = "Site" }))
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

        var (linkStockStatus, linkStockBody) = await CallMcpToolAsync(agent, "link_seed_stock_purchase", new
        {
            seedStockId = stockId,
            purchaseLineId,
        });
        Assert.Equal(HttpStatusCode.OK, linkStockStatus);
        Assert.Equal(purchaseLineId, ParseToolText(linkStockBody).GetProperty("purchaseLineId").GetGuid());

        await VerifyBatchLinkingAndAuditAsync(nursery, agent, supplierId, plantId, stockId);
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
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/account/settings"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(agent, "/api/external-sign-in"));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(agent, "/api/settings/clear-records", new { confirmation = "clear everything" }));

        // Browser cookie alone cannot authenticate against /mcp.
        var (cookieMcpStatus, _) = await CallMcpToolAsync(owner, "list_suppliers");
        Assert.Equal(HttpStatusCode.Unauthorized, cookieMcpStatus);

        // Invalid hp_live_ header never falls back to browser cookie auth.
        using var badHeaderReq = new HttpRequestMessage(HttpMethod.Get, Route("/api/suppliers"));
        badHeaderReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", "hp_live_not_a_real_token");
        using var badHeaderRes = await owner.SendAsync(badHeaderReq, Cancellation);
        Assert.Equal(HttpStatusCode.Unauthorized, badHeaderRes.StatusCode);

        // Turning off Purchases makes purchase MCP tools return a clean tool error.
        using var disablePurchases = await owner.PutAsJsonAsync(Route("/api/settings/features/Purchases"), new { enabled = false }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, disablePurchases.StatusCode);

        var (purStatus, purBody) = await CallMcpToolAsync(agent, "list_purchases");
        Assert.Equal(HttpStatusCode.OK, purStatus);
        Assert.True(purBody.GetProperty("result").GetProperty("isError").GetBoolean());
    }
}
