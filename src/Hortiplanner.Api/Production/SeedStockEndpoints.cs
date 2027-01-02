using System.Globalization;
using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Buying;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Settings;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Production.SeedStockAccounting;
using static Hortiplanner.Api.Production.SeedStockReads;

namespace Hortiplanner.Api.Production;

/// <summary>
/// Seed held in stock before sowing. Staff and bench sessions can see and sow from stock without seeing any prices;
/// costs stay strictly with the owner.
/// </summary>
internal static class SeedStockEndpoints
{
    private const decimal MaxAmount = 1_000_000m;
    private const decimal MaxPaid = 99_999.99m;
    private const int LongestDescription = 300;
    private const int LongestShortText = 200;
    private const int LongestNotes = 1000;

    public static void MapSeedStockEndpoints(this IEndpointRouteBuilder app)
    {
        var stock = app.MapGroup("/api/seed-stock");
        stock.MapGet("/", ListAsync);
        stock.MapPost("/put-away", PutAwayAsync).Produces<PutAwayResult>().Produces(400).Produces<PutAwayRefused>(409);
        stock.MapGet("/parent-batches", ListParentBatchesAsync).Produces<List<SeedParentBatchOption>>();
        stock.MapGet("/{id:guid}", GetAsync).Produces<SeedStockDetailResponse>();
        stock.MapPost("/", AddAsync)
            .AddEndpointFilter(RequestFingerprint.Capture)
            .Produces<SeedStockCreated>(StatusCodes.Status201Created)
            .Produces<SeedStockCreated>()
            .Produces<SeedStockRefused>(StatusCodes.Status409Conflict);
        stock.MapPost("/{id:guid}/fill-blanks", FillBlanksAsync)
            .Produces<FilledFields>().Produces(400).Produces(404).Produces<SeedStockRefused>(409);
        stock.MapPut("/{id:guid}", UpdateAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces<SeedStockRefused>(StatusCodes.Status409Conflict);
        stock.MapPost("/{id:guid}/adjust", AdjustAsync)
            .AddEndpointFilter(RequestFingerprint.Capture)
            .Produces<SeedStockCreated>(StatusCodes.Status201Created)
            .Produces<SeedStockCreated>()
            .Produces<SeedStockRefused>(StatusCodes.Status409Conflict);
        stock.MapPost("/{id:guid}/cost", SetCostAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .AddEndpointFilter(RequestFingerprint.Capture)
            .Produces<SeedStockCreated>(StatusCodes.Status201Created)
            .Produces<SeedStockCreated>()
            .Produces<SeedStockRefused>(StatusCodes.Status409Conflict);
        stock.MapPost("/from-purchase-line/{lineId:guid}", FromPurchaseLineAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<SeedStockCreated>(StatusCodes.Status201Created)
            .Produces<SeedStockCreated>()
            .Produces<SeedStockRefused>(StatusCodes.Status409Conflict);
        stock.MapPost("/{id:guid}/link-purchase-line", SeedStockLinking.LinkPurchaseLineEndpointAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<SeedStockLinking.LinkSeedStockResult>()
            .Produces<SeedStockRefused>(StatusCodes.Status409Conflict);
        stock.MapPost("/{id:guid}/confirm-balance", ConfirmBalanceAsync)
            .AddEndpointFilter(RequestFingerprint.Capture)
            .Produces<SeedStockBalanceConfirmed>()
            .Produces<SeedStockRefused>(StatusCodes.Status409Conflict);
        stock.MapPost("/{id:guid}/match-plant", MatchPlantAsync)
            .Produces(StatusCodes.Status204NoContent)
            .Produces<SeedStockRefused>(StatusCodes.Status409Conflict);
    }

    internal sealed record PutAwayRequest(Guid RequestId, Guid LocationId, Guid[] SeedStockIds);

    internal sealed record PutAwayResult(int Count);

    internal sealed record PutAwayRefused(string Problem, Guid[] SeedStockIds);

    private static async Task<IResult> PutAwayAsync(PutAwayRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, CancellationToken token)
    {
        if (request.RequestId == Guid.Empty || request.SeedStockIds is not { Length: > 0 and <= 500 })
        {
            return TypedResults.BadRequest();
        }

        var ids = request.SeedStockIds.Distinct().Order().ToArray();
        var fingerprint = RequestFingerprint.For(request with { SeedStockIds = ids });
        var person = UserId(user);
        await using var transaction = await db.Database.BeginTransactionAsync(token);
        await store.LockRequestAsync(request.RequestId, token);
        if (await db.SeedPutAways.FindAsync([request.RequestId], token) is { } receipt)
        {
            return receipt.UserId == person && string.Equals(receipt.Fingerprint, fingerprint, StringComparison.Ordinal)
                ? TypedResults.Ok(new PutAwayResult(receipt.Count))
                : TypedResults.Conflict(new PutAwayRefused("IdInUse", ids));
        }

        await LockStockAsync(db, ids, token);
        await store.LockPlacesAsync(token);
        if (!await db.Locations.AnyAsync(place => place.Id == request.LocationId && place.ArchivedAt == null, token))
        {
            return TypedResults.Conflict(new PutAwayRefused("PlaceUnavailable", ids));
        }

        var items = await db.SeedStock.Where(item => ids.Contains(item.Id)).ToListAsync(token);
        var active = await ActiveIdsAsync(items, db, token);
        var unavailable = ids.Where(id => !active.Contains(id)).ToArray();
        if (unavailable.Length != 0)
        {
            return TypedResults.Conflict(new PutAwayRefused("SeedStockUnavailable", unavailable));
        }

        foreach (var item in items)
        {
            item.LocationId = request.LocationId;
        }

        db.SeedPutAways.Add(new SeedPutAway { Id = request.RequestId, UserId = person, Fingerprint = fingerprint, Count = items.Count });
        await db.SaveChangesAsync(token);
        await transaction.CommitAsync(token);
        return TypedResults.Ok(new PutAwayResult(items.Count));
    }

    private static bool CanSeeCosts(ClaimsPrincipal user) =>
        user.IsInRole(AccountServices.OwnerRole) && user.FindFirst(AccountServices.BenchSessionClaim) is null;

    private static Guid UserId(ClaimsPrincipal user) => Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static string NormalizeOriginCountry(string? value, bool ownSavedSeed, bool passportsOn) =>
        value is null
            ? (passportsOn ? "GB" : string.Empty)
            : ownSavedSeed && passportsOn && string.IsNullOrWhiteSpace(value)
                ? "GB"
                : value.Trim().ToUpperInvariant();

    private static async Task<List<SeedParentBatchOption>> ListParentBatchesAsync(
        HortiplannerDbContext db,
        Guid? plantId = null,
        CancellationToken cancellationToken = default)
    {
        var standingBatches = db.EventLines.AsNoTracking()
            .Where(line => !db.Events.Any(correction => correction.CorrectsEventId == line.EventId))
            .Select(line => line.BatchId);

        var rows = await db.Batches.AsNoTracking()
            .Where(batch => standingBatches.Contains(batch.Id))
            .Join(db.Plants.AsNoTracking(), batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
            {
                batch.Id,
                batch.TraceabilityCode,
                batch.PlantId,
                plant.CommonName,
                plant.Variety,
                batch.Purpose,
                batch.CreatedAt,
            })
            .ToListAsync(cancellationToken);

        return rows
            .OrderByDescending(row => plantId is { } pid && row.PlantId == pid && row.Purpose == BatchPurpose.DisplayOrSeedSaving)
            .ThenByDescending(row => plantId is { } pid && row.PlantId == pid)
            .ThenByDescending(row => row.Purpose == BatchPurpose.DisplayOrSeedSaving)
            .ThenByDescending(row => row.CreatedAt)
            .ThenBy(row => row.TraceabilityCode, StringComparer.Ordinal)
            .Select(row => new SeedParentBatchOption(
                row.Id,
                row.TraceabilityCode,
                row.PlantId,
                string.IsNullOrWhiteSpace(row.Variety) ? row.CommonName : $"{row.CommonName} '{row.Variety}'",
                row.Purpose,
                row.CreatedAt))
            .ToList();
    }

    internal static async Task<List<SeedStockResponse>> ListAsync(
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        Guid? plantId = null,
        Guid? locationId = null,
        Guid? purchaseId = null,
        bool includeFinished = false,
        CancellationToken cancellationToken = default)
    {
        var query = db.SeedStock.AsNoTracking().AsQueryable();
        if (plantId is { } pid)
        {
            query = query.Where(item => item.PlantId == pid);
        }

        if (locationId is { } lid)
        {
            var within = await PlacePaths.WithinAsync(lid, db, cancellationToken);
            query = query.Where(item => item.LocationId != null && within.Contains(item.LocationId.Value));
        }

        List<SeedStock> items;
        if (purchaseId is { } purId)
        {
            items = await (
                from item in query
                join line in db.PurchaseLines.AsNoTracking() on item.PurchaseLineId equals line.Id
                where line.PurchaseId == purId
                orderby line.Position, line.Id, item.Description
                select item
            ).ToListAsync(cancellationToken);
        }
        else
        {
            items = await query
                .OrderByDescending(item => item.CreatedAt)
                .ThenBy(item => item.Description)
                .ToListAsync(cancellationToken);
        }

        var showCosts = CanSeeCosts(user);
        var shaped = await ShapeAsync(items, db, showCosts, cancellationToken, redactInvoiceDetails: !showCosts);
        return includeFinished || purchaseId is not null
            ? shaped
            : shaped.Where(item => item.Status is SeedStockStatus.Held or SeedStockStatus.PartlySown).ToList();
    }

    private static async Task<IResult> GetAsync(
        Guid id,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var showCosts = CanSeeCosts(user);
        return await GetDetailAsync(id, db, showCosts, cancellationToken, redactInvoiceDetails: !showCosts) is { } detail
            ? TypedResults.Ok(detail)
            : TypedResults.NotFound();
    }

    private static async Task<IResult> AddAsync(
        AddSeedStockRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        DeviceClock device,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var id = request.Id ?? Guid.CreateVersion7();
        await store.LockRequestAsync(id, cancellationToken);
        var person = UserId(user);
        var fingerprint = device.RequestFingerprint ?? RequestFingerprint.For(request);

        if (await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == id, cancellationToken) is { } stored)
        {
            return stored.CreatedBy == person && string.Equals(stored.RequestFingerprint, fingerprint, StringComparison.Ordinal)
                ? TypedResults.Ok(new SeedStockCreated(stored.Id))
                : TypedResults.Conflict(new SeedStockRefused("IdInUse"));
        }

        if (request.Cost is not null && !CanSeeCosts(user))
        {
            return TypedResults.StatusCode(StatusCodes.Status403Forbidden);
        }

        var passportsOn = await db.IsOnAsync(NurseryFeature.Passports, cancellationToken);
        var originCountry = NormalizeOriginCountry(request.OriginCountry, request.OwnSavedSeed, passportsOn);
        var effectiveSupplierId = request.OwnSavedSeed ? null : request.SupplierId;
        var effectiveDocRef = request.OwnSavedSeed ? null : request.SupplierDocumentRef;
        if (id == Guid.Empty
            || (!request.OwnSavedSeed && request.ParentBatchId is not null)
            || !IsValidFields(request.Description, request.Unit, request.InitialAmount, request.SeedsPerPacket, request.PacketSays, request.SourceReference, originCountry, effectiveDocRef, request.Notes, allowEmptyOrigin: !passportsOn)
            || (request.Cost is { } initialCost && !IsValidCost(initialCost))
            || !await ReferencesExistAsync(request.PlantId, effectiveSupplierId, request.LocationId, request.ParentBatchId, db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        var stock = CreateEntity(id, request, originCountry, effectiveSupplierId, effectiveDocRef, person, fingerprint);
        db.SeedStock.Add(stock);

        if (request.Cost is { } costRequest)
        {
            db.SeedStockCosts.Add(await BuildCostAsync(stock.Id, stock.PlantId, costRequest, person, null, fingerprint, db, clock, cancellationToken));
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/seed-stock/{stock.Id}", new SeedStockCreated(stock.Id));
    }

    private static SeedStock CreateEntity(Guid id, AddSeedStockRequest request, string originCountry, Guid? supplierId, string? supplierDocumentRef, Guid person, string? fingerprint) => new()
    {
        Id = id,
        PlantId = request.PlantId,
        Description = request.Description.Trim(),
        SupplierId = supplierId,
        LocationId = request.LocationId,
        Unit = request.Unit,
        InitialAmount = decimal.Round(request.InitialAmount, 3),
        SeedsPerPacket = request.SeedsPerPacket,
        PacketSays = Clean(request.PacketSays),
        SourceReference = Clean(request.SourceReference),
        SowBy = request.SowBy,
        OriginCountry = originCountry,
        SupplierDocumentRef = Clean(supplierDocumentRef),
        Notes = Clean(request.Notes),
        OwnSavedSeed = request.OwnSavedSeed,
        ParentBatchId = request.OwnSavedSeed ? request.ParentBatchId : null,
        CreatedBy = person,
        RequestFingerprint = fingerprint,
    };

    private static bool IsCountryCode(string? value) =>
        value?.Trim() is { Length: 2 } code && char.IsAsciiLetter(code[0]) && char.IsAsciiLetter(code[1]);

    internal sealed record PacketFields(DateOnly? SowBy = null, int? SeedsPerPacket = null, string? PacketSays = null, string? SourceReference = null);

    internal sealed record FilledFields(List<string> Filled);

    private static async Task<IResult> FillBlanksAsync(Guid id, PacketFields request, HttpContext http, ClaimsPrincipal user, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var filled = new List<string>();
        var result = await UpdatePatchAsync(id, stock =>
        {
            var packet = Clean(request.PacketSays);
            var reference = Clean(request.SourceReference);
            if (stock.SowBy is null && request.SowBy is not null)
            {
                filled.Add("sowBy");
            }

            if (stock.SeedsPerPacket is null && request.SeedsPerPacket is not null)
            {
                filled.Add("seedsPerPacket");
            }

            if (Clean(stock.PacketSays) is null && packet is not null)
            {
                filled.Add("packetSays");
            }

            if (Clean(stock.SourceReference) is null && reference is not null)
            {
                filled.Add("sourceReference");
            }

            return (new UpdateSeedStockRequest(stock.Description, stock.Unit, stock.InitialAmount, stock.PlantId,
                stock.SupplierId, stock.LocationId, stock.SeedsPerPacket ?? request.SeedsPerPacket,
                Clean(stock.PacketSays) ?? packet, Clean(stock.SourceReference) ?? reference, stock.SowBy ?? request.SowBy,
                stock.OriginCountry, stock.SupplierDocumentRef, stock.Notes, null, stock.OwnSavedSeed, stock.ParentBatchId), null);
        }, user, db, cancellationToken, lang: AppLanguage.Resolve(http));
        return result is NoContent ? TypedResults.Ok(new FilledFields(filled)) : result;
    }

    internal static Task<IResult> UpdateAsync(
        Guid id,
        UpdateSeedStockRequest request,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (request.SyncPurchaseLineQuantity == true && !CanSeeCosts(user))
        {
            return Task.FromResult<IResult>(TypedResults.StatusCode(StatusCodes.Status403Forbidden));
        }

        var rawOrigin = request.OriginCountry?.Trim().ToUpperInvariant() ?? string.Empty;
        if ((!request.OwnSavedSeed && request.ParentBatchId is not null)
            || !IsValidFields(request.Description, request.Unit, request.InitialAmount, request.SeedsPerPacket, request.PacketSays, request.SourceReference, rawOrigin, request.SupplierDocumentRef, request.Notes, allowEmptyOrigin: true))
        {
            return Task.FromResult<IResult>(TypedResults.BadRequest());
        }

        return UpdatePatchAsync(id, _ => (request, null), user, db, cancellationToken, request.SyncPurchaseLineQuantity == true, AppLanguage.Resolve(http));
    }

    internal static async Task<IResult> UpdatePatchAsync(
        Guid id,
        Func<SeedStock, (UpdateSeedStockRequest? Request, string? Error)> buildRequest,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken,
        bool maySyncPurchase = false,
        string lang = AppLanguage.English)
    {
        if (maySyncPurchase && !CanSeeCosts(user))
        {
            return TypedResults.StatusCode(StatusCodes.Status403Forbidden);
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var lockedPurchaseId = await LockStockForUpdateAsync(id, maySyncPurchase, db, cancellationToken);

        if (await db.SeedStock.FirstOrDefaultAsync(row => row.Id == id, cancellationToken) is not { } stock)
        {
            return TypedResults.NotFound();
        }

        var (request, buildError) = buildRequest(stock);
        if (buildError is not null)
        {
            return TypedResults.BadRequest(buildError);
        }

        if (request is null)
        {
            return TypedResults.BadRequest();
        }

        var passportsOn = await db.IsOnAsync(NurseryFeature.Passports, cancellationToken);
        // A request that doesn't mention the country leaves it as it was.
        var originCountry = NormalizeOriginCountry(request.OriginCountry ?? stock.OriginCountry, request.OwnSavedSeed, passportsOn);
        var allowEmptyOrigin = !passportsOn || string.IsNullOrEmpty(stock.OriginCountry);
        if ((!request.OwnSavedSeed && request.ParentBatchId is not null)
            || !IsValidFields(request.Description, request.Unit, request.InitialAmount, request.SeedsPerPacket, request.PacketSays, request.SourceReference, originCountry, request.SupplierDocumentRef, request.Notes, allowEmptyOrigin))
        {
            return TypedResults.BadRequest();
        }

        request = request with { OriginCountry = originCountry };

        if (request.SyncPurchaseLineQuantity == true && !CanSeeCosts(user))
        {
            return TypedResults.StatusCode(StatusCodes.Status403Forbidden);
        }

        return await ApplyValidatedPatchAsync(stock, request, lockedPurchaseId, user, lang, db, transaction, cancellationToken);
    }

    private static async Task<Guid?> LockStockForUpdateAsync(
        Guid stockId,
        bool maySyncPurchase,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (!maySyncPurchase)
        {
            await LockStockAsync(db, [stockId], cancellationToken);
            return null;
        }

        var purchaseId = await db.SeedStock.AsNoTracking()
            .Where(row => row.Id == stockId && row.PurchaseLineId != null && row.FinancialVoidedAt == null)
            .Join(db.PurchaseLines.AsNoTracking(), row => row.PurchaseLineId!.Value, line => line.Id, (_, line) => (Guid?)line.PurchaseId)
            .FirstOrDefaultAsync(cancellationToken);

        if (purchaseId is not { } pid)
        {
            await LockStockAsync(db, [stockId], cancellationToken);
            return null;
        }

        // Strict lock order: purchase first, then all linked seed stock rows in ascending ID order.
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM purchases WHERE id = {pid} FOR UPDATE", cancellationToken);
        var purchaseLineIds = await db.PurchaseLines.AsNoTracking()
            .Where(line => line.PurchaseId == pid)
            .Select(line => line.Id)
            .ToArrayAsync(cancellationToken);
        var linkedIds = purchaseLineIds.Length == 0
            ? []
            : await db.SeedStock.AsNoTracking()
                .Where(row => row.PurchaseLineId != null && purchaseLineIds.Contains(row.PurchaseLineId.Value))
                .Select(row => row.Id)
                .ToListAsync(cancellationToken);
        linkedIds.Add(stockId);
        await LockStockAsync(db, linkedIds, cancellationToken);
        return pid;
    }

    private static async Task<IResult> ApplyValidatedPatchAsync(
        SeedStock stock,
        UpdateSeedStockRequest request,
        Guid? lockedPurchaseId,
        ClaimsPrincipal user,
        string lang,
        HortiplannerDbContext db,
        Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction transaction,
        CancellationToken cancellationToken)
    {
        var usage = await LoadStandingUsageAsync(db, [stock.Id], cancellationToken);
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == stock.Id).ToListAsync(cancellationToken);
        var balance = Compute(stock, usage, adjustments);
        var roundedInitial = decimal.Round(request.InitialAmount, 3);

        if (request.OwnSavedSeed && stock.PurchaseLineId is not null)
        {
            return TypedResults.Conflict(new SeedStockRefused("LinkedToPurchase", ServerText.Get(lang, "seedStock.linkedToPurchaseOwnSaved")));
        }

        if (ValidateStockQuantityUpdate(stock, request.Unit, roundedInitial, balance, usage, adjustments) is { } quantityConflict)
        {
            return quantityConflict;
        }

        var effectiveSupplierId = request.OwnSavedSeed ? null : request.SupplierId;
        if (!await ReferencesExistAsync(request.PlantId, effectiveSupplierId, request.LocationId, request.ParentBatchId, db, cancellationToken, stock.PlantId, stock.SupplierId, stock.LocationId))
        {
            return TypedResults.BadRequest();
        }

        if (request.ParentBatchId is { } parentBatchId)
        {
            var ancestors = BatchAncestry.AncestorIds(db, [parentBatchId]);
            if (await db.Batches.AnyAsync(batch => batch.SeedStockId == stock.Id && ancestors.Contains(batch.Id), cancellationToken))
            {
                return TypedResults.Conflict(new SeedStockRefused("SeedProvenanceCycle", ServerText.Get(lang, "seedStock.provenanceCycle")));
            }
        }

        var syncPlan = request.SyncPurchaseLineQuantity == true
            ? await PreparePurchaseSyncAsync(stock, request.Unit, roundedInitial, lockedPurchaseId, lang, db, cancellationToken)
            : default;
        if (syncPlan.Conflict is not null)
        {
            return syncPlan.Conflict;
        }

        await PersistSeedStockPatchAsync(stock, request, roundedInitial, usage, adjustments, syncPlan, user, db, cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task PersistSeedStockPatchAsync(
        SeedStock stock,
        UpdateSeedStockRequest request,
        decimal roundedInitial,
        List<StandingSeedUsage> usage,
        List<SeedStockAdjustment> adjustments,
        (Conflict<SeedStockRefused>? Conflict, Purchase? Purchase, List<SeedStock>? AllStock, Guid? TargetLineId) syncPlan,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var canEditInvoiceRefs = CanSeeCosts(user);
        var cleanedSourceRef = Clean(request.SourceReference);
        var preserveRedactedSourceRef = !canEditInvoiceRefs
            && cleanedSourceRef is null
            && !string.IsNullOrWhiteSpace(stock.SourceReference)
            && await MatchesInvoiceReferenceAsync(stock.SourceReference, stock.SupplierDocumentRef, stock.PurchaseLineId, db, cancellationToken);
        var seedsPerPacketAdded = request.SeedsPerPacket is > 0 && request.SeedsPerPacket != stock.SeedsPerPacket;
        ApplySeedStockUpdate(stock, request, roundedInitial, cleanedSourceRef, preserveRedactedSourceRef, canEditInvoiceRefs);
        if (seedsPerPacketAdded)
        {
            await BackfillUnmeasuredBatchesForSeedsPerPacketAsync(stock, usage, adjustments, UserId(user), db, cancellationToken);
        }

        if (syncPlan.Purchase is not null && syncPlan.TargetLineId is { } lineId && syncPlan.AllStock is not null)
        {
            await PurchaseCorrections.ReplaceLineQuantityInTransactionAsync(
                syncPlan.Purchase,
                lineId,
                (int)roundedInitial,
                UserId(user),
                DateTimeOffset.UtcNow,
                syncPlan.AllStock,
                db,
                cancellationToken);
            return;
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static async Task<(Conflict<SeedStockRefused>? Conflict, Purchase? Purchase, List<SeedStock>? AllStock, Guid? TargetLineId)> PreparePurchaseSyncAsync(
        SeedStock stock,
        SeedStockUnit targetUnit,
        decimal roundedInitial,
        Guid? lockedPurchaseId,
        string lang,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (targetUnit != SeedStockUnit.Packets)
        {
            return (TypedResults.Conflict(new SeedStockRefused("PurchaseSyncRequiresPackets", ServerText.Get(lang, "seedStock.syncRequiresPackets"))), null, null, null);
        }

        if (roundedInitial < 1m || roundedInitial > MaxAmount || decimal.Truncate(roundedInitial) != roundedInitial)
        {
            return (TypedResults.Conflict(new SeedStockRefused("PurchaseQuantityMustBeWhole", ServerText.Get(lang, "seedStock.syncWholePackets"))), null, null, null);
        }

        if (stock.PurchaseLineId is not { } lineId || stock.FinancialVoidedAt is not null || lockedPurchaseId is not { } pid)
        {
            return (TypedResults.Conflict(new SeedStockRefused("NotLinkedToActivePurchase", ServerText.Get(lang, "seedStock.notLinkedToActivePurchase"))), null, null, null);
        }

        var purchase = await db.Purchases.Include(p => p.Lines).SingleOrDefaultAsync(p => p.Id == pid, cancellationToken);
        if (purchase is not { VoidedAt: null } || !purchase.Lines.Any(line => line.Id == lineId))
        {
            return (TypedResults.Conflict(new SeedStockRefused("NotLinkedToActivePurchase", ServerText.Get(lang, "seedStock.linkedPurchaseVoided"))), null, null, null);
        }

        var purchaseLineIds = purchase.Lines.Select(line => line.Id).ToArray();
        var allPurchaseStock = await db.SeedStock
            .Where(row => row.PurchaseLineId != null && purchaseLineIds.Contains(row.PurchaseLineId.Value))
            .ToListAsync(cancellationToken);
        return (null, purchase, allPurchaseStock, lineId);
    }

    private static Conflict<SeedStockRefused>? ValidateStockQuantityUpdate(
        SeedStock stock,
        SeedStockUnit targetUnit,
        decimal roundedInitial,
        DerivedSeedBalance balance,
        List<StandingSeedUsage> usage,
        List<SeedStockAdjustment> adjustments)
    {
        if (balance.UnitLocked && targetUnit != stock.Unit)
        {
            return TypedResults.Conflict(new SeedStockRefused("UnitLocked"));
        }

        if (roundedInitial == stock.InitialAmount)
        {
            return null;
        }

        if (balance.IsClosed)
        {
            return TypedResults.Conflict(new SeedStockRefused("LotClosed"));
        }

        if (balance.BalanceConfirmed)
        {
            return TypedResults.Conflict(new SeedStockRefused("BalanceConfirmed"));
        }

        var measuredUsed = usage.Where(u => u.Used != null).Sum(u => u.Used!.Value);
        var adjustDelta = adjustments
            .Where(a => a.Kind == SeedStockAdjustmentKind.Adjust && a.Amount != null)
            .Sum(a => a.Amount!.Value);
        return roundedInitial + adjustDelta < measuredUsed
            ? TypedResults.Conflict(new SeedStockRefused("BelowUsedAmount"))
            : null;
    }

    private static async Task BackfillUnmeasuredBatchesForSeedsPerPacketAsync(
        SeedStock stock,
        List<StandingSeedUsage> usage,
        List<SeedStockAdjustment> adjustments,
        Guid person,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (stock.SeedsPerPacket is not > 0)
        {
            return;
        }

        var unmeasuredIds = usage.Where(u => u.Used is null).Select(u => u.BatchId).OrderBy(batchId => batchId).ToArray();
        if (unmeasuredIds.Length == 0)
        {
            return;
        }

        await db.Database.ExecuteSqlInterpolatedAsync($"SELECT id FROM batches WHERE id = ANY({unmeasuredIds}) ORDER BY id FOR UPDATE", cancellationToken);
        var batches = await db.Batches.Where(b => unmeasuredIds.Contains(b.Id)).OrderBy(b => b.Id).ToListAsync(cancellationToken);
        var startQuantities = await LoadStandingStartQuantitiesAsync(db, unmeasuredIds, cancellationToken);
        var candidates = batches
            .Where(b => b.SeedStockUsed is null)
            .Select(b => (Batch: b, Used: DeriveUsedAmount(stock.Unit, stock.SeedsPerPacket, b.SownAs, b.SownAmount, b.PacketShare, startQuantities.TryGetValue(b.Id, out var qty) ? qty : null)))
            .Where(c => c.Used is >= 0.001m)
            .Select(c => (c.Batch, Used: c.Used!.Value))
            .ToList();

        var adjustDelta = adjustments.Where(a => a.Kind == SeedStockAdjustmentKind.Adjust && a.Amount != null).Sum(a => a.Amount!.Value);
        var poolAmount = Math.Max(0m, stock.InitialAmount + adjustDelta);
        var existingUsed = usage.Sum(u => u.Used ?? 0m);
        var remainingUnmeasuredCount = batches.Count(b => b.SeedStockUsed is null) - candidates.Count;
        if (candidates.Count == 0 || existingUsed + candidates.Sum(c => c.Used) + (remainingUnmeasuredCount * 0.001m) > poolAmount)
        {
            return;
        }

        foreach (var (batch, used) in candidates)
        {
            batch.SeedStockUsed = used;
            RecordBatchSeedUsedChange(db, batch.Id, stock.Unit, used, person);
        }
    }

    private static void ApplySeedStockUpdate(
        SeedStock stock,
        UpdateSeedStockRequest request,
        decimal roundedInitial,
        string? cleanedSourceRef,
        bool preserveRedactedSourceRef,
        bool canEditInvoiceRefs)
    {
        stock.PlantId = request.PlantId;
        stock.Description = request.Description.Trim();
        stock.OwnSavedSeed = request.OwnSavedSeed;
        stock.ParentBatchId = request.OwnSavedSeed ? request.ParentBatchId : null;
        stock.SupplierId = request.OwnSavedSeed ? null : request.SupplierId;
        stock.LocationId = request.LocationId;
        stock.Unit = request.Unit;
        stock.InitialAmount = roundedInitial;
        stock.SeedsPerPacket = request.SeedsPerPacket;
        stock.PacketSays = Clean(request.PacketSays);
        if (!preserveRedactedSourceRef)
        {
            stock.SourceReference = cleanedSourceRef;
        }
        stock.SowBy = request.SowBy;
        stock.OriginCountry = (request.OriginCountry ?? string.Empty).Trim().ToUpperInvariant();
        if (request.OwnSavedSeed)
        {
            stock.SupplierDocumentRef = null;
        }
        else if (canEditInvoiceRefs)
        {
            stock.SupplierDocumentRef = Clean(request.SupplierDocumentRef);
        }
        stock.Notes = Clean(request.Notes);
    }

    private static async Task<bool> MatchesInvoiceReferenceAsync(
        string sourceReference,
        string? supplierDocumentRef,
        Guid? purchaseLineId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var trimmed = sourceReference.Trim();
        if (!string.IsNullOrWhiteSpace(supplierDocumentRef)
            && string.Equals(trimmed, supplierDocumentRef.Trim(), StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        var purchaseRefs = await LifecycleEndpoints.LoadPurchaseHistoryReferencesAsync(purchaseLineId, db, cancellationToken);
        return purchaseRefs.Any(r => string.Equals(trimmed, r, StringComparison.OrdinalIgnoreCase));
    }

    private static async Task<IResult> AdjustAsync(
        Guid id,
        AdjustSeedStockRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        DeviceClock device,
        CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.AdjustmentId, cancellationToken);
        var person = UserId(user);
        var fingerprint = device.RequestFingerprint ?? RequestFingerprint.For(request);

        if (await db.SeedStockAdjustments.AsNoTracking().FirstOrDefaultAsync(a => a.Id == request.AdjustmentId, cancellationToken) is { } stored)
        {
            return stored.RecordedBy == person && stored.SeedStockId == id && string.Equals(stored.RequestFingerprint, fingerprint, StringComparison.Ordinal)
                ? TypedResults.Ok(new SeedStockCreated(stored.Id))
                : TypedResults.Conflict(new SeedStockRefused("IdInUse"));
        }

        if (!IsValidAdjustment(request))
        {
            return TypedResults.BadRequest();
        }

        await LockStockAsync(db, [id], cancellationToken);
        if (await db.SeedStock.FirstOrDefaultAsync(row => row.Id == id, cancellationToken) is not { } stock)
        {
            return TypedResults.NotFound();
        }

        var usage = await LoadStandingUsageAsync(db, [id], cancellationToken);
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == id).ToListAsync(cancellationToken);
        var balance = Compute(stock, usage, adjustments);
        if (balance.Status == SeedStockStatus.Discarded || adjustments.Any(a => a.Kind == SeedStockAdjustmentKind.Finish))
        {
            return TypedResults.Conflict(new SeedStockRefused("LotClosed"));
        }

        if (request.Kind == SeedStockAdjustmentKind.Adjust
            && request.Amount is { } delta
            && balance.RemainingAmount + decimal.Round(delta, 3) < 0m)
        {
            return TypedResults.Conflict(new SeedStockRefused("BelowZero"));
        }

        db.SeedStockAdjustments.Add(new SeedStockAdjustment
        {
            Id = request.AdjustmentId,
            SeedStockId = id,
            Kind = request.Kind,
            Amount = request.Amount is { } amount ? decimal.Round(amount, 3) : null,
            Note = Clean(request.Note),
            RecordedBy = person,
            RequestFingerprint = fingerprint,
        });

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/seed-stock/{id}", new SeedStockCreated(request.AdjustmentId));
    }

    private static Task<IResult> ConfirmBalanceAsync(
        Guid id,
        ConfirmSeedBalanceRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        DeviceClock device,
        CancellationToken cancellationToken) =>
        ConfirmBalanceCoreAsync(id, request, UserId(user), db, store, device, cancellationToken);

    internal static async Task<IResult> ConfirmBalanceCoreAsync(
        Guid id,
        ConfirmSeedBalanceRequest request,
        Guid person,
        HortiplannerDbContext db,
        EventStore store,
        DeviceClock? device,
        CancellationToken cancellationToken)
    {
        var roundedRemaining = decimal.Round(request.RemainingAmount, 3);
        if (!IsValidConfirmBalanceRequest(request, roundedRemaining))
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.RequestId, cancellationToken);
        var fingerprint = device?.RequestFingerprint ?? RequestFingerprint.For(request);

        if (await db.SeedStockAdjustments.AsNoTracking().FirstOrDefaultAsync(a => a.Id == request.RequestId, cancellationToken) is { } stored)
        {
            return await ReplayConfirmBalanceAsync(id, stored, roundedRemaining, person, fingerprint, db, cancellationToken);
        }

        await LockStockAsync(db, [id], cancellationToken);
        var stock = await db.SeedStock.FirstOrDefaultAsync(row => row.Id == id, cancellationToken);
        if (stock is null)
        {
            return TypedResults.NotFound();
        }

        var usage = await LoadStandingUsageAsync(db, [id], cancellationToken);
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == id).ToListAsync(cancellationToken);
        var balance = Compute(stock, usage, adjustments);

        if (balance.Status is SeedStockStatus.UsedUp or SeedStockStatus.Discarded || !balance.RemainingUncertain)
        {
            return TypedResults.Conflict(new SeedStockRefused("AlreadyResolved"));
        }

        return roundedRemaining == 0m
            ? await ConfirmEmptyBalanceAsync(id, stock, request, usage, adjustments, balance, person, fingerprint, db, transaction, cancellationToken)
            : await ConfirmPartialBalanceAsync(id, stock, request, roundedRemaining, usage, adjustments, balance, person, fingerprint, db, transaction, cancellationToken);
    }

    private static async Task<IResult> ReplayConfirmBalanceAsync(
        Guid id,
        SeedStockAdjustment stored,
        decimal roundedRemaining,
        Guid person,
        string fingerprint,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var expectedKind = roundedRemaining == 0m ? SeedStockAdjustmentKind.Finish : SeedStockAdjustmentKind.Confirm;
        var sameRequest = stored.RecordedBy == person
            && stored.SeedStockId == id
            && stored.Kind == expectedKind
            && (roundedRemaining == 0m || stored.Amount == roundedRemaining)
            && string.Equals(stored.RequestFingerprint, fingerprint, StringComparison.Ordinal);
        if (!sameRequest)
        {
            return TypedResults.Conflict(new SeedStockRefused("IdInUse"));
        }

        if (expectedKind == SeedStockAdjustmentKind.Finish)
        {
            return TypedResults.Ok(new SeedStockBalanceConfirmed(id, 0m, SeedStockStatus.UsedUp, false));
        }

        await LockStockAsync(db, [id], cancellationToken);
        var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == id, cancellationToken);
        if (stock is null)
        {
            return TypedResults.NotFound();
        }

        var usage = await LoadStandingUsageAsync(db, [id], cancellationToken);
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == id).ToListAsync(cancellationToken);
        var balance = Compute(stock, usage, adjustments);
        return TypedResults.Ok(new SeedStockBalanceConfirmed(id, balance.RemainingAmount, balance.Status, balance.RemainingUncertain));
    }

    private static async Task<IResult> ConfirmEmptyBalanceAsync(
        Guid id,
        SeedStock stock,
        ConfirmSeedBalanceRequest request,
        List<StandingSeedUsage> usage,
        List<SeedStockAdjustment> adjustments,
        DerivedSeedBalance balance,
        Guid person,
        string fingerprint,
        HortiplannerDbContext db,
        Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction transaction,
        CancellationToken cancellationToken)
    {
        var rawRemaining = RawRemaining(stock, balance, adjustments);
        var unmeasuredIds = usage.Where(u => u.Used is null).Select(u => u.BatchId).OrderBy(batchId => batchId).ToArray();
        if (unmeasuredIds.Length > 0 && rawRemaining >= unmeasuredIds.Length * 0.001m)
        {
            await db.Database.ExecuteSqlInterpolatedAsync($"SELECT id FROM batches WHERE id = ANY({unmeasuredIds}) ORDER BY id FOR UPDATE", cancellationToken);
            var batchesToUpdate = await db.Batches.Where(b => unmeasuredIds.Contains(b.Id)).OrderBy(b => b.Id).ToListAsync(cancellationToken);
            if (batchesToUpdate.Count == unmeasuredIds.Length && batchesToUpdate.All(b => b.SeedStockUsed is null))
            {
                DistributeUsedSeed(batchesToUpdate, decimal.Round(rawRemaining, 3), stock.Unit, person, db);
            }
        }

        db.SeedStockAdjustments.Add(new SeedStockAdjustment
        {
            Id = request.RequestId,
            SeedStockId = id,
            Kind = SeedStockAdjustmentKind.Finish,
            Amount = null,
            Note = Clean(request.Note) ?? "Confirmed empty",
            RecordedBy = person,
            RequestFingerprint = fingerprint,
        });
        if (request.SeedsPerPacket is { } spp)
        {
            stock.SeedsPerPacket = spp;
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Ok(new SeedStockBalanceConfirmed(id, 0m, SeedStockStatus.UsedUp, false));
    }

    private static async Task<IResult> ConfirmPartialBalanceAsync(
        Guid id,
        SeedStock stock,
        ConfirmSeedBalanceRequest request,
        decimal roundedRemaining,
        List<StandingSeedUsage> usage,
        List<SeedStockAdjustment> adjustments,
        DerivedSeedBalance balance,
        Guid person,
        string fingerprint,
        HortiplannerDbContext db,
        Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction transaction,
        CancellationToken cancellationToken)
    {
        var rawRemaining = RawRemaining(stock, balance, adjustments);
        var unmeasuredIds = usage.Where(u => u.Used is null).Select(u => u.BatchId).OrderBy(batchId => batchId).ToArray();
        if (unmeasuredIds.Length == 0)
        {
            return TypedResults.Conflict(new SeedStockRefused("AlreadyResolved"));
        }

        var totalUsed = decimal.Round(rawRemaining - roundedRemaining, 3);
        if (roundedRemaining >= rawRemaining || totalUsed < unmeasuredIds.Length * 0.001m)
        {
            return TypedResults.BadRequest();
        }

        await db.Database.ExecuteSqlInterpolatedAsync($"SELECT id FROM batches WHERE id = ANY({unmeasuredIds}) ORDER BY id FOR UPDATE", cancellationToken);
        var batchesToUpdate = await db.Batches.Where(b => unmeasuredIds.Contains(b.Id)).OrderBy(b => b.Id).ToListAsync(cancellationToken);
        if (batchesToUpdate.Count != unmeasuredIds.Length || batchesToUpdate.Any(b => b.SeedStockUsed is not null))
        {
            return TypedResults.Conflict(new SeedStockRefused("AlreadyResolved"));
        }

        DistributeUsedSeed(batchesToUpdate, totalUsed, stock.Unit, person, db);
        db.SeedStockAdjustments.Add(new SeedStockAdjustment
        {
            Id = request.RequestId,
            SeedStockId = id,
            Kind = SeedStockAdjustmentKind.Confirm,
            Amount = roundedRemaining,
            Note = Clean(request.Note) ?? "Confirmed remaining balance",
            RecordedBy = person,
            RequestFingerprint = fingerprint,
        });
        if (request.SeedsPerPacket is { } seedsPerPacket)
        {
            stock.SeedsPerPacket = seedsPerPacket;
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Ok(new SeedStockBalanceConfirmed(id, roundedRemaining, SeedStockStatus.PartlySown, false));
    }

    private static Task<IResult> MatchPlantAsync(
        Guid id,
        MatchSeedPlantRequest request,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (request.PlantId == Guid.Empty)
        {
            return Task.FromResult<IResult>(TypedResults.BadRequest());
        }

        return UpdatePatchAsync(
            id,
            existing => (new UpdateSeedStockRequest(
                existing.Description,
                existing.Unit,
                existing.InitialAmount,
                request.PlantId,
                existing.SupplierId,
                existing.LocationId,
                existing.SeedsPerPacket,
                existing.PacketSays,
                existing.SourceReference,
                existing.SowBy,
                existing.OriginCountry,
                existing.SupplierDocumentRef,
                existing.Notes,
                null,
                existing.OwnSavedSeed,
                existing.ParentBatchId), null),
            user,
            db,
            cancellationToken,
            lang: AppLanguage.Resolve(http));
    }

    private static bool IsValidConfirmBalanceRequest(ConfirmSeedBalanceRequest request, decimal roundedRemaining) =>
        request.RequestId != Guid.Empty
        && request.RemainingAmount is >= 0m and <= MaxAmount
        && !(request.RemainingAmount > 0m && roundedRemaining == 0m)
        && (request.SeedsPerPacket is null or (> 0 and <= 1_000_000))
        && (request.Note is null || request.Note.Trim().Length <= LongestShortText);

    private static decimal RawRemaining(SeedStock stock, DerivedSeedBalance balance, List<SeedStockAdjustment> adjustments) =>
        stock.InitialAmount - balance.UsedAmount
        + adjustments.Where(a => a.Kind == SeedStockAdjustmentKind.Adjust && a.Amount != null).Sum(a => a.Amount!.Value);

    private static void DistributeUsedSeed(
        List<Batch> batches,
        decimal totalUsed,
        SeedStockUnit unit,
        Guid person,
        HortiplannerDbContext db)
    {
        var totalMillis = (long)decimal.Round(totalUsed * 1000m, 0);
        var perBatchMillis = totalMillis / batches.Count;
        var allocatedMillis = 0L;
        for (var i = 0; i < batches.Count; i++)
        {
            var shareMillis = i == batches.Count - 1
                ? totalMillis - allocatedMillis
                : perBatchMillis;
            allocatedMillis += shareMillis;
            var used = shareMillis / 1000m;
            batches[i].SeedStockUsed = used;
            RecordBatchSeedUsedChange(db, batches[i].Id, unit, used, person);
        }
    }

    private static void RecordBatchSeedUsedChange(
        HortiplannerDbContext db,
        Guid batchId,
        SeedStockUnit unit,
        decimal used,
        Guid person) =>
        db.CatalogueChanges.Add(new CatalogueChange
        {
            Entity = nameof(Batch),
            EntityKey = batchId.ToString(),
            Action = "Modified",
            ChangedBy = person,
            Changes = JsonSerializer.Serialize(new Dictionary<string, SeedUsedChange>(StringComparer.Ordinal)
            {
                ["Seed used"] = new(null, $"{used.ToString("0.###", CultureInfo.InvariantCulture)} {unit}"),
            }),
        });

    private static async Task<IResult> SetCostAsync(
        Guid id,
        SetSeedStockCostRequest request,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        DeviceClock device,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var lang = AppLanguage.Resolve(http);
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        var person = UserId(user);
        var fingerprint = device.RequestFingerprint ?? RequestFingerprint.For(request);

        if (await db.SeedStockCosts.AsNoTracking().FirstOrDefaultAsync(cost => cost.Id == request.EventId, cancellationToken) is { } stored)
        {
            return stored.RecordedBy == person && stored.SeedStockId == id && string.Equals(stored.RequestFingerprint, fingerprint, StringComparison.Ordinal)
                ? TypedResults.Ok(new SeedStockCreated(stored.Id))
                : TypedResults.Conflict(new SeedStockRefused("IdInUse"));
        }

        if (request.EventId == Guid.Empty || !IsValidCost(request))
        {
            return TypedResults.BadRequest();
        }

        await LockStockAsync(db, [id], cancellationToken);
        var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == id, cancellationToken);
        if (stock is null)
        {
            return TypedResults.NotFound();
        }

        if (stock.SetAsideAt is not null)
        {
            return TypedResults.Conflict(new SeedStockRefused(
                "SeedStockSetAside",
                ServerText.Get(lang, "seedStock.setAsideCost")));
        }

        if (stock.PurchaseLineId is not null && stock.FinancialVoidedAt is null)
        {
            return TypedResults.Conflict(new SeedStockRefused("LinkedToPurchase"));
        }

        var standing = await StandingCosts(db.SeedStockCosts.AsNoTracking().Where(cost => cost.SeedStockId == id))
            .FirstOrDefaultAsync(cancellationToken);

        var cost = await BuildCostAsync(id, stock.PlantId, request, person, standing?.Id, fingerprint, db, clock, cancellationToken);
        db.SeedStockCosts.Add(cost);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/seed-stock/{id}/cost", new SeedStockCreated(cost.Id));
    }

    private static async Task<IResult> FromPurchaseLineAsync(
        Guid lineId,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var lang = AppLanguage.Resolve(http);
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        var purchaseId = await db.PurchaseLines.AsNoTracking()
            .Where(line => line.Id == lineId)
            .Select(line => (Guid?)line.PurchaseId)
            .FirstOrDefaultAsync(cancellationToken);
        if (purchaseId is null)
        {
            return TypedResults.NotFound();
        }

        // Strict lock order: purchase first, then check existing stock and direct batch links.
        await db.Database.ExecuteSqlInterpolatedAsync($"SELECT 1 FROM purchases WHERE id = {purchaseId.Value} FOR UPDATE", cancellationToken);
        var purchase = await db.Purchases.AsNoTracking().Include(p => p.Lines).SingleOrDefaultAsync(p => p.Id == purchaseId.Value, cancellationToken);
        var line = purchase?.Lines.FirstOrDefault(item => item.Id == lineId);
        if (purchase is not { VoidedAt: null } || line is null)
        {
            return TypedResults.NotFound();
        }

        if (await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.PurchaseLineId == lineId, cancellationToken) is { } existing)
        {
            return TypedResults.Ok(new SeedStockCreated(existing.Id));
        }

        if (line.Kind != PurchaseLineKind.Seed)
        {
            return TypedResults.BadRequest();
        }

        if (line.NotForNursery)
        {
            return TypedResults.Conflict(new SeedStockRefused("NotForNursery", ServerText.Get(lang, "seedStock.notForNursery")));
        }

        if (await db.Batches.AnyAsync(batch => batch.PurchaseLineId == lineId, cancellationToken))
        {
            return TypedResults.Conflict(new SeedStockRefused("LineHasBatches"));
        }

        var matcher = await PlantMatcher.LoadAsync(db, cancellationToken);
        var passportsOn = await db.IsOnAsync(NurseryFeature.Passports, cancellationToken);
        var stock = FromPurchaseLine(purchase, line, matcher, UserId(user), defaultOriginToGb: passportsOn);
        db.SeedStock.Add(stock);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/seed-stock/{stock.Id}", new SeedStockCreated(stock.Id));
    }

    private static bool IsValidFields(
        string? description,
        SeedStockUnit unit,
        decimal initialAmount,
        int? seedsPerPacket,
        string? packetSays,
        string? sourceReference,
        string? originCountry,
        string? supplierDocumentRef,
        string? notes,
        bool allowEmptyOrigin = false) =>
        Clean(description) is { Length: <= LongestDescription }
        && Enum.IsDefined(unit)
        && decimal.Round(initialAmount, 3) is > 0 and <= MaxAmount
        && (seedsPerPacket is null or (> 0 and <= 1_000_000))
        && (packetSays is null || packetSays.Trim().Length <= LongestShortText)
        && (sourceReference is null || sourceReference.Trim().Length <= LongestShortText)
        && ((allowEmptyOrigin && string.IsNullOrEmpty(originCountry)) || IsCountryCode(originCountry))
        && (supplierDocumentRef is null || supplierDocumentRef.Trim().Length <= LongestShortText)
        && (notes is null || notes.Trim().Length <= LongestNotes);

    private static bool IsValidAdjustment(AdjustSeedStockRequest request) =>
        request.AdjustmentId != Guid.Empty
        && request.Kind is SeedStockAdjustmentKind.Discard or SeedStockAdjustmentKind.Finish or SeedStockAdjustmentKind.Adjust
        && (request.Note is null || request.Note.Trim().Length <= LongestShortText)
        && (request.Kind == SeedStockAdjustmentKind.Adjust
            ? request.Amount is not null && request.Amount != 0m && Math.Abs(request.Amount.Value) <= MaxAmount
            : request.Amount is null);

    private static bool IsValidCost(SetSeedStockCostRequest request) =>
        Enum.IsDefined(request.Answer)
        && (request.VatBand is null || Enum.IsDefined(request.VatBand.Value))
        && (request.Answer == CostAnswer.Amount
            ? request.Amount is > 0 and <= MaxPaid && decimal.Round(request.Amount.Value, 2) == request.Amount
            : request.Amount is null)
        && (request.VatBand is null) == (request.IncludesVat is null)
        && (request.VatBand is null || request.Answer == CostAnswer.Amount)
        && (request.Note is null || request.Note.Trim().Length <= LongestShortText);

    private static async Task<bool> ReferencesExistAsync(
        Guid? plantId,
        Guid? supplierId,
        Guid? locationId,
        Guid? parentBatchId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken,
        Guid? existingPlantId = null,
        Guid? existingSupplierId = null,
        Guid? existingLocationId = null)
    {
        if (plantId is { } pid)
        {
            var allowArchived = existingPlantId == pid;
            if (!await db.Plants.AnyAsync(p => p.Id == pid && (allowArchived || p.ArchivedAt == null), cancellationToken))
            {
                return false;
            }
        }

        if (supplierId is { } sid)
        {
            var allowArchived = existingSupplierId == sid;
            if (!await db.Suppliers.AnyAsync(s => s.Id == sid && (allowArchived || s.ArchivedAt == null), cancellationToken))
            {
                return false;
            }
        }

        if (locationId is { } lid)
        {
            await WorkPlaces.LockAsync(db, cancellationToken);
            var allowArchived = existingLocationId == lid;
            if (!await db.Locations.AnyAsync(l => l.Id == lid && (allowArchived || l.ArchivedAt == null), cancellationToken))
            {
                return false;
            }
        }

        if (parentBatchId is { } parentId && !await db.Batches.AnyAsync(b => b.Id == parentId, cancellationToken))
        {
            return false;
        }

        return true;
    }

    private static async Task<SeedStockCost> BuildCostAsync(
        Guid stockId,
        Guid? plantId,
        SetSeedStockCostRequest request,
        Guid person,
        Guid? replacesId,
        string? fingerprint,
        HortiplannerDbContext db,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var day = request.AcquiredOn ?? DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        decimal? net = null;
        decimal? vat = null;
        VatBand? band = null;
        decimal? rate = null;
        bool? includesVat = null;

        if (request.Answer == CostAnswer.Amount)
        {
            band = request.VatBand ?? (plantId is { } pid
                ? await db.Plants.AsNoTracking().Where(p => p.Id == pid).Select(p => (VatBand?)p.VatBand).FirstOrDefaultAsync(cancellationToken) ?? VatBand.Standard
                : VatBand.Standard);
            rate = await VatRates.PercentAsync(db, band.Value, day, cancellationToken);
            includesVat = request.IncludesVat ?? true;
            (net, vat) = CostEndpoints.Split(request.Amount!.Value, rate.Value, includesVat.Value);
        }

        return new SeedStockCost
        {
            Id = request.EventId == Guid.Empty ? Guid.CreateVersion7() : request.EventId,
            SeedStockId = stockId,
            Answer = request.Answer,
            AmountPaid = request.Answer == CostAnswer.Amount ? request.Amount : null,
            IncludesVat = includesVat,
            VatBand = band,
            VatRate = rate,
            VatSaid = request.VatBand is not null ? vat : null,
            NetCost = net,
            Vat = vat,
            Note = Clean(request.Note),
            AcquiredOn = day,
            RecordedBy = person,
            ReplacesId = replacesId,
            RequestFingerprint = fingerprint,
        };
    }

    internal sealed record AddSeedStockRequest(
        string Description,
        SeedStockUnit Unit,
        decimal InitialAmount,
        Guid? PlantId = null,
        Guid? SupplierId = null,
        Guid? LocationId = null,
        int? SeedsPerPacket = null,
        string? PacketSays = null,
        string? SourceReference = null,
        DateOnly? SowBy = null,
        string? OriginCountry = null,
        string? SupplierDocumentRef = null,
        string? Notes = null,
        Guid? Id = null,
        SetSeedStockCostRequest? Cost = null,
        bool OwnSavedSeed = false,
        Guid? ParentBatchId = null);

    internal sealed record UpdateSeedStockRequest(
        string Description,
        SeedStockUnit Unit,
        decimal InitialAmount,
        Guid? PlantId = null,
        Guid? SupplierId = null,
        Guid? LocationId = null,
        int? SeedsPerPacket = null,
        string? PacketSays = null,
        string? SourceReference = null,
        DateOnly? SowBy = null,
        string? OriginCountry = null,
        string? SupplierDocumentRef = null,
        string? Notes = null,
        bool? SyncPurchaseLineQuantity = null,
        bool OwnSavedSeed = false,
        Guid? ParentBatchId = null);

    internal sealed record SeedParentBatchOption(
        Guid Id,
        string TraceabilityCode,
        Guid PlantId,
        string PlantName,
        BatchPurpose Purpose,
        DateTimeOffset CreatedAt);

    internal sealed record AdjustSeedStockRequest(
        Guid AdjustmentId,
        SeedStockAdjustmentKind Kind,
        decimal? Amount = null,
        string? Note = null);

    internal sealed record SetSeedStockCostRequest(
        Guid EventId,
        CostAnswer Answer,
        DateOnly? AcquiredOn = null,
        decimal? Amount = null,
        VatBand? VatBand = null,
        bool? IncludesVat = null,
        string? Note = null);

    internal sealed record SeedStockCreated(Guid Id);

    internal sealed record SeedStockRefused(string Problem, string? Message = null);

    internal sealed record ConfirmSeedBalanceRequest(Guid RequestId, decimal RemainingAmount, int? SeedsPerPacket = null, string? Note = null);

    internal sealed record SeedStockBalanceConfirmed(Guid SeedStockId, decimal RemainingAmount, SeedStockStatus Status, bool RemainingUncertain);

    internal sealed record MatchSeedPlantRequest(Guid PlantId);

    private sealed record SeedUsedChange(string? Before, string? After);
}
