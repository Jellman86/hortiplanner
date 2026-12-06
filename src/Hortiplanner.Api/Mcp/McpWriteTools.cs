using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Lookup;
using Hortiplanner.Api.Production;
using Hortiplanner.Api.Work;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using static Hortiplanner.Api.Mcp.McpProtocol;

namespace Hortiplanner.Api.Mcp;

/// <summary>Write and enrichment MCP tools requiring a read-and-write owner API token.</summary>
internal static class McpWriteTools
{
    public static async Task<McpToolResult> UpsertSupplierAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetOptionalGuid(args, "supplierId", out var supplierId, out var idError))
        {
            return McpToolResult.Error(idError!);
        }

        var created = supplierId is null;
        Supplier? supplier;
        if (created)
        {
            var name = Clean(GetOptionalString(args, "name"));
            if (name is null)
            {
                return McpToolResult.Error("'name' is required when creating a supplier.");
            }

            supplier = new Supplier { Name = name };
            db.Suppliers.Add(supplier);
        }
        else
        {
            supplier = await db.Suppliers.FindAsync([supplierId!.Value], cancellationToken);
            if (supplier is null)
            {
                return McpToolResult.Error("Supplier not found.");
            }
        }

        if (ApplySupplierFields(args, supplier) is { } validationError)
        {
            return McpToolResult.Error(validationError);
        }

        if (await TrySaveCatalogueAsync(db, "A supplier with that name already exists.", cancellationToken) is { } saveError)
        {
            return McpToolResult.Error(saveError);
        }

        var all = await CatalogueEndpoints.ListAllSuppliersAsync(db, includeArchived: true, includeSpend: true, cancellationToken);
        var saved = all.First(s => s.Id == supplier.Id);
        return McpToolResult.Ok(new { created, supplier = saved });
    }

    public static async Task<McpToolResult> UploadSupplierLogoAsync(
        JsonElement args,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetRequiredGuid(args, "supplierId", out var supplierId, out var idError))
        {
            return McpToolResult.Error(idError!);
        }

        var rawBase64 = GetOptionalString(args, "base64Data")?.Trim();
        if (string.IsNullOrEmpty(rawBase64))
        {
            return McpToolResult.Error("'base64Data' is required.");
        }

        if (!TryDecodeBase64Image(rawBase64, out var content))
        {
            return McpToolResult.Error("'base64Data' is not valid base64 data.");
        }

        var declaredType = NormalizeContentType(GetOptionalString(args, "contentType"));
        var detectedType = CatalogueEndpoints.DetectLogoContentType(content);
        if (declaredType is not null && detectedType is not null && !string.Equals(declaredType, detectedType, StringComparison.OrdinalIgnoreCase))
        {
            return McpToolResult.Error($"Declared contentType '{declaredType}' does not match detected image format '{detectedType}'.");
        }

        var outcome = await CatalogueEndpoints.SaveSupplierLogoBytesAsync(supplierId, content, db, cancellationToken);
        return outcome.StatusCode switch
        {
            StatusCodes.Status204NoContent => McpToolResult.Ok(new
            {
                supplierId,
                contentType = outcome.DetectedContentType,
                sizeBytes = content.Length,
            }),
            StatusCodes.Status404NotFound => McpToolResult.Error("Supplier not found."),
            StatusCodes.Status413PayloadTooLarge => McpToolResult.Error("Logo exceeds the 2 MB size limit."),
            StatusCodes.Status415UnsupportedMediaType => McpToolResult.Error("Unsupported logo format. Use PNG, JPEG or WebP."),
            _ => McpToolResult.Error("Could not save the supplier logo."),
        };
    }

    public static async Task<McpToolResult> UpsertPlantAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetOptionalGuid(args, "plantId", out var plantId, out var idError))
        {
            return McpToolResult.Error(idError!);
        }

        var created = plantId is null;
        Plant? plant;
        if (created)
        {
            var commonName = Clean(GetOptionalString(args, "commonName"));
            if (commonName is null)
            {
                return McpToolResult.Error("'commonName' is required when creating a plant.");
            }

            plant = new Plant { CommonName = commonName };
            db.Plants.Add(plant);
        }
        else
        {
            plant = await db.Plants.Include(p => p.Prices).FirstOrDefaultAsync(p => p.Id == plantId!.Value, cancellationToken);
            if (plant is null)
            {
                return McpToolResult.Error("Plant not found.");
            }
        }

        if (ApplyPlantFields(args, plant, out var noteText) is { } validationError)
        {
            return McpToolResult.Error(validationError);
        }

        if (noteText is not null)
        {
            db.PlantNotes.Add(new PlantNote
            {
                PlantId = plant.Id,
                Text = noteText,
                AddedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
            });
        }

        if (await TrySaveCatalogueAsync(db, "A plant with that common name and variety already exists.", cancellationToken) is { } saveError)
        {
            return McpToolResult.Error(saveError);
        }

        var all = await CatalogueEndpoints.ListPlantsAsync(db, includeArchived: true, cancellationToken);
        var saved = all.First(p => p.Id == plant.Id);
        return McpToolResult.Ok(new { created, plant = saved, noteAdded = noteText is not null });
    }

    public static async Task<McpToolResult> UpdateSeedStockAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!TryGetRequiredGuid(args, "seedStockId", out var seedStockId, out var idError))
        {
            return McpToolResult.Error(idError!);
        }

        var existing = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == seedStockId, cancellationToken);
        if (existing is null)
        {
            return McpToolResult.Error("Seed stock item not found.");
        }

        var (request, buildError) = BuildSeedStockUpdateRequest(args, existing);
        if (buildError is not null)
        {
            return McpToolResult.Error(buildError);
        }

        var result = await SeedStockEndpoints.UpdateAsync(seedStockId, request!, user, db, cancellationToken);
        if (DescribeSeedStockResult(result) is { } failure)
        {
            return McpToolResult.Error(failure);
        }

        var detail = await SeedStockReads.GetDetailAsync(seedStockId, db, showCosts: true, cancellationToken);
        return McpToolResult.Ok(detail!);
    }

    public static async Task<McpToolResult> LinkSeedStockPurchaseAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken))
        {
            return McpToolResult.Error("Purchases is turned off in Settings, Features.");
        }

        if (!TryGetRequiredGuid(args, "seedStockId", out var seedStockId, out var stockError))
        {
            return McpToolResult.Error(stockError!);
        }

        if (!TryGetRequiredGuid(args, "purchaseLineId", out var purchaseLineId, out var lineError))
        {
            return McpToolResult.Error(lineError!);
        }

        if (!TryGetOptionalBool(args, "fillMissingDetails", out var fillMissing, out var boolError))
        {
            return McpToolResult.Error(boolError!);
        }

        var result = await SeedStockLinking.LinkPurchaseLineAsync(
            seedStockId,
            new SeedStockLinking.LinkSeedStockPurchaseRequest(purchaseLineId, fillMissing ?? true),
            user,
            db,
            cancellationToken);

        return result switch
        {
            Ok<SeedStockLinking.LinkSeedStockResult> ok => McpToolResult.Ok(ok.Value!),
            Conflict<SeedStockEndpoints.SeedStockRefused> conflict => McpToolResult.Error($"Cannot link seed stock: {conflict.Value?.Problem}."),
            NotFound => McpToolResult.Error("Seed stock item or purchase line not found."),
            _ => McpToolResult.Error("Invalid request to link seed stock to purchase line."),
        };
    }

    public static async Task<McpToolResult> LinkBatchSourceAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        if (!TryGetRequiredGuid(args, "batchId", out var batchId, out var batchError))
        {
            return McpToolResult.Error(batchError!);
        }

        if (!TryGetOptionalGuid(args, "seedStockId", out var seedStockId, out var stockError)
            || !TryGetOptionalDecimal(args, "seedStockUsed", out var seedStockUsed, out stockError)
            || !TryGetOptionalGuid(args, "purchaseLineId", out var purchaseLineId, out stockError)
            || !TryGetOptionalBool(args, "fillMissingDetails", out var fillMissing, out stockError)
            || !TryGetOptionalBool(args, "replaceSupplier", out var replaceSupplier, out stockError))
        {
            return McpToolResult.Error(stockError!);
        }

        if (purchaseLineId is not null && !await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken))
        {
            return McpToolResult.Error("Purchases is turned off in Settings, Features.");
        }

        var result = await BatchSourceLinking.LinkAsync(
            batchId,
            new BatchSourceLinking.LinkBatchSourceRequest(
                seedStockId,
                seedStockUsed,
                purchaseLineId,
                fillMissing ?? true,
                replaceSupplier ?? false),
            user,
            db,
            store,
            cancellationToken);

        return result switch
        {
            Ok<BatchSourceLinking.BatchLinkResult> ok => McpToolResult.Ok(ok.Value!),
            Conflict<BatchSourceLinking.LinkBatchRefused> conflict => McpToolResult.Error($"Cannot link batch: {conflict.Value?.Reason}."),
            NotFound => McpToolResult.Error("Batch, seed stock or purchase line not found."),
            _ => McpToolResult.Error("Provide either 'seedStockId' or 'purchaseLineId' (not both) with valid values."),
        };
    }

    private static string? ApplySupplierFields(JsonElement args, Supplier supplier)
    {
        if (HasProperty(args, "name"))
        {
            var name = Clean(GetOptionalString(args, "name"));
            if (name is null)
            {
                return "'name' cannot be empty.";
            }

            supplier.Name = name;
        }

        if (!TryGetOptionalInt(args, "typicalLeadTimeDays", out var leadDays, out var intError))
        {
            return intError;
        }

        if (leadDays is < 0)
        {
            return "'typicalLeadTimeDays' cannot be negative.";
        }

        if (HasProperty(args, "typicalLeadTimeDays"))
        {
            supplier.TypicalLeadTimeDays = leadDays;
        }

        if (!TryApplyOptionalText(args, "contactName", value => supplier.ContactName = value)
            || !TryApplyOptionalText(args, "phone", value => supplier.Phone = value)
            || !TryApplyOptionalText(args, "email", value => supplier.Email = value)
            || !TryApplyOptionalText(args, "address", value => supplier.Address = value)
            || !TryApplyOptionalText(args, "accountReference", value => supplier.AccountReference = value)
            || !TryApplyOptionalText(args, "supplies", value => supplier.Supplies = value)
            || !TryApplyOptionalText(args, "passportRegistrationNumber", value => supplier.PassportRegistrationNumber = value)
            || !TryApplyOptionalText(args, "otherRegistrations", value => supplier.OtherRegistrations = value)
            || !TryApplyOptionalText(args, "notes", value => supplier.Notes = value))
        {
            return "Text fields must be strings or null.";
        }

        return null;
    }

    private static string? ApplyPlantFields(JsonElement args, Plant plant, out string? noteText)
    {
        noteText = null;
        if (HasProperty(args, "commonName"))
        {
            var commonName = Clean(GetOptionalString(args, "commonName"));
            if (commonName is null)
            {
                return "'commonName' cannot be empty.";
            }

            plant.CommonName = commonName;
        }

        if (!TryGetOptionalBool(args, "xylellaHost", out var xylellaHost, out var boolError)
            || !TryGetOptionalBool(args, "protectedVariety", out var protectedVariety, out boolError))
        {
            return boolError;
        }

        if (HasProperty(args, "xylellaHost"))
        {
            plant.XylellaHost = xylellaHost;
        }

        if (HasProperty(args, "protectedVariety") && protectedVariety is { } pv)
        {
            plant.ProtectedVariety = pv;
        }

        if (HasProperty(args, "vatBand"))
        {
            var rawBand = GetOptionalString(args, "vatBand");
            if (rawBand is null || !Enum.TryParse<VatBand>(rawBand, ignoreCase: true, out var band))
            {
                return "'vatBand' must be 'Standard', 'Reduced' or 'Zero'.";
            }

            plant.VatBand = band;
        }

        if (!TryApplyOptionalText(args, "variety", value => plant.Variety = value)
            || !TryApplyOptionalText(args, "botanicalName", value => plant.BotanicalName = value)
            || !TryApplyOptionalText(args, "category", value => plant.Category = value)
            || !TryApplyOptionalText(args, "position", value => plant.Position = value)
            || !TryApplyOptionalText(args, "watering", value => plant.Watering = value)
            || !TryApplyOptionalText(args, "hardiness", value => plant.Hardiness = value))
        {
            return "Text fields must be strings or null.";
        }

        return TryReadPlantNote(args, out noteText);
    }

    private static string? TryReadPlantNote(JsonElement args, out string? noteText)
    {
        noteText = null;
        if (!HasProperty(args, "notes"))
        {
            return null;
        }

        if (!TryGetOptionalNullableString(args, "notes", out var rawNote))
        {
            return "'notes' must be a string or null.";
        }

        noteText = Clean(rawNote);
        return noteText is { Length: > PlantCardEndpoints.MostNoteLength }
            ? $"'notes' must be at most {PlantCardEndpoints.MostNoteLength} characters."
            : null;
    }

    private static (SeedStockEndpoints.UpdateSeedStockRequest? Request, string? Error) BuildSeedStockUpdateRequest(
        JsonElement args,
        SeedStock existing)
    {
        if (!TryGetOptionalGuid(args, "plantId", out var plantId, out var err)
            || !TryGetOptionalGuid(args, "supplierId", out var supplierId, out err)
            || !TryGetOptionalGuid(args, "locationId", out var locationId, out err)
            || !TryGetOptionalDecimal(args, "initialAmount", out var initialAmount, out err)
            || !TryGetOptionalInt(args, "seedsPerPacket", out var seedsPerPacket, out err)
            || !TryGetOptionalDateOnly(args, "sowBy", out var sowBy, out err))
        {
            return (null, err);
        }

        var unit = existing.Unit;
        if (HasProperty(args, "unit"))
        {
            var rawUnit = GetOptionalString(args, "unit");
            if (rawUnit is null || !Enum.TryParse<SeedStockUnit>(rawUnit, ignoreCase: true, out unit))
            {
                return (null, "'unit' must be 'Packets', 'Seeds' or 'Grams'.");
            }
        }

        var description = HasProperty(args, "description") ? GetOptionalString(args, "description") ?? string.Empty : existing.Description;
        var originCountry = HasProperty(args, "originCountry") ? GetOptionalString(args, "originCountry") ?? string.Empty : existing.OriginCountry;
        var sourceRef = ReadOptionalOverride(args, "sourceReference", existing.SourceReference, out var textErr);
        var packetSays = ReadOptionalOverride(args, "packetSays", existing.PacketSays, out var packetErr);
        var docRef = ReadOptionalOverride(args, "supplierDocumentRef", existing.SupplierDocumentRef, out var docErr);
        var notes = ReadOptionalOverride(args, "notes", existing.Notes, out var notesErr);
        if ((textErr ?? packetErr ?? docErr ?? notesErr) is { } fieldError)
        {
            return (null, fieldError);
        }

        return (new SeedStockEndpoints.UpdateSeedStockRequest(
            description,
            unit,
            HasProperty(args, "initialAmount") && initialAmount is { } amt ? amt : existing.InitialAmount,
            HasProperty(args, "plantId") ? plantId : existing.PlantId,
            HasProperty(args, "supplierId") ? supplierId : existing.SupplierId,
            HasProperty(args, "locationId") ? locationId : existing.LocationId,
            HasProperty(args, "seedsPerPacket") ? seedsPerPacket : existing.SeedsPerPacket,
            packetSays,
            sourceRef,
            HasProperty(args, "sowBy") ? sowBy : existing.SowBy,
            originCountry,
            docRef,
            notes), null);
    }

    private static string? DescribeSeedStockResult(IResult result) => result switch
    {
        NoContent => null,
        NotFound => "Seed stock item not found.",
        Conflict<SeedStockEndpoints.SeedStockRefused> conflict => $"Cannot update seed stock: {conflict.Value?.Problem}.",
        _ => "One or more seed stock fields or references are not valid.",
    };

    private static async Task<string?> TrySaveCatalogueAsync(
        HortiplannerDbContext db,
        string duplicateMessage,
        CancellationToken cancellationToken)
    {
        try
        {
            await db.SaveChangesAsync(cancellationToken);
            return null;
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return duplicateMessage;
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.CheckViolation or PostgresErrorCodes.ForeignKeyViolation,
        })
        {
            return "One or more field values did not pass validation.";
        }
    }

    private static bool TryApplyOptionalText(JsonElement args, string name, Action<string?> apply)
    {
        if (!HasProperty(args, name))
        {
            return true;
        }

        if (!TryGetOptionalNullableString(args, name, out var raw))
        {
            return false;
        }

        apply(Clean(raw));
        return true;
    }

    private static string? ReadOptionalOverride(JsonElement args, string name, string? existing, out string? error)
    {
        error = null;
        if (!HasProperty(args, name))
        {
            return existing;
        }

        if (!TryGetOptionalNullableString(args, name, out var raw))
        {
            error = $"'{name}' must be a string or null.";
            return existing;
        }

        return raw;
    }

    private static bool TryDecodeBase64Image(string input, out byte[] bytes)
    {
        bytes = [];
        var payload = input;
        if (payload.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
        {
            var comma = payload.IndexOf(',', StringComparison.Ordinal);
            if (comma < 0)
            {
                return false;
            }

            payload = payload[(comma + 1)..];
        }

        try
        {
            bytes = Convert.FromBase64String(payload);
            return bytes.Length > 0;
        }
        catch (FormatException)
        {
            return false;
        }
    }

    private static string? NormalizeContentType(string? contentType)
    {
        var cleaned = Clean(contentType)?.ToLowerInvariant();
        return string.Equals(cleaned, "image/jpg", StringComparison.Ordinal) ? "image/jpeg" : cleaned;
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
