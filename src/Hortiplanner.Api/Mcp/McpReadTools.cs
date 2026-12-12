using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Buying;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Mcp.McpProtocol;

namespace Hortiplanner.Api.Mcp;

/// <summary>Read-only MCP tools delegating to Hortiplanner's catalogue, purchasing, seed stock and lifecycle reads.</summary>
internal static class McpReadTools
{
    private const string PurchasesTurnedOff = "Purchases is turned off in Settings, Features.";

    public static async Task<McpToolResult> ListSuppliersAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetOptionalBool(args, "includeArchived", out var includeArchived, out var error)
            || !TryGetListLimit(args, out var limit, out error))
        {
            return McpToolResult.Error(error!);
        }

        var query = GetOptionalString(args, "query")?.Trim();
        var suppliers = await CatalogueEndpoints.ListAllSuppliersAsync(db, includeArchived ?? false, includeSpend: true, cancellationToken);
        if (!string.IsNullOrEmpty(query))
        {
            suppliers = suppliers.Where(s => MatchesSupplier(s, query)).ToList();
        }

        var totalCount = suppliers.Count;
        var truncated = totalCount > limit;
        if (truncated)
        {
            suppliers = suppliers.Take(limit).ToList();
        }

        return McpToolResult.Ok(new { suppliers, totalCount, truncated });
    }

    public static async Task<McpToolResult> GetSupplierAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetRequiredGuid(args, "supplierId", out var supplierId, out var error))
        {
            return McpToolResult.Error(error!);
        }

        var suppliers = await CatalogueEndpoints.ListAllSuppliersAsync(db, includeArchived: true, includeSpend: true, cancellationToken, supplierId);
        var supplier = suppliers.FirstOrDefault();
        if (supplier is null)
        {
            return McpToolResult.Error("Supplier not found.");
        }

        var purchasesOn = await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken);
        var purchases = purchasesOn
            ? await PurchaseEndpoints.ListAsync(db, includeVoided: false, supplierId: supplierId, cancellationToken)
            : null;

        return McpToolResult.Ok(new { supplier, purchases });
    }

    public static async Task<McpToolResult> ListPlantsAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetOptionalBool(args, "includeArchived", out var includeArchived, out var error)
            || !TryGetListLimit(args, out var limit, out error))
        {
            return McpToolResult.Error(error!);
        }

        var query = GetOptionalString(args, "query")?.Trim();
        var plants = await CatalogueEndpoints.ListPlantsAsync(db, includeArchived ?? false, cancellationToken);
        if (!string.IsNullOrEmpty(query))
        {
            plants = plants.Where(p => MatchesPlant(p, query)).ToList();
        }

        var totalCount = plants.Count;
        var truncated = totalCount > limit;
        if (truncated)
        {
            plants = plants.Take(limit).ToList();
        }

        return McpToolResult.Ok(new { plants, totalCount, truncated });
    }

    public static async Task<McpToolResult> GetPlantAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetRequiredGuid(args, "plantId", out var plantId, out var error))
        {
            return McpToolResult.Error(error!);
        }

        var plant = await CatalogueEndpoints.GetPlantAsync(db, plantId, cancellationToken);
        if (plant is null)
        {
            return McpToolResult.Error("Plant not found.");
        }

        var notes = await db.PlantNotes
            .AsNoTracking()
            .Where(note => note.PlantId == plantId)
            .OrderByDescending(note => note.CreatedAt)
            .Join(db.Users, note => note.AddedBy, user => user.Id, (note, user) => new
            {
                note.Id,
                note.Text,
                AddedBy = user.UserName ?? "Someone",
                note.CreatedAt,
            })
            .ToListAsync(cancellationToken);

        return McpToolResult.Ok(new { plant, notes });
    }

    public static async Task<McpToolResult> ListPurchasesAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken))
        {
            return McpToolResult.Error(PurchasesTurnedOff);
        }

        if (!TryGetOptionalBool(args, "includeVoided", out var includeVoided, out var boolError))
        {
            return McpToolResult.Error(boolError!);
        }

        if (!TryGetOptionalGuid(args, "supplierId", out var supplierId, out var guidError))
        {
            return McpToolResult.Error(guidError!);
        }

        if (!TryGetListLimit(args, out var limit, out var limitError))
        {
            return McpToolResult.Error(limitError!);
        }

        var purchases = await PurchaseEndpoints.ListAsync(db, includeVoided ?? false, supplierId, cancellationToken);
        var totalCount = purchases.Count;
        var truncated = totalCount > limit;
        if (truncated)
        {
            purchases = purchases.Take(limit).ToList();
        }

        return McpToolResult.Ok(new { purchases, totalCount, truncated });
    }

    public static async Task<McpToolResult> GetPurchaseAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken))
        {
            return McpToolResult.Error(PurchasesTurnedOff);
        }

        if (!TryGetRequiredGuid(args, "purchaseId", out var purchaseId, out var error))
        {
            return McpToolResult.Error(error!);
        }

        var purchase = await PurchaseEndpoints.GetPurchaseAsync(purchaseId, db, cancellationToken);
        return purchase is null
            ? McpToolResult.Error("Purchase not found.")
            : McpToolResult.Ok(new { purchase });
    }

    public static async Task<McpToolResult> ListSeedStockAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetOptionalGuid(args, "plantId", out var plantId, out var plantError))
        {
            return McpToolResult.Error(plantError!);
        }

        if (!TryGetOptionalGuid(args, "locationId", out var locationId, out var locError))
        {
            return McpToolResult.Error(locError!);
        }

        if (!TryGetOptionalGuid(args, "purchaseId", out var purchaseId, out var purError))
        {
            return McpToolResult.Error(purError!);
        }

        if (!TryGetOptionalBool(args, "includeFinished", out var includeFinished, out var boolError))
        {
            return McpToolResult.Error(boolError!);
        }

        if (!TryGetListLimit(args, out var limit, out var limitError))
        {
            return McpToolResult.Error(limitError!);
        }

        var items = await SeedStockEndpoints.ListAsync(user, db, plantId, locationId, purchaseId, includeFinished ?? false, cancellationToken);
        var totalCount = items.Count;
        var truncated = totalCount > limit;
        if (truncated)
        {
            items = items.Take(limit).ToList();
        }

        return McpToolResult.Ok(new { seedStock = items, totalCount, truncated });
    }

    public static async Task<McpToolResult> GetSeedStockAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetRequiredGuid(args, "seedStockId", out var seedStockId, out var error))
        {
            return McpToolResult.Error(error!);
        }

        var detail = await SeedStockReads.GetDetailAsync(seedStockId, db, showCosts: true, cancellationToken);
        return detail is null
            ? McpToolResult.Error("Seed stock item not found.")
            : McpToolResult.Ok(detail);
    }

    public static async Task<McpToolResult> ListLifecyclesAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (!TryGetOptionalBool(args, "gapsOnly", out var gapsOnly, out var gapsError))
        {
            return McpToolResult.Error(gapsError!);
        }

        if (!TryGetOptionalBool(args, "includeFinished", out var includeFinished, out var finError))
        {
            return McpToolResult.Error(finError!);
        }

        if (!TryGetListLimit(args, out var limit, out var limitError))
        {
            return McpToolResult.Error(limitError!);
        }

        var query = GetOptionalString(args, "query");
        var stage = GetOptionalString(args, "stage");
        var lifecycles = await LifecycleEndpoints.ListAsync(
            user, db, store, clock, query, stage, gapsOnly ?? false, includeFinished ?? false, cancellationToken);
        var totalCount = lifecycles.Count;
        var truncated = totalCount > limit;
        if (truncated)
        {
            lifecycles = lifecycles.Take(limit).ToList();
        }

        // Places keep their names and tray counts; the photos and map outlines are for the screen.
        lifecycles = [.. lifecycles.Select(item => item with
        {
            Places = item.Places?.Select(place => place with { Media = null }).ToList(),
        })];

        return McpToolResult.Ok(new { lifecycles, totalCount, truncated });
    }

    public static async Task<McpToolResult> GetLifecycleAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var kind = GetOptionalString(args, "kind");
        if (string.IsNullOrWhiteSpace(kind))
        {
            return McpToolResult.Error("'kind' must be 'seed-stock' or 'batch'.");
        }

        if (!TryGetRequiredGuid(args, "id", out var id, out var error))
        {
            return McpToolResult.Error(error!);
        }

        var (invalidKind, detail) = await LifecycleEndpoints.GetDetailAsync(kind, id, user, db, store, clock, cancellationToken);
        if (invalidKind)
        {
            return McpToolResult.Error("'kind' must be 'seed-stock' or 'batch'.");
        }

        if (detail is null)
        {
            return McpToolResult.Error("Lifecycle not found.");
        }

        var compact = detail with
        {
            Timeline = detail.Timeline.Select(item => item with { LocationMedia = null }).ToList(),
        };
        return McpToolResult.Ok(compact);
    }

    public static async Task<McpToolResult> ListLocationsAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetOptionalBool(args, "includeArchived", out var includeArchived, out var error)
            || !TryGetListLimit(args, out var limit, out error))
        {
            return McpToolResult.Error(error!);
        }

        var locations = await CatalogueEndpoints.ListLocationsAsync(db, includeArchived ?? false, cancellationToken);
        var totalCount = locations.Count;
        var truncated = totalCount > limit;
        if (truncated)
        {
            locations = locations.Take(limit).ToList();
        }

        return McpToolResult.Ok(new { locations, totalCount, truncated });
    }

    private static bool MatchesSupplier(CatalogueEndpoints.SupplierResponse supplier, string query) =>
        ContainsIgnoreCase(supplier.Name, query)
        || ContainsIgnoreCase(supplier.Supplies, query)
        || ContainsIgnoreCase(supplier.Email, query)
        || ContainsIgnoreCase(supplier.AccountReference, query);

    private static bool MatchesPlant(CatalogueEndpoints.PlantResponse plant, string query) =>
        ContainsIgnoreCase(plant.CommonName, query)
        || ContainsIgnoreCase(plant.Variety, query)
        || ContainsIgnoreCase(plant.BotanicalName, query)
        || ContainsIgnoreCase(plant.Category, query);

    private static bool ContainsIgnoreCase(string? source, string value) =>
        source is not null && source.Contains(value, StringComparison.OrdinalIgnoreCase);
}
