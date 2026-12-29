using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Operations;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Reminders;

/// <summary>
/// Things that need a look, worked out from the records each time, so each says why it is there and goes once it's
/// dealt with. Nothing is stored and nothing needs dismissing. Each person gets their own: staff what is theirs to do,
/// such as jobs and counting, and never anything about customers or money.
/// </summary>
internal static class AlertEndpoints
{
    private const int RenewalWarningDays = 42;
    private const int ReadyTooLongDays = 28;
    internal const int UncountedTooLongDays = 21;
    private const int JobLateDays = 2;
    private const decimal FrostTemperatureC = 2.0m;
    private const decimal HighTemperatureC = 38.0m;
    private const int ClimateRecentHours = 24;
    private const int ClimateStaleHours = 6;

    /// <summary>A batch is given a week from its start before its missing cost is raised, in case it's on its way.</summary>
    private const int NoCostAfterDays = 7;

    public static void MapAlertEndpoints(this IEndpointRouteBuilder app) => app.MapGet("/api/alerts", GetAsync);

    private static Task<List<Alert>> GetAsync(HttpContext http, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken) =>
        ListAsync(db, store, clock, AccountServices.IsOwner(user), cancellationToken, AppLanguage.Resolve(http));

    private static string Day(DateOnly day, string lang) => AppLanguage.FormatWeekdayDate(day, lang);

    /// <summary>
    /// The list in order: problems first, then climate, then things with a date, then jobs, then trays. The owner's
    /// includes the nursery-wide items; staff get climate alerts, jobs due and seedlings to count.
    /// </summary>
    internal static async Task<List<Alert>> ListAsync(HortiplannerDbContext db, EventStore store, TimeProvider clock, bool forOwner, CancellationToken cancellationToken, string lang = AppLanguage.English)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var alerts = new List<Alert>();

        // Nothing is raised about a part of Hortiplanner the owner has turned off.
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var off = settings.FeaturesOff;
        var liveStock = await store.GetStockAsync(cancellationToken);
        var purposes = await LoadActiveBatchPurposesAsync(liveStock, db, cancellationToken);
        var passportsOn = !off.Contains(NurseryFeature.Passports);

        if (forOwner)
        {
            alerts.AddIfAny(await BackupsAsync(db, clock, lang, cancellationToken));
            if (passportsOn)
            {
                var active = liveStock.Where(row => purposes.GetValueOrDefault(row.BatchId, BatchPurpose.ForSale) != BatchPurpose.PersonalUse).ToList();
                alerts.AddRange(await PlantHealthAlertsAsync(db, store, settings, clock, today, active, lang, cancellationToken));
            }
        }

        if (!off.Contains(NurseryFeature.Climate))
        {
            alerts.AddRange(await ClimateAlertsAsync(db, clock, lang, cancellationToken));
        }

        if (forOwner)
        {
            alerts.AddIfAny(off.Contains(NurseryFeature.Invoices) ? null : await OverdueInvoicesAsync(db, today, lang, cancellationToken));
        }

        if (!off.Contains(NurseryFeature.Jobs))
        {
            alerts.AddIfAny(forOwner ? await LateJobsAsync(db, today, lang, cancellationToken) : null);
            alerts.AddIfAny(await DueJobsAsync(db, today, forOwner, lang, cancellationToken));
        }

        var trays = await TraysAsync(liveStock, purposes, db, clock, lang, cancellationToken);
        alerts.AddRange(trays.Where(alert => forOwner || string.Equals(alert.Kind, "NotCountedLong", StringComparison.Ordinal)));

        alerts.AddRange(await SeedStockAlertsAsync(db, today, forOwner, passportsOn, liveStock, purposes, lang, cancellationToken));

        if (forOwner)
        {
            alerts.AddIfAny(await BatchProvenanceAlertAsync(liveStock, passportsOn, db, lang, cancellationToken));
            if (passportsOn)
            {
                alerts.AddRange(await PlantComplianceAlertsAsync(liveStock, db, lang, cancellationToken));
            }
        }

        // Tidying up comes last.
        alerts.AddIfAny(forOwner && !off.Contains(NurseryFeature.Costs) ? await NoCostAsync(db, clock, lang, cancellationToken) : null);

