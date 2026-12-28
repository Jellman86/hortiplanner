using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Production;
using Hortiplanner.Api.Reminders;
using Hortiplanner.Api.Settings;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// Owner-only "Where we stand" view (rules for England and Wales), yearly compliance declarations,
/// and staff-safe Home summary of due benches and active plant health holds.
/// </summary>
internal static class WhereWeStandEndpoints
{
    private const string LawBasis = "Law";
    private const string GoodPracticeBasis = "GoodPractice";
    private const string SuggestionBasis = "Suggestion";
    private const string HoldRuleUrl = "https://www.legislation.gov.uk/eur/2016/2031/article/14";
    private const string RegistrationRuleUrl = "https://www.legislation.gov.uk/eur/2016/2031/article/65";
    private const string TraceRuleUrl = "https://www.legislation.gov.uk/eur/2016/2031/article/69";
    private const string PassportRuleUrl = "https://www.legislation.gov.uk/eur/2016/2031/article/88";
    private const string IssuingGuideUrl = "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain";

    public static void MapWhereWeStandEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/where-we-stand", GetWhereWeStandAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .RequireFeature(NurseryFeature.Passports)
            .Produces<WhereWeStandReport>();

        app.MapPut("/api/settings/compliance-declarations", UpdateDeclarationAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .RequireFeature(NurseryFeature.Passports)
            .Produces<IReadOnlyList<ComplianceDeclarations.ComplianceDeclarationItem>>()
            .Produces(StatusCodes.Status400BadRequest);

        app.MapGet("/api/staff-home-health", GetStaffHomeHealthAsync)
            .RequireFeature(NurseryFeature.Passports)
            .Produces<StaffHomeHealth>();
    }

    private static string Day(DateOnly date) => AppLanguage.FormatLongDate(date, AppLanguage.Current);

    private static string ShortDay(DateOnly date) => AppLanguage.FormatDayAndMonth(date, AppLanguage.Current);

    private static string Sentences(params string?[] sentences) => ServerText.Sentences(AppLanguage.Current, sentences);

    private static string FirstNames(IEnumerable<Data.Plant> plants) => ServerText.FirstNames(AppLanguage.Current, [.. plants.Select(FormatPlantName)]);

    private static string? AskedSupplier(DateOnly? askedOn) =>
        askedOn is { } day ? ServerText.Say("standing.received.asked", ("day", ShortDay(day))) : null;

    private static string FormatPlantName(Data.Plant plant) =>
        string.IsNullOrWhiteSpace(plant.Variety) ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'";

    private static async Task<WhereWeStandReport> GetWhereWeStandAsync(
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var now = clock.GetUtcNow();
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var liveStock = await store.GetStockAsync(cancellationToken);
        var activeBatchIds = liveStock.Select(row => row.BatchId).Distinct().ToArray();
        var plants = await db.Plants.AsNoTracking().ToDictionaryAsync(plant => plant.Id, cancellationToken);
        List<Batch> activeBatches = activeBatchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking().Where(batch => activeBatchIds.Contains(batch.Id)).OrderBy(batch => batch.TraceabilityCode).ToListAsync(cancellationToken);
        var nurseryBatches = activeBatches.Where(batch => batch.Purpose != BatchPurpose.PersonalUse).ToList();
        var nurseryBatchIds = nurseryBatches.Select(batch => batch.Id).ToHashSet();
        var activeNurseryStock = liveStock.Where(row => nurseryBatchIds.Contains(row.BatchId)).ToList();
        var allSeedStock = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        var shapedSeedStock = await SeedStockReads.ShapeAsync(allSeedStock, db, showCosts: false, cancellationToken);

        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        var activeHolds = await LoadActiveHoldSummariesAsync(holds, today, db, store, cancellationToken);
        var authorised = await PassportEndpoints.IsAuthorisedToIssueAsync(settings, db, cancellationToken);
        var declarations = await ComplianceDeclarations.ReadAsync(settings.ComplianceDeclarations, today, db, cancellationToken);

        var needsDoing = await BuildNeedsDoingTodayAsync(
            db, settings, today, authorised, activeHolds, activeNurseryStock, nurseryBatches, plants, shapedSeedStock, cancellationToken);
        var comingUp = await BuildComingUpAsync(db, settings, today, authorised, declarations, cancellationToken);
        var goodPractice = await BuildGoodPracticeAsync(
            db, store, now, settings, activeNurseryStock, holds, nurseryBatches, activeBatches, plants, shapedSeedStock, cancellationToken);
        var pastGaps = await LoadPastGapsAsync(db, today, cancellationToken);

        return new WhereWeStandReport(
            now,
            settings.NurseryName,
            settings.RegistrationNumber,
            settings.PassportAuthorisationStatus,
            settings.AuthorisationRenewsOn,
            needsDoing,
            comingUp,
            goodPractice,
            declarations,
            pastGaps,
            activeHolds);
    }

