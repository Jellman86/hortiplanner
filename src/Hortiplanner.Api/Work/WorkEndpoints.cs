using System.Security.Claims;
using System.Text.Json;
using System.Text.Json.Serialization;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Production;
using Hortiplanner.Api.Settings;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Work;

/// <summary>Recording what happened. Every request carries a client-made event identifier, so a resend is safe.</summary>
internal static partial class WorkEndpoints
{
    private const int MaxQuantity = 1_000_000;
    private const int MaxRecent = 50;

    /// <summary>How many more sizes of tray one batch can go into at once, beside the first.</summary>
    private const int MostOtherSizes = 5;

    private const int LongestNote = 1000;
    private const int LongestShortText = 200;

    public static void MapWorkEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/batches", StartBatchAsync).AddEndpointFilter(RequestFingerprint.Capture).Produces<BatchStarted>(StatusCodes.Status201Created).Produces<BatchStarted>().Produces<WorkRefused>(StatusCodes.Status409Conflict);

        var containers = app.MapGroup("/api/containers").AddEndpointFilter(RequestFingerprint.Capture);
        containers.MapGet("/by-label/{label}", FindByLabelAsync).Produces<ContainerResponse>();
        containers.MapGet("/active", ListActiveAsync);
        containers.MapPost("/{id:guid}/germinated", RecordGerminatedAsync).ProducesWork();
        containers.MapPost("/{id:guid}/ready", RecordReadyAsync).ProducesWork();
        containers.MapPost("/{id:guid}/losses", RecordLossAsync).ProducesWork();
        containers.MapPost("/{id:guid}/move", MoveAsync).ProducesWork();
        containers.MapPost("/{id:guid}/transfer", TransferAsync).Produces<ContainerCreated>(StatusCodes.Status201Created).Produces<ContainerCreated>().Produces<WorkRefused>(StatusCodes.Status409Conflict);
        containers.MapPost("/{id:guid}/count", CountAsync).ProducesWork();
        containers.MapPost("/{id:guid}/treatments", RecordTreatmentAsync).ProducesWork();
        containers.MapPost("/{id:guid}/notes", RecordNoteAsync).ProducesWork();
        containers.MapGet("/{id:guid}/plant-health", PlantHealthAsync).Produces<PlantHealthStatus>().RequireFeature(NurseryFeature.Passports);
        containers.MapPost("/{id:guid}/plant-health", RecordPlantHealthAsync).ProducesWork().RequireFeature(NurseryFeature.Passports);
        containers.MapPost("/{id:guid}/plant-health/apha-report", RecordAphaReportAsync).ProducesWork().RequireFeature(NurseryFeature.Passports);
        containers.MapPost("/{id:guid}/sold", RecordSaleAsync).ProducesWork();

