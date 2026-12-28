using System.Globalization;
using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Production;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Work;

/// <summary>
/// Correcting a batch's details after it was started. Each correction is kept, with who made it, when, and the
/// values before and after, so the trace report shows it. The day it was sown and how many are changed by
/// undoing the start and recording it again, never by altering it. Any change can be made while nothing else has
/// been recorded on the plants; after that the start can only move earlier, and a stock count corrects the number.
/// </summary>
internal static class BatchEditEndpoints
{
    private const int LongestText = 200;

    private static readonly EventType[] Starts = [EventType.Sown, EventType.Received, EventType.CuttingsTaken];

    public static void MapBatchEditEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/batches/{id:guid}", GetAsync).Produces<BatchDetails>();
        app.MapPut("/api/batches/{id:guid}", EditAsync).Produces<EditRefused>(StatusCodes.Status409Conflict);
        app.MapPost("/api/batches/{id:guid}/link-source", BatchSourceLinking.LinkAsync)
            .Produces<BatchSourceLinking.BatchLinkResult>()
            .Produces<BatchSourceLinking.LinkBatchRefused>(StatusCodes.Status409Conflict);
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static async Task<IResult> GetAsync(Guid id, ClaimsPrincipal user, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Batches.AsNoTracking().FirstOrDefaultAsync(batch => batch.Id == id, cancellationToken) is not { } batch)
        {
            return TypedResults.NotFound();
        }

        var start = await FindStartAsync(db, id, cancellationToken);
        var startDateUnknown = start is not null && ProductionEndpoints.IsStartDateUnknown(start.Event.Payload);
        var isOwner = AccountServices.IsOwner(user);
        var (stockUnit, seedsPerPacket, stockRemaining, stockUncertain) = await LoadStockSummaryAsync(batch.SeedStockId, db, cancellationToken);