    private static async Task<IResult> UpdateDeclarationAsync(
        UpdateDeclarationRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Key)
            || !ComplianceDeclarations.Keys.Contains(request.Key.Trim(), StringComparer.Ordinal))
        {
            return TypedResults.BadRequest();
        }

        if (request.Note is { Length: > 500 })
        {
            return TypedResults.BadRequest();
        }

        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var note = string.IsNullOrWhiteSpace(request.Note) ? null : request.Note.Trim();
        var saved = await ComplianceDeclarations.ConfirmAsync(
            request.Key.Trim(), note, Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!), today, db, cancellationToken);
        return TypedResults.Ok(await ComplianceDeclarations.ReadAsync(saved, today, db, cancellationToken));
    }

    private static async Task<StaffHomeHealth> GetStaffHomeHealthAsync(
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var liveStock = await store.GetStockAsync(cancellationToken);
        var batchIds = liveStock.Select(row => row.BatchId).Distinct().ToArray();
        Dictionary<Guid, BatchPurpose> purposes = batchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(batch => batchIds.Contains(batch.Id))
                .ToDictionaryAsync(batch => batch.Id, batch => batch.Purpose, cancellationToken);
        var active = liveStock.Where(row => purposes.GetValueOrDefault(row.BatchId, BatchPurpose.ForSale) != BatchPurpose.PersonalUse).ToList();
        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        var due = await PlantHealth.DueAsync(db, store, clock.GetUtcNow(), active, holds, cancellationToken);
        var duePlaces = due
            .GroupBy(t => t.Place ?? ServerText.Say("standing.unplacedTrays"), StringComparer.OrdinalIgnoreCase)
            .Select(group => new StaffDuePlace(group.Key, group.Count()))
            .OrderByDescending(place => place.TrayCount)
            .ThenBy(place => place.Name, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var heldIds = await PlantHealth.HeldContainerIdsAsync(holds, active, db, cancellationToken);
        List<StaffHoldTray> heldTrays = [];
        if (heldIds.Count > 0)
        {
            var idList = heldIds.ToList();
            var codes = await db.Containers.AsNoTracking()
                .Where(c => idList.Contains(c.Id))
                .ToDictionaryAsync(c => c.Id, c => c.LabelCode, cancellationToken);
            var placements = await store.GetPlacementsAsync(idList, cancellationToken);
            var paths = await PlacePaths.LoadAsync(db, cancellationToken);
            heldTrays = idList
                .Select(id => new StaffHoldTray(
                    id,
                    codes.GetValueOrDefault(id) ?? ServerText.Say("common.unknownTray"),
                    placements.GetValueOrDefault(id)?.LocationId is { } loc ? paths.GetValueOrDefault(loc) : null))
                .OrderBy(t => t.LabelCode, StringComparer.Ordinal)
                .ToList();
        }

        return new StaffHomeHealth(duePlaces.Count, due.Count, duePlaces, heldTrays);
    }

    private static async Task<List<ActiveHoldSummary>> LoadActiveHoldSummariesAsync(
        List<PlantHealth.Hold> holds,
        DateOnly today,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var list = new List<ActiveHoldSummary>();
        foreach (var hold in holds)
        {
            var context = await PlantHealthDetails.LoadContextAsync(hold, isOwner: true, today, db, store, cancellationToken);
            var origin = context.RelatedTrays.FirstOrDefault(t => t.IsOrigin);
            list.Add(new ActiveHoldSummary(
                hold.ContainerId,
                context.OriginTrayCode,
                origin?.Place,
                hold.OccurredAt,
                hold.Findings,
                Math.Max(0, context.RelatedTrays.Count - 1),
                context.AphaReport?.ReportedOn));
        }

        return list;
    }

    private static async Task<List<WhereWeStandItem>> BuildNeedsDoingTodayAsync(
        HortiplannerDbContext db,
        NurserySettings settings,
        DateOnly today,
        bool authorised,
        List<ActiveHoldSummary> activeHolds,
        List<ContainerStock> activeNurseryStock,
        List<Batch> nurseryBatches,
        Dictionary<Guid, Data.Plant> plants,
        List<SeedStockReads.SeedStockResponse> shapedSeedStock,
        CancellationToken cancellationToken)
    {
        var items = new List<WhereWeStandItem>();
        AddHoldItems(items, activeHolds);
        AddRegistrationItems(items, settings, today, authorised);
        await AddConsignmentItemsAsync(items, db, today, plants, cancellationToken);
        await AddMissingReceivedPassportItemsAsync(items, db, activeNurseryStock, nurseryBatches, plants, shapedSeedStock, cancellationToken);
        AddPlantRuleItems(items, nurseryBatches, plants);
        await AddLegalProvenanceItemsAsync(items, db, nurseryBatches, plants, shapedSeedStock, cancellationToken);
        return items;
    }

    private static void AddHoldItems(List<WhereWeStandItem> items, List<ActiveHoldSummary> activeHolds)
    {
        foreach (var hold in activeHolds)
        {
            var held = (string.IsNullOrWhiteSpace(hold.Place), hold.RelatedTrayCount > 0) switch
            {
                (true, false) => ServerText.Say("standing.hold.tray", ("tray", hold.LabelCode)),
                (false, false) => ServerText.Say("standing.hold.trayInPlace", ("tray", hold.LabelCode), ("place", hold.Place)),
                (true, true) => ServerText.SayCount("standing.hold.trayAndRelated", hold.RelatedTrayCount, ("tray", hold.LabelCode)),
                _ => ServerText.SayCount("standing.hold.trayInPlaceAndRelated", hold.RelatedTrayCount, ("tray", hold.LabelCode), ("place", hold.Place)),
            };
            var apha = hold.AphaReportedOn is { } reportedOn
                ? ServerText.Say("standing.hold.aphaContacted", ("day", ShortDay(reportedOn)))
                : ServerText.Say("standing.hold.contactApha");
            items.Add(new WhereWeStandItem(
                $"hold-{hold.ContainerId}",
                "Hold",
                Sentences(held, apha),
                LawBasis,
                ServerText.Say("standing.hold.why"),
                HoldRuleUrl,
                "tray",
                hold.LabelCode,
                ServerText.Say("standing.hold.action")));
        }
    }

    private static void AddRegistrationItems(
        List<WhereWeStandItem> items, NurserySettings settings, DateOnly today, bool authorised)
    {
        var partB = PassportEndpoints.PartB(settings.RegistrationNumber);
        if (partB is null && settings.SellsTradeOrDistance != false)
        {
            var why = settings.SellsTradeOrDistance is null
                ? ServerText.Say("standing.registration.whyOrHomeGardeners")
                : ServerText.Say("standing.registration.why");
            items.Add(new WhereWeStandItem(
                "reg-missing", "Registration", ServerText.Say("standing.registration.missing"),
                LawBasis, why, IssuingGuideUrl, "nursery", null, ServerText.Say("standing.registration.add")));
        }
        else if (partB is not null && !authorised)
        {
            items.Add(new WhereWeStandItem(
                "auth-unconfirmed", "Registration", ServerText.Say("standing.registration.unconfirmed"),
                LawBasis, ServerText.Say("standing.registration.unconfirmedWhy"),
                IssuingGuideUrl, "nursery", null, ServerText.Say("standing.registration.confirm")));
        }
        else if (partB is not null && settings.PassportAuthorisationStatus is null)
        {
            items.Add(new WhereWeStandItem(
                "auth-confirm-legacy", "Registration", ServerText.Say("standing.registration.question"),
                LawBasis, ServerText.Say("standing.registration.questionWhy"),
                IssuingGuideUrl, "nursery", null, ServerText.Say("standing.registration.answer")));
        }

        if (settings.AuthorisationRenewsOn is { } renewsOn && renewsOn < today)
        {
            items.Add(new WhereWeStandItem(
                "auth-overdue", "Registration", ServerText.Say("standing.registration.overdue", ("day", Day(renewsOn))),
                LawBasis, ServerText.Say("standing.registration.overdueWhy"),
                IssuingGuideUrl, "nursery", null, ServerText.Say("standing.registration.update")));
        }
    }

    private static async Task AddConsignmentItemsAsync(
        List<WhereWeStandItem> items, HortiplannerDbContext db, DateOnly today, Dictionary<Guid, Data.Plant> plants, CancellationToken cancellationToken)
    {
        var missing = await db.Consignments.AsNoTracking()
            .Where(consignment => consignment.NotSentAt == null
                && consignment.SentOn <= today
                && (consignment.SentOn >= today || consignment.LatePassportActionDate == null)
                && (consignment.Kind == ConsignmentKind.TradeSale
                    || consignment.Kind == ConsignmentKind.DistanceSale
                    || (consignment.Kind == ConsignmentKind.OwnSite && consignment.OverTenMiles))
                && consignment.Packages.Any(package => !db.IssuedPassports.Any(passport => passport.PackageId == package.Id && passport.VoidedAt == null)))
            .Include(consignment => consignment.Packages)
                .ThenInclude(package => package.Lines)
            .OrderBy(consignment => consignment.SentOn)
            .ThenBy(consignment => consignment.Number)
            .ToListAsync(cancellationToken);

        var batchIds = missing.SelectMany(c => c.Packages).SelectMany(p => p.Lines).Select(l => l.BatchId).Distinct().ToArray();
        Dictionary<Guid, Guid> batchPlantIds = batchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(b => batchIds.Contains(b.Id))
                .ToDictionaryAsync(b => b.Id, b => b.PlantId, cancellationToken);

        foreach (var consignment in missing)
        {
            var lines = consignment.Packages.SelectMany(p => p.Lines).ToList();
            var totalQty = lines.Sum(l => l.Quantity);
            var plantNames = lines
                .Select(l => batchPlantIds.TryGetValue(l.BatchId, out var pid) && plants.TryGetValue(pid, out var plant) ? FormatPlantName(plant) : null)
                .OfType<string>()
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();
            var when = consignment.SentOn == today ? "goToday" : consignment.SentOn == today.AddDays(-1) ? "wentYesterday" : "wentOn";
            var which = plantNames.Count switch { 0 => "unnamed", 1 => "oneKind", _ => "severalKinds" };
            var sentence = ServerText.SayCount(
                $"standing.consignment.{when}.{which}",
                totalQty,
                ("plant", plantNames.FirstOrDefault()),
                ("more", plantNames.Count - 1),
                ("recipient", consignment.SentTo),
                ("day", ShortDay(consignment.SentOn)));

            items.Add(new WhereWeStandItem(
                $"consignment-{consignment.Id}", "ConsignmentPassport", sentence, LawBasis,
                ServerText.Say("standing.consignment.why"),
                PassportRuleUrl, "consignments", consignment.Id.ToString(),
                consignment.SentOn < today ? ServerText.Say("standing.consignment.seeWhatToDo") : ServerText.Say("standing.consignment.open")));
        }
    }

    private static async Task AddMissingReceivedPassportItemsAsync(
        List<WhereWeStandItem> items,
        HortiplannerDbContext db,
        List<ContainerStock> activeNurseryStock,
        List<Batch> nurseryBatches,
        Dictionary<Guid, Data.Plant> plants,
        List<SeedStockReads.SeedStockResponse> shapedSeedStock,
        CancellationToken cancellationToken)
    {
        var boughtIn = nurseryBatches.Where(b => b.Source == BatchSource.BoughtIn && string.IsNullOrWhiteSpace(b.PhytosanitaryCertificateNumber)).ToList();
        var boughtIds = boughtIn.Select(b => b.Id).ToArray();
        HashSet<Guid> withPassport = boughtIds.Length == 0
            ? []
            : (await db.Set<ReceivedPassport>().AsNoTracking()
                .Where(p => p.BatchId != null && boughtIds.Contains(p.BatchId.Value) && p.Status != ReceivedPassportStatus.NoLongerValid)
                .Select(p => p.BatchId!.Value)
                .Distinct()
                .ToListAsync(cancellationToken)).ToHashSet();
        var supplierIds = boughtIn.Select(b => b.SupplierId).OfType<Guid>().Distinct().ToArray();
        Dictionary<Guid, string> suppliers = supplierIds.Length == 0
            ? []
            : await db.Suppliers.AsNoTracking().Where(s => supplierIds.Contains(s.Id)).ToDictionaryAsync(s => s.Id, s => s.Name, cancellationToken);
        var qtyByBatch = activeNurseryStock.GroupBy(row => row.BatchId).ToDictionary(g => g.Key, g => g.Sum(r => r.Quantity));

        foreach (var batch in boughtIn.Where(b => !withPassport.Contains(b.Id)))
        {
            var plantName = plants.TryGetValue(batch.PlantId, out var p) ? FormatPlantName(p) : batch.TraceabilityCode;
            var qty = qtyByBatch.GetValueOrDefault(batch.Id);
            var plantsText = qty > 0 ? $"{qty} {plantName}" : plantName;
            var came = batch.SupplierId is { } sid && suppliers.TryGetValue(sid, out var supplier)
                ? ServerText.Say("standing.received.plantsFrom", ("plants", plantsText), ("supplier", supplier))
                : ServerText.Say("standing.received.plants", ("plants", plantsText));
            items.Add(new WhereWeStandItem(
                $"received-batch-{batch.Id}",
                "ReceivedPassport",
                Sentences(came, AskedSupplier(batch.SupplierPassportAskedOn)),
                LawBasis,
                ServerText.Say("standing.received.plantsWhy"),
                TraceRuleUrl,
                "resolve",
                "SeedPassportMissing",
                batch.SupplierPassportAskedOn is null ? ServerText.Say("standing.received.recordOrAsk") : ServerText.Say("standing.received.recordOrAskAgain")));
        }

        AddMissingSeedPassportItems(items, shapedSeedStock, MissingSeedPassports.StillGrowing(nurseryBatches));
    }

    private static void AddMissingSeedPassportItems(
        List<WhereWeStandItem> items, List<SeedStockReads.SeedStockResponse> shapedSeedStock, HashSet<Guid> stillGrowing)
    {
        var missingSeeds = shapedSeedStock
            .Where(s => MissingSeedPassports.Applies(s, stillGrowing))
            .OrderBy(s => s.PlantName ?? s.Description, StringComparer.OrdinalIgnoreCase)
            .ToList();
        foreach (var seed in missingSeeds)
        {
            var seedName = seed.PlantName ?? seed.Description;
            var came = string.IsNullOrWhiteSpace(seed.SupplierName)
                ? ServerText.Say("standing.received.seed", ("plant", seedName))
                : ServerText.Say("standing.received.seedFrom", ("plant", seedName), ("supplier", seed.SupplierName));
            items.Add(new WhereWeStandItem(
                $"received-seed-{seed.Id}",
                "ReceivedPassport",
                Sentences(came, AskedSupplier(seed.SupplierPassportAskedOn)),
                LawBasis,
                ServerText.Say("standing.received.seedWhy"),
                TraceRuleUrl,
                "seed-stock",
                seed.Id.ToString(),
                ServerText.Say("standing.received.openPacket")));
        }
    }

    private static void AddPlantRuleItems(
        List<WhereWeStandItem> items,
        List<Batch> nurseryBatches,
        Dictionary<Guid, Data.Plant> plants)
    {
        var growingPlantIds = nurseryBatches.Select(b => b.PlantId).Distinct().ToHashSet();
        var missingBotanical = growingPlantIds
            .Where(id => plants.TryGetValue(id, out var p) && !PassportParts.Botanical(p.BotanicalName))
            .Select(id => plants[id])
            .OrderBy(FormatPlantName, StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (missingBotanical.Count > 0)
        {
            items.Add(new WhereWeStandItem(
                "botanical-names",
                "BotanicalNames",
                ServerText.SayCount("standing.botanical.needed", missingBotanical.Count, ("names", FirstNames(missingBotanical))),
                LawBasis,
                ServerText.Say("standing.botanical.why"),
                IssuingGuideUrl,
                "resolve",
                "PlantBotanicalMissing",
                ServerText.Say("standing.botanical.add")));
        }

        var uncheckedXylella = growingPlantIds
            .Where(id => plants.TryGetValue(id, out var p) && p.ArchivedAt is null && p.XylellaHost is null)
            .Select(id => plants[id])
            .OrderBy(FormatPlantName, StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (uncheckedXylella.Count > 0)
        {
            items.Add(new WhereWeStandItem(
                "xylella-growing",
                "Xylella",
                ServerText.SayCount("standing.xylella.unmarked", uncheckedXylella.Count, ("names", FirstNames(uncheckedXylella))),
                LawBasis,
                ServerText.Say("standing.xylella.why"),
                IssuingGuideUrl,
                "resolve",
                "PlantXylellaUnchecked",
                ServerText.Say("standing.xylella.mark")));
        }
    }

    private static async Task AddLegalProvenanceItemsAsync(
        List<WhereWeStandItem> items,
        HortiplannerDbContext db,
        List<Batch> nurseryBatches,
        Dictionary<Guid, Data.Plant> plants,
        List<SeedStockReads.SeedStockResponse> shapedSeedStock,
        CancellationToken cancellationToken)
    {
        if (nurseryBatches.Count == 0)
        {
            return;
        }

        var stockById = shapedSeedStock.ToDictionary(s => s.Id);
        var (answeredBatches, answeredStocks, _) = await LifecycleEndpoints.LoadProvenanceSetsAsync(
            stockById.Keys.ToArray(), nurseryBatches.Select(b => b.Id).ToArray(), db, cancellationToken);

        var legalGaps = new List<(Batch Batch, string Missing)>();
        foreach (var batch in nurseryBatches)
        {
            var stock = batch.SeedStockId is { } sid ? stockById.GetValueOrDefault(sid) : null;
            var ownOrLeftover = batch.Source == BatchSource.SeedLot
                && (stock?.OwnSavedSeed == true || (stock is not null && answeredStocks.Contains(stock.Id)) || answeredBatches.Contains(batch.Id));
            var missingSupplier = batch.Source is BatchSource.SeedLot or BatchSource.BoughtIn && !ownOrLeftover && (stock?.SupplierId ?? batch.SupplierId) is null;
            var missingOrigin = string.IsNullOrWhiteSpace(batch.OriginCountry) || !PassportParts.Country(batch.OriginCountry);
            if (!missingSupplier && !missingOrigin)
            {
                continue;
            }

            var detail = (missingSupplier, missingOrigin) switch
            {
                (true, true) => "supplierAndOrigin",
                (true, false) => "supplier",
                _ => "origin",
            };
            legalGaps.Add((batch, detail));
        }

        if (legalGaps.Count == 0)
        {
            return;
        }

        var first = legalGaps[0];
        var firstName = plants.TryGetValue(first.Batch.PlantId, out var p) ? FormatPlantName(p) : first.Batch.TraceabilityCode;
        var sentence = legalGaps.Count == 1
            ? ServerText.Say($"standing.provenance.missing.{first.Missing}", ("plant", firstName), ("batch", first.Batch.TraceabilityCode))
            : ServerText.SayCount("standing.provenance.missingSeveral", legalGaps.Count, ("plant", firstName), ("batch", first.Batch.TraceabilityCode));
        items.Add(new WhereWeStandItem(
            "legal-provenance", "Provenance", sentence, LawBasis,
            ServerText.Say("standing.provenance.why"),
            TraceRuleUrl, "resolve", "BatchProvenanceGap", ServerText.Say("standing.provenance.add")));
    }

    private static async Task<List<ComingUpItem>> BuildComingUpAsync(
        HortiplannerDbContext db,
        NurserySettings settings,
        DateOnly today,
        bool authorised,
        IReadOnlyList<ComplianceDeclarations.ComplianceDeclarationItem> declarations,
        CancellationToken cancellationToken)
    {
        var upcoming = new List<ComingUpItem>();
        var aphaDate = new DateOnly(today.Year, 4, 30);
        var regDecl = declarations.FirstOrDefault(d => string.Equals(d.Key, "registrationUpdated", StringComparison.Ordinal));
        if (aphaDate < today || (regDecl?.ConfirmedOn is { } conf && conf.Year == today.Year))
        {
            aphaDate = new DateOnly(today.Year + 1, 4, 30);
        }

        if (PassportEndpoints.PartB(settings.RegistrationNumber) is not null || settings.SellsTradeOrDistance != false)
        {
            upcoming.Add(new ComingUpItem(
                aphaDate, ServerText.Say("standing.comingUp.checkRegistration"), LawBasis,
                ServerText.Say("standing.comingUp.checkRegistrationDetail"), "nursery"));
        }

        if (settings.AuthorisationRenewsOn is { } renewsOn && renewsOn >= today)
        {
            upcoming.Add(new ComingUpItem(
                renewsOn, ServerText.Say("standing.comingUp.renew"), LawBasis,
                ServerText.Say("standing.comingUp.renewDetail"), "nursery"));
        }
        else if (settings.AuthorisationRenewsOn is null && authorised)
        {
            upcoming.Add(new ComingUpItem(
                today, ServerText.Say("standing.comingUp.recordRenewal"), GoodPracticeBasis,
                ServerText.Say("standing.comingUp.recordRenewalDetail"), "nursery"));
        }

        if (!settings.FeaturesOff.Contains(NurseryFeature.Jobs))
        {
            var ownerJobs = await db.Jobs.AsNoTracking()
                .Where(job => job.ArchivedAt == null && job.OwnerOnly)
                .OrderBy(job => job.NextDue).ThenBy(job => job.Title).Take(5)
                .ToListAsync(cancellationToken);
            upcoming.AddRange(ownerJobs
                .Where(job => !upcoming.Any(existing =>
                    existing.Date == job.NextDue
                    && string.Equals(existing.Title.Trim(), job.Title.Trim(), StringComparison.OrdinalIgnoreCase)))
                .Select(job =>
                    new ComingUpItem(job.NextDue, job.Title, GoodPracticeBasis, job.Notes ?? ServerText.Say("standing.comingUp.ownerJob"), "jobs")));
        }

        return upcoming.OrderBy(item => item.Date).ThenBy(item => item.Title, StringComparer.OrdinalIgnoreCase).ToList();
    }

    private static async Task<List<WhereWeStandItem>> BuildGoodPracticeAsync(
        HortiplannerDbContext db,
        EventStore store,
        DateTimeOffset now,
        NurserySettings settings,
        List<ContainerStock> activeNurseryStock,
        List<PlantHealth.Hold> holds,
        List<Batch> nurseryBatches,
        List<Batch> allActiveBatches,
        Dictionary<Guid, Data.Plant> plants,
        List<SeedStockReads.SeedStockResponse> shapedSeedStock,
        CancellationToken cancellationToken)
    {
        var items = new List<WhereWeStandItem>();
        if (PassportEndpoints.PartB(settings.RegistrationNumber) is null && settings.SellsTradeOrDistance == false)
        {
            items.Add(new WhereWeStandItem(
                "reg-exempt-home-gardeners",
                "RegistrationExemption",
                ServerText.Say("standing.exempt.sentence"),
                GoodPracticeBasis,
                ServerText.Say("standing.exempt.why"),
                RegistrationRuleUrl,
                "nursery",
                null,
                ServerText.Say("standing.registration.update")));
        }

        var due = await PlantHealth.DueAsync(db, store, now, activeNurseryStock, holds, cancellationToken);
        if (due.Count > 0)
        {
            var places = PlantHealth.PlacesInWords(due.Select(t => t.Place ?? t.Code));
            items.Add(new WhereWeStandItem(
                "routine-crop-checks",
                "CropCheck",
                ServerText.SayCount("standing.checks.due", due.Count, ("days", PlantHealth.ReminderDays), ("places", places)),
                GoodPracticeBasis,
                ServerText.Say("standing.checks.why"),
                null,
                "health-check",
                null,
                ServerText.Say("standing.checks.action")));
        }

        if (!settings.FeaturesOff.Contains(NurseryFeature.Purchases))
        {
            var missingReceipts = await db.Purchases.AsNoTracking()
                .Where(purchase => purchase.VoidedAt == null
                    && !db.PurchaseReceipts.Any(receipt => receipt.PurchaseId == purchase.Id && receipt.RemovedAt == null))
                .CountAsync(cancellationToken);
            if (missingReceipts > 0)
            {
                items.Add(new WhereWeStandItem(
                    "purchase-receipts",
                    "PurchaseReceipts",
                    ServerText.SayCount("standing.receipts.missing", missingReceipts),
                    GoodPracticeBasis,
                    ServerText.Say("standing.receipts.why"),
                    null,
                    "purchases",
                    null,
                    ServerText.Say("standing.receipts.open")));
            }
        }

        AddSeedAndCatalogueGoodPractice(items, nurseryBatches, allActiveBatches, plants, shapedSeedStock);
        return items;
    }

    private static void AddSeedAndCatalogueGoodPractice(
        List<WhereWeStandItem> items,
        List<Batch> nurseryBatches,
        List<Batch> allActiveBatches,
        Dictionary<Guid, Data.Plant> plants,
        List<SeedStockReads.SeedStockResponse> shapedSeedStock)
    {
        var uncertainSeeds = shapedSeedStock.Count(s =>
            s.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown
            && s.RemainingUncertain);
        if (uncertainSeeds > 0)
        {
            items.Add(new WhereWeStandItem(
                "seed-balances",
                "SeedBalances",
                ServerText.SayCount("standing.seedBalances.unconfirmed", uncertainSeeds),
                SuggestionBasis,
                ServerText.Say("standing.seedBalances.why"),
                null,
                "resolve",
                "SeedBalanceUncertain",
                ServerText.Say("standing.seedBalances.check")));
        }

        var growingIds = nurseryBatches.Select(b => b.PlantId).ToHashSet();
        var personalOnlyIds = allActiveBatches.Where(b => b.Purpose == BatchPurpose.PersonalUse && !growingIds.Contains(b.PlantId)).Select(b => b.PlantId).ToHashSet();
        var catalogueXylella = plants.Values.Count(p => p.ArchivedAt is null && p.XylellaHost is null && !growingIds.Contains(p.Id) && !personalOnlyIds.Contains(p.Id));
        if (catalogueXylella > 0)
        {
            items.Add(new WhereWeStandItem(
                "catalogue-xylella",
                "CatalogueXylella",
                ServerText.SayCount("standing.catalogueXylella.unmarked", catalogueXylella),
                SuggestionBasis,
                ServerText.Say("standing.catalogueXylella.why"),
                null,
                "resolve",
                "PlantXylellaUnchecked",
                ServerText.Say("standing.catalogueXylella.mark")));
        }
    }

    private static async Task<List<PastGapItem>> LoadPastGapsAsync(HortiplannerDbContext db, DateOnly today, CancellationToken cancellationToken)
    {
        var rows = await db.Consignments.AsNoTracking()
            .Where(c => c.NotSentAt == null && c.SentOn < today && c.LatePassportActionDate != null)
            .OrderByDescending(c => c.SentOn)
            .ThenByDescending(c => c.Number)
            .Select(c => new
            {
                c.Id,
                c.Number,
                c.SentTo,
                c.SentOn,
                ActionDate = c.LatePassportActionDate!.Value,
                ActionNote = c.LatePassportActionNote ?? string.Empty,
                RecordedBy = c.LatePassportRecordedBy != null
                    ? db.Users.Where(u => u.Id == c.LatePassportRecordedBy).Select(u => u.UserName).FirstOrDefault()
                    : null,
            })
            .ToListAsync(cancellationToken);

        return rows.ConvertAll(r => new PastGapItem(r.Id, r.Number, r.SentTo, r.SentOn, r.ActionDate, r.ActionNote, r.RecordedBy));
    }

    internal sealed record UpdateDeclarationRequest(string Key, string? Note);

    internal sealed record WhereWeStandItem(
        string Id,
        string Kind,
        string Sentence,
        string Basis,
        string Why,
        string? RuleUrl,
        string Target,
        string? TargetId,
        string ActionLabel);

    internal sealed record ComingUpItem(DateOnly Date, string Title, string Basis, string Detail, string Target);

    internal sealed record PastGapItem(
        Guid ConsignmentId,
        int Number,
        string SentTo,
        DateOnly SentOn,
        DateOnly ActionDate,
        string ActionNote,
        string? RecordedBy);

    internal sealed record ActiveHoldSummary(
        Guid ContainerId,
        string LabelCode,
        string? Place,
        DateTimeOffset StartedAt,
        string? Findings,
        int RelatedTrayCount,
        DateOnly? AphaReportedOn);

    internal sealed record WhereWeStandReport(
        DateTimeOffset CheckedAt,
        string? NurseryName,
        string? RegistrationNumber,
        string? PassportAuthorisationStatus,
        DateOnly? AuthorisationRenewsOn,
        IReadOnlyList<WhereWeStandItem> NeedsDoingToday,
        IReadOnlyList<ComingUpItem> ComingUp,
        IReadOnlyList<WhereWeStandItem> GoodPractice,
        IReadOnlyList<ComplianceDeclarations.ComplianceDeclarationItem> Declarations,
        IReadOnlyList<PastGapItem> PastGaps,
        IReadOnlyList<ActiveHoldSummary> ActiveHolds);

    internal sealed record StaffDuePlace(string Name, int TrayCount);

    internal sealed record StaffHoldTray(Guid ContainerId, string LabelCode, string? Place);

    internal sealed record StaffHomeHealth(
        int DuePlacesCount,
        int DueTraysCount,
        IReadOnlyList<StaffDuePlace> DuePlaces,
        IReadOnlyList<StaffHoldTray> ActiveHolds);
}
