using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using static Hortiplanner.Api.Mcp.McpProtocol;

namespace Hortiplanner.Api.Mcp;

/// <summary>Declares all MCP tools with JSON schemas and routes tool calls to read or write handlers.</summary>
internal static class McpToolCatalog
{
    public static readonly IReadOnlyList<McpToolDefinition> All =
    [
        .. BuildCatalogueReadTools(),
        .. BuildOperationsReadTools(),
        .. BuildCatalogueWriteTools(),
        .. BuildBuyingWriteTools(),
        .. BuildProvenanceWriteTools(),
    ];

    private static readonly IReadOnlyList<McpToolDefinition> ReadOnlyTools =
        All.Where(tool => !tool.RequiresWrite).ToArray();

    private static readonly Dictionary<string, McpToolDefinition> ByName =
        All.ToDictionary(tool => tool.Name, StringComparer.Ordinal);

    public static IReadOnlyList<McpToolDefinition> ForUser(ClaimsPrincipal user) =>
        AccountServices.CanWriteWithToken(user) ? All : ReadOnlyTools;

    public static McpToolDefinition? Find(string name) => ByName.GetValueOrDefault(name);

    public static Task<McpToolResult> ExecuteAsync(
        string name,
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken) =>
        name switch
        {
            "list_suppliers" => McpReadTools.ListSuppliersAsync(args, db, cancellationToken),
            "get_supplier" => McpReadTools.GetSupplierAsync(args, db, cancellationToken),
            "list_plants" => McpReadTools.ListPlantsAsync(args, db, cancellationToken),
            "get_plant" => McpReadTools.GetPlantAsync(args, db, cancellationToken),
            "list_purchases" => McpReadTools.ListPurchasesAsync(args, db, cancellationToken),
            "get_purchase" => McpReadTools.GetPurchaseAsync(args, db, cancellationToken),
            "list_seed_stock" => McpReadTools.ListSeedStockAsync(args, user, db, cancellationToken),
            "get_seed_stock" => McpReadTools.GetSeedStockAsync(args, db, cancellationToken),
            "list_lifecycles" => McpReadTools.ListLifecyclesAsync(args, user, db, store, clock, cancellationToken),
            "get_lifecycle" => McpReadTools.GetLifecycleAsync(args, user, db, store, clock, cancellationToken),
            "list_locations" => McpReadTools.ListLocationsAsync(args, db, cancellationToken),
            "upsert_supplier" => McpWriteTools.UpsertSupplierAsync(args, db, cancellationToken),
            "upload_supplier_logo" => McpWriteTools.UploadSupplierLogoAsync(args, db, cancellationToken),
            "upload_purchase_receipt" => McpWriteTools.UploadPurchaseReceiptAsync(args, user, db, cancellationToken),
            "upsert_plant" => McpWriteTools.UpsertPlantAsync(args, user, db, cancellationToken),
            "update_seed_stock" => McpWriteTools.UpdateSeedStockAsync(args, user, db, cancellationToken),
            "confirm_seed_balance" => McpWriteTools.ConfirmSeedBalanceAsync(args, user, db, store, cancellationToken),
            "link_seed_stock_purchase" => McpWriteTools.LinkSeedStockPurchaseAsync(args, user, db, cancellationToken),
            "set_purchase_line_not_for_nursery" => McpWriteTools.SetPurchaseLineNotForNurseryAsync(args, user, db, cancellationToken),
            "link_batch_source" => McpWriteTools.LinkBatchSourceAsync(args, user, db, store, cancellationToken),
            _ => Task.FromResult(McpToolResult.Error($"Unknown tool '{name}'.")),
        };

    private static McpToolDefinition ReadTool(string name, string description, object properties, params string[] required) =>
        new(
            name,
            description,
            Schema(properties, required),
            new McpToolAnnotations(ReadOnlyHint: true, IdempotentHint: true),
            RequiresWrite: false);

    private static McpToolDefinition WriteTool(string name, string description, bool idempotent, object properties, params string[] required) =>
        new(
            name,
            description,
            Schema(properties, required),
            new McpToolAnnotations(ReadOnlyHint: false, IdempotentHint: idempotent),
            RequiresWrite: true);

    private static object Schema(object properties, string[] required) =>
        required.Length == 0
            ? new { type = "object", properties, additionalProperties = false }
            : new { type = "object", properties, required, additionalProperties = false };

    private static object Prop(string type, string description) => new { type, description };