        var events = app.MapGroup("/api/events").AddEndpointFilter(RequestFingerprint.Capture);
        events.MapGet("/recent", RecentAsync);
        events.MapPost("/{id:guid}/correct", CorrectAsync).ProducesWork();
    }

    private static RouteHandlerBuilder ProducesWork(this RouteHandlerBuilder builder) =>
        builder.Produces<WorkRecorded>(StatusCodes.Status201Created).Produces<WorkRecorded>().Produces<WorkRefused>(StatusCodes.Status409Conflict);

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static bool IsValidQuantity(int quantity) => quantity is > 0 and <= MaxQuantity;

    private static Guid UserId(ClaimsPrincipal user) => Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static Event NewEvent(
        Guid id,
        EventType type,
        DateTimeOffset occurredAt,
        ClaimsPrincipal user,
        Guid? containerId,
        Guid? locationId = null,
        Guid? potSizeId = null,
        object? details = null,
        Guid? correctsEventId = null) => new()
        {
            Id = id,
            Type = type,
            OccurredAt = occurredAt,
            RecordedBy = UserId(user),
            ContainerId = containerId,
            LocationId = locationId,
            PotSizeId = potSizeId,
            CorrectsEventId = correctsEventId,
            Payload = details is null ? "{}" : JsonSerializer.Serialize(details),
        };

    private static void AddLine(Event work, Guid containerId, Guid batchId, int change) =>
        work.Lines.Add(new EventLine { ContainerId = containerId, BatchId = batchId, QuantityChange = change });

    private static Conflict<WorkRefused> Refused(string problem, string? message = null) => TypedResults.Conflict(new WorkRefused(problem, message));

    /// <summary>Stores the event and anything tracked with it, turning refusals into answers a screen can act on.</summary>
    private static async Task<IResult> StoreAsync(Func<Task<AppendResult>> append, Func<Task<object>> describe, bool move = false, string lang = AppLanguage.English)
    {
        try
        {
            return await append() switch
            {
                AppendResult.Stored => TypedResults.Json(await describe(), statusCode: StatusCodes.Status201Created),
                AppendResult.AlreadyStored => TypedResults.Json(await describe(), statusCode: StatusCodes.Status200OK),
                AppendResult.IdInUse => Refused("IdInUse"),
                AppendResult.NotInContainer => Refused("NotInContainer"),
                AppendResult.BeforeStart => Refused("BeforeStart"),
                AppendResult.PlaceUnavailable => TypedResults.BadRequest(),
                AppendResult.SeedOnly => Refused("SeedOnly", ServerText.Get(lang, "work.seedOnly")),
                AppendResult.OnSite => move ? TypedResults.BadRequest() : Refused("OnSite"),
                AppendResult.BelowZeroBeforeCount => Refused("BelowZeroBeforeCount"),
                _ => Refused("BelowZero"),
            };
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.UniqueViolation,
            ConstraintName: "ix_events_corrects_event_id",
        })
        {
            return Refused("AlreadyCorrected");
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.ForeignKeyViolation or PostgresErrorCodes.CheckViolation,
        })
        {
            return TypedResults.BadRequest();
        }
    }

    private static Task<IResult> StoreSimpleAsync(EventStore store, Event work, CancellationToken cancellationToken, string lang = AppLanguage.English) =>
        StoreAsync(() => store.AppendAsync(work, cancellationToken), () => Task.FromResult<object>(new WorkRecorded(work.Id, CountedSince: work.Adjustments.Any(adjustment => adjustment.CountEventId != work.Id))), lang: lang);

    private static async Task<IResult> StartBatchAsync(
        StartBatchRequest request,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        DeviceClock device,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(await DescribeStartedBatchAsync(request.EventId, db, cancellationToken)) : Refused("IdInUse");
        }
        var purchase = request.PurchaseLineId is { } lineId ? await BatchPurchaseAsync(lineId, db, cancellationToken) : null;
        if (request.PurchaseLineId is not null && (purchase is null || request.Source == BatchSource.Cuttings || request.SeedStockId is not null))
        {
            return TypedResults.BadRequest();
        }

        if (request.SeedStockUsed is { } explicitSeedUsed)
        {
            var roundedUsed = decimal.Round(explicitSeedUsed, 3, MidpointRounding.AwayFromZero);
            if (request.SeedStockId is null || roundedUsed < 0.001m || roundedUsed > 1_000_000m)
            {
                return TypedResults.BadRequest();
            }
        }

        var fromPurchase = purchase is not null;
        if (request.SeedStockId is { } stockId)
        {
            var stockCheck = await ApplySeedStockAsync(stockId, request, db, clock, cancellationToken);
            if (stockCheck.Error is { } error)
            {
                return error;
            }

            request = stockCheck.Updated!;
            fromPurchase = fromPurchase || stockCheck.FromPurchase;
        }

        if (purchase is not null)
        {
            var purchasedAt = PurchaseStart(purchase, clock);
            if (purchasedAt > clock.GetUtcNow())
            {
                return TypedResults.BadRequest();
            }

            request = request with { SupplierId = purchase.SupplierId, OccurredAt = PurchaseLinkedStart(purchase, request.Source, request.OccurredAt, clock) };
        }

        var result = await SaveNewBatchAsync(request, user, db, store, device, clock, fromPurchase, AppLanguage.Resolve(http), cancellationToken);
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK or StatusCodes.Status201Created })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    private static async Task<IResult> SaveNewBatchAsync(
        StartBatchRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store,
        DeviceClock device, TimeProvider clock, bool fromPurchase, string lang, CancellationToken cancellationToken)
    {
        // Seed sown without a count starts the tray at nought, "not counted yet", until the first count.
        var sownAs = request.Source == BatchSource.SeedLot ? request.SownAs : null;
        var counted = sownAs is null or SownMeasure.Counted;

        if (!IsValidStart(request, counted))
        {
            return TypedResults.BadRequest();
        }

        if (request.StartingStage == ProductionStage.Ready && request.Purpose != BatchPurpose.ForSale)
        {
            return Refused("NotForSale");
        }

        // Cuttings from a mother plant take its next number. The mother is locked while it's chosen, so two people
        // taking cuttings at once can't both have the same number.
        var mother = await MotherForAsync(request, db, cancellationToken);

        if (request.MotherPlantId is not null && mother is null)
        {
            return TypedResults.BadRequest();
        }

        var batch = await NewBatchAsync(request, sownAs, mother, db, cancellationToken);
        if (request.SeedPassport is not null)
        {
            if (SeedPassport(request, batch.Id, UserId(user), clock) is not { } passport
                || !await db.IsOnAsync(NurseryFeature.Passports, cancellationToken))
            {
                return TypedResults.BadRequest();
            }

            db.Add(passport);
        }
        var container = await NewContainerAsync(request, counted, db, cancellationToken);
        var potSizeId = request.ContainerKind == ContainerKind.Tray ? null : request.PotSizeId;
        object? details = request.StartingStage is { } startingStage
            ? request.StartDateUnknown
                ? new { startingStage = startingStage.ToString(), startDateUnknown = true }
                : new { startingStage = startingStage.ToString() }
            : null;
        var work = NewEvent(request.EventId, StartEventType(request.Source), request.OccurredAt, user, container.Id, request.LocationId, potSizeId, details);
        AddLine(work, container.Id, batch.Id, counted ? request.Quantity : 0);

        // Tracked now and saved with the event, so a refused or repeated request leaves nothing behind.
        db.AddRange(batch, container);
        await AddStartingCostAsync(request, batch, user, db, device, clock, cancellationToken);

        return await StoreAsync(
            () => store.AppendAsync(work, cancellationToken, alreadyOnServerClock: fromPurchase),
            async () => await DescribeStartedBatchAsync(request.EventId, db, cancellationToken),
            lang: lang);
    }

    private static EventType StartEventType(BatchSource source) => source switch
    {
        BatchSource.SeedLot => EventType.Sown,
        BatchSource.BoughtIn => EventType.Received,
        _ => EventType.CuttingsTaken,
    };

    private static async Task<Container> NewContainerAsync(
        StartBatchRequest request, bool counted, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        new()
        {
            LabelCode = await LabelCodes.NextContainerAsync(db, cancellationToken),
            Kind = request.ContainerKind,
            Trays = request.Trays,
            CellsPerTray = request.CellsPerTray,
            CellsUsed = TrayLayout.CellsUsedFor(
                request.ContainerKind, request.Trays, request.CellsPerTray, counted ? request.Quantity : null),
        };

    private static bool IsValidStart(StartBatchRequest request, bool counted) =>
        (!counted || IsValidQuantity(request.Quantity))
        && Enum.IsDefined(request.Purpose)
        && Enum.IsDefined(request.ContainerKind)
        && TrayLayout.IsValid(request.ContainerKind, request.Trays, request.CellsPerTray)
        && (request.Source != BatchSource.BoughtIn || request.SupplierId is not null)
        && IsSensibleSowing(request)
        && CostEndpoints.IsValidStartingCost(request.CostAmount, request.CostNothing)
        && (request.MotherPlantId is null || request.Source == BatchSource.Cuttings)
        && (request.StartingStage is null
            || (counted && request.StartingStage is ProductionStage.Germinated or ProductionStage.PrickedOut or ProductionStage.PottedOn or ProductionStage.Ready))
        && (!request.StartDateUnknown || (request.StartingStage is not null && request.PurchaseLineId is null));

    internal static Task<Purchase?> BatchPurchaseAsync(Guid lineId, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Purchases.FromSqlInterpolated($"""
            SELECT p.* FROM purchases p JOIN purchase_lines l ON l.purchase_id = p.id
            WHERE l.id = {lineId} AND l.kind IN ('Seed', 'Plants') AND NOT l.not_for_nursery AND p.voided_at IS NULL
                AND NOT EXISTS (SELECT 1 FROM seed_stock ss WHERE ss.purchase_line_id = l.id)
            FOR SHARE OF p
            """).AsNoTracking().SingleOrDefaultAsync(cancellationToken);

    private static async Task<(StartBatchRequest? Updated, bool FromPurchase, IResult? Error)> ApplySeedStockAsync(
        Guid stockId,
        StartBatchRequest request,
        HortiplannerDbContext db,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (request.Source != BatchSource.SeedLot)
        {
            return (null, false, TypedResults.BadRequest());
        }

        // Strict lock order: request lock (already held) -> seed_stock -> containers.
        await SeedStockAccounting.LockStockAsync(db, [stockId], cancellationToken);
        var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == stockId, cancellationToken);
        if (stock is null || (stock.PlantId is { } stockPlantId && stockPlantId != request.PlantId))
        {
            return (null, false, TypedResults.BadRequest());
        }

        var usage = await SeedStockAccounting.LoadStandingUsageAsync(db, [stockId], cancellationToken);
        var adjustments = await db.SeedStockAdjustments.AsNoTracking().Where(a => a.SeedStockId == stockId).ToListAsync(cancellationToken);
        var balance = SeedStockAccounting.Compute(stock, usage, adjustments);
        if (balance.Status is SeedStockAccounting.SeedStockStatus.UsedUp or SeedStockAccounting.SeedStockStatus.Discarded)
        {
            return (null, false, Refused("SeedStockUnavailable"));
        }

        var occurredAt = request.OccurredAt;
        var fromPurchase = false;
        if (stock.FinancialVoidedAt is null && stock.PurchaseLineId is { } lineId)
        {
            var linkedPurchase = await db.PurchaseLines.AsNoTracking()
                .Where(line => line.Id == lineId)
                .Join(db.Purchases.Where(p => p.VoidedAt == null), line => line.PurchaseId, p => p.Id, (_, p) => p)
                .FirstOrDefaultAsync(cancellationToken);
            if (linkedPurchase is not null)
            {
                if (PurchaseStart(linkedPurchase, clock) > clock.GetUtcNow())
                {
                    return (null, false, TypedResults.BadRequest());
                }

                occurredAt = PurchaseLinkedStart(linkedPurchase, BatchSource.SeedLot, request.OccurredAt, clock);
                fromPurchase = true;
            }
        }

        var (seedUsed, seedError) = ResolveStartSeedUsed(request, stock, balance);
        if (seedError is not null)
        {
            return (null, false, seedError);
        }

        var updated = request with
        {
            OccurredAt = occurredAt,
            SupplierId = request.SupplierId ?? stock.SupplierId,
            SourceReference = Clean(request.SourceReference) ?? stock.SourceReference,
            SowBy = request.SowBy ?? stock.SowBy,
            OriginCountry = string.IsNullOrWhiteSpace(request.OriginCountry) ? stock.OriginCountry : request.OriginCountry,
            PacketSays = Clean(request.PacketSays) ?? stock.PacketSays,
            SeedStockUsed = seedUsed,
        };
        return (updated, fromPurchase, null);
    }

    private static (decimal? Used, IResult? Error) ResolveStartSeedUsed(
        StartBatchRequest request,
        SeedStock stock,
        SeedStockAccounting.DerivedSeedBalance balance)
    {
        if (request.SeedStockUsed is { } explicitUsed)
        {
            var rounded = decimal.Round(explicitUsed, 3, MidpointRounding.AwayFromZero);
            return rounded > balance.RemainingAmount
                ? (null, Refused("ExceedsRemainingSeed"))
                : (rounded, null);
        }

        if (request.LeaveSeedStockUnmeasured)
        {
            return (null, null);
        }

        var startQty = request.SownAs is null or SownMeasure.Counted ? request.Quantity : (int?)null;
        var derived = SeedStockAccounting.DeriveUsedAmount(
            stock.Unit,
            stock.SeedsPerPacket,
            request.SownAs,
            request.SownAmount,
            request.PacketShare,
            startQty);
        return (derived is >= 0.001m && derived <= balance.RemainingAmount ? derived : null, null);
    }

    /// <summary>
    /// When a batch from a purchase starts. Plants bought in arrive on the purchase's day; seed is often sown weeks later, so
    /// its own day is kept, as long as it isn't before the seed was bought.
    /// </summary>
    internal static DateTimeOffset PurchaseLinkedStart(Purchase purchase, BatchSource source, DateTimeOffset? asked, TimeProvider clock)
    {
        var purchasedAt = PurchaseStart(purchase, clock);
        return source == BatchSource.SeedLot && asked is { } at && at >= purchasedAt ? at : purchasedAt;
    }

    internal static DateTimeOffset PurchaseStart(Purchase purchase, TimeProvider clock)
    {
        var local = purchase.PurchasedOn.ToDateTime(TimeOnly.MinValue);
        return new DateTimeOffset(local, clock.LocalTimeZone.GetUtcOffset(local)).ToUniversalTime();
    }

    /// <summary>
    /// What the seed or plants cost, if New batch was told, saved with the batch or not at all. Cuttings taken here
    /// cost nothing to buy and a batch from a purchase takes its cost from there, so neither keeps a typed cost.
    /// </summary>
    private static async Task AddStartingCostAsync(StartBatchRequest request, Batch batch, ClaimsPrincipal user, HortiplannerDbContext db, DeviceClock device, TimeProvider clock, CancellationToken cancellationToken)
    {
        // An unknown plant is left to the save, which refuses it, so nothing is worked out for it here.
        if ((request.CostAmount is null && !request.CostNothing)
            || request.Source == BatchSource.Cuttings
            || request.PurchaseLineId is not null
            || request.SeedStockId is not null
            || !await db.Plants.AnyAsync(plant => plant.Id == request.PlantId, cancellationToken))
        {
            return;
        }

        var answer = request.CostNothing ? CostAnswer.Free : CostAnswer.Amount;
        db.BatchCosts.Add(await CostEndpoints.StartingCostAsync(batch, answer, request.CostAmount, request.OccurredAt, UserId(user), device, db, clock, cancellationToken));
    }

    /// <summary>The mother plant cuttings are taken from, locked until the batch is saved; null if there's none or it won't do.</summary>
    private static async Task<MotherPlant?> MotherForAsync(StartBatchRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (request.MotherPlantId is not { } motherId)
        {
            return null;
        }

        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM mother_plants WHERE id = {0} FOR UPDATE", [motherId], cancellationToken);
        return await db.MotherPlants.FirstOrDefaultAsync(
            mother => mother.Id == motherId && mother.ArchivedAt == null && mother.PlantId == request.PlantId,
            cancellationToken);
    }

    private static async Task<Batch> NewBatchAsync(StartBatchRequest request, SownMeasure? sownAs, MotherPlant? mother, HortiplannerDbContext db, CancellationToken cancellationToken) => new()
    {
        PlantId = request.PlantId,
        TraceabilityCode = await LabelCodes.NextBatchAsync(db, cancellationToken),
        Source = request.Source,
        Purpose = request.Purpose,
        SourceReference = Clean(request.SourceReference),
        SupplierId = request.SupplierId,
        PurchaseLineId = request.PurchaseLineId,
        SeedStockId = request.SeedStockId,
        SeedStockUsed = request.SeedStockUsed is { } used ? decimal.Round(used, 3) : null,
        ParentBatchId = request.ParentBatchId,
        MotherPlant = mother?.Name ?? Clean(request.MotherPlant),
        MotherPlantId = mother?.Id,
        CuttingsRound = mother is null
            ? null
            : (await db.Batches.Where(batch => batch.MotherPlantId == mother.Id).MaxAsync(batch => batch.CuttingsRound, cancellationToken) ?? 0) + 1,
        OriginCountry = request.OriginCountry.Trim().ToUpperInvariant(),
        SowBy = request.Source == BatchSource.SeedLot ? request.SowBy : null,
        SownAs = sownAs,
        SownAmount = sownAs == SownMeasure.Packet && request.PacketShare == PacketShare.Whole && request.SownAmount is > 1m
            ? request.SownAmount
            : (sownAs is SownMeasure.About or SownMeasure.Grams ? request.SownAmount : null),
        PacketShare = sownAs == SownMeasure.Packet ? request.PacketShare : null,
        PacketSays = sownAs == SownMeasure.Packet ? Clean(request.PacketSays) : null,
    };

    private static bool IsSensibleSowing(StartBatchRequest request) =>
        IsSensibleSowing(request.SownAs, request.SownAmount, request.PacketShare, request.PacketSays);

    /// <summary>A sowing's measure makes sense: about so many seeds is a whole number, grams are positive, a packet says how much.</summary>
    internal static bool IsSensibleSowing(SownMeasure? sownAs, decimal? amount, PacketShare? share, string? says) => sownAs switch
    {
        SownMeasure.About => amount is >= 1 and <= MaxQuantity && decimal.Truncate(amount.Value) == amount,
        SownMeasure.Grams => amount is > 0 and <= 10_000,
        SownMeasure.Packet => share is not null
            && (says?.Length ?? 0) <= LongestShortText
            && (share != PacketShare.Whole || amount is null || (amount >= 1m && amount <= MaxQuantity && decimal.Truncate(amount.Value) == amount)),
        _ => true,
    };

    private static async Task<object> DescribeStartedBatchAsync(Guid eventId, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        await db.EventLines
            .AsNoTracking()
            .Where(line => line.EventId == eventId)
            .Join(db.Containers, line => line.ContainerId, container => container.Id, (line, container) => new { line.BatchId, container })
            .Join(db.Batches, row => row.BatchId, batch => batch.Id, (row, batch) => new BatchStarted(eventId, batch.Id, batch.TraceabilityCode, row.container.Id, row.container.LabelCode))
            .SingleAsync(cancellationToken);

    private static async Task<IResult> FindByLabelAsync(string label, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        if (await db.Containers.AsNoTracking().FirstOrDefaultAsync(container => container.LabelCode == label, cancellationToken) is not { } container)
        {
            return TypedResults.NotFound();
        }

        var state = await store.GetContainerStateAsync(container.Id, cancellationToken);
        var batchIds = state.Contents.Select(count => count.BatchId).ToList();

        var batches = await db.Batches
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new { batch.Id, batch.TraceabilityCode, PlantId = plant.Id, plant.CommonName, plant.Variety, plant.BotanicalName, batch.Source, batch.Purpose, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays, batch.PhytosanitaryCertificateNumber })
            .ToListAsync(cancellationToken);

        var rough = await store.RoughlyCountedAsync([container.Id], cancellationToken);
        var costMissing = await BatchCostings.MissingAsync(db, batchIds, cancellationToken);
        var boughtInIds = batches.Where(b => b.Source == BatchSource.BoughtIn && b.Purpose != BatchPurpose.PersonalUse && string.IsNullOrWhiteSpace(b.PhytosanitaryCertificateNumber)).Select(b => b.Id).ToArray();
        var missingReceived = await MissingReceivedPassportsAsync(boughtInIds, db, cancellationToken);
        var contents = state.Contents
            .Join(batches, count => count.BatchId, batch => batch.Id, (count, batch) => new ContainerLine(
                batch.Id,
                batch.TraceabilityCode,
                batch.PlantId,
                batch.CommonName,
                batch.Variety,
                count.Quantity,
                batch.Source,
                count.NotCounted,
                rough.Contains((container.Id, batch.Id)),
                SeedSown.For(count.NotCounted, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays),
                costMissing.Contains(batch.Id),
                SeedSown.For(true, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays),
                batch.Purpose,
                batch.BotanicalName,
                missingReceived.Contains(batch.Id)))
            .ToList();

        var paths = await PlacePaths.LoadAsync(db, cancellationToken);
        var potSizeName = await db.PotSizes.Where(size => size.Id == state.PotSizeId).Select(size => size.Name).FirstOrDefaultAsync(cancellationToken);
        var stage = (await ProductionEndpoints.FindStagesAsync([container.Id], db, cancellationToken)).GetValueOrDefault(container.Id);

        return TypedResults.Ok(new ContainerResponse(
            container.Id,
            container.LabelCode,
            container.Kind,
            contents,
            state.LocationId,
            state.LocationId is { } locationId ? paths.GetValueOrDefault(locationId) : null,
            state.PotSizeId,
            potSizeName,
            stage?.Stage,
            stage?.Since,
            (await StartsAsync([container.Id], db, cancellationToken)).TryGetValue(container.Id, out var startedAt) ? startedAt : null,
            container.Trays,
            container.CellsPerTray,
            container.CellsUsed));
    }

    private static async Task<HashSet<Guid>> MissingReceivedPassportsAsync(Guid[] boughtInIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (boughtInIds.Length == 0)
        {
            return [];
        }

        var withPassport = (await db.Set<ReceivedPassport>().AsNoTracking()
            .Where(p => p.BatchId != null && boughtInIds.Contains(p.BatchId.Value) && p.Status != ReceivedPassportStatus.NoLongerValid)
            .Select(p => p.BatchId!.Value)
            .Distinct()
            .ToListAsync(cancellationToken)).ToHashSet();
        return boughtInIds.Where(id => !withPassport.Contains(id)).ToHashSet();
    }

    /// <summary>When each container was started: its earliest work that still stands. Work can't be dated before it.</summary>
    private static async Task<Dictionary<Guid, DateTimeOffset>> StartsAsync(List<Guid> containerIds, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        await db.EventLines
            .Where(line => containerIds.Contains(line.ContainerId))
            .Join(db.Events.Where(e => !db.Events.Any(c => c.CorrectsEventId == e.Id)), line => line.EventId, e => e.Id, (line, e) => new { line.ContainerId, OccurredAt = line.EffectiveAt ?? e.OccurredAt })
            .GroupBy(row => row.ContainerId)
            .Select(group => new { group.Key, Started = group.Min(row => row.OccurredAt) })
            .ToDictionaryAsync(row => row.Key, row => row.Started, cancellationToken);

    /// <summary>Every container with plants in it, or seed not counted yet, so a device can still open a label with no signal.</summary>
    private static async Task<List<ContainerResponse>> ListActiveAsync(HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var stock = await store.GetStockAsync(cancellationToken);
        if (stock.Count == 0)
        {
            return [];
        }

        var containerIds = stock.Select(row => row.ContainerId).Distinct().ToList();
        var batchIds = stock.Select(row => row.BatchId).Distinct().ToArray();
        var stockByContainer = stock.ToLookup(row => row.ContainerId);

        var containers = await db.Containers.AsNoTracking().Where(container => containerIds.Contains(container.Id)).ToListAsync(cancellationToken);
        var batches = await db.Batches
            .AsNoTracking()
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants.AsNoTracking(), batch => batch.PlantId, plant => plant.Id, (batch, plant) => new { batch.Id, batch.TraceabilityCode, PlantId = plant.Id, plant.CommonName, plant.Variety, plant.BotanicalName, batch.Source, batch.Purpose, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays })
            .ToDictionaryAsync(batch => batch.Id, cancellationToken);
        var places = await store.GetPlacementsAsync(containerIds, cancellationToken);
        var locationNames = await PlacePaths.LoadAsync(db, cancellationToken);
        var stages = await ProductionEndpoints.FindStagesAsync(containerIds, db, cancellationToken);
        var potSizeNames = await db.PotSizes.AsNoTracking().ToDictionaryAsync(size => size.Id, size => size.Name, cancellationToken);
        var rough = await store.RoughlyCountedAsync(containerIds, cancellationToken);
        var starts = await StartsAsync(containerIds, db, cancellationToken);
        var costMissing = await BatchCostings.MissingAsync(db, batches.Keys, cancellationToken);

        return containers.ConvertAll(container =>
        {
            var placement = places.GetValueOrDefault(container.Id);
            var contents = stockByContainer[container.Id].Select(row =>
            {
                var batch = batches[row.BatchId];
                return new ContainerLine(
                    row.BatchId, batch.TraceabilityCode, batch.PlantId, batch.CommonName, batch.Variety,
                    row.Quantity, batch.Source, row.NotCounted, rough.Contains((row.ContainerId, row.BatchId)),
                    SeedSown.For(row.NotCounted, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays),
                    costMissing.Contains(row.BatchId),
                    SeedSown.For(true, batch.SownAs, batch.SownAmount, batch.PacketShare, batch.PacketSays),
                    batch.Purpose, batch.BotanicalName);
            }).ToList();
            var stage = stages.GetValueOrDefault(container.Id);
            return new ContainerResponse(
                container.Id, container.LabelCode, container.Kind, contents,
                placement?.LocationId, placement?.LocationId is { } locationId ? locationNames[locationId] : null,
                placement?.PotSizeId, placement?.PotSizeId is { } potSizeId ? potSizeNames[potSizeId] : null,
                stage?.Stage, stage?.Since, starts.TryGetValue(container.Id, out var startedAt) ? startedAt : null,
                container.Trays, container.CellsPerTray, container.CellsUsed);
        });
    }

    private static async Task<IResult> RecordGerminatedAsync(Guid id, GerminatedRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        await store.LockAsync([id], cancellationToken);
        if (request.OnlyIfSown)
        {
            // Retry the original request even after it moved the tray out of Sown.
            if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
            {
                return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(request.EventId)) : Refused("IdInUse");
            }

            var stages = await ProductionEndpoints.FindStagesAsync([id], db, cancellationToken);
            if (stages.GetValueOrDefault(id)?.Stage != ProductionStage.Sown
                || (await store.GetContainerStateAsync(id, cancellationToken)).Contents.Count == 0)
            {
                return Refused("NoLongerSown");
            }
        }

        var work = NewEvent(request.EventId, EventType.Germinated, request.OccurredAt, user, id,
            details: request.CountEventId is { } countId ? new { countEventId = countId } : null);
        var result = await store.AppendAsync(work, cancellationToken);
        if (result == AppendResult.Stored && request.CountEventId is { } countEvent)
        {
            if (request.BatchId is not { } batch || request.Counted is not (>= 0 and <= MaxQuantity))
            {
                return TypedResults.BadRequest();
            }
            result = await store.AppendStockCountAsync(NewEvent(countEvent, EventType.StockCounted, work.OccurredAt, user, id), batch, request.Counted.Value, cancellationToken, request.Rough);
        }
        if (result is AppendResult.Stored or AppendResult.AlreadyStored)
        {
            await transaction.CommitAsync(cancellationToken);
        }
        return await StoreAsync(() => Task.FromResult(result), () => Task.FromResult<object>(new WorkRecorded(work.Id)));
    }

    private static async Task<IResult> RecordReadyAsync(
        Guid id,
        ReadyRequest request,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var lang = AppLanguage.Resolve(http);
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(request.EventId)) : Refused("IdInUse");
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync([id], cancellationToken);

        var state = await store.GetContainerStateAsync(id, cancellationToken);
        var batchIds = state.Contents.Select(line => line.BatchId).Distinct().ToArray();
        if (await PlantHealth.IsTrayHeldAsync(id, batchIds, db, store, cancellationToken))
        {
            return Refused("PlantHealthHold", ServerText.Get(lang, "work.plantHealthHold"));
        }

        if (batchIds.Length > 0
            && await db.Batches.AsNoTracking().AnyAsync(batch => batchIds.Contains(batch.Id) && batch.Purpose != BatchPurpose.ForSale, cancellationToken))
        {
            return Refused("NotForSale", ServerText.Get(lang, "work.notForSaleReady"));
        }

        var result = await StoreSimpleAsync(store, NewEvent(request.EventId, EventType.Ready, request.OccurredAt, user, id), cancellationToken, lang);
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK or StatusCodes.Status201Created })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    /// <summary>
    /// A loss of a number of plants, or from a tray nobody has counted, all of them or some: neither changes a count
    /// nobody has made, and "all of them" ends the tray.
    /// </summary>
    private static async Task<IResult> RecordLossAsync(Guid id, LossRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        await store.LockAsync([id], cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(request.EventId)) : Refused("IdInUse");
        }
        var result = await RecordLockedLossAsync(id, request, user, store, cancellationToken);
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK or StatusCodes.Status201Created })
        {
            await transaction.CommitAsync(cancellationToken);
        }
        return result;
    }

    private static async Task<IResult> RecordLockedLossAsync(Guid id, LossRequest request, ClaimsPrincipal user, EventStore store, CancellationToken cancellationToken)
    {
        // Sent as "all" or "some" from a tray that someone has counted since, as when work queued offline arrives late.
        if (request.All is { } said && !await store.IsNotCountedAsync(id, request.BatchId, cancellationToken))
        {
            if (!said)
            {
                return Refused("NowCounted");
            }

            var here = (await store.GetContainerStateAsync(id, cancellationToken)).Contents.FirstOrDefault(line => line.BatchId == request.BatchId)?.Quantity ?? 0;

            if (here <= 0)
            {
                return Refused("BelowZero");
            }

            var everyOne = NewEvent(request.EventId, EventType.Lost, request.OccurredAt, user, id, details: new { reason = request.Reason.ToString(), all = true });
            AddLine(everyOne, id, request.BatchId, -here);
            return await StoreSimpleAsync(store, everyOne, cancellationToken);
        }

        if (await store.IsNotCountedAsync(id, request.BatchId, cancellationToken))
        {
            if (request.All is not { } all)
            {
                return TypedResults.BadRequest();
            }

            var unknown = NewEvent(request.EventId, EventType.Lost, request.OccurredAt, user, id, details: new { reason = request.Reason.ToString(), all });
            AddLine(unknown, id, request.BatchId, 0);
            return await StoreSimpleAsync(store, unknown, cancellationToken);
        }

        if (!IsValidQuantity(request.Quantity))
        {
            return TypedResults.BadRequest();
        }

        var work = NewEvent(request.EventId, EventType.Lost, request.OccurredAt, user, id, details: new { reason = request.Reason.ToString() });
        AddLine(work, id, request.BatchId, -request.Quantity);
        return await StoreSimpleAsync(store, work, cancellationToken);
    }

    /// <summary>A tray goes on a bench, bed or house that's still in use, never on the site as a whole.</summary>
    private static async Task<IResult> MoveAsync(Guid id, MoveRequest request, HttpContext http, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        var lang = AppLanguage.Resolve(http);
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(request.EventId)) : Refused("IdInUse");
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync([id], cancellationToken);
        var (instruction, holdError) = await CheckHoldActionAsync(
            id, request.OccurredAt, allowBeforeHold: false, request.InspectorInstruction, user, db, store, clock, lang, cancellationToken);
        if (holdError is not null)
        {
            return holdError;
        }

        var details = instruction is null ? null : (object)new { inspectorInstruction = instruction };
        var work = NewEvent(request.EventId, EventType.Moved, request.OccurredAt, user, id, request.LocationId, details: details);
        var result = await StoreAsync(() => store.AppendAsync(work, cancellationToken), () => Task.FromResult<object>(new WorkRecorded(work.Id)), move: true, lang: lang);
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK or StatusCodes.Status201Created })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    private static async Task<(object? Instruction, IResult? Error)> CheckHoldActionAsync(
        Guid id,
        DateTimeOffset occurredAt,
        bool allowBeforeHold,
        InspectorInstruction? raw,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        string lang,
        CancellationToken cancellationToken)
    {
        var effectiveOccurredAt = store.AdjustToServerClock(occurredAt);
        var holdAt = await PlantHealth.EarliestActiveHoldAtAsync(id, null, db, store, cancellationToken);
        if (holdAt is null || (allowBeforeHold && effectiveOccurredAt < holdAt.Value))
        {
            return (null, null);
        }

        if (raw is null)
        {
            return (null, Refused("PlantHealthHold", ServerText.Get(lang, "work.plantHealthHold")));
        }

        if (!AccountServices.IsOwner(user))
        {
            return (null, TypedResults.Forbid());
        }

        var who = Clean(raw.Who);
        var note = Clean(raw.Note);
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        if (who is null or { Length: > 120 } || note is null or { Length: > 500 } || raw.InstructedOn > today)
        {
            return (null, TypedResults.BadRequest());
        }

        return (new { who, instructedOn = raw.InstructedOn.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture), note }, null);
    }

    /// <summary>Potting on or pricking out: moves plants into a new container, within the same batch.</summary>
    private static async Task<IResult> TransferAsync(
        Guid id,
        TransferRequest request,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var lang = AppLanguage.Resolve(http);
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored
                ? TypedResults.Ok(await TransferCreatedAsync(request, countedSince: false, db, cancellationToken))
                : Refused("IdInUse");
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync([id], cancellationToken);
        if (!IsValidTransferRequest(request))
        {
            return TypedResults.BadRequest();
        }

        if (await PlantHealth.IsTrayHeldAsync(id, [request.BatchId], db, store, cancellationToken))
        {
            return Refused("PlantHealthHold", ServerText.Get(lang, "work.plantHealthHold"));
        }

        var locationId = request.LocationId ?? (await store.GetContainerStateAsync(id, cancellationToken)).LocationId;
        var isNotCounted = await store.IsNotCountedAsync(id, request.BatchId, cancellationToken);
        var isRough = !isNotCounted && (await store.RoughlyCountedAsync([id], cancellationToken)).Contains((id, request.BatchId));
        if (ValidateTransferCounting(request, isNotCounted, isRough) is { } countingError)
        {
            return countingError;
        }

        // One piece of work and one label for each size of tray, all kept or none.
        List<Event> works = [];
        foreach (var part in TransferParts(request))
        {
            var target = new Container
            {
                LabelCode = await LabelCodes.NextContainerAsync(db, cancellationToken),
                Kind = request.ContainerKind,
                Trays = part.Trays,
                CellsPerTray = part.CellsPerTray,
                CellsUsed = TrayLayout.CellsUsedFor(request.ContainerKind, part.Trays, part.CellsPerTray, part.Quantity),
            };
            db.Add(target);
            works.Add(BuildTransferEvent(id, request, part, user, target.Id, locationId, isNotCounted));
        }

        // Taken from a tray counted after the time it's dated, which keeps its count.
        var result = await StoreAsync(
            () => StoreTransferEventsAsync(id, request, user, works, isNotCounted, store, cancellationToken),
            async () => await TransferCreatedAsync(request, works.Exists(work => work.Adjustments.Any(adjustment => adjustment.ContainerId == id)), db, cancellationToken),
            lang: lang);
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK or StatusCodes.Status201Created })
        {
            await transaction.CommitAsync(cancellationToken);
        }
        return result;
    }

    private static bool IsValidTransferRequest(TransferRequest request)
    {
        if (!IsValidQuantity(request.Quantity)
            || !Enum.IsDefined(request.ContainerKind)
            || !TrayLayout.IsValid(request.ContainerKind, request.Trays, request.CellsPerTray)
            || !AreValidOtherSizes(request))
        {
            return false;
        }

        if (request.Type is not (EventType.PottedOn or EventType.PrickedOut))
        {
            return false;
        }

        if (request.KeepUncounted)
        {
            return request.LeftInTray is null && !request.LeftRough;
        }

        return !request.LeftRough || request.LeftInTray is > 0;
    }

    /// <summary>Other sizes go only with trays that say how they're laid out, each under its own identifier.</summary>
    private static bool AreValidOtherSizes(TransferRequest request)
    {
        if (request.OtherSizes is not { } others)
        {
            return true;
        }

        Guid[] ids = [request.EventId, .. request.CountEventId is { } count ? [count] : Array.Empty<Guid>(), .. others.Select(other => other?.EventId ?? Guid.Empty)];
        return request.Trays is not null
            && others.Count is > 0 and <= MostOtherSizes
            && others.All(other => other is not null
                && other.EventId != Guid.Empty
                && IsValidQuantity(other.Quantity)
                && TrayLayout.IsValid(request.ContainerKind, other.Trays, other.CellsPerTray))
            && ids.Distinct().Count() == ids.Length
            && TransferParts(request).Sum(part => (long)part.Quantity) <= MaxQuantity;
    }

    /// <summary>Every size of tray the plants went into, the request's own first.</summary>
    private static IEnumerable<TransferPart> TransferParts(TransferRequest request) =>
        [new TransferPart(request.EventId, request.Quantity, request.Trays, request.CellsPerTray),
            .. (request.OtherSizes ?? []).Select(other => new TransferPart(other.EventId, other.Quantity, other.Trays, other.CellsPerTray))];

    private static Conflict<WorkRefused>? ValidateTransferCounting(TransferRequest request, bool isNotCounted, bool isRough)
    {
        if (request.KeepUncounted)
        {
            return !isNotCounted && !isRough ? Refused("NowCounted")
                : isRough && request.CountEventId is null ? Refused("NotCounted")
                : null;
        }

        return (request.LeftInTray is not null || isNotCounted)
            && (request.LeftInTray is not >= 0 and <= MaxQuantity || request.CountEventId is null)
            ? Refused("NotCounted")
            : null;
    }

    private static Event BuildTransferEvent(Guid sourceId, TransferRequest request, TransferPart part, ClaimsPrincipal user, Guid targetId, Guid? locationId, bool isNotCounted)
    {
        var details = request.KeepUncounted
            ? isNotCounted
                ? (object)new { uncountedSource = true, moved = part.Quantity }
                : new { uncountedRemaining = true, moved = part.Quantity }
            : null;
        var potSizeId = request.ContainerKind == ContainerKind.Tray ? null : request.PotSizeId;
        var work = NewEvent(part.EventId, request.Type, request.OccurredAt, user, targetId, locationId, potSizeId, details);
        AddLine(work, sourceId, request.BatchId, request.KeepUncounted && isNotCounted ? 0 : -part.Quantity);
        AddLine(work, targetId, request.BatchId, part.Quantity);
        return work;
    }

    private static async Task<AppendResult> StoreTransferEventsAsync(
        Guid sourceId,
        TransferRequest request,
        ClaimsPrincipal user,
        List<Event> works,
        bool isNotCounted,
        EventStore store,
        CancellationToken cancellationToken)
    {
        // A count made on the way covers everything taken, so it goes in before the first size.
        var taken = TransferParts(request).Sum(part => part.Quantity);
        var countFirst = request.KeepUncounted ? !isNotCounted : request.LeftInTray is not null;
        var stored = countFirst
            ? await store.AppendCountThenAsync(
                NewEvent(request.CountEventId!.Value, EventType.StockCounted, request.OccurredAt, user, sourceId),
                request.BatchId,
                taken + (request.LeftInTray ?? 0),
                works[0],
                cancellationToken,
                rough: request.LeftRough)
            : await store.AppendAsync(works[0], cancellationToken);

        foreach (var other in works.Skip(1))
        {
            if (stored != AppendResult.Stored)
            {
                return stored;
            }

            // The first may have been put on the server's clock, or moved to just after its tray's start.
            other.OccurredAt = works[0].OccurredAt;
            stored = await store.AppendAsync(other, cancellationToken, alreadyOnServerClock: true);
            if (stored == AppendResult.AlreadyStored)
            {
                return AppendResult.IdInUse;
            }
        }

        return stored;
    }

    private static async Task<ContainerCreated> TransferCreatedAsync(TransferRequest request, bool countedSince, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var ids = TransferParts(request).Select(part => part.EventId).ToArray();
        var made = await db.Events
            .AsNoTracking()
            .Where(e => ids.Contains(e.Id))
            .Join(db.Containers, e => e.ContainerId, container => container.Id, (e, container) => new OtherSizeCreated(e.Id, container.Id, container.LabelCode))
            .ToDictionaryAsync(created => created.EventId, cancellationToken);
        var first = made[request.EventId];
        return new ContainerCreated(first.EventId, first.ContainerId, first.LabelCode, countedSince, request.OtherSizes is null ? null : [.. ids.Skip(1).Select(id => made[id])]);
    }

    private static async Task<IResult> CountAsync(Guid id, CountRequest request, ClaimsPrincipal user, EventStore store, CancellationToken cancellationToken)
    {
        if (request.Counted is < 0 or > MaxQuantity)
        {
            return TypedResults.BadRequest();
        }

        var work = NewEvent(request.EventId, EventType.StockCounted, request.OccurredAt, user, id);

        return await StoreAsync(
            () => store.AppendStockCountAsync(work, request.BatchId, request.Counted, cancellationToken, request.Rough),
            () => Task.FromResult<object>(new WorkRecorded(work.Id)));
    }

    private static async Task<IResult> RecordTreatmentAsync(Guid id, TreatmentRequest request, HttpContext http, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        var lang = AppLanguage.Resolve(http);
        var mappNumber = Clean(request.MappNumber);
        if (Clean(request.Product) is not { Length: <= LongestShortText } product
            || Clean(request.Dose) is not { Length: <= LongestShortText } dose
            || Clean(request.Area) is not { Length: <= LongestShortText } area
            || mappNumber?.Length > 40)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(request.EventId)) : Refused("IdInUse");
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync([id], cancellationToken);
        var (instruction, holdError) = await CheckHoldActionAsync(
            id, request.OccurredAt, allowBeforeHold: true, request.InspectorInstruction, user, db, store, clock, lang, cancellationToken);
        if (holdError is not null)
        {
            return holdError;
        }

        var plants = await PlantsInContainerAsync(id, db, store, cancellationToken);
        var details = BuildTreatmentPayload(product, dose, area, mappNumber, plants, instruction);
        var result = await StoreSimpleAsync(store, NewEvent(request.EventId, EventType.Treated, request.OccurredAt, user, id, details: details), cancellationToken, lang);
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK or StatusCodes.Status201Created })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    /// <summary>What was treated: the names as they are now, for the history, and the batches, whose plant can be put right later.</summary>
    private static async Task<(string[] Names, Guid[] Batches)> PlantsInContainerAsync(Guid containerId, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var batchIds = (await store.GetContainerStateAsync(containerId, cancellationToken)).Contents.Select(line => line.BatchId).Distinct().ToArray();
        if (batchIds.Length == 0)
        {
            return ([], []);
        }

        var rows = await db.Batches.AsNoTracking()
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants.AsNoTracking(), batch => batch.PlantId, plant => plant.Id, (_, plant) => new { plant.CommonName, plant.Variety })
            .ToListAsync(cancellationToken);
        return (TreatedPlants.Tidy(rows.Select(plant => TreatedPlants.Name(plant.CommonName, plant.Variety))), batchIds);
    }

    private static Dictionary<string, object> BuildTreatmentPayload(
        string product, string dose, string area, string? mappNumber, (string[] Names, Guid[] Batches) plants, object? instruction)
    {
        var payload = new Dictionary<string, object>(StringComparer.Ordinal) { ["product"] = product, ["dose"] = dose, ["area"] = area };
        if (mappNumber is not null) payload["mappNumber"] = mappNumber;
        if (plants.Names.Length > 0) payload["crops"] = plants.Names;
        if (plants.Batches.Length > 0) payload["batches"] = plants.Batches;
        if (instruction is not null) payload["inspectorInstruction"] = instruction;
        return payload;
    }

    private static async Task<IResult> RecordNoteAsync(Guid id, NoteRequest request, ClaimsPrincipal user, EventStore store, CancellationToken cancellationToken)
    {
        if (Clean(request.Note) is not { Length: <= LongestNote } note)
        {
            return TypedResults.BadRequest();
        }

        return await StoreSimpleAsync(store, NewEvent(request.EventId, EventType.Note, request.OccurredAt, user, id, details: new { note }), cancellationToken);
    }

    /// <summary>Reverses an event. With no replacement this is an undo.</summary>
    private static async Task<IResult> CorrectAsync(
        Guid id,
        CorrectRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        if (await db.Events.AsNoTracking().Include(e => e.Lines).FirstOrDefaultAsync(e => e.Id == id, cancellationToken) is not { } original)
        {
            return TypedResults.NotFound();
        }

        var quantityIsValid = request.Quantity is null
            || (IsValidQuantity(request.Quantity.Value)
                && original.Type != EventType.StockCounted
                && original.Lines.Count > 0
                && original.Lines.Select(line => Math.Abs(line.QuantityChange)).Distinct().Count() == 1);

        // A sowing nobody counted has no number to correct: a count gives it one.
        var notCounted = request.Quantity is not null && original.Lines.Count > 0 && original.Lines.All(line => line.QuantityChange == 0);

        if (original.Type == EventType.Corrected || PlantHealth.IsRecordedExamination(original) || !quantityIsValid || notCounted || (request.LocationId is not null && original.LocationId is null))
        {
            return TypedResults.BadRequest();
        }

        if (original.Type == EventType.Sold && SaleRefusal(original.Payload, request) is { } refusedSale)
        {
            return refusedSale;
        }

        // A passport is issued only after an examination, so that examination stays with it.
        if (await db.IssuedPassports.AnyAsync(passport => passport.ExaminationEventId == original.Id, cancellationToken))
        {
            return Refused("ExaminedForPassport");
        }

        var replacing = request.Quantity is not null || request.LocationId is not null;

        var correction = new Event
        {
            Id = request.EventId,
            Type = EventType.Corrected,
            OccurredAt = request.OccurredAt,
            RecordedBy = UserId(user),
            ContainerId = original.ContainerId,
            LocationId = replacing ? request.LocationId ?? original.LocationId : null,
            PotSizeId = replacing ? original.PotSizeId : null,
            CorrectsEventId = original.Id,
            Payload = original.Payload,
        };

        if (replacing)
        {
            foreach (var line in original.Lines)
            {
                var change = request.Quantity is { } quantity ? quantity * Math.Sign(line.QuantityChange) : line.QuantityChange;
                // The replacement stands where the original stood in time.
                correction.Lines.Add(new EventLine { ContainerId = line.ContainerId, BatchId = line.BatchId, QuantityChange = change, EffectiveAt = original.OccurredAt });
            }
        }

        return await StoreCorrectionAsync(original, correction, db, store, cancellationToken);
    }

    private static async Task<bool> WouldOrphanSuppliesAsync(Event original, Event correction, HortiplannerDbContext db, CancellationToken token)
    {
        if (correction.Lines.Count != 0 || original.Type is not (EventType.Sown or EventType.Received or EventType.CuttingsTaken))
        {
            return false;
        }

        // Lock in a consistent order against new uses. A batch can have several starting trays.
        var ids = original.Lines.Select(l => l.BatchId).Distinct().ToArray();
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM batches WHERE id = ANY({ids}) ORDER BY id FOR UPDATE", token);
        return await db.InputUses.AnyAsync(u => ids.Contains(u.BatchId) && u.UndoneAt == null
            && !db.EventLines.Any(l => l.BatchId == u.BatchId && l.EventId != original.Id
                && !db.Events.Any(e => e.CorrectsEventId == l.EventId)), token);
    }

    /// <summary>
    /// Whether an undo would take away how plants came to be in a tray while a later count still says they're there.
    /// The count would keep them, with no start, stage or place, as well as any put back where they came from.
    /// </summary>
    private static async Task<bool> LeavesCountedPlantsAsync(Event original, Event correction, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (correction.Lines.Count != 0
            || original.Type is not (EventType.Sown or EventType.Received or EventType.CuttingsTaken or EventType.PrickedOut or EventType.PottedOn))
        {
            return false;
        }

        // A tray sown without a count starts at nothing, and the tray plants were taken from is never above it.
        var starts = original.Type is EventType.Sown or EventType.Received or EventType.CuttingsTaken;
        var filled = original.Lines.Where(line => starts || line.QuantityChange > 0).Select(line => (line.ContainerId, line.BatchId)).ToHashSet();
        var trays = filled.Select(line => line.ContainerId).ToArray();
        var counts = await db.Events.AsNoTracking()
            .Where(e => e.Type == EventType.StockCounted && e.ContainerId != null && trays.Contains(e.ContainerId.Value)
                && !db.Events.Any(undone => undone.CorrectsEventId == e.Id))
            .Select(e => new { ContainerId = e.ContainerId!.Value, e.Payload })
            .ToListAsync(cancellationToken);

        return counts.Exists(count => EventStore.CountOf(count.Payload) is not { } counted
            || (counted.Counted > 0 && filled.Contains((count.ContainerId, counted.BatchId))));
    }

    private static async Task<IResult> StoreCorrectionAsync(Event original, Event correction, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(correction.Id, cancellationToken);
        await store.LockAsync(original.Lines.Select(line => line.ContainerId).Concat(original.ContainerId is { } id ? [id] : []), cancellationToken);
        if (await store.MatchRequestAsync(correction.Id, correction.RecordedBy, cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(correction.Id)) : Refused("IdInUse");
        }

        if (await WouldOrphanSuppliesAsync(original, correction, db, cancellationToken))
        {
            return Refused("SuppliesUsed");
        }

        if (await LeavesCountedPlantsAsync(original, correction, db, cancellationToken))
        {
            return Refused("CountedSince");
        }

        using var details = JsonDocument.Parse(original.Payload);
        if (original.Type == EventType.Germinated && details.RootElement.TryGetProperty("countEventId", out var count)
            && await UndoGerminationCountAsync(original, correction, count.GetGuid(), store, cancellationToken) is { } refused)
        {
            return refused;
        }
        if (original.Type == EventType.Sown && correction.Lines.Count == 0 && original.Lines.Count > 0)
        {
            await ClearSownSeedUsageAsync(original, db, cancellationToken);
        }

        await TrayLayout.FollowCorrectionAsync(db, original, correction.Lines, cancellationToken);
        var result = await StoreSimpleAsync(store, correction, cancellationToken);
        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK or StatusCodes.Status201Created })
        {
            if (db.ChangeTracker.HasChanges())
            {
                await db.SaveChangesAsync(cancellationToken);
            }

            await transaction.CommitAsync(cancellationToken);
        }
        return result;
    }

    private static async Task<IResult?> UndoGerminationCountAsync(Event original, Event correction, Guid countId, EventStore store, CancellationToken cancellationToken)
    {
        var undoCount = new Event
        {
            Id = Guid.CreateVersion7(),
            Type = EventType.Corrected,
            OccurredAt = correction.OccurredAt,
            RecordedBy = correction.RecordedBy,
            ContainerId = original.ContainerId,
            CorrectsEventId = countId,
        };
        return await store.AppendAsync(undoCount, cancellationToken) switch
        {
            AppendResult.Stored or AppendResult.AlreadyStored => null,
            AppendResult.PlaceUnavailable => TypedResults.BadRequest(),
            AppendResult.SeedOnly => Refused("SeedOnly"),
            AppendResult.OnSite => Refused("OnSite"),
            AppendResult.BelowZeroBeforeCount => Refused("BelowZeroBeforeCount"),
            _ => Refused("BelowZero"),
        };
    }

    private static async Task ClearSownSeedUsageAsync(Event original, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var sownBatchIds = original.Lines.Select(l => l.BatchId).Distinct().ToArray();
        var stockIds = await db.Batches.AsNoTracking()
            .Where(b => sownBatchIds.Contains(b.Id) && b.SeedStockId != null)
            .Select(b => b.SeedStockId!.Value)
            .Distinct()
            .ToArrayAsync(cancellationToken);
        await SeedStockAccounting.LockStockAsync(db, stockIds, cancellationToken);
        var sownBatches = await db.Batches.Where(b => sownBatchIds.Contains(b.Id) && b.SeedStockUsed != null).ToListAsync(cancellationToken);
        foreach (var batch in sownBatches)
        {
            batch.SeedStockUsed = null;
        }
    }

    /// <summary>The signed-in person's latest actions, with what a screen needs to offer them again in one press.</summary>
    /// <param name="everyone">For the owner: everyone's work, not just their own.</param>
    private static async Task<List<RecentAction>> RecentAsync(ClaimsPrincipal user, HortiplannerDbContext db, int limit = 10, bool everyone = false, int skip = 0, CancellationToken cancellationToken = default)
    {
        Guid? userId = everyone && user.IsInRole(AccountServices.OwnerRole) && user.FindFirst(AccountServices.BenchSessionClaim) is null
            ? null
            : UserId(user);

        var rows = await db.Events
            .AsNoTracking()
            .Where(e => (userId == null || e.RecordedBy == userId) && e.Type != EventType.Corrected && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .OrderByDescending(e => e.RecordedAt)
            .ThenByDescending(e => e.Id)
            .Skip(Math.Max(0, skip))
            .Take(Math.Clamp(limit, 1, MaxRecent))
            .Select(e => new
            {
                e.Id,
                e.Type,
                e.OccurredAt,
                e.ContainerId,
                RecordedBy = db.Users.Where(person => person.Id == e.RecordedBy).Select(person => person.UserName).FirstOrDefault(),
                LabelCode = db.Containers.Where(c => c.Id == e.ContainerId).Select(c => c.LabelCode).FirstOrDefault(),
                ContainerKind = db.Containers.Where(c => c.Id == e.ContainerId).Select(c => (ContainerKind?)c.Kind).FirstOrDefault(),
                Trays = db.Containers.Where(c => c.Id == e.ContainerId).Select(c => c.Trays).FirstOrDefault(),
                CellsPerTray = db.Containers.Where(c => c.Id == e.ContainerId).Select(c => c.CellsPerTray).FirstOrDefault(),
                CellsUsed = db.Containers.Where(c => c.Id == e.ContainerId).Select(c => c.CellsUsed).FirstOrDefault(),
                e.LocationId,
                LocationName = db.Locations.Where(l => l.Id == e.LocationId).Select(l => l.Name).FirstOrDefault(),
                e.PotSizeId,
                PotSizeName = db.PotSizes.Where(s => s.Id == e.PotSizeId).Select(s => s.Name).FirstOrDefault(),
                e.Payload,
            })
            .ToListAsync(cancellationToken);

        var lines = await LoadRecentLinesAsync(rows.ConvertAll(row => row.Id), db, cancellationToken);
        var paths = await PlacePaths.LoadAsync(db, cancellationToken);

        return rows
            .ConvertAll(row => new RecentAction(
                row.Id,
                row.Type,
                row.OccurredAt,
                row.ContainerId,
                row.LabelCode,
                row.ContainerKind,
                row.LocationId,
                row.LocationId is { } locationId ? paths.GetValueOrDefault(locationId) : row.LocationName,
                row.PotSizeId,
                row.PotSizeName,
                JsonSerializer.Deserialize<JsonElement>(row.Payload),
                lines[row.Id].ToList(),
                row.RecordedBy,
                row.Trays,
                row.CellsPerTray,
                row.CellsUsed));
    }

    private static async Task<ILookup<Guid, RecentLine>> LoadRecentLinesAsync(List<Guid> eventIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var lines = await db.EventLines
            .Where(line => eventIds.Contains(line.EventId))
            .Join(db.Batches, line => line.BatchId, batch => batch.Id, (line, batch) => new { line, batch })
            .Join(db.Plants, row => row.batch.PlantId, plant => plant.Id, (row, plant) => new
            {
                row.line.EventId,
                Line = new RecentLine(
                    row.line.ContainerId,
                    row.line.BatchId,
                    row.line.QuantityChange,
                    plant.Id,
                    plant.CommonName,
                    plant.Variety,
                    row.batch.Source,
                    row.batch.SourceReference,
                    row.batch.SupplierId,
                    row.batch.OriginCountry,
                    row.batch.Purpose,
                    row.batch.MotherPlantId,
                    row.batch.MotherPlant,
                    row.batch.SeedStockId),
            })
            .ToListAsync(cancellationToken);

        return lines.ToLookup(line => line.EventId, line => line.Line);
    }

    /// <param name="CountedSince">
    /// The tray was counted after the time this work was dated, so the count still says how many are there and the
    /// work leaves the number as it was. Said to the person, as otherwise it looks as though nothing happened.
    /// </param>
    internal sealed record WorkRecorded(Guid EventId, bool CountedSince = false);

    internal sealed record WorkRefused(string Problem, string? Message = null);

    internal sealed record BatchStarted(Guid EventId, Guid BatchId, string TraceabilityCode, Guid ContainerId, string LabelCode);

    /// <param name="OtherSizes">The label made for each other size of tray, in the order they were sent.</param>
    internal sealed record ContainerCreated(
        Guid EventId,
        Guid ContainerId,
        string LabelCode,
        bool CountedSince = false,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<OtherSizeCreated>? OtherSizes = null);

    internal sealed record OtherSizeCreated(Guid EventId, Guid ContainerId, string LabelCode);

    internal sealed record StartBatchRequest(
        Guid EventId,
        DateTimeOffset OccurredAt,
        Guid PlantId,
        int Quantity,
        BatchSource Source,
        string? SourceReference,
        Guid? SupplierId,
        Guid? ParentBatchId,
        string? MotherPlant,
        string OriginCountry,
        ContainerKind ContainerKind,
        Guid? LocationId,
        Guid? PotSizeId,
        Guid? PurchaseLineId,
        DateOnly? SowBy = null,
        SownMeasure? SownAs = null,
        decimal? SownAmount = null,
        PacketShare? PacketShare = null,
        string? PacketSays = null,
        Guid? MotherPlantId = null,
        decimal? CostAmount = null,
        bool CostNothing = false,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] SeedPassportDetails? SeedPassport = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] Guid? SeedStockId = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? SeedStockUsed = null,
        bool LeaveSeedStockUnmeasured = false,
        BatchPurpose Purpose = BatchPurpose.ForSale,
        // Omitted when empty so work queued before trays were recorded keeps its fingerprint.
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? Trays = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? CellsPerTray = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] ProductionStage? StartingStage = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool StartDateUnknown = false);

    internal sealed record GerminatedRequest(
        Guid EventId,
        DateTimeOffset OccurredAt,
        Guid? CountEventId = null,
        Guid? BatchId = null,
        int? Counted = null,
        bool Rough = false,
        // Omit false so a single-tray request keeps the fingerprint it had before this field was added.
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool OnlyIfSown = false);

    /// <param name="All">For a tray nobody has counted: whether all of them were lost, or some.</param>
    internal sealed record LossRequest(Guid EventId, DateTimeOffset OccurredAt, Guid BatchId, int Quantity, LossReason Reason, bool? All = null);

    internal sealed record InspectorInstruction(string Who, DateOnly InstructedOn, string Note);

    internal sealed record MoveRequest(
        Guid EventId,
        DateTimeOffset OccurredAt,
        Guid LocationId,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] InspectorInstruction? InspectorInstruction = null);

    internal sealed record TransferRequest(
        Guid EventId,
        DateTimeOffset OccurredAt,
        EventType Type,
        Guid BatchId,
        int Quantity,
        ContainerKind ContainerKind,
        Guid? PotSizeId,
        Guid? LocationId,
        int? LeftInTray = null,
        Guid? CountEventId = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool LeftRough = false,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool KeepUncounted = false,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] decimal? Trays = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? CellsPerTray = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<OtherTraySize>? OtherSizes = null);

    /// <summary>More of the same plants going into another size of tray at the same time, under a label of their own.</summary>
    internal sealed record OtherTraySize(
        Guid EventId,
        int Quantity,
        decimal Trays,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? CellsPerTray = null);

    private sealed record TransferPart(Guid EventId, int Quantity, decimal? Trays, int? CellsPerTray);

    // LeftInTray and CountEventId are needed only from a tray nobody has counted: what's taken plus what's left
    // becomes its first count, recorded under CountEventId just before the move.

    /// <param name="Rough">Only a guess, as when seedlings are estimated as they come up.</param>
    internal sealed record CountRequest(Guid EventId, DateTimeOffset OccurredAt, Guid BatchId, int Counted, bool Rough = false);

    internal sealed record TreatmentRequest(
        Guid EventId,
        DateTimeOffset OccurredAt,
        string Product,
        string Dose,
        string Area,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] InspectorInstruction? InspectorInstruction = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? MappNumber = null);

    internal sealed record NoteRequest(Guid EventId, DateTimeOffset OccurredAt, string Note);

    internal sealed record CorrectRequest(Guid EventId, DateTimeOffset OccurredAt, int? Quantity, Guid? LocationId);

    internal sealed record ReadyRequest(Guid EventId, DateTimeOffset OccurredAt);

    /// <param name="NotCounted">Sown without a count and not counted since: Quantity is 0 because nobody knows it yet.</param>
    /// <param name="Rough">The latest count was only a rough guess, so Quantity is about right.</param>
    /// <param name="Sown">For a tray not counted yet, the seed that went in, if it was measured at all.</param>
    /// <param name="CostMissing">Nobody has said what the batch's seed or plants cost yet, so the tray can ask. No amounts.</param>
    /// <param name="SownOriginally">The seed that went in when sown, kept visible after the tray has been counted.</param>
    internal sealed record ContainerLine(Guid BatchId, string TraceabilityCode, Guid PlantId, string CommonName, string? Variety, int Quantity, BatchSource Source, bool NotCounted = false, bool Rough = false, SeedSown? Sown = null, bool CostMissing = false, [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] SeedSown? SownOriginally = null, BatchPurpose Purpose = BatchPurpose.ForSale, string? BotanicalName = null, [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool MissingReceivedPassport = false);

    internal sealed record ContainerResponse(
        Guid Id,
        string LabelCode,
        ContainerKind Kind,
        IReadOnlyList<ContainerLine> Contents,
        Guid? LocationId,
        string? LocationName,
        Guid? PotSizeId,
        string? PotSizeName,
        ProductionStage? Stage,
        DateTimeOffset? StageSince,
        DateTimeOffset? StartedAt = null,
        decimal? Trays = null,
        int? CellsPerTray = null,
        int? CellsUsed = null);

    internal sealed record RecentLine(
        Guid ContainerId,
        Guid BatchId,
        int QuantityChange,
        Guid PlantId,
        string CommonName,
        string? Variety,
        BatchSource Source,
        string? SourceReference,
        Guid? SupplierId,
        string OriginCountry,
        BatchPurpose Purpose,
        Guid? MotherPlantId = null,
        string? MotherPlant = null,
        Guid? SeedStockId = null);

    internal sealed record RecentAction(
        Guid Id,
        EventType Type,
        DateTimeOffset OccurredAt,
        Guid? ContainerId,
        string? LabelCode,
        ContainerKind? ContainerKind,
        Guid? LocationId,
        string? LocationName,
        Guid? PotSizeId,
        string? PotSizeName,
        JsonElement Details,
        IReadOnlyList<RecentLine> Lines,
        string? RecordedBy,
        decimal? Trays = null,
        int? CellsPerTray = null,
        int? CellsUsed = null);
}