        return TypedResults.Ok(new BatchDetails(
            batch.Id,
            batch.TraceabilityCode,
            batch.PlantId,
            batch.Source,
            batch.SourceReference,
            batch.SupplierId,
            batch.MotherPlant,
            batch.OriginCountry,
            batch.SowBy,
            batch.SownAs,
            batch.SownAmount,
            batch.PacketShare,
            batch.PacketSays,
            batch.MotherPlantId,
            startDateUnknown ? null : start?.At,
            start?.Quantity,
            start is not null && await StartCanChangeAsync(db, id, start, cancellationToken),
            await db.Set<ReceivedPassport>().CountAsync(passport => passport.BatchId == id, cancellationToken),
            await db.Batches.CountAsync(other => other.ParentBatchId == id, cancellationToken),
            batch.SeedStockId,
            batch.SeedStockUsed,
            isOwner ? batch.PurchaseLineId : null,
            batch.PurchaseLineId is not null,
            stockUnit,
            seedsPerPacket,
            stockRemaining,
            stockUncertain,
            batch.Purpose,
            startDateUnknown));
    }

    private static async Task<(SeedStockUnit? Unit, int? SeedsPerPacket, decimal? RemainingAmount, bool RemainingUncertain)> LoadStockSummaryAsync(
        Guid? stockId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (stockId is not { } id)
        {
            return (null, null, null, false);
        }

        var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
        if (stock is null)
        {
            return (null, null, null, false);
        }

        var usage = await SeedStockAccounting.LoadStandingUsageAsync(db, [id], cancellationToken);
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == id).ToListAsync(cancellationToken);
        var balance = SeedStockAccounting.Compute(stock, usage, adjustments);
        return (stock.Unit, stock.SeedsPerPacket, balance.RemainingAmount, balance.RemainingUncertain);
    }

    private static async Task<IResult> EditAsync(
        Guid id,
        EditBatchRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        if (await LockAndLoadBatchForEditAsync(id, db, store, cancellationToken) is not { } batch)
        {
            return TypedResults.NotFound();
        }

        var (prepared, validationError) = await PrepareEditAsync(batch, request, db, store, clock, cancellationToken);
        if (validationError is not null)
        {
            return validationError;
        }

        var (updatedRequest, purchase, wanted) = prepared!.Value;
        var start = await FindLockedStartAsync(db, id, cancellationToken);
        updatedRequest = ClampPurchaseStart(purchase, start, updatedRequest, clock);

        var (seedUsed, seedError) = await ResolveSeedStockUsedAsync(batch, wanted, updatedRequest, start, db, cancellationToken);
        if (seedError is not null)
        {
            return seedError;
        }

        var edit = new Restart(batch, start, updatedRequest, wanted, Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!), seedUsed);
        var result = await SaveEditAsync(edit, db, store, clock, cancellationToken);
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status204NoContent })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    private static async Task<((EditBatchRequest Request, Purchase? Purchase, Wanted Wanted)? Prepared, IResult? Error)> PrepareEditAsync(
        Batch batch,
        EditBatchRequest request,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (request.UpdateSeedStockUsed && !IsValidSeedUsedUpdate(batch, request.SeedStockUsed))
        {
            return (null, TypedResults.BadRequest());
        }

        var (purchase, linkError) = await CheckAcquisitionLinkAsync(batch, request, db, cancellationToken);
        if (linkError is not null)
        {
            return (null, linkError);
        }

        if (purchase is not null)
        {
            request = request with { SupplierId = purchase.SupplierId };
        }

        if (!await IsValidAsync(request, db, clock, cancellationToken))
        {
            return (null, TypedResults.BadRequest());
        }

        if (WantedFor(batch, request) is not { } wanted)
        {
            return (null, TypedResults.Conflict(new EditRefused("MotherPlant")));
        }

        if (await CheckPurposeChangeAsync(batch, wanted.Purpose, db, store, cancellationToken) is { } purposeError)
        {
            return (null, purposeError);
        }

        return ((request, purchase, wanted), null);
    }

    private static async Task<IResult?> CheckPurposeChangeAsync(
        Batch batch,
        BatchPurpose targetPurpose,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        if (targetPurpose == BatchPurpose.ForSale || targetPurpose == batch.Purpose)
        {
            return null;
        }

        var hasStandingSale = await db.Events.AsNoTracking()
            .AnyAsync(e => e.Type == EventType.Sold
                && !db.Events.Any(c => c.CorrectsEventId == e.Id)
                && e.Lines.Any(line => line.BatchId == batch.Id && line.QuantityChange < 0), cancellationToken);
        if (hasStandingSale || await db.InvoiceLines.AsNoTracking().AnyAsync(line => line.BatchId == batch.Id, cancellationToken))
        {
            return TypedResults.Conflict(new EditRefused("BatchHasSales", ServerText.Say("work.batchHasSales")));
        }

        if (await db.IssuedPassports.AsNoTracking().AnyAsync(passport => passport.BatchId == batch.Id && passport.VoidedAt == null, cancellationToken))
        {
            return TypedResults.Conflict(new EditRefused("BatchHasIssuedPassports", ServerText.Say("work.batchHasPassports")));
        }

        var liveContainerIds = (await store.GetStockForBatchesAsync([batch.Id], cancellationToken))
            .Select(row => row.ContainerId)
            .Distinct()
            .ToList();
        if (liveContainerIds.Count > 0)
        {
            var stages = await ProductionEndpoints.FindStagesAsync(liveContainerIds, db, cancellationToken);
            // Only a ready step on its own can be undone first. Plants put in already ready have none, so they can change.
            if (stages.Values.Any(stage => stage.Stage == ProductionStage.Ready && stage.Since is not null))
            {
                return TypedResults.Conflict(new EditRefused("BatchIsReady", ServerText.Say("work.batchIsReady")));
            }
        }

        return null;
    }

    private static async Task<Batch?> LockAndLoadBatchForEditAsync(
        Guid id,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        await store.LockRequestAsync(id, cancellationToken);
        // Canonical lock order: request -> purchase -> seed_stock -> batch -> container.
        var links = await db.Batches.AsNoTracking()
            .Where(b => b.Id == id)
            .Select(b => new { b.SeedStockId, b.PurchaseLineId })
            .FirstOrDefaultAsync(cancellationToken);
        if (links?.PurchaseLineId is { } initialLineId)
        {
            await db.Database.ExecuteSqlInterpolatedAsync($"""
                SELECT 1 FROM purchases p
                JOIN purchase_lines l ON l.purchase_id = p.id
                WHERE l.id = {initialLineId}
                FOR SHARE OF p
                """, cancellationToken);
        }

        if (links?.SeedStockId is { } stockId)
        {
            await SeedStockAccounting.LockStockAsync(db, [stockId], cancellationToken);
        }

        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM batches WHERE id = {0} FOR UPDATE", [id], cancellationToken);
        return await db.Batches.FirstOrDefaultAsync(batch => batch.Id == id, cancellationToken);
    }

    private static bool IsValidSeedUsedUpdate(Batch batch, decimal? seedStockUsed) =>
        batch.SeedStockId is not null
        && (seedStockUsed is null || (seedStockUsed.Value >= 0.001m && seedStockUsed.Value <= 1_000_000m && decimal.Round(seedStockUsed.Value, 3) == seedStockUsed.Value));

    private static EditBatchRequest ClampPurchaseStart(Purchase? purchase, Start? start, EditBatchRequest request, TimeProvider clock)
    {
        if (purchase is null || start is null || request.StartedAt is not { } requestedStart)
        {
            return request;
        }

        var requestedDay = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(requestedStart, clock.LocalTimeZone).DateTime);
        var existingDay = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(start.At, clock.LocalTimeZone).DateTime);
        return request with
        {
            StartedAt = requestedDay == existingDay
                ? start.At
                : WorkEndpoints.PurchaseLinkedStart(purchase, request.Source, requestedStart, clock),
        };
    }

    private static async Task<(SeedUsedResolution Result, IResult? Error)> ResolveSeedStockUsedAsync(
        Batch batch,
        Wanted wanted,
        EditBatchRequest request,
        Start? start,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (batch.SeedStockId is not { } stockId)
        {
            return (new SeedUsedResolution(false, null, null), null);
        }

        var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(s => s.Id == stockId, cancellationToken);
        if (stock is null)
        {
            return (new SeedUsedResolution(false, null, null), null);
        }

        var otherUsage = (await SeedStockAccounting.LoadStandingUsageAsync(db, [stockId], cancellationToken))
            .Where(u => u.BatchId != batch.Id)
            .ToList();
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == stockId).ToListAsync(cancellationToken);
        var isClosed = adjustments.Any(a => a.Kind is SeedStockAdjustmentKind.Finish or SeedStockAdjustmentKind.Discard);
        var adjustDelta = adjustments.Where(a => a.Kind == SeedStockAdjustmentKind.Adjust && a.Amount != null).Sum(a => a.Amount!.Value);
        var available = Math.Max(0m, stock.InitialAmount + adjustDelta - otherUsage.Where(u => u.Used != null).Sum(u => u.Used!.Value));

        if (request.UpdateSeedStockUsed)
        {
            return ResolveExplicitSeedStockUsed(batch, request.SeedStockUsed, stock.Unit, available, isClosed);
        }

        if (isClosed)
        {
            return (new SeedUsedResolution(false, null, null), null);
        }

        return ResolveDerivedSeedStockUsed(batch, stock, wanted, request.Quantity, start, available);
    }

    private static (SeedUsedResolution Resolution, IResult? Error) ResolveExplicitSeedStockUsed(
        Batch batch,
        decimal? requestedUsed,
        SeedStockUnit unit,
        decimal available,
        bool isClosed)
    {
        if (isClosed)
        {
            return (new SeedUsedResolution(false, null, null), TypedResults.Conflict(new EditRefused("SeedStockClosed")));
        }

        var target = requestedUsed is { } v ? decimal.Round(v, 3) : (decimal?)null;
        if (target is not null && target > available)
        {
            return (new SeedUsedResolution(false, null, null), TypedResults.Conflict(new EditRefused("ExceedsRemainingSeed")));
        }

        return (new SeedUsedResolution(target != batch.SeedStockUsed, target, unit), null);
    }

    private static (SeedUsedResolution Resolution, IResult? Error) ResolveDerivedSeedStockUsed(
        Batch batch,
        SeedStock stock,
        Wanted wanted,
        int? requestQuantity,
        Start? start,
        decimal available)
    {
        var effectiveQty = requestQuantity ?? start?.Quantity;
        var sowingChanged = batch.SownAs != wanted.SownAs
            || batch.SownAmount != wanted.SownAmount
            || batch.PacketShare != wanted.PacketShare
            || (requestQuantity is not null && start is not null && requestQuantity != start.Quantity);
        if (!sowingChanged)
        {
            return (new SeedUsedResolution(false, null, null), null);
        }

        var oldDerived = SeedStockAccounting.DeriveUsedAmount(stock.Unit, stock.SeedsPerPacket, batch.SownAs, batch.SownAmount, batch.PacketShare, start?.Quantity);
        if (batch.SeedStockUsed is not null && batch.SeedStockUsed != oldDerived)
        {
            return (new SeedUsedResolution(false, null, null), null);
        }

        var newDerived = SeedStockAccounting.DeriveUsedAmount(stock.Unit, stock.SeedsPerPacket, wanted.SownAs, wanted.SownAmount, wanted.PacketShare, effectiveQty);
        return newDerived is not null && newDerived > available
            ? (new SeedUsedResolution(false, null, null), null)
            : (new SeedUsedResolution(newDerived != batch.SeedStockUsed, newDerived, stock.Unit), null);
    }

    private static async Task<(Purchase? Purchase, IResult? Error)> CheckAcquisitionLinkAsync(
        Batch batch,
        EditBatchRequest request,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (batch.PurchaseLineId is { } lineId)
        {
            var purchase = await WorkEndpoints.BatchPurchaseAsync(lineId, db, cancellationToken);
            if (purchase is null || request.Source == BatchSource.Cuttings)
            {
                return (null, TypedResults.BadRequest());
            }

            return (purchase, null);
        }

        if (batch.SeedStockId is { } stockId)
        {
            var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == stockId, cancellationToken);
            if (request.Source != BatchSource.SeedLot || (stock?.PlantId is { } stockPlantId && request.PlantId != stockPlantId))
            {
                return (null, TypedResults.Conflict(new EditRefused("LinkedSeedStock")));
            }
        }

        return (null, null);
    }

    private static async Task<Start?> FindLockedStartAsync(HortiplannerDbContext db, Guid id, CancellationToken cancellationToken)
    {
        // Nothing else may be recorded in the tray between checking the start can change and changing it.
        var start = await FindStartAsync(db, id, cancellationToken);

        if (start is not null)
        {
            await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM containers WHERE id = {0} FOR UPDATE", [start.ContainerId], cancellationToken);
            start = await FindStartAsync(db, id, cancellationToken);
        }

        return start;
    }

    private static async Task<IResult> SaveEditAsync(Restart edit, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (batch, _, _, wanted, userId, seedUsed) = edit;
        var changes = await DescribeAsync(batch, wanted, db, cancellationToken);
        if (seedUsed.Changed && seedUsed.Unit is { } unit)
        {
            changes["Seed used"] = new Change(FormatSeedUsed(batch.SeedStockUsed, unit), FormatSeedUsed(seedUsed.NewUsed, unit));
        }

        try
        {
            if (await RestartAsync(edit, db, store, clock, changes, cancellationToken) is { } refused)
            {
                return refused;
            }
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            // Someone else corrected the start at the same moment.
            return TypedResults.Conflict(new EditRefused("StartLocked"));
        }

        if (changes.Count == 0)
        {
            return TypedResults.NoContent();
        }

        Apply(batch, wanted);
        if (seedUsed.Changed)
        {
            batch.SeedStockUsed = seedUsed.NewUsed;
        }

        db.CatalogueChanges.Add(new CatalogueChange
        {
            Entity = nameof(Batch),
            EntityKey = batch.Id.ToString(),
            Action = "Modified",
            ChangedBy = userId,
            Changes = JsonSerializer.Serialize(changes),
        });

        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static string? FormatSeedUsed(decimal? value, SeedStockUnit unit) =>
        value is { } amount ? $"{amount.ToString("0.###", CultureInfo.InvariantCulture)} {unit}" : null;

    /// <summary>
    /// The batch as the edit wants it, or null if it can't be: cuttings taken from a mother plant record stay hers,
    /// so their source, her name and her plant come from the record.
    /// </summary>
    private static Wanted? WantedFor(Batch batch, EditBatchRequest request) =>
        batch.MotherPlantId is null ? Wanted.From(request, batch.Purpose)
        : request.Source == BatchSource.Cuttings && request.PlantId == batch.PlantId ? Wanted.From(request, batch.Purpose) with { MotherPlant = batch.MotherPlant }
        : null;

    private static void Apply(Batch batch, Wanted wanted)
    {
        batch.PlantId = wanted.PlantId;
        batch.Source = wanted.Source;
        batch.Purpose = wanted.Purpose;
        batch.SourceReference = wanted.SourceReference;
        batch.SupplierId = wanted.SupplierId;
        batch.MotherPlant = wanted.MotherPlant;
        batch.OriginCountry = wanted.OriginCountry;
        batch.SowBy = wanted.SowBy;
        batch.SownAs = wanted.SownAs;
        batch.SownAmount = wanted.SownAmount;
        batch.PacketShare = wanted.PacketShare;
        batch.PacketSays = wanted.PacketSays;
    }

    private static async Task<bool> IsValidAsync(EditBatchRequest request, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var country = request.OriginCountry?.Trim() ?? "";
        var textFits = (request.SourceReference?.Length ?? 0) <= LongestText && (request.MotherPlant?.Length ?? 0) <= LongestText;
        var startFits = request.Quantity is null or (> 0 and <= 1_000_000)
            && (request.StartedAt is null || request.StartedAt <= clock.GetUtcNow() + DeviceClock.Tolerance);

        var sowingFits = request.Source != BatchSource.SeedLot || WorkEndpoints.IsSensibleSowing(request.SownAs, request.SownAmount, request.PacketShare, request.PacketSays);
        var purposeFits = request.Purpose is null || Enum.IsDefined(request.Purpose.Value);

        if (country.Length != 2 || !country.All(char.IsAsciiLetter) || !textFits || !startFits || !sowingFits || !purposeFits || !Enum.IsDefined(request.Source))
        {
            return false;
        }

        // Bought-in plants must say who supplied them, for the passport record.
        if (request.Source == BatchSource.BoughtIn && request.SupplierId is null)
        {
            return false;
        }

        var supplierKnown = request.SupplierId is not { } supplierId || request.Source == BatchSource.Cuttings
            || await db.Suppliers.AnyAsync(supplier => supplier.Id == supplierId, cancellationToken);

        return supplierKnown && await db.Plants.AnyAsync(plant => plant.Id == request.PlantId, cancellationToken);
    }

    /// <summary>What the edit changes, as values people can read, with before and after.</summary>
    private static async Task<Dictionary<string, Change>> DescribeAsync(Batch batch, Wanted wanted, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var changes = new Dictionary<string, Change>(StringComparer.Ordinal);

        void Compare(string field, string? before, string? after)
        {
            if (!string.Equals(before, after, StringComparison.Ordinal))
            {
                changes[field] = new Change(before, after);
            }
        }

        var supplierId = wanted.SupplierId;
        var plants = await db.Plants.Where(plant => plant.Id == batch.PlantId || plant.Id == wanted.PlantId).ToDictionaryAsync(plant => plant.Id, cancellationToken);
        var suppliers = await db.Suppliers.Where(supplier => supplier.Id == batch.SupplierId || supplier.Id == supplierId).ToDictionaryAsync(supplier => supplier.Id, supplier => supplier.Name, cancellationToken);

        static string PlantName(Plant plant) => plant.Variety is null ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'";

        Compare("Plant", PlantName(plants[batch.PlantId]), PlantName(plants[wanted.PlantId]));
        Compare("Source", batch.Source.ToString(), wanted.Source.ToString());
        Compare("Purpose", PurposeWords(batch.Purpose), PurposeWords(wanted.Purpose));
        Compare("Supplier", batch.SupplierId is { } before ? suppliers[before] : null, supplierId is { } after ? suppliers[after] : null);
        Compare("Lot or reference", batch.SourceReference, wanted.SourceReference);
        Compare("Mother plant", batch.MotherPlant, wanted.MotherPlant);
        Compare("Country of origin", batch.OriginCountry, wanted.OriginCountry);
        // Seed recorded before there were ways of measuring it was counted.
        Compare("Sown", SowingWords(batch.SownAs ?? (batch.Source == BatchSource.SeedLot ? SownMeasure.Counted : null), batch.SownAmount, batch.PacketShare, batch.PacketSays), SowingWords(wanted.SownAs ?? (wanted.Source == BatchSource.SeedLot ? SownMeasure.Counted : null), wanted.SownAmount, wanted.PacketShare, wanted.PacketSays));
        Compare("Sow by", batch.SowBy?.ToString("yyyy-MM", CultureInfo.InvariantCulture), wanted.SowBy?.ToString("yyyy-MM", CultureInfo.InvariantCulture));
        return changes;
    }

    /// <summary>
    /// Undoes the start and records it again with the right day, number and kind of work, when any changed.
    /// A batch whose start can't be found, or has work recorded since, keeps its start, and asking to change it is refused.
    /// </summary>
    private static async Task<IResult?> RestartAsync(
        Restart restart,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        Dictionary<string, Change> changes,
        CancellationToken cancellationToken)
    {
        var (batch, start, request, wanted, userId, _) = restart;
        var type = StartOf(wanted.Source);

        if (start is null)
        {
            var asked = request.StartedAt is not null || request.Quantity is not null || wanted.Source != batch.Source;
            return asked ? TypedResults.Conflict(new EditRefused("StartLocked")) : null;
        }

        if (await StartQuantityAsync(restart, start, db, cancellationToken) is not { } quantity)
        {
            return TypedResults.Conflict(new EditRefused("CountInstead"));
        }

        var startedAt = request.StartedAt?.ToUniversalTime() ?? start.At;
        var revealingStartDate = request.StartedAt is not null && ProductionEndpoints.IsStartDateUnknown(start.Event.Payload);
        if (!revealingStartDate && startedAt == start.At && quantity == start.Quantity && type == start.Type)
        {
            return null;
        }

        // Sown earlier than recorded is always safe; a later day needs nothing at all recorded since.
        var onlyEarlier = startedAt < start.At && quantity == start.Quantity && type == start.Type;
        if (!onlyEarlier && !await StartCanChangeAsync(db, batch.Id, start, cancellationToken, anyWork: startedAt > start.At, startingAt: startedAt))
        {
            return TypedResults.Conflict(new EditRefused("StartLocked"));
        }
        var original = start.Event;
        var undo = new Event { Id = Guid.CreateVersion7(), Type = EventType.Corrected, OccurredAt = clock.GetUtcNow(), RecordedBy = userId, ContainerId = original.ContainerId, CorrectsEventId = original.Id };

        // Recorded again under the person who did the work; the undo shows who corrected it.
        var again = new Event
        {
            Id = Guid.CreateVersion7(),
            Type = type,
            OccurredAt = startedAt,
            RecordedBy = original.RecordedBy,
            ContainerId = original.ContainerId,
            LocationId = original.LocationId,
            PotSizeId = original.PotSizeId,
            Payload = revealingStartDate ? ClearStartDateUnknown(original.Payload) : original.Payload,
        };
        again.Lines.Add(new EventLine { ContainerId = start.ContainerId, BatchId = batch.Id, QuantityChange = quantity });

        // The new start first, then the undo, so the stock never dips below what later work took from it.
        var restarted = await store.AppendAsync(again, cancellationToken, alreadyOnServerClock: true, keepHistoricalPlace: true);
        var undone = restarted == AppendResult.Stored ? await store.AppendAsync(undo, cancellationToken) : restarted;

        if (restarted != AppendResult.Stored || undone != AppendResult.Stored)
        {
            return TypedResults.Conflict(new EditRefused(undone is AppendResult.SeedOnly or AppendResult.OnSite ? undone.ToString() : "StartLocked"));
        }

        await TrayLayout.FollowCorrectionAsync(db, original, again.Lines, cancellationToken);
        // An unknown start was only recorded on the day they were put in, so that day isn't given as the old date.
        NoteStartChanges(changes, revealingStartDate ? null : start.At, startedAt, start.Quantity, quantity);
        return null;
    }

    private static void NoteStartChanges(Dictionary<string, Change> changes, DateTimeOffset? wasAt, DateTimeOffset isAt, int was, int now)
    {
        if (isAt != wasAt)
        {
            changes["Started"] = new Change(wasAt?.ToString("O", CultureInfo.InvariantCulture), isAt.ToString("O", CultureInfo.InvariantCulture));
        }

        if (now != was)
        {
            changes["How many"] = new Change(was.ToString(CultureInfo.InvariantCulture), now.ToString(CultureInfo.InvariantCulture));
        }
    }

    /// <summary>How seed was sown, as kept in the record of corrections.</summary>
    private static string? SowingWords(SownMeasure? sownAs, decimal? amount, PacketShare? share, string? says) => sownAs switch
    {
        null => null,
        SownMeasure.About => string.Create(CultureInfo.InvariantCulture, $"About {amount:0} seeds"),
        SownMeasure.Grams => string.Create(CultureInfo.InvariantCulture, $"{amount:0.###} g"),
        SownMeasure.Packet => share == PacketShare.Whole && amount is > 1m
            ? string.Create(CultureInfo.InvariantCulture, $"{amount:0.###} whole packets{(says is null ? string.Empty : $" ({says})")}")
            : $"{share?.ToString() ?? "Part"} packet{(says is null ? string.Empty : $" ({says})")}",
        SownMeasure.Unknown => "Not known",
        _ => "Counted",
    };

    private static EventType StartOf(BatchSource source) => source switch
    {
        BatchSource.BoughtIn => EventType.Received,
        BatchSource.Cuttings => EventType.CuttingsTaken,
        _ => EventType.Sown,
    };

    /// <summary>The work that started the batch: its first sowing, arrival or cuttings, still standing.</summary>
    private static async Task<Start?> FindStartAsync(HortiplannerDbContext db, Guid id, CancellationToken cancellationToken)
    {
        var candidates = await db.Events.AsNoTracking().Include(e => e.Lines)
            .Where(e => !db.Events.Any(correction => correction.CorrectsEventId == e.Id)
                && e.Lines.Any(line => line.BatchId == id && line.QuantityChange >= 0))
            .ToListAsync(cancellationToken);
        Start? first = null;
        foreach (var candidate in candidates)
        {
            var (type, at) = await EventHistory.ResolveAsync(candidate, db, cancellationToken);
            if (Starts.Contains(type) && (first is null || at < first.At))
            {
                var line = candidate.Lines.First(line => line.BatchId == id);
                first = new Start(candidate, line.ContainerId, line.QuantityChange, type, at);
            }
        }
        return first;
    }

    /// <summary>
    /// The number the start should have, or null when it can't be had. Seed can move between counted and measured
    /// another way (a weight, a packet, about so many) only while nothing has been recorded since it was sown; after
    /// that, only a count gives it a number. Counted needs its number; measured another way starts with none.
    /// </summary>
    private static async Task<int?> StartQuantityAsync(Restart restart, Start start, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var wasUncounted = start.Quantity == 0;
        var uncounted = restart.Wanted.SownAs is not (null or SownMeasure.Counted);
        var quantity = restart.Request.Quantity;

        if (wasUncounted != uncounted && !await StartCanChangeAsync(db, restart.Batch.Id, start, cancellationToken, startingAt: restart.Request.StartedAt?.ToUniversalTime()))
        {
            return null;
        }

        if ((uncounted && quantity is not null) || (wasUncounted && !uncounted && quantity is null))
        {
            return null;
        }

        return uncounted ? 0 : quantity ?? start.Quantity;
    }

    /// <summary>
    /// Only while nothing else has been recorded on the batch or its first container. A move or a note says nothing
    /// about the plants, so a tray moved straight after sowing can still be corrected; germination, a treatment, a loss
    /// or a count still lock it. A move only stays out of it when it comes strictly after the start as it will be
    /// recorded again (<paramref name="startingAt"/>), judged by when the move happened even if its destination was
    /// corrected since, so the re-recorded start can never take the tray back. With <paramref name="anyWork"/>, moves and
    /// notes count too, as for a later start day.
    /// </summary>
    private static async Task<bool> StartCanChangeAsync(
        HortiplannerDbContext db,
        Guid id,
        Start start,
        CancellationToken cancellationToken,
        bool anyWork = false,
        DateTimeOffset? startingAt = null)
    {
        var after = startingAt ?? start.At;

        // An undo is not work; a correction that replaced work is.
        var standing = db.Events
            .Where(e => e.Id != start.Event.Id && !db.Events.Any(correction => correction.CorrectsEventId == e.Id))
            .Where(e => e.Type != EventType.Corrected || e.Lines.Any() || e.LocationId != null)
            .Where(e => anyWork || !(
                e.Type == EventType.Note
                || (e.Type == EventType.Moved && e.OccurredAt > after)
                || (e.Type == EventType.Corrected && !e.Lines.Any() && e.LocationId != null
                    && db.Events.Any(moved => moved.Id == e.CorrectsEventId && moved.Type == EventType.Moved && moved.OccurredAt > after))));
        var candidateIds = await db.EventLines.AsNoTracking()
            .Where(line => line.BatchId == id)
            .Select(line => line.EventId)
            .Union(db.EventLines.AsNoTracking()
                .Where(line => line.ContainerId == start.ContainerId)
                .Select(line => line.EventId))
            .Union(db.Events.AsNoTracking()
                .Where(e => e.ContainerId == start.ContainerId)
                .Select(e => e.Id))
            .ToListAsync(cancellationToken);
        candidateIds.RemoveAll(eventId => eventId == start.Event.Id);
        if (candidateIds.Count == 0)
        {
            return true;
        }

        return !await standing.Where(e => candidateIds.Contains(e.Id)).AnyAsync(cancellationToken);
    }

    private sealed record Start(Event Event, Guid ContainerId, int Quantity, EventType Type, DateTimeOffset At);

    private sealed record SeedUsedResolution(bool Changed, decimal? NewUsed, SeedStockUnit? Unit);

    private sealed record Restart(Batch Batch, Start? Start, EditBatchRequest Request, Wanted Wanted, Guid UserId, SeedUsedResolution SeedUsed);

    private static string PurposeWords(BatchPurpose purpose) => purpose switch
    {
        BatchPurpose.DisplayOrSeedSaving => "Display or seed saving",
        BatchPurpose.PersonalUse => "Personal use",
        _ => "For sale",
    };

    /// <summary>The batch as the edit wants it. Details that don't apply to how it started are cleared.</summary>
    private sealed record Wanted(
        Guid PlantId,
        BatchSource Source,
        BatchPurpose Purpose,
        string? SourceReference,
        Guid? SupplierId,
        string? MotherPlant,
        string OriginCountry,
        DateOnly? SowBy,
        SownMeasure? SownAs = null,
        decimal? SownAmount = null,
        PacketShare? PacketShare = null,
        string? PacketSays = null)
    {
        public static Wanted From(EditBatchRequest request, BatchPurpose currentPurpose)
        {
            var cuttings = request.Source == BatchSource.Cuttings;

            return new Wanted(
                request.PlantId,
                request.Source,
                request.Purpose ?? currentPurpose,
                cuttings ? null : Clean(request.SourceReference),
                cuttings ? null : request.SupplierId,
                cuttings ? Clean(request.MotherPlant) : null,
                request.OriginCountry.Trim().ToUpperInvariant(),
                request.Source == BatchSource.SeedLot ? request.SowBy : null,
                request.Source == BatchSource.SeedLot ? request.SownAs : null,
                request.Source == BatchSource.SeedLot
                    && (request.SownAs is SownMeasure.About or SownMeasure.Grams
                        || (request.SownAs == SownMeasure.Packet && request.PacketShare == Data.PacketShare.Whole && request.SownAmount is > 1m))
                    ? request.SownAmount
                    : null,
                request.Source == BatchSource.SeedLot && request.SownAs == SownMeasure.Packet ? request.PacketShare : null,
                request.Source == BatchSource.SeedLot && request.SownAs == SownMeasure.Packet ? Clean(request.PacketSays) : null);
        }
    }

    internal sealed record Change(string? Before, string? After);

    internal sealed record EditBatchRequest(
        Guid PlantId,
        BatchSource Source,
        string? SourceReference,
        Guid? SupplierId,
        string? MotherPlant,
        string OriginCountry,
        DateTimeOffset? StartedAt,
        int? Quantity,
        DateOnly? SowBy = null,
        SownMeasure? SownAs = null,
        decimal? SownAmount = null,
        PacketShare? PacketShare = null,
        string? PacketSays = null,
        decimal? SeedStockUsed = null,
        bool UpdateSeedStockUsed = false,
        BatchPurpose? Purpose = null);

    internal sealed record EditRefused(string Problem, string? Message = null);

    /// <param name="StartedAt">When it was sown, arrived or had cuttings taken, if its start is still recorded.</param>
    /// <param name="StartCanChange">Whether the day, number and source can still be corrected: nothing else is recorded yet.</param>
    /// <param name="ReceivedPassports">Passports received with the batch, which keep what was printed on them whatever is corrected.</param>
    /// <param name="SplitInto">Batches split from this one, which keep their own details.</param>
    internal sealed record BatchDetails(
        Guid Id,
        string TraceabilityCode,
        Guid PlantId,
        BatchSource Source,
        string? SourceReference,
        Guid? SupplierId,
        string? MotherPlant,
        string OriginCountry,
        DateOnly? SowBy,
        SownMeasure? SownAs,
        decimal? SownAmount,
        PacketShare? PacketShare,
        string? PacketSays,
        Guid? MotherPlantId,
        DateTimeOffset? StartedAt,
        int? Quantity,
        bool StartCanChange,
        int ReceivedPassports,
        int SplitInto,
        Guid? SeedStockId = null,
        decimal? SeedStockUsed = null,
        Guid? PurchaseLineId = null,
        bool HasPurchaseLink = false,
        SeedStockUnit? SeedStockUnit = null,
        int? SeedStockSeedsPerPacket = null,
        decimal? SeedStockRemainingAmount = null,
        bool SeedStockRemainingUncertain = false,
        BatchPurpose Purpose = BatchPurpose.ForSale,
        bool StartDateUnknown = false);

    private static string ClearStartDateUnknown(string payload)
    {
        try
        {
            var node = System.Text.Json.Nodes.JsonNode.Parse(payload)?.AsObject();
            if (node is not null && node.Remove("startDateUnknown"))
            {
                return node.ToJsonString();
            }
        }
        catch (JsonException)
        {
            // Keep existing payload if malformed.
        }

        return payload;
    }
}