    private static object NullableProp(string type, string description) => new { type = new[] { type, "null" }, description };

    private static McpToolDefinition[] BuildCatalogueReadTools() =>
    [
        ReadTool(
            "list_suppliers",
            "List suppliers in Hortiplanner with contact details, registrations, logo presence and spend totals.",
            new
            {
                includeArchived = Prop("boolean", "Include archived suppliers. Defaults to false."),
                query = Prop("string", "Optional case-insensitive filter matching name, supplies, email or account reference."),
                limit = Prop("integer", "Maximum number of suppliers to return (1 to 500, defaults to 200)."),
            }),
        ReadTool(
            "get_supplier",
            "Get one supplier by ID along with its active purchases when Purchases is enabled.",
            new { supplierId = Prop("string", "Supplier UUID.") },
            "supplierId"),
        ReadTool(
            "list_plants",
            "List plants in the nursery catalogue with botanical names, care details, Xylella status and prices.",
            new
            {
                includeArchived = Prop("boolean", "Include archived plants. Defaults to false."),
                query = Prop("string", "Optional case-insensitive filter matching common name, variety, botanical name or category."),
                limit = Prop("integer", "Maximum number of plants to return (1 to 500, defaults to 200)."),
            }),
        ReadTool(
            "get_plant",
            "Get one plant by ID along with its recorded growing notes.",
            new { plantId = Prop("string", "Plant UUID.") },
            "plantId"),
        ReadTool(
            "list_locations",
            "List nursery locations with their kind, hierarchy path and label code. SeedStore and SeedBox hold seed and other boxes only.",
            new
            {
                includeArchived = Prop("boolean", "Include archived locations. Defaults to false."),
                limit = Prop("integer", "Maximum number of locations to return (1 to 500, defaults to 200)."),
            }),
    ];

    private static McpToolDefinition[] BuildOperationsReadTools() =>
    [
        ReadTool(
            "list_purchases",
            "List supplier purchases and their invoice lines. Requires the Purchases feature to be enabled.",
            new
            {
                includeVoided = Prop("boolean", "Include voided purchases. Defaults to false."),
                supplierId = Prop("string", "Optional supplier UUID filter."),
                limit = Prop("integer", "Maximum number of purchases to return (1 to 500, defaults to 200)."),
            }),
        ReadTool(
            "get_purchase",
            "Get one purchase and its lines by ID. Requires the Purchases feature to be enabled.",
            new { purchaseId = Prop("string", "Purchase UUID.") },
            "purchaseId"),
        ReadTool(
            "list_seed_stock",
            "List seed stock held before sowing with picture source, main packet photo ID, remaining balances, own-saved seed provenance, parent batch codes, linked purchases and costs.",
            new
            {
                plantId = Prop("string", "Optional plant UUID filter."),
                locationId = Prop("string", "The location UUID includes seed in every place inside it, including nested seed boxes."),
                purchaseId = Prop("string", "Optional purchase UUID filter."),
                includeFinished = Prop("boolean", "Include finished and discarded stock. Defaults to false."),
                limit = Prop("integer", "Maximum number of seed stock items to return (1 to 500, defaults to 200)."),
            }),
        ReadTool(
            "get_seed_stock",
            "Get full details for one seed stock item, including own-saved seed provenance, parent batch link, sown batches, adjustments and passports.",
            new { seedStockId = Prop("string", "Seed stock UUID.") },
            "seedStockId"),
        ReadTool(
            "list_lifecycles",
            "List provenance-first plant lifecycles combining seed stock (including own-saved seed), batches with their purpose, stages and traceability gaps.",
            new
            {
                query = Prop("string", "Optional search text."),
                stage = Prop("string", "Optional stage filter."),
                gapsOnly = Prop("boolean", "Only return lifecycles with provenance gaps: a missing plant, supplier invoice or country of origin. Missing costs aren't included. Defaults to false."),
                includeFinished = Prop("boolean", "Include finished lifecycles. Defaults to false."),
                limit = Prop("integer", "Maximum number of lifecycles to return (1 to 500, defaults to 200)."),
            }),
        ReadTool(
            "get_lifecycle",
            "Get the full chronological timeline for a seed stock lot or standalone batch, including batch purpose, own-saved seed provenance and container kinds.",
            new
            {
                kind = Prop("string", "Either 'seed-stock' or 'batch'."),
                id = Prop("string", "UUID of the seed stock item or batch."),
            },
            "kind",
            "id"),
    ];

