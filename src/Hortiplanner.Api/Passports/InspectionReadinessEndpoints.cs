using System.Globalization;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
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
    private const int ExaminationStaleDays = 14;

    public static void MapInspectionReadinessEndpoints(this IEndpointRouteBuilder app) =>
        app.MapGet("/api/inspection-readiness", GetAsync)
            .RequireAuthorization(AccountServices.OwnerPolicy)
            .Produces<InspectionReadinessReport>();

    private static Task<InspectionReadinessReport> GetAsync(
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken) =>
        BuildReportAsync(db, store, clock, cancellationToken);

    internal static async Task<InspectionReadinessReport> BuildReportAsync(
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
        var activeBatches = activeBatchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(batch => activeBatchIds.Contains(batch.Id))
                .OrderBy(batch => batch.TraceabilityCode)
                .ToListAsync(cancellationToken);

        var allSeedStock = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        var shapedSeedStock = await SeedStockReads.ShapeAsync(allSeedStock, db, showCosts: false, cancellationToken);

        var checks = await BuildChecksAsync(db, clock, now, today, settings, liveStock.Count > 0, activeBatches, plants, shapedSeedStock, cancellationToken);
        return AssembleReport(now, settings, checks);
    }

    private static async Task<List<InspectionCheck>> BuildChecksAsync(
        HortiplannerDbContext db,
        TimeProvider clock,
        DateTimeOffset now,
        DateOnly today,
        NurserySettings settings,
        bool hasActiveTrays,
        List<Batch> activeBatches,
        Dictionary<Guid, Data.Plant> plants,
        List<SeedStockReads.SeedStockResponse> shapedSeedStock,
        CancellationToken cancellationToken)
    {
        var passportsOn = !settings.FeaturesOff.Contains(NurseryFeature.Passports);
        var purchasesOn = !settings.FeaturesOff.Contains(NurseryFeature.Purchases);
        var nurseryBatches = activeBatches.Where(batch => batch.Purpose != BatchPurpose.PersonalUse).ToList();
        var hasNurseryTrays = hasActiveTrays && nurseryBatches.Count > 0;
        var activeGrowingPlantIds = nurseryBatches.Select(batch => batch.PlantId).ToHashSet();
        var personalOnlyPlantIds = activeBatches
            .Where(batch => batch.Purpose == BatchPurpose.PersonalUse && !activeGrowingPlantIds.Contains(batch.PlantId))
            .Select(batch => batch.PlantId)
            .ToHashSet();
        var seedStockById = shapedSeedStock.ToDictionary(item => item.Id);

        var checks = new List<InspectionCheck> { BuildOperatorRegistrationCheck(settings, today) };
        if (passportsOn)
        {
            checks.Add(await BuildHealthExaminationsCheckAsync(db, clock, now, hasNurseryTrays, cancellationToken));
            checks.Add(BuildXylellaCheck(plants.Values, activeGrowingPlantIds, personalOnlyPlantIds));
            checks.Add(BuildBotanicalNamesCheck(nurseryBatches, plants));
            checks.Add(BuildReceivedPassportsCheck(shapedSeedStock));
        }

        checks.Add(await BuildBatchProvenanceCheckAsync(db, nurseryBatches, plants, seedStockById, cancellationToken));
        if (purchasesOn)
        {
            checks.Add(await BuildPurchaseReceiptsCheckAsync(db, cancellationToken));
        }

        checks.Add(BuildSeedBalancesCheck(shapedSeedStock));
        return checks;
    }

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

        return new InspectionReadinessReport(
            overallStatus,
            readyCount,
            attentionCount,
            actionNeededCount,
            now,
            settings.NurseryName,
            settings.RegistrationNumber,
            settings.AuthorisationRenewsOn,
            checks);
    }

    private static InspectionCheck BuildOperatorRegistrationCheck(NurserySettings settings, DateOnly today)
    {
        var partB = PassportEndpoints.PartB(settings.RegistrationNumber);
        var (items, hasFailure, hasWarning) = EvaluateRegistration(settings, partB, today);

        if (hasFailure)
        {
            var summary = partB is null && settings.AuthorisationRenewsOn is null
                ? "Your APHA registration number and authorisation renewal date are not recorded yet."
                : partB is null
                    ? "Your APHA professional operator registration number is not recorded yet."
                    : $"Your plant health authorisation renewal date passed on {Day(settings.AuthorisationRenewsOn!.Value)}.";
            return new InspectionCheck("operator-registration", "Operator registration", "Fail", "Required", summary, items.Count, "nursery", items);
        }

        if (hasWarning)
        {
            var summary = settings.AuthorisationRenewsOn is { } soon
                ? $"Registered as operator {partB}, with authorisation renewal due on {Day(soon)}."
                : $"Registered as operator {partB}, but the authorisation renewal date is not recorded yet.";
            return new InspectionCheck("operator-registration", "Operator registration", "Warn", "Required", summary, items.Count, "nursery", items);
        }

        return new InspectionCheck(
            "operator-registration",
            "Operator registration",
            "Pass",
            "Required",
            $"Registered as operator {partB}, and authorisation renews on {Day(settings.AuthorisationRenewsOn!.Value)}.",
            0,
            "nursery",
            []);
    }

    private static (List<InspectionCheckItem> Items, bool HasFailure, bool HasWarning) EvaluateRegistration(
        NurserySettings settings,
        string? partB,
        DateOnly today)
    {
        var items = new List<InspectionCheckItem>();
        var hasFailure = false;
        var hasWarning = false;

        if (partB is null)
        {
            hasFailure = true;
            items.Add(new InspectionCheckItem(
                "APHA registration number missing",
                "Add your professional operator registration number under Settings, Nursery details.",
                null));
        }

        if (settings.AuthorisationRenewsOn is not { } renewsOn)
        {
            hasWarning = true;
            items.Add(new InspectionCheckItem(
                "Authorisation renewal date missing",
                "Record when your plant health passport authorisation renews under Settings, Nursery details.",
                null));
        }
        else if (renewsOn < today)
        {
            hasFailure = true;
            items.Add(new InspectionCheckItem(
                "Authorisation renewal overdue",
                $"Your authorisation renewal date was {Day(renewsOn)}. Book your inspection and update the date once renewed.",
                null));
        }
        else if (renewsOn <= today.AddDays(RenewalWarningDays))
        {
            hasWarning = true;
            var days = renewsOn.DayNumber - today.DayNumber;
            items.Add(new InspectionCheckItem(
                "Authorisation renewal due soon",
                days == 0
                    ? "Your plant health authorisation renews today. Update the next renewal date once complete."
                    : $"Your plant health authorisation renews on {Day(renewsOn)}, which is in {Plural(days, "day", "days")}.",
                null));
        }

        return (items, hasFailure, hasWarning);
    }

    private static async Task<InspectionCheck> BuildHealthExaminationsCheckAsync(
        HortiplannerDbContext db,
        TimeProvider clock,
        DateTimeOffset now,
        bool hasActiveTrays,
        CancellationToken cancellationToken)
    {
        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        if (holds.Count > 0)
        {
            return await BuildHeldTraysCheckAsync(db, holds, cancellationToken);
        }

        var standingExamEvents = await db.Events.AsNoTracking()
            .Where(e => e.Type == EventType.Examined && !db.Events.Any(c => c.CorrectsEventId == e.Id))
            .OrderByDescending(e => e.OccurredAt)
            .ThenByDescending(e => e.RecordedAt)
            .ThenByDescending(e => e.Id)
            .ToListAsync(cancellationToken);

        var latestExam = standingExamEvents.FirstOrDefault(PlantHealth.IsRecordedExamination);
        if (hasActiveTrays && latestExam is null)
        {
            return new InspectionCheck(
                "health-examinations",
                "Crop health checks",
                "Warn",
                "Required",
                "Active trays are growing, but no routine plant health examination has been recorded yet.",
                1,
                "register",
                [new InspectionCheckItem("No plant health check recorded yet", "Record a crop health check on an active tray so your examination log is current for an inspector.", null)]);
        }

        if (hasActiveTrays && latestExam is not null && now - latestExam.OccurredAt > TimeSpan.FromDays(ExaminationStaleDays))
        {
            var examDay = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(latestExam.OccurredAt, clock.LocalTimeZone).DateTime);
            return new InspectionCheck(
                "health-examinations",
                "Crop health checks",
                "Warn",
                "Required",
                $"The latest recorded plant health examination was on {Day(examDay)}, more than {ExaminationStaleDays} days ago.",
                1,
                "register",
                [new InspectionCheckItem($"Last check on {Day(examDay)}", "Record a fresh plant health check across active growing trays before an inspection.", null)]);
        }

        var passSummary = latestExam is not null
            ? $"No active plant health holds, and the latest examination was on {Day(DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(latestExam.OccurredAt, clock.LocalTimeZone).DateTime))}."
            : "No active plant health holds and no active trays requiring examination right now.";
        return new InspectionCheck("health-examinations", "Crop health checks", "Pass", "Required", passSummary, 0, "register", []);
    }

    private static async Task<InspectionCheck> BuildHeldTraysCheckAsync(
        HortiplannerDbContext db,
        List<PlantHealth.Hold> holds,
        CancellationToken cancellationToken)
    {
        var containerIds = holds.Select(hold => hold.ContainerId).Distinct().ToArray();
        var trayCodes = await db.Containers.AsNoTracking()
            .Where(container => containerIds.Contains(container.Id))
            .ToDictionaryAsync(container => container.Id, container => container.LabelCode, cancellationToken);

        var holdItems = holds
            .Select(hold => trayCodes.GetValueOrDefault(hold.ContainerId, hold.ContainerId.ToString()))
            .OrderBy(code => code, StringComparer.Ordinal)
            .Take(MaxItemsPerCheck)
            .Select(code => new InspectionCheckItem(
                $"Tray {code}",
                "On a plant health hold. Keep these plants isolated and contact APHA before moving, selling or treating them.",
                code))
            .ToList();

        return new InspectionCheck(
            "health-examinations",
            "Crop health checks",
            "Fail",
            "Required",
            $"{Plural(holds.Count, "tray is", "trays are")} currently on a plant health hold.",
            holds.Count,
            "register",
            holdItems);
    }

    private static InspectionCheck BuildXylellaCheck(
        IEnumerable<Data.Plant> plants,
        HashSet<Guid> activeGrowingPlantIds,
        HashSet<Guid> personalOnlyPlantIds)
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

        var hostNote = xylellaHostsInStock.Count > 0
            ? $" {Plural(xylellaHostsInStock.Count, "confirmed Xylella host is", "confirmed Xylella hosts are")} currently growing ({string.Join(", ", xylellaHostsInStock.Take(5))}{(xylellaHostsInStock.Count > 5 ? ", and more" : string.Empty)})."
            : string.Empty;

        if (uncheckedPlants.Count > 0)
        {
            var anyUncheckedGrowing = uncheckedPlants.Any(plant => activeGrowingPlantIds.Contains(plant.Id));
            var items = uncheckedPlants
                .Take(MaxItemsPerCheck)
                .Select(plant => new InspectionCheckItem(
                    FormatPlantName(plant),
                    activeGrowingPlantIds.Contains(plant.Id)
                        ? "Growing now in active trays and not yet checked for Xylella fastidiosa."
                        : "In the plant catalogue and not yet checked for Xylella fastidiosa.",
                    null))
                .ToList();

            var summary = anyUncheckedGrowing
                ? $"{Plural(uncheckedPlants.Count, "plant has", "plants have")} not been checked for Xylella fastidiosa, including plants growing now.{hostNote}"
                : $"{Plural(uncheckedPlants.Count, "catalogue plant has", "catalogue plants have")} not been checked for Xylella fastidiosa yet.{hostNote}";

            return new InspectionCheck("xylella-checks", "Xylella host checks", anyUncheckedGrowing ? "Fail" : "Warn", "Required", summary, uncheckedPlants.Count, "plants", items);
        }

        var passItems = xylellaHostsInStock
            .Take(MaxItemsPerCheck)
            .Select(name => new InspectionCheckItem(name, "Confirmed Xylella host currently growing. Ensure movement checks and active growth records are ready.", null))
            .ToList();

        return new InspectionCheck("xylella-checks", "Xylella host checks", "Pass", "Required", $"All active plants have been checked for Xylella fastidiosa.{hostNote}", 0, "plants", passItems);
    }

    private static InspectionCheck BuildBotanicalNamesCheck(
        List<Batch> activeBatches,
        Dictionary<Guid, Data.Plant> plants)
    {
        var missing = new List<(Batch Batch, Data.Plant Plant)>();

        foreach (var batch in activeBatches)
        {
            if (plants.TryGetValue(batch.PlantId, out var plant) && !PassportParts.Botanical(plant.BotanicalName))
            {
                missing.Add((batch, plant));
            }
        }

        if (missing.Count > 0)
        {
            var items = missing
                .Take(MaxItemsPerCheck)
                .Select(entry => new InspectionCheckItem(
                    FormatPlantName(entry.Plant),
                    string.IsNullOrWhiteSpace(entry.Plant.BotanicalName)
                        ? "Botanical name is missing. Add genus and species under Plants so UK Plant Passports can be issued."
                        : $"Botanical name \"{entry.Plant.BotanicalName.Trim()}\" only gives one word. Add species or \"sp.\" under Plants.",
                    entry.Batch.TraceabilityCode))
                .ToList();

            return new InspectionCheck(
                "botanical-names",
                "Botanical names on growing batches",
                "Fail",
                "Required",
                $"{Plural(missing.Count, "active batch needs", "active batches need")} a full botanical name (genus and species) for Part A of a UK Plant Passport.",
                missing.Count,
                "plants",
                items);
        }

        return new InspectionCheck(
            "botanical-names",
            "Botanical names on growing batches",
            "Pass",
            "Required",
            "Every active growing batch has a full botanical name ready for Part A of a UK Plant Passport.",
            0,
            "plants",
            []);
    }

    private static InspectionCheck BuildReceivedPassportsCheck(List<SeedStockReads.SeedStockResponse> shapedSeedStock)
    {
        var active = shapedSeedStock
            .Where(item => !item.OwnSavedSeed
                && item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
            .ToList();

        var missingRequired = active
            .Where(item => item.PassportRequirement == SeedPassportRequirement.Required && !item.HasValidPassport)
            .OrderBy(item => item.PlantName ?? item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(item => item.SourceReference, StringComparer.OrdinalIgnoreCase)
            .ToList();

        var needsReview = active
            .Where(item => item.PassportRequirement == SeedPassportRequirement.NeedsReview
                && (item.PlantId is not null || item.BatchCount > 0))
            .OrderByDescending(item => SeedPassportRules.HasRegulatedHint(item.PlantName, item.Description))
            .ThenBy(item => item.PlantName ?? item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(item => item.SourceReference, StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (missingRequired.Count > 0)
        {
            var items = missingRequired.Select(BuildMissingPassportSeedItem)
                .Concat(needsReview.Select(BuildNeedsReviewSeedItem))
                .Take(MaxItemsPerCheck)
                .ToList();

            var reviewNote = needsReview.Count > 0
                ? $" Another {Plural(needsReview.Count, "seed lot needs", "seed lots need")} checking to confirm passport rules."
                : string.Empty;

            return new InspectionCheck(
                "received-passports",
                "Received seed plant passports",
                "Fail",
                "Required",
                $"{Plural(missingRequired.Count, "regulated seed lot is", "regulated seed lots are")} missing a received plant passport.{reviewNote}",
                missingRequired.Count + needsReview.Count,
                "seed-stock",
                items);
        }

        if (needsReview.Count > 0)
        {
            var allUnmatched = needsReview.All(item => item.PlantId is null);
            var summary = allUnmatched
                ? $"{Plural(needsReview.Count, "seed packet needs", "seed packets need")} matching to a plant to confirm whether a received plant passport is required."
                : $"{Plural(needsReview.Count, "seed lot needs", "seed lots need")} plant details checked to confirm whether a received plant passport is required.";
            return new InspectionCheck(
                "received-passports",
                "Received seed plant passports",
                "Warn",
                "Required",
                summary,
                needsReview.Count,
                "seed-stock",
                needsReview.Take(MaxItemsPerCheck).Select(BuildNeedsReviewSeedItem).ToList());
        }

        return new InspectionCheck("received-passports", "Received seed plant passports", "Pass", "Required", "All regulated seed lots in store have a valid received plant passport on file.", 0, "seed-stock", []);
    }

    private static InspectionCheckItem BuildMissingPassportSeedItem(SeedStockReads.SeedStockResponse item) =>
        new(
            item.PlantName ?? item.Description,
            $"Requires a received GB plant passport{(item.SupplierName is not null ? $" from {item.SupplierName}" : string.Empty)} before sowing or moving.",
            item.SourceReference);

    private static InspectionCheckItem BuildNeedsReviewSeedItem(SeedStockReads.SeedStockResponse item)
    {
        if (item.PlantId is null)
        {
            var regulatedHint = SeedPassportRules.HasRegulatedHint(item.PlantName, item.Description);
            var detail = regulatedHint
                ? "Looks like a regulated crop type. Match it to a plant in Seed store to confirm whether a received passport is needed."
                : "Not matched to a plant yet. Match it in Seed store to confirm plant passport rules.";
            return new InspectionCheckItem(item.PlantName ?? item.Description, detail, item.SourceReference);
        }

        var matchedDetail = SeedPassportRules.IsReviewSpecies(item.BotanicalName)
            ? "Check whether this broad bean seed is for vegetable sowing and needs a received plant passport."
            : "Add the full botanical species name on the plant record to confirm whether bought seed needs a received passport.";
        return new InspectionCheckItem(item.PlantName ?? item.Description, matchedDetail, item.SourceReference);
    }

    private static async Task<InspectionCheck> BuildBatchProvenanceCheckAsync(
        HortiplannerDbContext db,
        List<Batch> activeBatches,
        Dictionary<Guid, Data.Plant> plants,
        Dictionary<Guid, SeedStockReads.SeedStockResponse> seedStockById,
        CancellationToken cancellationToken)
    {
        if (activeBatches.Count == 0)
        {
            return new InspectionCheck("batch-provenance", "Batch supplier and invoice links", "Pass", "Required", "There are no active growing batches missing supplier or invoice details.", 0, "lifecycles", []);
        }

        var lookups = await LoadProvenanceLookupsAsync(db, activeBatches, seedStockById, cancellationToken);
        var gapItems = new List<InspectionCheckItem>();
        var totalGaps = 0;

        foreach (var batch in activeBatches)
        {
            var stock = batch.SeedStockId is { } sid ? seedStockById.GetValueOrDefault(sid) : null;
            var item = EvaluateBatchProvenance(batch, stock, plants, lookups);
            if (item is null)
            {
                continue;
            }

            totalGaps++;
            if (gapItems.Count < MaxItemsPerCheck)
            {
                gapItems.Add(item);
            }
        }

        return totalGaps > 0
            ? new InspectionCheck(
                "batch-provenance",
                "Batch supplier and invoice links",
                "Fail",
                "Required",
                $"{Plural(totalGaps, "active growing batch has", "active growing batches have")} missing supplier, seed lot or invoice details.",
                totalGaps,
                "lifecycles",
                gapItems)
            : new InspectionCheck("batch-provenance", "Batch supplier and invoice links", "Pass", "Required", "Every active growing batch has complete supplier, origin and invoice links.", 0, "lifecycles", []);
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

    private static InspectionCheckItem? EvaluateBatchProvenance(
        Batch batch,
        SeedStockReads.SeedStockResponse? stock,
        Dictionary<Guid, Data.Plant> plants,
        ProvenanceLookups lookups)
    {
        var reasons = new List<string>();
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
                reasons.Add("missing supplier");
            }

            if (!hasActivePurchase)
            {
                reasons.Add(batch.Source == BatchSource.SeedLot && stock is null
                    ? "not linked to a seed lot or supplier invoice"
                    : "missing supplier invoice link");
            }
        }

        if (string.IsNullOrWhiteSpace(batch.OriginCountry) || !PassportParts.Country(batch.OriginCountry))
        {
            reasons.Add("missing country of origin");
        }

        return reasons.Count == 0 ? null : FormatProvenanceItem(batch, stock, effectiveSupplierId, plants, lookups.Suppliers, reasons);
    }

    private static InspectionCheckItem FormatProvenanceItem(
        Batch batch,
        SeedStockReads.SeedStockResponse? stock,
        Guid? effectiveSupplierId,
        Dictionary<Guid, Data.Plant> plants,
        Dictionary<Guid, string> suppliers,
        List<string> reasons)
    {
        var plantName = plants.TryGetValue(batch.PlantId, out var plant) ? FormatPlantName(plant) : batch.TraceabilityCode;
        var supplierName = effectiveSupplierId is { } supId ? suppliers.GetValueOrDefault(supId) : null;
        var lotRef = !string.IsNullOrWhiteSpace(batch.SourceReference) ? batch.SourceReference.Trim()
            : !string.IsNullOrWhiteSpace(stock?.SourceReference) ? stock.SourceReference.Trim()
            : null;

        var contextParts = new List<string>();
        if (!string.IsNullOrWhiteSpace(supplierName))
        {
            contextParts.Add($"supplier: {supplierName}");
        }

        if (!string.IsNullOrWhiteSpace(lotRef))
        {
            contextParts.Add($"lot: {lotRef}");
        }

        var contextSuffix = contextParts.Count > 0 ? $" ({string.Join("; ", contextParts)})" : string.Empty;
        var joined = string.Join(" and ", reasons);
        var sentenceReasons = string.Concat(char.ToUpperInvariant(joined[0]).ToString(), joined.AsSpan(1));
        return new InspectionCheckItem(plantName, $"{sentenceReasons}{contextSuffix}. Link it in Production.", batch.TraceabilityCode);
    }

    private static async Task<InspectionCheck> BuildPurchaseReceiptsCheckAsync(
        HortiplannerDbContext db,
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

        if (missingReceipts.Count > 0)
        {
            var items = missingReceipts
                .Take(MaxItemsPerCheck)
                .Select(row => new InspectionCheckItem(
                    row.SupplierName,
                    $"Purchased on {Day(row.PurchasedOn)}{(string.IsNullOrWhiteSpace(row.Reference) ? string.Empty : $" (invoice {row.Reference.Trim()})")}, with no receipt PDF or photo attached.",
                    row.Reference))
                .ToList();

            return new InspectionCheck(
                "purchase-receipts",
                "Supplier purchase receipts",
                "Warn",
                "Recommended",
                $"{Plural(missingReceipts.Count, "supplier purchase has", "supplier purchases have")} no receipt PDF or photo attached.",
                missingReceipts.Count,
                "purchases",
                items);
        }

        return new InspectionCheck("purchase-receipts", "Supplier purchase receipts", "Pass", "Recommended", "Every active supplier purchase has a receipt PDF or photo attached.", 0, "purchases", []);
    }

    private static InspectionCheck BuildSeedBalancesCheck(List<SeedStockReads.SeedStockResponse> shapedSeedStock)
    {
        var uncertain = shapedSeedStock
            .Where(item => (item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
                && item.RemainingUncertain)
            .OrderBy(item => item.PlantName ?? item.Description, StringComparer.OrdinalIgnoreCase)
            .ThenBy(item => item.SourceReference, StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (uncertain.Count > 0)
        {
            var items = uncertain
                .Take(MaxItemsPerCheck)
                .Select(item => new InspectionCheckItem(
                    item.PlantName ?? item.Description,
                    $"Sown without recording how much seed was used, so the remaining balance (up to {item.RemainingAmount.ToString("0.###", CultureInfo.InvariantCulture)} {UnitWords(item.Unit, item.RemainingAmount)}) needs confirming.",
                    item.SourceReference))
                .ToList();

            return new InspectionCheck(
                "seed-balances",
                "Seed store balance checks",
                "Warn",
                "Recommended",
                $"{Plural(uncertain.Count, "seed lot has", "seed lots have")} an uncertain remaining balance after an unmeasured sowing.",
                uncertain.Count,
                "seed-stock",
                items);
        }

        return new InspectionCheck("seed-balances", "Seed store balance checks", "Pass", "Recommended", "All active seed lots in store have clear remaining balances.", 0, "seed-stock", []);
    }

    private static string FormatPlantName(Data.Plant plant) =>
        string.IsNullOrWhiteSpace(plant.Variety) ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'";

    private static string Day(DateOnly day) => day.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB"));

    private static string Plural(int count, string one, string many) => count == 1 ? $"1 {one}" : $"{count} {many}";

    private static string UnitWords(SeedStockUnit unit, decimal amount) => unit switch
    {
        SeedStockUnit.Packets => amount == 1m ? "packet" : "packets",
        SeedStockUnit.Seeds => amount == 1m ? "seed" : "seeds",
        SeedStockUnit.Grams => "g",
        _ => unit.ToString().ToLowerInvariant(),
    };

    internal sealed record InspectionReadinessReport(
        string OverallStatus,
        int ReadyCount,
        int AttentionCount,
        int ActionNeededCount,
        DateTimeOffset GeneratedAt,
        string? NurseryName,
        string? RegistrationNumber,
        DateOnly? AuthorisationRenewsOn,
        List<InspectionCheck> Checks);

    internal sealed record InspectionCheck(
        string Key,
        string Title,
        string Status,
        string Priority,
        string Summary,
        int Count,
        string Where,
        List<InspectionCheckItem> Items);

    internal sealed record InspectionCheckItem(
        string Label,
        string Detail,
        string? Code);
}
