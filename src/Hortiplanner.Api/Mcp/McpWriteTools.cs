using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Buying;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Lookup;
using Hortiplanner.Api.Passports;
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
    private const int MaxShortFieldLength = 200;
    private const int MaxDescriptionLength = 300;
    private const int MaxLongFieldLength = 2000;
    private const int MaxPassportNumberLength = 100;
    private const int MaxOtherRegistrationsLength = 500;
    private const int MaxLogoBase64Chars = (CatalogueEndpoints.LargestSupplierLogo * 4 / 3) + 4;
    private const int MaxReceiptBase64Chars = (PurchaseEndpoints.MaxReceiptBytes * 4 / 3) + 4;
    private const string PurchasesTurnedOff = "Purchases is turned off in Settings, Features.";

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
            if (!TryGetRequiredText(args, "name", MaxShortFieldLength, out var name, out var nameError))
            {
                return McpToolResult.Error(nameError!);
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

        var saved = (await CatalogueEndpoints.ListAllSuppliersAsync(db, includeArchived: true, includeSpend: true, cancellationToken, supplier.Id)).First();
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

        if (!TryDecodeBase64Payload(rawBase64, CatalogueEndpoints.LargestSupplierLogo, MaxLogoBase64Chars, "Logo exceeds the 2 MB size limit.", out var content, out var decodeError))
        {
            return McpToolResult.Error(decodeError!);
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

    public static async Task<McpToolResult> UploadPurchaseReceiptAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken))
        {
            return McpToolResult.Error(PurchasesTurnedOff);
        }

        if (!TryGetRequiredGuid(args, "purchaseId", out var purchaseId, out var idError))
        {
            return McpToolResult.Error(idError!);
        }

        var rawBase64 = GetOptionalString(args, "base64Data")?.Trim();
        if (string.IsNullOrEmpty(rawBase64))
        {
            return McpToolResult.Error("'base64Data' is required.");
        }

        if (!TryDecodeBase64Payload(rawBase64, PurchaseEndpoints.MaxReceiptBytes, MaxReceiptBase64Chars, "Receipt exceeds the 10 MB size limit.", out var content, out var decodeError))
        {
            return McpToolResult.Error(decodeError!);
        }

        var declaredType = NormalizeContentType(GetOptionalString(args, "contentType"));
        var detectedType = InvoiceText.DetectContentType(content);
        if (declaredType is not null && detectedType is not null && !string.Equals(declaredType, detectedType, StringComparison.OrdinalIgnoreCase))
        {
            return McpToolResult.Error($"Declared contentType '{declaredType}' does not match detected receipt format '{detectedType}'.");
        }

        var uploadedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var outcome = await PurchaseEndpoints.SaveReceiptBytesAsync(purchaseId, content, uploadedBy, db, cancellationToken);
        return outcome.StatusCode switch
        {
            StatusCodes.Status201Created => McpToolResult.Ok(new
            {
                purchaseId,
                receiptId = outcome.ReceiptId!.Value,
                contentType = outcome.DetectedContentType,
                sizeBytes = outcome.SizeBytes,
            }),
            StatusCodes.Status404NotFound => McpToolResult.Error("Purchase not found."),
            StatusCodes.Status413PayloadTooLarge => McpToolResult.Error("Receipt exceeds the 10 MB size limit."),
            StatusCodes.Status415UnsupportedMediaType => McpToolResult.Error("Unsupported receipt format. Use PDF, JPEG, PNG or WebP."),
            _ => McpToolResult.Error("Could not save the purchase receipt."),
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
            if (!TryGetRequiredText(args, "commonName", MaxShortFieldLength, out var commonName, out var nameError))
            {
                return McpToolResult.Error(nameError!);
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

        var saved = (await CatalogueEndpoints.GetPlantAsync(db, plant.Id, cancellationToken))!;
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

        if (!TryGetOptionalBool(args, "syncPurchaseLineQuantity", out var syncPurchaseLineQuantity, out var syncError))
        {
            return McpToolResult.Error(syncError!);
        }

        var result = await SeedStockEndpoints.UpdatePatchAsync(
            seedStockId,
            existing => BuildSeedStockUpdateRequest(args, existing),
            user,
            db,
            cancellationToken,
            maySyncPurchase: syncPurchaseLineQuantity == true);
        if (DescribeSeedStockResult(result) is { } failure)
        {
            return McpToolResult.Error(failure);
        }

        var detail = await SeedStockReads.GetDetailAsync(seedStockId, db, showCosts: true, cancellationToken);
        return McpToolResult.Ok(detail!);
    }

    public static async Task<McpToolResult> ConfirmSeedBalanceAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        if (!TryGetRequiredGuid(args, "seedStockId", out var seedStockId, out var idError))
        {
            return McpToolResult.Error(idError!);
        }

        if (!TryGetOptionalDecimal(args, "remainingAmount", out var remainingAmount, out var amountError) || remainingAmount is null)
        {
            return McpToolResult.Error(amountError ?? "'remainingAmount' is required.");
        }

        if (!TryGetOptionalInt(args, "seedsPerPacket", out var seedsPerPacket, out var optError)
            || !TryGetOptionalGuid(args, "requestId", out var requestId, out optError))
        {
            return McpToolResult.Error(optError!);
        }

        if (!TryGetOptionalNullableString(args, "note", out var note))
        {
            return McpToolResult.Error("'note' must be a string or null.");
        }

        var person = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = await SeedStockEndpoints.ConfirmBalanceCoreAsync(
            seedStockId,
            new SeedStockEndpoints.ConfirmSeedBalanceRequest(requestId ?? Guid.CreateVersion7(), remainingAmount.Value, seedsPerPacket, note),
            person,
            db,
            store,
            device: null,
            cancellationToken);

        return result switch
        {
            Ok<SeedStockEndpoints.SeedStockBalanceConfirmed> ok => McpToolResult.Ok(new
            {
                confirmed = true,
                seedStockId = ok.Value!.SeedStockId,
                remainingAmount = ok.Value.RemainingAmount,
                status = ok.Value.Status.ToString(),
                remainingUncertain = ok.Value.RemainingUncertain,
            }),
            Conflict<SeedStockEndpoints.SeedStockRefused> conflict => McpToolResult.Error($"Cannot confirm seed balance: {conflict.Value?.Problem}."),
            NotFound => McpToolResult.Error("Seed stock item not found."),
            _ => McpToolResult.Error("Invalid seed balance confirmation parameters."),
        };
    }

    public static async Task<McpToolResult> SetPurchaseLineNotForNurseryAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken))
        {
            return McpToolResult.Error(PurchasesTurnedOff);
        }

        if (!TryGetRequiredGuid(args, "purchaseId", out var purchaseId, out var purchaseError))
        {
            return McpToolResult.Error(purchaseError!);
        }

        if (!TryGetRequiredGuid(args, "purchaseLineId", out var lineId, out var lineError))
        {
            return McpToolResult.Error(lineError!);
        }

        if (!TryGetOptionalBool(args, "notForNursery", out var notForNursery, out var boolError) || notForNursery is null)
        {
            return McpToolResult.Error(boolError ?? "notForNursery is required.");
        }

        var result = await PurchaseLineUse.SetAsync(purchaseId, lineId, new PurchaseLineUse.LineUseRequest(notForNursery.Value), user, db, cancellationToken);
        return result switch
        {
            NoContent => await PurchaseEndpoints.GetPurchaseAsync(purchaseId, db, cancellationToken) is { } purchase
                ? McpToolResult.Ok(new { purchase })
                : McpToolResult.Error("Purchase not found."),
            Conflict<PurchaseEndpoints.PurchaseRefused> conflict => McpToolResult.Error(conflict.Value?.Message ?? "That line is nursery stock, so it can't be marked."),
            _ => McpToolResult.Error("Purchase or line not found, or the purchase was voided."),
        };
    }

    public static async Task<McpToolResult> LinkSeedStockPurchaseAsync(
        JsonElement args,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken))
        {
            return McpToolResult.Error(PurchasesTurnedOff);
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
            Conflict<SeedStockEndpoints.SeedStockRefused> conflict => McpToolResult.Error(
                !string.IsNullOrWhiteSpace(conflict.Value?.Message)
                    ? conflict.Value.Message
                    : $"Cannot link seed stock: {conflict.Value?.Problem}."),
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
            || !TryGetOptionalBool(args, "leaveUnmeasured", out var leaveUnmeasured, out stockError)
            || !TryGetOptionalGuid(args, "purchaseLineId", out var purchaseLineId, out stockError)
            || !TryGetOptionalBool(args, "fillMissingDetails", out var fillMissing, out stockError)
            || !TryGetOptionalBool(args, "replaceSupplier", out var replaceSupplier, out stockError))
        {
            return McpToolResult.Error(stockError!);
        }

        if (purchaseLineId is not null && !await db.IsOnAsync(NurseryFeature.Purchases, cancellationToken))
        {
            return McpToolResult.Error(PurchasesTurnedOff);
        }

        var result = await BatchSourceLinking.LinkAsync(
            batchId,
            new BatchSourceLinking.LinkBatchSourceRequest(
                seedStockId,
                seedStockUsed,
                purchaseLineId,
                fillMissing ?? true,
                replaceSupplier ?? false,
                leaveUnmeasured ?? false),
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
            if (!TryGetRequiredText(args, "name", MaxShortFieldLength, out var name, out var nameError))
            {
                return nameError;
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

        return TryApplyOptionalText(args, "contactName", MaxShortFieldLength, value => supplier.ContactName = value)
            ?? TryApplyOptionalText(args, "phone", MaxShortFieldLength, value => supplier.Phone = value)
            ?? TryApplyOptionalText(args, "email", MaxShortFieldLength, value => supplier.Email = value)
            ?? TryApplyOptionalText(args, "address", MaxLongFieldLength, value => supplier.Address = value)
            ?? TryApplyOptionalText(args, "accountReference", MaxShortFieldLength, value => supplier.AccountReference = value)
            ?? TryApplyOptionalText(args, "supplies", MaxShortFieldLength, value => supplier.Supplies = value)
            ?? TryApplyOptionalText(args, "passportRegistrationNumber", MaxPassportNumberLength, value => supplier.PassportRegistrationNumber = value)
            ?? TryApplyOptionalText(args, "otherRegistrations", MaxOtherRegistrationsLength, value => supplier.OtherRegistrations = value)
            ?? TryApplyOptionalText(args, "notes", MaxLongFieldLength, value => supplier.Notes = value);
    }

    private static string? ApplyPlantFields(JsonElement args, Plant plant, out string? noteText)
    {
        noteText = null;
        if (HasProperty(args, "commonName"))
        {
            if (!TryGetRequiredText(args, "commonName", MaxShortFieldLength, out var commonName, out var nameError))
            {
                return nameError;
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

        if (HasProperty(args, "protectedVariety"))
        {
            if (protectedVariety is not { } pv)
            {
                return "'protectedVariety' must be true or false.";
            }

            plant.ProtectedVariety = pv;
        }

        if (HasProperty(args, "vatBand"))
        {
            var rawBand = GetOptionalString(args, "vatBand");
            if (rawBand is null
                || rawBand.Any(char.IsDigit)
                || !Enum.TryParse<VatBand>(rawBand, ignoreCase: true, out var band)
                || !Enum.IsDefined(band))
            {
                return "'vatBand' must be 'Standard', 'Reduced' or 'Zero'.";
            }

            plant.VatBand = band;
        }

        var textError = TryApplyOptionalText(args, "variety", MaxShortFieldLength, value => plant.Variety = value)
            ?? TryApplyOptionalText(args, "botanicalName", MaxShortFieldLength, value => plant.BotanicalName = value)
            ?? TryApplyOptionalText(args, "category", MaxShortFieldLength, value => plant.Category = value)
            ?? TryApplyOptionalText(args, "position", MaxShortFieldLength, value => plant.Position = value)
            ?? TryApplyOptionalText(args, "watering", MaxShortFieldLength, value => plant.Watering = value)
            ?? TryApplyOptionalText(args, "hardiness", MaxShortFieldLength, value => plant.Hardiness = value);

        if (textError is null && !HasProperty(args, "xylellaHost") && plant.XylellaHost is null)
        {
            plant.XylellaHost = XylellaHostRules.TryDetermineHost(plant.BotanicalName);
        }

        return textError ?? TryReadPlantNote(args, out noteText);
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
            || !TryGetOptionalGuid(args, "parentBatchId", out var parentBatchId, out err)
            || !TryGetOptionalDecimal(args, "initialAmount", out var initialAmount, out err)
            || !TryGetOptionalInt(args, "seedsPerPacket", out var seedsPerPacket, out err)
            || !TryGetOptionalDateOnly(args, "sowBy", out var sowBy, out err)
            || !TryGetOptionalBool(args, "ownSavedSeed", out var ownSavedSeed, out err)
            || !TryGetOptionalBool(args, "syncPurchaseLineQuantity", out var syncPurchaseLineQuantity, out err))
        {
            return (null, err);
        }

        if (!TryReadSeedStockCoreFields(args, existing, initialAmount, out var description, out var unit, out var nextInitialAmount, out var originCountry, out var coreError))
        {
            return (null, coreError);
        }

        var sourceRef = ReadOptionalOverride(args, "sourceReference", existing.SourceReference, out var textErr);
        var packetSays = ReadOptionalOverride(args, "packetSays", existing.PacketSays, out var packetErr);
        var docRef = ReadOptionalOverride(args, "supplierDocumentRef", existing.SupplierDocumentRef, out var docErr);
        var notes = ReadOptionalOverride(args, "notes", existing.Notes, out var notesErr);
        if ((textErr ?? packetErr ?? docErr ?? notesErr) is { } fieldError)
        {
            return (null, fieldError);
        }

        var nextOwnSaved = HasProperty(args, "ownSavedSeed") ? ownSavedSeed == true : existing.OwnSavedSeed;
        var nextParentBatchId = HasProperty(args, "parentBatchId")
            ? parentBatchId
            : (nextOwnSaved ? existing.ParentBatchId : null);

        return (new SeedStockEndpoints.UpdateSeedStockRequest(
            description,
            unit,
            nextInitialAmount,
            HasProperty(args, "plantId") ? plantId : existing.PlantId,
            HasProperty(args, "supplierId") ? supplierId : existing.SupplierId,
            HasProperty(args, "locationId") ? locationId : existing.LocationId,
            HasProperty(args, "seedsPerPacket") ? seedsPerPacket : existing.SeedsPerPacket,
            packetSays,
            sourceRef,
            HasProperty(args, "sowBy") ? sowBy : existing.SowBy,
            originCountry,
            docRef,
            notes,
            syncPurchaseLineQuantity,
            nextOwnSaved,
            nextParentBatchId), null);
    }

    private static bool TryReadSeedStockCoreFields(
        JsonElement args,
        SeedStock existing,
        decimal? initialAmount,
        out string description,
        out SeedStockUnit unit,
        out decimal nextInitialAmount,
        out string originCountry,
        out string? error)
    {
        description = existing.Description;
        unit = existing.Unit;
        nextInitialAmount = existing.InitialAmount;
        originCountry = existing.OriginCountry;
        error = null;

        if (HasProperty(args, "unit"))
        {
            var rawUnit = GetOptionalString(args, "unit");
            if (rawUnit is null
                || rawUnit.Any(char.IsDigit)
                || !Enum.TryParse<SeedStockUnit>(rawUnit, ignoreCase: true, out unit)
                || !Enum.IsDefined(unit))
            {
                error = "'unit' must be 'Packets', 'Seeds' or 'Grams'.";
                return false;
            }
        }

        if (HasProperty(args, "initialAmount"))
        {
            if (initialAmount is not { } amt)
            {
                error = "'initialAmount' must be a number.";
                return false;
            }

            nextInitialAmount = amt;
        }

        if (HasProperty(args, "description") && !TryGetRequiredText(args, "description", MaxDescriptionLength, out description, out error))
        {
            return false;
        }

        if (HasProperty(args, "originCountry"))
        {
            // Whether it can be left blank depends on UK plant passports, which the update itself checks.
            if (!TryGetOptionalNullableString(args, "originCountry", out var origin) || origin?.Trim().Length > 2)
            {
                error = "'originCountry' must be a two-letter country code, or null to leave it blank.";
                return false;
            }

            originCountry = origin?.Trim() ?? string.Empty;
        }

        return true;
    }

    private static string? DescribeSeedStockResult(IResult result) => result switch
    {
        NoContent => null,
        NotFound => "Seed stock item not found.",
        StatusCodeHttpResult { StatusCode: StatusCodes.Status403Forbidden } => "Only the nursery owner can update the linked purchase invoice quantity.",
        BadRequest<string> bad => bad.Value,
        Conflict<SeedStockEndpoints.SeedStockRefused> conflict => !string.IsNullOrWhiteSpace(conflict.Value?.Message)
            ? conflict.Value.Message
            : $"Cannot update seed stock: {conflict.Value?.Problem}.",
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

    private static string? TryApplyOptionalText(JsonElement args, string name, int maxLength, Action<string?> apply)
    {
        if (!HasProperty(args, name))
        {
            return null;
        }

        if (!TryGetOptionalNullableString(args, name, out var raw))
        {
            return $"'{name}' must be a string or null.";
        }

        var cleaned = Clean(raw);
        if (cleaned is not null && cleaned.Length > maxLength)
        {
            return $"'{name}' must be at most {maxLength} characters.";
        }

        apply(cleaned);
        return null;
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

    private static bool TryDecodeBase64Payload(
        string input,
        int maxDecodedBytes,
        int maxBase64Chars,
        string tooLargeError,
        out byte[] bytes,
        out string? error)
    {
        bytes = [];
        error = null;
        var payload = input;
        if (payload.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
        {
            var comma = payload.IndexOf(',', StringComparison.Ordinal);
            if (comma < 0)
            {
                error = "'base64Data' is not valid base64 data.";
                return false;
            }

            payload = payload[(comma + 1)..];
        }

        payload = payload.Trim();
        if (payload.Length > maxBase64Chars)
        {
            error = tooLargeError;
            return false;
        }

        try
        {
            bytes = Convert.FromBase64String(payload);
            if (bytes.Length == 0)
            {
                error = "'base64Data' is not valid base64 data.";
                return false;
            }

            if (bytes.Length > maxDecodedBytes)
            {
                bytes = [];
                error = tooLargeError;
                return false;
            }

            return true;
        }
        catch (FormatException)
        {
            error = "'base64Data' is not valid base64 data.";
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