    private static McpToolDefinition[] BuildCatalogueWriteTools() =>
    [
        WriteTool(
            "upsert_supplier",
            "Create a new supplier or update an existing supplier's fields. Only fields included in the request are modified on update.",
            idempotent: false,
            new
            {
                supplierId = NullableProp("string", "Existing supplier UUID to update. Omit to create a new supplier."),
                name = Prop("string", "Supplier name (required when creating)."),
                contactName = NullableProp("string", "Primary contact person name."),
                phone = NullableProp("string", "Phone number."),
                email = NullableProp("string", "Email address."),
                address = NullableProp("string", "Postal address."),
                accountReference = NullableProp("string", "Nursery account or customer reference with this supplier."),
                supplies = NullableProp("string", "What this supplier provides, such as seed, plugs or sundries."),
                typicalLeadTimeDays = NullableProp("integer", "Typical delivery lead time in days."),
                passportRegistrationNumber = NullableProp("string", "Plant passport registration number."),
                otherRegistrations = NullableProp("string", "Other registration numbers, such as seed marketing standards."),
                notes = NullableProp("string", "Notes about this supplier."),
            }),
        WriteTool(
            "upload_supplier_logo",
            "Upload or replace a supplier's logo image (PNG, JPEG or WebP, up to 2 MB) using base64-encoded image bytes.",
            idempotent: true,
            new
            {
                supplierId = Prop("string", "Supplier UUID."),
                contentType = Prop("string", "Image MIME type: image/png, image/jpeg or image/webp."),
                base64Data = Prop("string", "Base64-encoded image bytes (raw base64 or data URI)."),
            },
            "supplierId",
            "base64Data"),
        WriteTool(
            "upsert_plant",
            "Create a new plant or update an existing plant's catalogue fields. Providing 'notes' appends a growing note.",
            idempotent: false,
            new
            {
                plantId = NullableProp("string", "Existing plant UUID to update. Omit to create a new plant."),
                commonName = Prop("string", "Common name (required when creating)."),
                variety = NullableProp("string", "Cultivar or variety name."),
                botanicalName = NullableProp("string", "Botanical name (genus and species)."),
                category = NullableProp("string", "Plant category, such as Herb, Perennial or Vegetable."),
                position = NullableProp("string", "Light and position preference."),
                watering = NullableProp("string", "Watering guidance."),
                hardiness = NullableProp("string", "Hardiness rating or notes."),
                xylellaHost = NullableProp("boolean", "Whether this plant is a Xylella host, or null if unchecked. Automatically determined from clear botanical names when omitted on unchecked plants."),
                protectedVariety = Prop("boolean", "Whether this plant is a protected variety (PBR)."),
                vatBand = Prop("string", "VAT rate band: Standard, Reduced or Zero."),
                notes = NullableProp("string", "Optional growing note text to append to the plant."),
            }),
    ];

    private static McpToolDefinition[] BuildBuyingWriteTools() =>
    [
        WriteTool(
            "upload_purchase_receipt",
            "Attach a PDF or image receipt (PDF, JPEG, PNG or WebP, up to 10 MB) to an active purchase using base64-encoded bytes. Requires the Purchases feature to be enabled.",
            idempotent: false,
            new
            {
                purchaseId = Prop("string", "Purchase UUID."),
                base64Data = Prop("string", "Base64-encoded PDF or image bytes (raw base64 or data URI, up to 10 MB decoded)."),
                contentType = Prop("string", "Optional MIME type: application/pdf, image/jpeg, image/png or image/webp."),
            },
            "purchaseId",
            "base64Data"),
    ];