        return alerts;
    }

    private static async Task<Dictionary<Guid, BatchPurpose>> LoadActiveBatchPurposesAsync(
        List<ContainerStock> liveStock,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var batchIds = liveStock.Select(row => row.BatchId).Distinct().ToArray();
        return batchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(batch => batchIds.Contains(batch.Id))
                .ToDictionaryAsync(batch => batch.Id, batch => batch.Purpose, cancellationToken);
    }

    private static void AddIfAny(this List<Alert> alerts, Alert? alert)
    {
        if (alert is not null)
        {
            alerts.Add(alert);
        }
    }

    // The same test as Data and backups, so the two never disagree.
    private static async Task<Alert?> BackupsAsync(HortiplannerDbContext db, TimeProvider clock, string lang, CancellationToken cancellationToken)
    {
        var health = await BackupStatusEndpoints.GetStatusAsync(db, clock, cancellationToken);

        return health.Healthy
            ? null
            : health.Known
                ? new Alert("BackupsStopped", ServerText.Get(lang, "alerts.backupsStopped.title"), ServerText.Get(lang, "alerts.backupsStopped.why"), "data", 1, "Problem")
                : new Alert("BackupsStopped", ServerText.Get(lang, "alerts.backupsNeverHeard.title"), ServerText.Get(lang, "alerts.backupsNeverHeard.why"), "data", 1, "Problem");
    }

    private static async Task<Alert?> LateJobsAsync(HortiplannerDbContext db, DateOnly today, string lang, CancellationToken cancellationToken)
    {
        var late = await db.Jobs.CountAsync(job => job.ArchivedAt == null && job.NextDue < today.AddDays(-JobLateDays), cancellationToken);

        return late == 0
            ? null
            : new Alert(
                "JobsLate",
                ServerText.Plural(lang, "alerts.jobsLate.title", late),
                ServerText.Plural(lang, "alerts.jobsLate.why", late, ("days", JobLateDays)),
                "jobs",
                late,
                "Soon");
    }

    private static async Task<Alert?> DueJobsAsync(HortiplannerDbContext db, DateOnly today, bool forOwner, string lang, CancellationToken cancellationToken)
    {
        var due = await db.Jobs.CountAsync(job => job.ArchivedAt == null && job.NextDue <= today && (forOwner || !job.OwnerOnly), cancellationToken);

        return due == 0
            ? null
            : new Alert(
                "JobsDue",
                ServerText.Plural(lang, "alerts.jobsDue.title", due),
                ServerText.Plural(lang, "alerts.jobsDue.why", due),
                "record",
                due,
                "Tidy");
    }

    private static async Task<List<Alert>> PlantHealthAlertsAsync(
        HortiplannerDbContext db,
        EventStore store,
        NurserySettings settings,
        TimeProvider clock,
        DateOnly today,
        List<ContainerStock> active,
        string lang,
        CancellationToken cancellationToken)
    {
        var alerts = new List<Alert>();
        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        var heldIds = await PlantHealth.HeldContainerIdsAsync(holds, active, db, cancellationToken);
        if (heldIds.Count > 0)
        {
            alerts.Add(new Alert(
                "PlantHealthHold",
                ServerText.Plural(lang, "alerts.plantHealthHold.title", heldIds.Count),
                ServerText.Get(lang, "alerts.plantHealthHold.why"),
                "register",
                heldIds.Count,
                "Problem"));
        }

        alerts.AddIfAny(await MissingConsignmentPassportsAlertAsync(db, today, lang, cancellationToken));

        if (active.Count > 0)
        {
            alerts.AddIfAny(await OperatorRegistrationAlertAsync(settings, db, lang, cancellationToken));
        }

        alerts.AddIfAny(RenewalAlert(settings, today, lang));

        var due = await PlantHealth.DueAsync(db, store, clock.GetUtcNow(), active, holds, cancellationToken);
        if (due.Count > 0)
        {
            var places = PlantHealth.PlacesInWords(due.Select(t => t.Place ?? t.Code), lang);
            alerts.Add(new Alert(
                "CropHealthCheckDue",
                ServerText.Plural(lang, "alerts.cropHealthCheckDue.title", due.Count),
                ServerText.Format(lang, "alerts.cropHealthCheckDue.why", ("places", places), ("days", PlantHealth.ReminderDays)),
                "register",
                due.Count,
                "Soon"));
        }

        return alerts;
    }

    private static async Task<Alert?> MissingConsignmentPassportsAlertAsync(HortiplannerDbContext db, DateOnly today, string lang, CancellationToken cancellationToken)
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

        if (missing.Count == 0)
        {
            return null;
        }

        var first = missing[0];
        var why = missing.Count == 1
            ? first.SentOn < today
                ? ServerText.Format(lang, "alerts.consignmentPassports.whyWent", ("number", first.Number), ("recipient", first.SentTo), ("day", Day(first.SentOn, lang)))
                : ServerText.Format(lang, "alerts.consignmentPassports.whyToday", ("number", first.Number), ("recipient", first.SentTo))
            : ServerText.Format(lang, "alerts.consignmentPassports.whySeveral", ("number", first.Number), ("recipient", first.SentTo), ("day", Day(first.SentOn, lang)));
        return new Alert(
            "ConsignmentPassportMissing",
            ServerText.Plural(lang, "alerts.consignmentPassports.title", missing.Count),
            why,
            "consignments",
            missing.Count,
            "Problem");
    }

    private static async Task<Alert?> OperatorRegistrationAlertAsync(NurserySettings settings, HortiplannerDbContext db, string lang, CancellationToken cancellationToken)
    {
        var partBMissing = PassportEndpoints.PartB(settings.RegistrationNumber) is null;
        var renewalMissing = settings.AuthorisationRenewsOn is null;
        var notAuthorised = !partBMissing && !await PassportEndpoints.IsAuthorisedToIssueAsync(settings, db, cancellationToken);
        if (!partBMissing && !notAuthorised && !renewalMissing)
        {
            return null;
        }

        var (title, why, level) = (partBMissing, notAuthorised, renewalMissing) switch
        {
            (true, _, true) => (
                ServerText.Get(lang, "alerts.operatorMissingBoth.title"),
                ServerText.Get(lang, "alerts.operatorMissingBoth.why"),
                "Problem"),
            (true, _, false) => (
                ServerText.Get(lang, "alerts.operatorMissingReg.title"),
                ServerText.Get(lang, "alerts.operatorMissingReg.why"),
                "Problem"),
            (false, true, _) => (
                ServerText.Get(lang, "alerts.operatorUnconfirmed.title"),
                ServerText.Get(lang, "alerts.operatorUnconfirmed.why"),
                "Problem"),
            _ => (
                ServerText.Get(lang, "alerts.operatorMissingRenewal.title"),
                ServerText.Get(lang, "alerts.operatorMissingRenewal.why"),
                "Soon"),
        };

        return new Alert("OperatorRegistrationMissing", title, why, "nursery", 1, level);
    }

    private static Alert? RenewalAlert(NurserySettings settings, DateOnly today, string lang)
    {
        if (settings.AuthorisationRenewsOn is not { } date || date > today.AddDays(RenewalWarningDays))
        {
            return null;
        }

        var days = date.DayNumber - today.DayNumber;
        var why = days < 0
            ? ServerText.Format(lang, "alerts.authorisation.whyOverdue", ("day", Day(date, lang)))
            : days == 0
                ? ServerText.Get(lang, "alerts.authorisation.whyToday")
                : ServerText.Plural(lang, "alerts.authorisation.whySoon", days, ("day", Day(date, lang)));

        return new Alert("Authorisation", ServerText.Get(lang, "alerts.authorisation.title"), why, "nursery", 1, days < 0 ? "Problem" : "Soon");
    }

    private static async Task<Alert?> NoCostAsync(HortiplannerDbContext db, TimeProvider clock, string lang, CancellationToken cancellationToken)
    {
        var startedBefore = clock.GetUtcNow().AddDays(-NoCostAfterDays);
        var settled = await db.EventLines
            .AsNoTracking()
            .Join(db.Events.AsNoTracking(), line => line.EventId, e => e.Id, (line, e) => new { line.BatchId, e.OccurredAt })
            .GroupBy(row => row.BatchId)
            .Where(group => group.Min(row => row.OccurredAt) <= startedBefore)
            .Select(group => group.Key)
            .ToListAsync(cancellationToken);
        var count = (await BatchCostings.MissingAsync(db, settled, cancellationToken)).Count;

        return count == 0
            ? null
            : new Alert(
                "BatchesNoCost",
                ServerText.Plural(lang, "alerts.batchesNoCost.title", count),
                ServerText.Plural(lang, "alerts.batchesNoCost.why", count),
                "costs",
                count,
                "Tidy");
    }

    private static async Task<Alert?> OverdueInvoicesAsync(HortiplannerDbContext db, DateOnly today, string lang, CancellationToken cancellationToken)
    {
        var overdue = await db.Invoices
            .Where(invoice => invoice.Kind == InvoiceKind.Invoice
                && invoice.PaidOn == null
                && invoice.DueOn != null
                && invoice.DueOn < today
                && !db.Invoices.Any(credit => credit.CreditsInvoiceId == invoice.Id))
            .Select(invoice => invoice.DueOn!.Value)
            .ToListAsync(cancellationToken);

        return overdue.Count == 0
            ? null
            : new Alert(
                "InvoicesOverdue",
                ServerText.Plural(lang, "alerts.invoicesOverdue.title", overdue.Count),
                ServerText.Plural(lang, "alerts.invoicesOverdue.why", overdue.Count, ("day", Day(overdue.Min(), lang))),
                "invoices",
                overdue.Count,
                "Soon");
    }

    /// <summary>Seedlings up for weeks that nobody has counted, then trays ready for a while, which may need selling or potting on.</summary>
    private static async Task<List<Alert>> TraysAsync(
        List<ContainerStock> stock,
        Dictionary<Guid, BatchPurpose> purposes,
        HortiplannerDbContext db,
        TimeProvider clock,
        string lang,
        CancellationToken cancellationToken)
    {
        var stages = await ProductionEndpoints.FindStagesAsync([.. stock.Select(row => row.ContainerId).Distinct()], db, cancellationToken);
        var now = clock.GetUtcNow();
        var alerts = new List<Alert>();

        // Seed still waiting to come up has nothing to count yet: what was sown is its record until then.
        var uncounted = stock
            .Where(row => row.NotCounted)
            .Select(row => row.ContainerId)
            .Distinct()
            .Count(id => stages.TryGetValue(id, out var stage) && stage.Stage != ProductionStage.Sown && stage.Since is { } stageSince && now - stageSince > TimeSpan.FromDays(UncountedTooLongDays));

        if (uncounted > 0)
        {
            alerts.Add(new Alert(
                "NotCountedLong",
                ServerText.Plural(lang, "alerts.notCountedLong.title", uncounted),
                ServerText.Get(lang, "alerts.notCountedLong.why"),
                "production",
                uncounted,
                "Tidy"));
        }

        var forSaleContainers = stock
            .Where(row => purposes.GetValueOrDefault(row.BatchId, BatchPurpose.ForSale) == BatchPurpose.ForSale)
            .Select(row => row.ContainerId)
            .ToHashSet();
        var ready = stages.Count(stage =>
            forSaleContainers.Contains(stage.Key)
            && stage.Value.Stage == ProductionStage.Ready
            && stage.Value.Since is { } readySince
            && now - readySince > TimeSpan.FromDays(ReadyTooLongDays));

        if (ready > 0)
        {
            alerts.Add(new Alert(
                "ReadyTooLong",
                ServerText.Plural(lang, "alerts.readyTooLong.title", ready),
                ServerText.Plural(lang, "alerts.readyTooLong.why", ready),
                "production",
                ready,
                "Tidy"));
        }

        return alerts;
    }

    private static async Task<List<Alert>> SeedStockAlertsAsync(
        HortiplannerDbContext db,
        DateOnly today,
        bool forOwner,
        bool checkPassports,
        List<ContainerStock> liveStock,
        Dictionary<Guid, BatchPurpose> purposes,
        string lang,
        CancellationToken cancellationToken)
    {
        var alerts = new List<Alert>();
        var items = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        var shaped = items.Count == 0 ? [] : await SeedStockReads.ShapeAsync(items, db, showCosts: false, cancellationToken);
        var active = shaped
            .Where(item => item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
            .ToList();

        var dueSoon = active.Where(item => item.SowBy is { } sowBy && sowBy <= today.AddDays(30)).ToList();
        if (dueSoon.Count > 0)
        {
            var expired = dueSoon.Any(item => item.SowBy!.Value < today);
            alerts.Add(new Alert(
                "SeedSowBy",
                ServerText.Plural(lang, "alerts.seedSowBy.title", dueSoon.Count),
                ServerText.Get(lang, expired ? "alerts.seedSowBy.whyExpired" : "alerts.seedSowBy.whySoon"),
                "seed-stock",
                dueSoon.Count,
                expired ? "Soon" : "Tidy"));
        }

        if (forOwner && checkPassports)
        {
            alerts.AddIfAny(await MissingPassportAlertAsync(db, shaped, liveStock, purposes, lang, cancellationToken));
        }

        alerts.AddIfAny(SeedDetailsAlert(active, lang));

        return alerts;
    }

    private static async Task<Alert?> MissingPassportAlertAsync(
        HortiplannerDbContext db,
        List<SeedStockReads.SeedStockResponse> packets,
        List<ContainerStock> liveStock,
        Dictionary<Guid, BatchPurpose> purposes,
        string lang,
        CancellationToken cancellationToken)
    {
        HashSet<Guid> stillGrowing = packets.Count == 0 ? [] : await MissingSeedPassports.StillGrowingAsync(liveStock, db, cancellationToken);
        var missingSeedPassports = packets.Count(item => MissingSeedPassports.Applies(item, stillGrowing));
        var nurseryBatchIds = liveStock
            .Select(row => row.BatchId)
            .Distinct()
            .Where(id => purposes.GetValueOrDefault(id, BatchPurpose.ForSale) != BatchPurpose.PersonalUse)
            .ToArray();
        var missingBoughtInPassports = nurseryBatchIds.Length == 0
            ? 0
            : await db.Batches.AsNoTracking()
                .Where(batch => nurseryBatchIds.Contains(batch.Id)
                    && batch.Source == BatchSource.BoughtIn
                    && batch.PhytosanitaryCertificateNumber == null
                    && !db.Set<ReceivedPassport>().Any(passport => passport.BatchId == batch.Id && passport.Status != ReceivedPassportStatus.NoLongerValid))
                .CountAsync(cancellationToken);

        var missingPassport = missingSeedPassports + missingBoughtInPassports;
        if (missingPassport == 0)
        {
            return null;
        }

        var (title, why) = (missingBoughtInPassports, missingSeedPassports) switch
        {
            ( > 0, > 0) => (
                ServerText.Plural(lang, "alerts.seedPassportMissing.bothTitle", missingPassport),
                ServerText.Get(lang, "alerts.seedPassportMissing.bothWhy")),
            ( > 0, 0) => (
                ServerText.Plural(lang, "alerts.seedPassportMissing.boughtInTitle", missingBoughtInPassports),
                ServerText.Get(lang, "alerts.seedPassportMissing.boughtInWhy")),
            _ => (
                ServerText.Plural(lang, "alerts.seedPassportMissing.seedTitle", missingSeedPassports),
                ServerText.Get(lang, "alerts.seedPassportMissing.seedWhy")),
        };
        return new Alert("SeedPassportMissing", title, why, "resolve", missingPassport, "Soon");
    }

    private static async Task<Alert?> BatchProvenanceAlertAsync(
        List<ContainerStock> liveStock,
        bool ukRules,
        HortiplannerDbContext db,
        string lang,
        CancellationToken cancellationToken)
    {
        var count = await ResolveQueueEndpoints.CountBatchProvenanceGapsAsync(liveStock, db, cancellationToken);
        return count == 0
            ? null
            : new Alert(
                "BatchProvenanceGap",
                ServerText.Plural(lang, "alerts.batchProvenanceGap.title", count),
                ServerText.Get(lang, ukRules ? "alerts.batchProvenanceGap.why" : "alerts.batchProvenanceGap.whyPlain"),
                "resolve",
                count,
                "Soon");
    }

    private static async Task<List<Alert>> PlantComplianceAlertsAsync(
        List<ContainerStock> liveStock,
        HortiplannerDbContext db,
        string lang,
        CancellationToken cancellationToken)
    {
        var activePlants = await db.Plants.AsNoTracking()
            .Where(plant => plant.ArchivedAt == null)
            .Select(plant => new { plant.Id, plant.BotanicalName, plant.XylellaHost })
            .ToListAsync(cancellationToken);
        if (activePlants.Count == 0)
        {
            return [];
        }

        var activeBatchIds = liveStock.Select(row => row.BatchId).Distinct().ToArray();
        var activeBatchRows = activeBatchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(batch => activeBatchIds.Contains(batch.Id))
                .Select(batch => new { batch.PlantId, batch.Purpose })
                .ToListAsync(cancellationToken);
        var growingPlantIds = activeBatchRows
            .Where(batch => batch.Purpose != BatchPurpose.PersonalUse)
            .Select(batch => batch.PlantId)
            .ToHashSet();
        var personalOnlyPlantIds = activeBatchRows
            .Where(batch => batch.Purpose == BatchPurpose.PersonalUse && !growingPlantIds.Contains(batch.PlantId))
            .Select(batch => batch.PlantId)
            .ToHashSet();

        var alerts = new List<Alert>();
        var botanicalMissing = activePlants.Count(p => growingPlantIds.Contains(p.Id) && !PassportParts.Botanical(p.BotanicalName));
        if (botanicalMissing > 0)
        {
            alerts.Add(new Alert(
                "BotanicalNamesMissing",
                ServerText.Plural(lang, "alerts.botanicalNamesMissing.title", botanicalMissing),
                ServerText.Get(lang, "alerts.botanicalNamesMissing.why"),
                "resolve",
                botanicalMissing,
                "Soon"));
        }

        var uncheckedXylella = activePlants.Where(p => p.XylellaHost is null && !personalOnlyPlantIds.Contains(p.Id)).ToList();
        if (uncheckedXylella.Count > 0)
        {
            var anyGrowing = uncheckedXylella.Any(p => growingPlantIds.Contains(p.Id));
            alerts.Add(new Alert(
                "XylellaChecksMissing",
                ServerText.Plural(lang, "alerts.xylellaChecksMissing.title", uncheckedXylella.Count),
                ServerText.Get(lang, anyGrowing ? "alerts.xylellaChecksMissing.whyGrowing" : "alerts.xylellaChecksMissing.whyCatalogue"),
                "resolve",
                uncheckedXylella.Count,
                anyGrowing ? "Soon" : "Tidy"));
        }

        return alerts;
    }

    private static Alert? SeedDetailsAlert(List<SeedStockReads.SeedStockResponse> active, string lang)
    {
        var sownDetailsMissing = active
            .Where(item => item.RemainingUncertain || (item.PlantId is null && item.BatchCount > 0))
            .ToList();
        if (sownDetailsMissing.Count == 0)
        {
            return null;
        }

        var anyUnmatchedSown = sownDetailsMissing.Any(item => item.PlantId is null && item.BatchCount > 0);
        var title = ServerText.Plural(
            lang,
            anyUnmatchedSown ? "alerts.seedDetailsMissing.unmatchedTitle" : "alerts.seedDetailsMissing.balanceTitle",
            sownDetailsMissing.Count);
        var why = ServerText.Plural(
            lang,
            anyUnmatchedSown ? "alerts.seedDetailsMissing.unmatchedWhy" : "alerts.seedDetailsMissing.balanceWhy",
            sownDetailsMissing.Count);

        return new Alert("SeedDetailsMissing", title, why, "resolve", sownDetailsMissing.Count, "Tidy");
    }

    private static async Task<List<Alert>> ClimateAlertsAsync(HortiplannerDbContext db, TimeProvider clock, string lang, CancellationToken cancellationToken)
    {
        var sensors = await db.Sensors
            .AsNoTracking()
            .Where(sensor => sensor.ArchivedAt == null)
            .Select(sensor => new { sensor.Id, sensor.Name, sensor.LocationId })
            .ToListAsync(cancellationToken);
        if (sensors.Count == 0)
        {
            return [];
        }

        var latestReadings = (await db.Database
            .SqlQuery<LatestSensorReading>($"""
                SELECT s.id AS sensor_id, latest.taken_at, latest.temperature
                FROM sensors s
                CROSS JOIN LATERAL (
                    SELECT sr.taken_at, sr.temperature
                    FROM sensor_readings sr
                    WHERE sr.sensor_id = s.id
                    ORDER BY sr.taken_at DESC, sr.id DESC
                    LIMIT 1
                ) latest
                WHERE s.archived_at IS NULL
                """)
            .ToListAsync(cancellationToken))
            .ToDictionary(reading => reading.SensorId);
        if (latestReadings.Count == 0)
        {
            return [];
        }

        var paths = await PlacePaths.LoadAsync(db, cancellationToken);
        var active = sensors
            .Where(sensor => latestReadings.ContainsKey(sensor.Id))
            .Select(sensor =>
            {
                var reading = latestReadings[sensor.Id];
                var place = paths.GetValueOrDefault(sensor.LocationId);
                return new SensorStatus(
                    sensor.Name,
                    sensor.LocationId,
                    string.IsNullOrWhiteSpace(place) ? sensor.Name : place,
                    reading.TakenAt,
                    reading.Temperature);
            })
            .ToList();

        var now = clock.GetUtcNow();
        var recentSince = now.AddHours(-ClimateRecentHours);
        var alerts = new List<Alert>();
        alerts.AddIfAny(ClimateFrostAlert(active, now, recentSince, lang));
        alerts.AddIfAny(ClimateHotAlert(active, now, recentSince, lang));
        alerts.AddIfAny(ClimateStaleAlert(active, now, now.AddHours(-ClimateStaleHours), lang));
        return alerts;
    }

    private static Alert? ClimateFrostAlert(List<SensorStatus> active, DateTimeOffset now, DateTimeOffset recentSince, string lang)
    {
        var frostPlaces = active
            .Where(sensor => sensor.TakenAt >= recentSince && sensor.Temperature is <= FrostTemperatureC)
            .GroupBy(sensor => sensor.LocationId)
            .Select(group => group.OrderBy(sensor => sensor.Temperature).ThenByDescending(sensor => sensor.TakenAt).First())
            .OrderBy(sensor => sensor.Temperature)
            .ThenBy(sensor => sensor.Place, StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (frostPlaces.Count == 0)
        {
            return null;
        }

        var coldest = frostPlaces[0];
        var title = frostPlaces.Count == 1
            ? ServerText.Format(lang, "alerts.climate.frostTitleOne", ("place", coldest.Place))
            : ServerText.Plural(lang, "alerts.climate.frostTitleMany", frostPlaces.Count);
        var why = frostPlaces.Count == 1
            ? ServerText.Format(lang, "alerts.climate.frostWhyOne",
                ("place", coldest.Place),
                ("temp", AppLanguage.FormatTemperature(coldest.Temperature!.Value, lang)),
                ("age", Age(now, coldest.TakenAt, lang)))
            : ServerText.Format(lang, "alerts.climate.frostWhyMany",
                ("places", ServerText.JoinNames(lang, [.. frostPlaces.Select(place => place.Place)], "alerts.climate.otherPlace")),
                ("coldest", coldest.Place),
                ("temp", AppLanguage.FormatTemperature(coldest.Temperature!.Value, lang)),
                ("age", Age(now, coldest.TakenAt, lang)));
        return new Alert("ClimateFrost", title, why, "climate", frostPlaces.Count, "Problem");
    }

    private static Alert? ClimateHotAlert(List<SensorStatus> active, DateTimeOffset now, DateTimeOffset recentSince, string lang)
    {
        var hotPlaces = active
            .Where(sensor => sensor.TakenAt >= recentSince && sensor.Temperature is >= HighTemperatureC)
            .GroupBy(sensor => sensor.LocationId)
            .Select(group => group.OrderByDescending(sensor => sensor.Temperature).ThenByDescending(sensor => sensor.TakenAt).First())
            .OrderByDescending(sensor => sensor.Temperature)
            .ThenBy(sensor => sensor.Place, StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (hotPlaces.Count == 0)
        {
            return null;
        }

        var hottest = hotPlaces[0];
        var title = hotPlaces.Count == 1
            ? ServerText.Format(lang, "alerts.climate.hotTitleOne", ("place", hottest.Place))
            : ServerText.Plural(lang, "alerts.climate.hotTitleMany", hotPlaces.Count);
        var why = hotPlaces.Count == 1
            ? ServerText.Format(lang, "alerts.climate.hotWhyOne",
                ("place", hottest.Place),
                ("temp", AppLanguage.FormatTemperature(hottest.Temperature!.Value, lang)),
                ("age", Age(now, hottest.TakenAt, lang)))
            : ServerText.Format(lang, "alerts.climate.hotWhyMany",
                ("places", ServerText.JoinNames(lang, [.. hotPlaces.Select(place => place.Place)], "alerts.climate.otherPlace")),
                ("hottest", hottest.Place),
                ("temp", AppLanguage.FormatTemperature(hottest.Temperature!.Value, lang)),
                ("age", Age(now, hottest.TakenAt, lang)));
        return new Alert("ClimateHot", title, why, "climate", hotPlaces.Count, "Soon");
    }

    private static Alert? ClimateStaleAlert(List<SensorStatus> active, DateTimeOffset now, DateTimeOffset staleBefore, string lang)
    {
        var staleSensors = active
            .Where(sensor => sensor.TakenAt < staleBefore)
            .OrderBy(sensor => sensor.TakenAt)
            .ThenBy(sensor => SensorLabel(sensor, lang), StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (staleSensors.Count == 0)
        {
            return null;
        }

        var oldest = staleSensors[0];
        var title = ServerText.Plural(lang, "alerts.climate.staleTitle", staleSensors.Count);
        var why = staleSensors.Count == 1
            ? ServerText.Format(lang, "alerts.climate.staleWhyOne",
                ("sensor", SensorLabel(oldest, lang)),
                ("age", Age(now, oldest.TakenAt, lang)))
            : ServerText.Format(lang, "alerts.climate.staleWhyMany",
                ("sensors", ServerText.JoinNames(lang, [.. staleSensors.Select(s => SensorLabel(s, lang))], "alerts.climate.otherSensor")),
                ("hours", ClimateStaleHours),
                ("oldest", SensorLabel(oldest, lang)),
                ("age", Age(now, oldest.TakenAt, lang)));
        return new Alert("ClimateStale", title, why, "climate", staleSensors.Count, "Soon");
    }

    private static string SensorLabel(SensorStatus sensor, string lang) =>
        string.Equals(sensor.SensorName, sensor.Place, StringComparison.OrdinalIgnoreCase)
            ? sensor.SensorName
            : ServerText.Format(lang, "alerts.climate.sensorInPlace", ("sensor", sensor.SensorName), ("place", sensor.Place));

    private static string Age(DateTimeOffset now, DateTimeOffset when, string lang)
    {
        var elapsed = now - when;
        if (elapsed < TimeSpan.FromMinutes(1))
        {
            return ServerText.Get(lang, "age.justNow");
        }

        if (elapsed < TimeSpan.FromHours(1))
        {
            return ServerText.Plural(lang, "age.minutesAgo", (int)Math.Floor(elapsed.TotalMinutes));
        }

        if (elapsed < TimeSpan.FromDays(1))
        {
            return ServerText.Plural(lang, "age.hoursAgo", (int)Math.Floor(elapsed.TotalHours));
        }

        return ServerText.Plural(lang, "age.daysAgo", (int)Math.Floor(elapsed.TotalDays));
    }

    private sealed record LatestSensorReading(Guid SensorId, DateTimeOffset TakenAt, decimal? Temperature);

    private sealed record SensorStatus(string SensorName, Guid LocationId, string Place, DateTimeOffset TakenAt, decimal? Temperature);

    /// <param name="Kind">What sort of thing it is, so a screen can choose an icon.</param>
    /// <param name="Why">Why it appeared, in words.</param>
    /// <param name="Where">Where to deal with it: "record", "data", "nursery", "register", "plants", "climate", "invoices", "production", "seed-stock", "jobs", "costs" or "resolve".</param>
    /// <param name="Count">How many are behind the title, such as three overdue invoices.</param>
    /// <param name="Level">"Problem" (rose), "Soon" (amber) or "Tidy" (linen), for the card's visual level.</param>
    internal sealed record Alert(string Kind, string Title, string Why, string Where, int Count, string Level);
}
