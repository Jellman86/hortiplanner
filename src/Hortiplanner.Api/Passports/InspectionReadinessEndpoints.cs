using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// Live APHA plant health inspection readiness report compiled from existing nursery settings,
/// examinations, holds, catalogue plants, seed stock, growing batches and purchase receipts.
/// </summary>
internal static class InspectionReadinessEndpoints
{
    private const int MaxItemsPerCheck = 50;
    private const int RenewalWarningDays = 42;

    public static void MapInspectionReadinessEndpoints(this IEndpointRouteBuilder app) =>
        app.MapGet("/api/inspection-readiness", GetAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<InspectionReadinessReport>();

    private static Task<InspectionReadinessReport> GetAsync(
        HttpContext http,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken) =>
        BuildReportAsync(db, store, clock, cancellationToken, AppLanguage.Resolve(http));

    internal static async Task<InspectionReadinessReport> BuildReportAsync(
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken,
        string lang = AppLanguage.English)
    {
        var now = clock.GetUtcNow();
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var liveStock = await store.GetStockAsync(cancellationToken);
        var activeBatchIds = liveStock.Select(row => row.BatchId).Distinct().ToArray();

        var plants = await db.Plants.AsNoTracking().ToDictionaryAsync(plant => plant.Id, cancellationToken);
        var activeBatches = activeBatchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(batch => activeBatchIds.Contains(batch.Id))
                .OrderBy(batch => batch.TraceabilityCode)
                .ToListAsync(cancellationToken);

        var allSeedStock = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        var shapedSeedStock = await SeedStockReads.ShapeAsync(allSeedStock, db, showCosts: false, cancellationToken);

        var checks = await BuildChecksAsync(db, store, now, today, settings, liveStock, activeBatches, plants, shapedSeedStock, lang, cancellationToken);
        return AssembleReport(now, settings, checks);
    }

    private const string LawBasis = "Law";
    private const string GoodPracticeBasis = "GoodPractice";
    private const string PassportRuleUrl = "https://www.legislation.gov.uk/eur/2016/2031/article/88";
    private const string HoldRuleUrl = "https://www.legislation.gov.uk/eur/2016/2031/article/14";
    private const string TraceRuleUrl = "https://www.legislation.gov.uk/eur/2016/2031/article/69";
    private const string IssuingGuideUrl = "https://www.gov.uk/guidance/issuing-plant-passports-to-trade-plants-in-great-britain";

    private static async Task<List<InspectionCheck>> BuildChecksAsync(
        HortiplannerDbContext db,
        EventStore store,
        DateTimeOffset now,
        DateOnly today,
        NurserySettings settings,
        List<ContainerStock> liveStock,
        List<Batch> activeBatches,
        Dictionary<Guid, Data.Plant> plants,
        List<SeedStockReads.SeedStockResponse> shapedSeedStock,
        string lang,
        CancellationToken cancellationToken)
    {
        var passportsOn = !settings.FeaturesOff.Contains(NurseryFeature.Passports);
        var purchasesOn = !settings.FeaturesOff.Contains(NurseryFeature.Purchases);
        var nurseryBatches = activeBatches.Where(batch => batch.Purpose != BatchPurpose.PersonalUse).ToList();
        var nurseryIds = nurseryBatches.Select(b => b.Id).ToHashSet();
        var activeGrowingPlantIds = nurseryBatches.Select(batch => batch.PlantId).ToHashSet();
        var personalOnlyPlantIds = activeBatches
            .Where(batch => batch.Purpose == BatchPurpose.PersonalUse && !activeGrowingPlantIds.Contains(batch.PlantId))
            .Select(batch => batch.PlantId)
            .ToHashSet();
        var seedStockById = shapedSeedStock.ToDictionary(item => item.Id);

        var checks = new List<InspectionCheck>();
        if (passportsOn)
        {
            var authorised = await PassportEndpoints.IsAuthorisedToIssueAsync(settings, db, cancellationToken);
            checks.Add(BuildOperatorRegistrationCheck(settings, today, authorised, lang));
            var active = liveStock.Where(r => nurseryIds.Contains(r.BatchId)).ToList();
            var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
            checks.Add(await BuildConsignmentPassportsCheckAsync(db, today, lang, cancellationToken));
            checks.Add(await BuildPlantHealthHoldsCheckAsync(db, holds, active, lang, cancellationToken));
            checks.Add(await BuildHealthExaminationsCheckAsync(db, store, now, active, holds, lang, cancellationToken));
            checks.Add(BuildXylellaCheck(plants.Values, activeGrowingPlantIds, personalOnlyPlantIds, lang));
            checks.Add(BuildBotanicalNamesCheck(nurseryBatches, plants, lang));
            checks.Add(await BuildReceivedPassportsCheckAsync(db, shapedSeedStock, nurseryBatches, plants, lang, cancellationToken));
        }

        var provenance = await BuildBatchProvenanceCheckAsync(db, nurseryBatches, plants, seedStockById, lang, cancellationToken);
        checks.Add(passportsOn ? provenance : WithoutUkRules(provenance, lang));
        if (purchasesOn)
        {
            checks.Add(await BuildPurchaseReceiptsCheckAsync(db, lang, cancellationToken));
        }

        checks.Add(BuildSeedBalancesCheck(shapedSeedStock, lang));
        return checks;
    }

    /// <summary>With plant passports off, knowing where plants came from is still useful, but not because of UK rules.</summary>
    private static InspectionCheck WithoutUkRules(InspectionCheck check, string lang) => check with
    {
        Status = string.Equals(check.Status, "Fail", StringComparison.Ordinal) ? "Warn" : check.Status,
        Priority = "Recommended",
        Basis = GoodPracticeBasis,
        Why = ServerText.Get(lang, "alerts.batchProvenanceGap.whyPlain"),
        SourceUrl = null,
    };

    private static InspectionReadinessReport AssembleReport(
        DateTimeOffset now,
        NurserySettings settings,
        List<InspectionCheck> checks)
    {
        var readyCount = checks.Count(check => string.Equals(check.Status, "Pass", StringComparison.Ordinal));
        var attentionCount = checks.Count(check => string.Equals(check.Status, "Warn", StringComparison.Ordinal));
        var actionNeededCount = checks.Count(check => string.Equals(check.Status, "Fail", StringComparison.Ordinal));
        var overallStatus = actionNeededCount > 0
            ? "ActionNeeded"
            : attentionCount > 0
                ? "NeedsAttention"
                : "Ready";

        var passportsOn = !settings.FeaturesOff.Contains(NurseryFeature.Passports);
        return new InspectionReadinessReport(
            overallStatus,
            readyCount,
            attentionCount,
            actionNeededCount,
            now,
            settings.NurseryName,
            passportsOn ? settings.RegistrationNumber : null,
            passportsOn ? settings.AuthorisationRenewsOn : null,
            checks,
            passportsOn);
    }

    private static InspectionCheck BuildOperatorRegistrationCheck(NurserySettings settings, DateOnly today, bool authorised, string lang)
    {
        var partB = PassportEndpoints.PartB(settings.RegistrationNumber);
        var (items, hasFailure, hasWarning) = EvaluateRegistration(settings, partB, today, authorised, lang);
        var title = ServerText.Get(lang, "readiness.operator.title");

        if (hasFailure)
        {
            var summary = partB is null && settings.AuthorisationRenewsOn is null
                ? ServerText.Get(lang, "readiness.operator.failBoth")
                : partB is null
                    ? ServerText.Get(lang, "readiness.operator.failReg")
                    : !authorised
                        ? ServerText.Get(lang, "readiness.operator.failUnconfirmed")
                        : ServerText.Format(lang, "readiness.operator.failExpired", ("day", Day(settings.AuthorisationRenewsOn!.Value, lang)));
            return new InspectionCheck("operator-registration", title, "Fail", "Required", summary, items.Count, "nursery", items,
                LawBasis, ServerText.Get(lang, "readiness.operator.why"), IssuingGuideUrl);
        }

        if (hasWarning)
        {
            var summary = settings.AuthorisationRenewsOn is { } soon
                ? ServerText.Format(lang, "readiness.operator.warnDue", ("partB", partB), ("day", Day(soon, lang)))
                : ServerText.Format(lang, "readiness.operator.warnMissingDate", ("partB", partB));
            return new InspectionCheck("operator-registration", title, "Warn", "Required", summary, items.Count, "nursery", items,
                LawBasis, ServerText.Get(lang, "readiness.operator.renewalWhy"), IssuingGuideUrl);
        }

        return new InspectionCheck(
            "operator-registration",
            title,
            "Pass",
            "Required",
            ServerText.Format(lang, "readiness.operator.pass", ("partB", partB), ("day", Day(settings.AuthorisationRenewsOn!.Value, lang))),
            0,
            "nursery",
            [],
            LawBasis,
            ServerText.Get(lang, "readiness.operator.why"),
            IssuingGuideUrl);
    }

    private static (List<InspectionCheckItem> Items, bool HasFailure, bool HasWarning) EvaluateRegistration(
        NurserySettings settings,
        string? partB,
        DateOnly today,
        bool authorised,
        string lang)
    {
        var items = new List<InspectionCheckItem>();
        var hasFailure = false;
        var hasWarning = false;

        if (partB is null)
        {
            hasFailure = true;
            items.Add(new InspectionCheckItem(
                ServerText.Get(lang, "readiness.operator.itemRegMissingLabel"),
                ServerText.Get(lang, "readiness.operator.itemRegMissingDetail"),
                null));
        }
        else if (!authorised)
        {
            hasFailure = true;
            items.Add(new InspectionCheckItem(
                ServerText.Get(lang, "readiness.operator.itemUnconfirmedLabel"),
                ServerText.Get(lang, "readiness.operator.itemUnconfirmedDetail"),
                null));
        }

        if (settings.AuthorisationRenewsOn is not { } renewsOn)
        {
            hasWarning = true;
            items.Add(new InspectionCheckItem(
                ServerText.Get(lang, "readiness.operator.itemDateMissingLabel"),
                ServerText.Get(lang, "readiness.operator.itemDateMissingDetail"),
                null));
        }
        else if (renewsOn < today)
        {
            hasFailure = true;
            items.Add(new InspectionCheckItem(
                ServerText.Get(lang, "readiness.operator.itemOverdueLabel"),
                ServerText.Format(lang, "readiness.operator.itemOverdueDetail", ("day", Day(renewsOn, lang))),
                null));
        }
        else if (renewsOn <= today.AddDays(RenewalWarningDays))
        {
            hasWarning = true;
            var days = renewsOn.DayNumber - today.DayNumber;
            items.Add(new InspectionCheckItem(
                ServerText.Get(lang, "readiness.operator.itemDueSoonLabel"),
                days == 0
                    ? ServerText.Get(lang, "readiness.operator.itemDueTodayDetail")
                    : ServerText.Plural(lang, "readiness.operator.itemDueDaysDetail", days, ("day", Day(renewsOn, lang))),
                null));
        }

        return (items, hasFailure, hasWarning);
    }

    private static async Task<InspectionCheck> BuildConsignmentPassportsCheckAsync(
        HortiplannerDbContext db, DateOnly today, string lang, CancellationToken cancellationToken)
    {
        var missing = await db.Consignments.AsNoTracking()
            .Where(consignment => consignment.NotSentAt == null
                && consignment.SentOn <= today
                && (consignment.SentOn >= today || consignment.LatePassportActionDate == null)
                && (consignment.Kind == ConsignmentKind.TradeSale
                    || consignment.Kind == ConsignmentKind.DistanceSale
                    || (consignment.Kind == ConsignmentKind.OwnSite && consignment.OverTenMiles))
                && consignment.Packages.Any(package => !db.IssuedPassports.Any(passport => passport.PackageId == package.Id && passport.VoidedAt == null)))
            .OrderBy(consignment => consignment.SentOn)
            .ThenBy(consignment => consignment.Number)
            .Select(consignment => new { consignment.Number, consignment.SentTo, consignment.SentOn })
            .ToListAsync(cancellationToken);

        var why = ServerText.Get(lang, "readiness.consignments.why");
        if (missing.Count == 0)
        {
            return new InspectionCheck("consignment-passports", ServerText.Get(lang, "readiness.consignments.title"), "Pass", "Required",
                ServerText.Get(lang, "readiness.consignments.passSummary"),
                0, "consignments", [], LawBasis, why, PassportRuleUrl);
        }

        var items = missing.Take(MaxItemsPerCheck).Select(item => new InspectionCheckItem(
            ServerText.Format(lang, "readiness.consignments.itemLabel", ("number", item.Number), ("recipient", item.SentTo)),
            item.SentOn < today
                ? ServerText.Format(lang, "readiness.consignments.itemWent", ("day", Day(item.SentOn, lang)))
                : ServerText.Get(lang, "readiness.consignments.itemToday"),
            ServerText.Format(lang, "readiness.consignments.itemReference", ("number", item.Number)))).ToList();

        return new InspectionCheck("consignment-passports", ServerText.Get(lang, "readiness.consignments.title"), "Fail", "Required",
            ServerText.Plural(lang, "readiness.consignments.failSummary", missing.Count),
            missing.Count, "consignments", items, LawBasis, why, PassportRuleUrl);
    }

    private static async Task<InspectionCheck> BuildPlantHealthHoldsCheckAsync(
        HortiplannerDbContext db,
        List<PlantHealth.Hold> holds,
        List<ContainerStock> active,
        string lang,
        CancellationToken cancellationToken)
    {
        var why = ServerText.Get(lang, "readiness.holds.why");
        var heldIds = await PlantHealth.HeldContainerIdsAsync(holds, active, db, cancellationToken);
        if (heldIds.Count == 0)
        {
            return new InspectionCheck("plant-health-holds", ServerText.Get(lang, "readiness.holds.title"), "Pass", "Required",
                ServerText.Get(lang, "readiness.holds.passSummary"), 0, "register", [], LawBasis, why, HoldRuleUrl);
        }

        var containerIds = heldIds.ToArray();
        var trayCodes = await db.Containers.AsNoTracking()
            .Where(container => containerIds.Contains(container.Id))
            .ToDictionaryAsync(container => container.Id, container => container.LabelCode, cancellationToken);

        var holdItems = containerIds
            .Select(id => trayCodes.GetValueOrDefault(id, id.ToString()))
            .OrderBy(code => code, StringComparer.Ordinal)
            .Take(MaxItemsPerCheck)
            .Select(code => new InspectionCheckItem(
                ServerText.Format(lang, "readiness.health.heldItemLabel", ("code", code)),
                ServerText.Get(lang, "readiness.health.heldItemDetail"),
                code))
            .ToList();

        return new InspectionCheck(
            "plant-health-holds",
            ServerText.Get(lang, "readiness.holds.title"),
            "Fail",
            "Required",
            ServerText.Plural(lang, "readiness.health.heldSummary", containerIds.Length),
            containerIds.Length,
            "register",
            holdItems,
            LawBasis,
            why,
            HoldRuleUrl);
    }

    private static async Task<InspectionCheck> BuildHealthExaminationsCheckAsync(
        HortiplannerDbContext db, EventStore store, DateTimeOffset now, List<ContainerStock> active, List<PlantHealth.Hold> holds, string lang, CancellationToken cancellationToken)
    {
        var why = ServerText.Get(lang, "readiness.health.why");
        var due = await PlantHealth.DueAsync(db, store, now, active, holds, cancellationToken);
        var title = ServerText.Get(lang, "readiness.health.title");
        if (due.Count == 0)
        {
            return new InspectionCheck("health-examinations", title, "Pass", "Recommended",
                ServerText.Get(lang, active.Count == 0 ? "readiness.health.passEmpty" : "readiness.health.passAll"),
                0, "register", [], GoodPracticeBasis, why);
        }

        var items = due.Take(MaxItemsPerCheck).Select(t => new InspectionCheckItem(
            t.Place ?? ServerText.Get(lang, "common.noPlaceRecorded"),
            ServerText.Format(lang, "readiness.health.dueDetail", ("days", PlantHealth.ReminderDays)),
            t.Code)).ToList();
        return new InspectionCheck("health-examinations", title, "Warn", "Recommended",
            ServerText.Plural(lang, "readiness.health.dueSummary", due.Count), due.Count, "register", items, GoodPracticeBasis, why);
    }

    private static InspectionCheck BuildXylellaCheck(
        IEnumerable<Data.Plant> plants,
        HashSet<Guid> activeGrowingPlantIds,
        HashSet<Guid> personalOnlyPlantIds,
        string lang)
    {
        var activeCatalogue = plants.Where(plant => plant.ArchivedAt is null && !personalOnlyPlantIds.Contains(plant.Id)).ToList();
        var uncheckedPlants = activeCatalogue
            .Where(plant => plant.XylellaHost is null)
            .OrderByDescending(plant => activeGrowingPlantIds.Contains(plant.Id))
            .ThenBy(FormatPlantName, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var xylellaHostsInStock = activeCatalogue
            .Where(plant => plant.XylellaHost == true && activeGrowingPlantIds.Contains(plant.Id))
            .Select(FormatPlantName)
            .OrderBy(name => name, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var title = ServerText.Get(lang, "readiness.xylella.title");
        var hostNames = string.Join(", ", xylellaHostsInStock.Take(5));
        if (xylellaHostsInStock.Count > 5)
        {
            hostNames = ServerText.Format(lang, "readiness.xylella.andMore", ("names", hostNames));
        }

        var hostNote = xylellaHostsInStock.Count > 0
            ? ServerText.Plural(lang, "readiness.xylella.hostNote", xylellaHostsInStock.Count, ("names", hostNames))
            : string.Empty;

        if (uncheckedPlants.Count > 0)
        {
            var anyUncheckedGrowing = uncheckedPlants.Any(plant => activeGrowingPlantIds.Contains(plant.Id));
            var items = uncheckedPlants
                .Take(MaxItemsPerCheck)
                .Select(plant => new InspectionCheckItem(
                    FormatPlantName(plant),
                    ServerText.Get(lang, activeGrowingPlantIds.Contains(plant.Id) ? "readiness.xylella.itemGrowing" : "readiness.xylella.itemCatalogue"),
                    null))
                .ToList();

            var summary = ServerText.Plural(
                lang,
                anyUncheckedGrowing ? "readiness.xylella.summaryGrowing" : "readiness.xylella.summaryCatalogue",
                uncheckedPlants.Count,
                ("hostNote", hostNote));

            return new InspectionCheck("xylella-checks", title, anyUncheckedGrowing ? "Fail" : "Warn",
                anyUncheckedGrowing ? "Required" : "Recommended", summary, uncheckedPlants.Count, "plants", items,
                anyUncheckedGrowing ? LawBasis : GoodPracticeBasis,
                ServerText.Get(lang, "readiness.xylella.why"),
                IssuingGuideUrl);
        }

        var passItems = xylellaHostsInStock
            .Take(MaxItemsPerCheck)
            .Select(name => new InspectionCheckItem(name, ServerText.Get(lang, "readiness.xylella.passItemDetail"), null))
            .ToList();

        return new InspectionCheck("xylella-checks", title, "Pass", "Required", ServerText.Format(lang, "readiness.xylella.passSummary", ("hostNote", hostNote)), 0, "plants", passItems,
            LawBasis,
            ServerText.Get(lang, "readiness.xylella.why"),
            IssuingGuideUrl);
    }

    private static InspectionCheck BuildBotanicalNamesCheck(
        List<Batch> activeBatches,
        Dictionary<Guid, Data.Plant> plants,
        string lang)
    {
        var missing = new List<(Batch Batch, Data.Plant Plant)>();

        foreach (var batch in activeBatches)
        {
            if (plants.TryGetValue(batch.PlantId, out var plant) && !PassportParts.Botanical(plant.BotanicalName))
            {
                missing.Add((batch, plant));
            }
        }

        var title = ServerText.Get(lang, "readiness.botanical.title");

        if (missing.Count > 0)
        {
            var items = missing
                .Take(MaxItemsPerCheck)
                .Select(entry => new InspectionCheckItem(
                    FormatPlantName(entry.Plant),
                    string.IsNullOrWhiteSpace(entry.Plant.BotanicalName)
                        ? ServerText.Get(lang, "readiness.botanical.itemMissing")
                        : ServerText.Format(lang, "readiness.botanical.itemOneWord", ("name", entry.Plant.BotanicalName.Trim())),
                    entry.Batch.TraceabilityCode))
                .ToList();

            return new InspectionCheck(
                "botanical-names",
                title,
                "Fail",
                "Required",
                ServerText.Plural(lang, "readiness.botanical.failSummary", missing.Count),
                missing.Count,
                "plants",
                items,
                LawBasis,
                ServerText.Get(lang, "readiness.botanical.why"),
                IssuingGuideUrl);
        }

        return new InspectionCheck(
            "botanical-names",
            title,
            "Pass",
            "Required",
            ServerText.Get(lang, "readiness.botanical.passSummary"),
            0,
            "plants",
            [],
            LawBasis,
            ServerText.Get(lang, "readiness.botanical.why"),
            IssuingGuideUrl);
    }

    private static async Task<InspectionCheck> BuildReceivedPassportsCheckAsync(
        HortiplannerDbContext db,
        List<SeedStockReads.SeedStockResponse> shapedSeedStock,
        List<Batch> nurseryBatches,
        Dictionary<Guid, Data.Plant> plants,
        string lang,
        CancellationToken cancellationToken)
    {
        var active = shapedSeedStock
            .Where(item => !item.OwnSavedSeed
                && item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
            .ToList();

        var stillGrowing = MissingSeedPassports.StillGrowing(nurseryBatches);
        var missingRequired = shapedSeedStock
            .Where(item => MissingSeedPassports.Applies(item, stillGrowing))
            .OrderBy(item => item.PlantName ?? item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(item => item.SourceReference, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var (missingBoughtIn, boughtInSuppliers) = await LoadMissingBoughtInPassportsAsync(db, nurseryBatches, cancellationToken);

        var needsReview = active
            .Where(item => item.PassportRequirement == SeedPassportRequirement.NeedsReview
                && (item.PlantId is not null || item.BatchCount > 0))
            .OrderByDescending(item => SeedPassportRules.HasRegulatedHint(item.PlantName, item.Description))
            .ThenBy(item => item.PlantName ?? item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(item => item.SourceReference, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var title = ServerText.Get(lang, "readiness.passports.title");
        var missingTotal = missingRequired.Count + missingBoughtIn.Count;
        if (missingTotal > 0)
        {
            var items = missingBoughtIn.Select(batch => BuildMissingPassportBoughtInItem(batch, plants, boughtInSuppliers, lang))
                .Concat(missingRequired.Select(item => BuildMissingPassportSeedItem(item, lang)))
                .Concat(needsReview.Select(item => BuildNeedsReviewSeedItem(item, lang)))
                .Take(MaxItemsPerCheck)
                .ToList();

            var summary = FormatMissingPassportsSummary(missingBoughtIn.Count, missingRequired.Count, needsReview.Count, lang);
            return new InspectionCheck("received-passports", title, "Fail", "Required", summary,
                missingTotal + needsReview.Count, missingBoughtIn.Count > 0 && missingRequired.Count == 0 ? "lifecycles" : "seed-stock", items,
                LawBasis, ServerText.Get(lang, "readiness.passports.why"), TraceRuleUrl);
        }

        if (needsReview.Count > 0)
        {
            var allUnmatched = needsReview.All(item => item.PlantId is null);
            var summary = ServerText.Plural(
                lang,
                allUnmatched ? "readiness.passports.warnUnmatched" : "readiness.passports.warnReview",
                needsReview.Count);
            return new InspectionCheck("received-passports", title, "Warn", "Required", summary,
                needsReview.Count, "seed-stock", needsReview.Take(MaxItemsPerCheck).Select(item => BuildNeedsReviewSeedItem(item, lang)).ToList(),
                LawBasis, ServerText.Get(lang, "readiness.passports.reviewWhy"), TraceRuleUrl);
        }

        return new InspectionCheck("received-passports", title, "Pass", "Required", ServerText.Get(lang, "readiness.passports.passSummary"), 0, "seed-stock", [],
            LawBasis, ServerText.Get(lang, "readiness.passports.passWhy"), TraceRuleUrl);
    }

    private static string FormatMissingPassportsSummary(int missingBoughtIn, int missingRequired, int needsReview, string lang)
    {
        var reviewNote = needsReview > 0
            ? ServerText.Plural(lang, "readiness.passports.reviewNote", needsReview)
            : string.Empty;
        return (missingBoughtIn, missingRequired) switch
        {
            ( > 0, > 0) => ServerText.Format(lang, "readiness.passports.failBoth",
                ("boughtIn", ServerText.Plural(lang, "readiness.passports.boughtInCount", missingBoughtIn)),
                ("seed", ServerText.Plural(lang, "readiness.passports.regulatedSeedCount", missingRequired)),
                ("reviewNote", reviewNote)),
            ( > 0, 0) => ServerText.Plural(lang, "readiness.passports.failBoughtIn", missingBoughtIn, ("reviewNote", reviewNote)),
            _ => ServerText.Plural(lang, "readiness.passports.failSeed", missingRequired, ("reviewNote", reviewNote)),
        };
    }

    private static async Task<(List<Batch> Missing, Dictionary<Guid, string> Suppliers)> LoadMissingBoughtInPassportsAsync(
        HortiplannerDbContext db,
        List<Batch> nurseryBatches,
        CancellationToken cancellationToken)
    {
        var boughtIn = nurseryBatches.Where(batch => batch.Source == BatchSource.BoughtIn).ToList();
        var boughtInIds = boughtIn.Select(batch => batch.Id).ToArray();
        if (boughtInIds.Length == 0)
        {
            return ([], []);
        }

        var withPassport = (await db.Set<ReceivedPassport>().AsNoTracking()
            .Where(passport => passport.BatchId != null
                && boughtInIds.Contains(passport.BatchId.Value)
                && passport.Status != ReceivedPassportStatus.NoLongerValid)
            .Select(passport => passport.BatchId!.Value)
            .Distinct()
            .ToListAsync(cancellationToken)).ToHashSet();
        var missing = boughtIn
            .Where(batch => !withPassport.Contains(batch.Id) && string.IsNullOrWhiteSpace(batch.PhytosanitaryCertificateNumber))
            .OrderBy(batch => batch.TraceabilityCode, StringComparer.Ordinal)
            .ToList();
        var supplierIds = missing.Select(batch => batch.SupplierId).OfType<Guid>().Distinct().ToArray();
        var suppliers = supplierIds.Length == 0
            ? []
            : await db.Suppliers.AsNoTracking()
                .Where(supplier => supplierIds.Contains(supplier.Id))
                .ToDictionaryAsync(supplier => supplier.Id, supplier => supplier.Name, cancellationToken);
        return (missing, suppliers);
    }

    private static InspectionCheckItem BuildMissingPassportBoughtInItem(
        Batch batch,
        Dictionary<Guid, Data.Plant> plants,
        Dictionary<Guid, string> suppliers,
        string lang)
    {
        var plantName = plants.TryGetValue(batch.PlantId, out var plant) ? FormatPlantName(plant) : batch.TraceabilityCode;
        var supplierName = batch.SupplierId is { } sid ? suppliers.GetValueOrDefault(sid) : null;
        var needed = supplierName is not null
            ? ServerText.Format(lang, "readiness.passports.boughtInNeededFrom", ("supplier", supplierName))
            : ServerText.Get(lang, "readiness.passports.boughtInNeeded");
        return new(
            plantName,
            ServerText.Sentences(lang, needed, AskedSupplier(batch.SupplierPassportAskedOn, lang), ServerText.Get(lang, "readiness.passports.boughtInRecord")),
            batch.TraceabilityCode);
    }

    private static string? AskedSupplier(DateOnly? askedOn, string lang) =>
        askedOn is { } day ? ServerText.Format(lang, "readiness.passports.askedSupplier", ("day", Day(day, lang))) : null;

    private static InspectionCheckItem BuildMissingPassportSeedItem(SeedStockReads.SeedStockResponse item, string lang)
    {
        var detail = item.SupplierName is not null
            ? ServerText.Format(lang, "readiness.passports.seedItemWithSupplier", ("supplier", item.SupplierName))
            : ServerText.Get(lang, "readiness.passports.seedItemBare");
        return new(
            item.PlantName ?? item.Description,
            ServerText.Sentences(lang, detail, AskedSupplier(item.SupplierPassportAskedOn, lang)),
            item.SourceReference);
    }

    private static InspectionCheckItem BuildNeedsReviewSeedItem(SeedStockReads.SeedStockResponse item, string lang)
    {
        if (item.PlantId is null)
        {
            var regulatedHint = SeedPassportRules.HasRegulatedHint(item.PlantName, item.Description);
            var detail = ServerText.Get(lang, regulatedHint ? "readiness.passports.reviewRegulatedHint" : "readiness.passports.reviewUnmatched");
            return new InspectionCheckItem(item.PlantName ?? item.Description, detail, item.SourceReference);
        }

        var matchedDetail = ServerText.Get(lang, SeedPassportRules.IsReviewSpecies(item.BotanicalName) ? "readiness.passports.reviewBroadBean" : "readiness.passports.reviewBotanical");
        return new InspectionCheckItem(item.PlantName ?? item.Description, matchedDetail, item.SourceReference);
    }

    private static async Task<InspectionCheck> BuildBatchProvenanceCheckAsync(
        HortiplannerDbContext db,
        List<Batch> activeBatches,
        Dictionary<Guid, Data.Plant> plants,
        Dictionary<Guid, SeedStockReads.SeedStockResponse> seedStockById,
        string lang,
        CancellationToken cancellationToken)
    {
        var title = ServerText.Get(lang, "readiness.provenance.title");
        if (activeBatches.Count == 0)
        {
            return new InspectionCheck("batch-provenance", title, "Pass", "Required", ServerText.Get(lang, "readiness.provenance.passEmpty"), 0, "lifecycles", [],
                LawBasis, ServerText.Get(lang, "readiness.provenance.whyAndInvoices"), TraceRuleUrl);
        }

        var lookups = await LoadProvenanceLookupsAsync(db, activeBatches, seedStockById, cancellationToken);
        var gapItems = new List<InspectionCheckItem>();
        var totalGaps = 0;
        var hasLegalGap = false;

        foreach (var batch in activeBatches)
        {
            var stock = batch.SeedStockId is { } sid ? seedStockById.GetValueOrDefault(sid) : null;
            var (item, legalGap) = EvaluateBatchProvenance(batch, stock, plants, lookups, lang);
            if (item is null)
            {
                continue;
            }

            totalGaps++;
            hasLegalGap |= legalGap;
            if (gapItems.Count < MaxItemsPerCheck)
            {
                gapItems.Add(item);
            }
        }

        if (totalGaps > 0)
        {
            return new InspectionCheck(
                "batch-provenance",
                title,
                hasLegalGap ? "Fail" : "Warn",
                hasLegalGap ? "Required" : "Recommended",
                hasLegalGap
                    ? ServerText.Plural(lang, "readiness.provenance.failSummary", totalGaps)
                    : ServerText.Plural(lang, "readiness.provenance.warnSummary", totalGaps),
                totalGaps,
                "lifecycles",
                gapItems,
                hasLegalGap ? LawBasis : GoodPracticeBasis,
                hasLegalGap
                    ? ServerText.Get(lang, "readiness.provenance.why")
                    : ServerText.Get(lang, "readiness.provenance.invoiceWhy"),
                hasLegalGap ? TraceRuleUrl : null);
        }

        return new InspectionCheck("batch-provenance", title, "Pass", "Required", ServerText.Get(lang, "readiness.provenance.passAll"), 0, "lifecycles", [],
            LawBasis, ServerText.Get(lang, "readiness.provenance.why"), TraceRuleUrl);
    }

    private sealed record ProvenanceLookups(
        Dictionary<Guid, string> Suppliers,
        HashSet<Guid> ActivePurchaseLines,
        HashSet<Guid> AnsweredBatchIds,
        HashSet<Guid> AnsweredSeedStockIds);

    private static async Task<ProvenanceLookups> LoadProvenanceLookupsAsync(
        HortiplannerDbContext db,
        List<Batch> activeBatches,
        Dictionary<Guid, SeedStockReads.SeedStockResponse> seedStockById,
        CancellationToken cancellationToken)
    {
        var supplierIds = activeBatches.Select(b => b.SupplierId).OfType<Guid>()
            .Concat(seedStockById.Values.Select(s => s.SupplierId).OfType<Guid>())
            .Distinct()
            .ToArray();
        var suppliers = supplierIds.Length == 0
            ? []
            : await db.Suppliers.AsNoTracking()
                .Where(s => supplierIds.Contains(s.Id))
                .ToDictionaryAsync(s => s.Id, s => s.Name, cancellationToken);

        var lineIds = activeBatches.Select(b => b.PurchaseLineId).OfType<Guid>()
            .Concat(seedStockById.Values.Select(s => s.PurchaseLineId).OfType<Guid>())
            .Distinct()
            .ToArray();
        var activePurchaseLines = lineIds.Length == 0
            ? []
            : (await db.PurchaseLines.AsNoTracking()
                .Where(line => lineIds.Contains(line.Id))
                .Join(db.Purchases.AsNoTracking(), line => line.PurchaseId, purchase => purchase.Id, (line, purchase) => new { line.Id, IsActive = purchase.VoidedAt == null })
                .Where(row => row.IsActive)
                .Select(row => row.Id)
                .ToListAsync(cancellationToken)).ToHashSet();

        var (answeredBatches, answeredStocks, _) = await LifecycleEndpoints.LoadProvenanceSetsAsync(
            seedStockById.Keys.ToArray(),
            activeBatches.Select(b => b.Id).ToArray(),
            db,
            cancellationToken);

        return new ProvenanceLookups(suppliers, activePurchaseLines, answeredBatches, answeredStocks);
    }

    private static (InspectionCheckItem? Item, bool LegalGap) EvaluateBatchProvenance(
        Batch batch,
        SeedStockReads.SeedStockResponse? stock,
        Dictionary<Guid, Data.Plant> plants,
        ProvenanceLookups lookups,
        string lang)
    {
        var reasons = new List<string>();
        var legalGap = false;
        var effectiveSupplierId = stock?.SupplierId ?? batch.SupplierId;
        var effectiveLineId = stock?.PurchaseLineId ?? batch.PurchaseLineId;
        var hasActivePurchase = effectiveLineId is { } lid && lookups.ActivePurchaseLines.Contains(lid);
        var confirmedWithoutInvoice = batch.Source == BatchSource.SeedLot
            && (stock?.OwnSavedSeed == true
                || (stock is not null && lookups.AnsweredSeedStockIds.Contains(stock.Id))
                || lookups.AnsweredBatchIds.Contains(batch.Id));

        if (batch.Source is BatchSource.SeedLot or BatchSource.BoughtIn && !confirmedWithoutInvoice)
        {
            if (effectiveSupplierId is null)
            {
                reasons.Add(ServerText.Get(lang, "readiness.provenance.reasonMissingSupplier"));
                legalGap = true;
            }

            if (!hasActivePurchase)
            {
                reasons.Add(ServerText.Get(
                    lang,
                    batch.Source == BatchSource.SeedLot && stock is null
                        ? "readiness.provenance.reasonNoSeedOrInvoice"
                        : "readiness.provenance.reasonMissingInvoice"));
            }
        }

        if (string.IsNullOrWhiteSpace(batch.OriginCountry) || !PassportParts.Country(batch.OriginCountry))
        {
            reasons.Add(ServerText.Get(lang, "readiness.provenance.reasonMissingOrigin"));
            legalGap = true;
        }

        return reasons.Count == 0 ? (null, false) : (FormatProvenanceItem(batch, stock, effectiveSupplierId, plants, lookups.Suppliers, reasons, lang), legalGap);
    }

    private static InspectionCheckItem FormatProvenanceItem(
        Batch batch,
        SeedStockReads.SeedStockResponse? stock,
        Guid? effectiveSupplierId,
        Dictionary<Guid, Data.Plant> plants,
        Dictionary<Guid, string> suppliers,
        List<string> reasons,
        string lang)
    {
        var plantName = plants.TryGetValue(batch.PlantId, out var plant) ? FormatPlantName(plant) : batch.TraceabilityCode;
        var supplierName = effectiveSupplierId is { } supId ? suppliers.GetValueOrDefault(supId) : null;
        var lotRef = !string.IsNullOrWhiteSpace(batch.SourceReference) ? batch.SourceReference.Trim()
            : !string.IsNullOrWhiteSpace(stock?.SourceReference) ? stock.SourceReference.Trim()
            : null;

        var contextParts = new List<string>();
        if (!string.IsNullOrWhiteSpace(supplierName))
        {
            contextParts.Add(ServerText.Format(lang, "readiness.provenance.contextSupplier", ("supplier", supplierName)));
        }

        if (!string.IsNullOrWhiteSpace(lotRef))
        {
            contextParts.Add(ServerText.Format(lang, "readiness.provenance.contextLot", ("lot", lotRef)));
        }

        var contextSuffix = contextParts.Count > 0 ? $" ({string.Join("; ", contextParts)})" : string.Empty;
        var joined = string.Join(ServerText.Get(lang, "list.andSeparator"), reasons);
        var sentenceReasons = string.Concat(char.ToUpper(joined[0], AppLanguage.Culture(lang)).ToString(), joined.AsSpan(1));
        return new InspectionCheckItem(
            plantName,
            ServerText.Format(lang, "readiness.provenance.itemDetail", ("reasons", sentenceReasons), ("context", contextSuffix)),
            batch.TraceabilityCode);
    }

    private static async Task<InspectionCheck> BuildPurchaseReceiptsCheckAsync(
        HortiplannerDbContext db,
        string lang,
        CancellationToken cancellationToken)
    {
        var missingReceipts = await db.Purchases.AsNoTracking()
            .Where(purchase => purchase.VoidedAt == null
                && !db.PurchaseReceipts.Any(receipt => receipt.PurchaseId == purchase.Id && receipt.RemovedAt == null))
            .Join(db.Suppliers.AsNoTracking(), purchase => purchase.SupplierId, supplier => supplier.Id, (purchase, supplier) => new
            {
                purchase.PurchasedOn,
                purchase.Reference,
                purchase.CreatedAt,
                SupplierName = supplier.Name,
            })
            .OrderByDescending(row => row.PurchasedOn)
            .ThenByDescending(row => row.CreatedAt)
            .ToListAsync(cancellationToken);

        var title = ServerText.Get(lang, "readiness.receipts.title");

        if (missingReceipts.Count > 0)
        {
            var items = missingReceipts
                .Take(MaxItemsPerCheck)
                .Select(row => new InspectionCheckItem(
                    row.SupplierName,
                    string.IsNullOrWhiteSpace(row.Reference)
                        ? ServerText.Format(lang, "readiness.receipts.itemBare", ("day", Day(row.PurchasedOn, lang)))
                        : ServerText.Format(lang, "readiness.receipts.itemWithRef", ("day", Day(row.PurchasedOn, lang)), ("reference", row.Reference.Trim())),
                    row.Reference))
                .ToList();

            return new InspectionCheck(
                "purchase-receipts",
                title,
                "Warn",
                "Recommended",
                ServerText.Plural(lang, "readiness.receipts.warnSummary", missingReceipts.Count),
                missingReceipts.Count,
                "purchases",
                items);
        }

        return new InspectionCheck("purchase-receipts", title, "Pass", "Recommended", ServerText.Get(lang, "readiness.receipts.passSummary"), 0, "purchases", []);
    }

    private static InspectionCheck BuildSeedBalancesCheck(List<SeedStockReads.SeedStockResponse> shapedSeedStock, string lang)
    {
        var uncertain = shapedSeedStock
            .Where(item => (item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
                && item.RemainingUncertain)
            .OrderBy(item => item.PlantName ?? item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(item => item.SourceReference, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var title = ServerText.Get(lang, "readiness.seedBalances.title");

        if (uncertain.Count > 0)
        {
            var items = uncertain
                .Take(MaxItemsPerCheck)
                .Select(item => new InspectionCheckItem(
                    item.PlantName ?? item.Description,
                    ServerText.Format(lang, "readiness.seedBalances.itemDetail",
                        ("amount", AppLanguage.FormatQuantity(item.RemainingAmount, lang, "0.###")),
                        ("unit", UnitWords(item.Unit, item.RemainingAmount, lang))),
                    item.SourceReference))
                .ToList();

            return new InspectionCheck(
                "seed-balances",
                title,
                "Warn",
                "Recommended",
                ServerText.Plural(lang, "readiness.seedBalances.warnSummary", uncertain.Count),
                uncertain.Count,
                "seed-stock",
                items);
        }

        return new InspectionCheck("seed-balances", title, "Pass", "Recommended", ServerText.Get(lang, "readiness.seedBalances.passSummary"), 0, "seed-stock", []);
    }

    private static string FormatPlantName(Data.Plant plant) =>
        string.IsNullOrWhiteSpace(plant.Variety) ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'";

    private static string Day(DateOnly day, string lang) => AppLanguage.FormatShortDate(day, lang);

    private static string UnitWords(SeedStockUnit unit, decimal amount, string lang) => unit switch
    {
        SeedStockUnit.Packets => ServerText.PluralDecimal(lang, "units.packet", amount),
        SeedStockUnit.Seeds => ServerText.PluralDecimal(lang, "units.seed", amount),
        SeedStockUnit.Grams => ServerText.Get(lang, "units.grams"),
        _ => unit.ToString().ToLowerInvariant(),
    };

    /// <param name="PassportsOn">Whether this is for a plant health inspection. Without UK plant passports it only covers the nursery's own records.</param>
    internal sealed record InspectionReadinessReport(
        string OverallStatus,
        int ReadyCount,
        int AttentionCount,
        int ActionNeededCount,
        DateTimeOffset GeneratedAt,
        string? NurseryName,
        string? RegistrationNumber,
        DateOnly? AuthorisationRenewsOn,
        List<InspectionCheck> Checks,
        bool PassportsOn);

    internal sealed record InspectionCheck(
        string Key,
        string Title,
        string Status,
        string Priority,
        string Summary,
        int Count,
        string Where,
        List<InspectionCheckItem> Items,
        string Basis = "GoodPractice",
        string? Why = null,
        string? SourceUrl = null);

    internal sealed record InspectionCheckItem(
        string Label,
        string Detail,
        string? Code);
}