    private static McpToolDefinition[] BuildProvenanceWriteTools() =>
    [
        BuildUpdateSeedStockTool(),
        BuildConfirmSeedBalanceTool(),
        WriteTool(
            "link_seed_stock_purchase",
            "Retrospectively link an unlinked seed stock item to a non-voided seed purchase line.",
            idempotent: false,
            new
            {
                seedStockId = Prop("string", "Seed stock UUID."),
                purchaseLineId = Prop("string", "Purchase line UUID (must be a Seed line on an active purchase)."),
                fillMissingDetails = Prop("boolean", "Fill missing supplier and reference from the purchase. Defaults to true."),
            },
            "seedStockId",
            "purchaseLineId"),
        WriteTool(
            "set_purchase_line_not_for_nursery",
            "Mark a purchase line as not for the nursery (bought for personal or family use) or count it for the nursery again, instead of voiding the invoice. A marked line never becomes stock, its seed stock is set aside, and it is left out of spending figures unless the nursery counts it. Refused for a line a batch or sown seed came from.",
            idempotent: true,
            new
            {
                purchaseId = Prop("string", "Purchase UUID."),
                purchaseLineId = Prop("string", "Purchase line UUID on that purchase."),
                notForNursery = Prop("boolean", "True to mark the line as not for the nursery, false to count it for the nursery again."),
            },
            "purchaseId",
            "purchaseLineId",
            "notForNursery"),
        WriteTool(
            "link_batch_source",
            "Retrospectively link an unlinked batch to either a seed stock item or a purchase line. When linking to seed stock and seedStockUsed is omitted with leaveUnmeasured false, seed usage is derived automatically from sowing details when unambiguous.",
            idempotent: false,
            new
            {
                batchId = Prop("string", "Batch UUID."),
                seedStockId = NullableProp("string", "Seed stock UUID to link to (for seed batches)."),
                seedStockUsed = NullableProp("number", "Optional amount of seed stock drawn down by this batch."),
                leaveUnmeasured = Prop("boolean", "Leave seedStockUsed unmeasured instead of deriving from sowing details. Defaults to false."),
                purchaseLineId = NullableProp("string", "Purchase line UUID to link to directly."),
                fillMissingDetails = Prop("boolean", "Fill missing supplier, lot and sow-by details. Defaults to true."),
                replaceSupplier = Prop("boolean", "Allow replacing an already-recorded supplier when linking to a purchase line. Defaults to false."),
            },
            "batchId"),
    ];

    private static McpToolDefinition BuildUpdateSeedStockTool() =>
        WriteTool(
            "update_seed_stock",
            "Update an existing seed stock item's metadata (plant match, supplier, storage location, lot reference, sow-by date, origin, own-saved seed provenance or notes).",
            idempotent: true,
            new
            {
                seedStockId = Prop("string", "Seed stock UUID."),
                description = Prop("string", "Seed stock description."),
                plantId = NullableProp("string", "Matched plant UUID, or null to clear."),
                supplierId = NullableProp("string", "Supplier UUID, or null to clear."),
                locationId = NullableProp("string", "Storage location UUID, or null to clear."),
                unit = Prop("string", "Stock unit: Packets, Seeds or Grams (cannot change once sown or adjusted)."),
                initialAmount = Prop("number", "Initial quantity held (editable on open lots before balance confirmation, provided it still covers measured sowings)."),
                seedsPerPacket = NullableProp("integer", "Approximate number of seeds per packet."),
                packetSays = NullableProp("string", "Wording printed on the packet."),
                sourceReference = NullableProp("string", "Lot number or supplier reference."),
                sowBy = NullableProp("string", "Sow-by date in YYYY-MM-DD or YYYY-MM format."),
                originCountry = NullableProp("string", "Two-letter ISO country code, such as GB. It can only be null while UK plant passports are turned off, or if it was never set."),
                supplierDocumentRef = NullableProp("string", "Supplier invoice or document reference."),
                notes = NullableProp("string", "Notes about this seed stock."),
                syncPurchaseLineQuantity = Prop("boolean", "When true on purchase-linked Packets stock, also atomically updates the linked purchase line quantity to match initialAmount while keeping line totals intact."),
                ownSavedSeed = Prop("boolean", "Whether this seed was saved from the nursery's own plants (cannot be set when linked to a commercial purchase invoice)."),
                parentBatchId = NullableProp("string", "Optional parent batch UUID that own-saved seed was harvested from, or null to clear."),
            },
            "seedStockId");

    private static McpToolDefinition BuildConfirmSeedBalanceTool() =>
        WriteTool(
            "confirm_seed_balance",
            "Confirm the remaining seed stock balance for a packet or lot with unmeasured sowings. Set remainingAmount to 0 to mark the lot finished, or to a positive remaining amount to distribute seed used across unmeasured batches.",
            idempotent: true,
            new
            {
                seedStockId = Prop("string", "Seed stock UUID to confirm."),
                remainingAmount = Prop("number", "Confirmed remaining balance (0 marks the lot finished; positive allocates usage across unmeasured batches)."),
                seedsPerPacket = NullableProp("integer", "Approximate seeds per packet to record alongside confirmation."),
                note = NullableProp("string", "Optional note explaining the confirmed balance."),
                requestId = NullableProp("string", "Optional UUID for idempotent retries."),
            },
            "seedStockId",
            "remainingAmount");
}
