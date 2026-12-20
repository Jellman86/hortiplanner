using System.Globalization;
using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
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

    private static Task<List<Alert>> GetAsync(ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken) =>
        ListAsync(db, store, clock, AccountServices.IsOwner(user), cancellationToken);

    private static string Day(DateOnly day) => day.ToString("ddd d MMM yyyy", CultureInfo.GetCultureInfo("en-GB"));

    private static string Plural(int count, string one, string many) => count == 1 ? $"1 {one}" : $"{count} {many}";

    /// <summary>
    /// The list in order: problems first, then climate, then things with a date, then jobs, then trays. The owner's
    /// includes the nursery-wide items; staff get climate alerts, jobs due and seedlings to count.
    /// </summary>
    internal static async Task<List<Alert>> ListAsync(HortiplannerDbContext db, EventStore store, TimeProvider clock, bool forOwner, CancellationToken cancellationToken)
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
            alerts.AddIfAny(await BackupsAsync(db, clock, cancellationToken));
            if (passportsOn)
            {
                var active = liveStock.Where(row => purposes.GetValueOrDefault(row.BatchId, BatchPurpose.ForSale) != BatchPurpose.PersonalUse).ToList();
                alerts.AddRange(await PlantHealthAlertsAsync(db, store, settings, clock, today, active, cancellationToken));
            }
        }

        if (!off.Contains(NurseryFeature.Climate))
        {
            alerts.AddRange(await ClimateAlertsAsync(db, clock, cancellationToken));
        }

        if (forOwner)
        {
            alerts.AddIfAny(off.Contains(NurseryFeature.Invoices) ? null : await OverdueInvoicesAsync(db, today, cancellationToken));
        }

        if (!off.Contains(NurseryFeature.Jobs))
        {
            alerts.AddIfAny(forOwner ? await LateJobsAsync(db, today, cancellationToken) : null);
            alerts.AddIfAny(await DueJobsAsync(db, today, cancellationToken));
        }

        var trays = await TraysAsync(liveStock, purposes, db, clock, cancellationToken);
        alerts.AddRange(trays.Where(alert => forOwner || string.Equals(alert.Kind, "NotCountedLong", StringComparison.Ordinal)));

        alerts.AddRange(await SeedStockAlertsAsync(db, today, forOwner, passportsOn, liveStock, purposes, cancellationToken));

        if (forOwner)
        {
            alerts.AddIfAny(await BatchProvenanceAlertAsync(liveStock, db, cancellationToken));
            if (passportsOn)
            {
                alerts.AddRange(await PlantComplianceAlertsAsync(liveStock, db, cancellationToken));
            }
        }

        // Tidying up comes last.
        alerts.AddIfAny(forOwner && !off.Contains(NurseryFeature.Costs) ? await NoCostAsync(db, clock, cancellationToken) : null);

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
    private static async Task<Alert?> BackupsAsync(HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var health = await BackupStatusEndpoints.GetStatusAsync(db, clock, cancellationToken);

        return health.Healthy
            ? null
            : health.Known
                ? new Alert("BackupsStopped", "The backups may have stopped", "The nursery's records aren't being protected until this is put right.", "data", 1, "Problem")
                : new Alert("BackupsStopped", "Hortiplanner has never heard from the backups", "Please check that the nursery's records are being backed up.", "data", 1, "Problem");
    }

    private static async Task<Alert?> LateJobsAsync(HortiplannerDbContext db, DateOnly today, CancellationToken cancellationToken)
    {
        var late = await db.Jobs.CountAsync(job => job.ArchivedAt == null && job.NextDue < today.AddDays(-JobLateDays), cancellationToken);

        return late == 0
            ? null
            : new Alert(
                "JobsLate",
                $"{Plural(late, "job is", "jobs are")} running late",
                late == 1
                    ? $"It was due more than {JobLateDays} days ago and nobody has ticked it off yet."
                    : $"Each one was due more than {JobLateDays} days ago and hasn't been ticked off yet.",
                "jobs",
                late,
                "Soon");
    }

    private static async Task<Alert?> DueJobsAsync(HortiplannerDbContext db, DateOnly today, CancellationToken cancellationToken)
    {
        var due = await db.Jobs.CountAsync(job => job.ArchivedAt == null && job.NextDue <= today, cancellationToken);

        return due == 0
            ? null
            : new Alert(
                "JobsDue",
                due == 1 ? "1 job is due" : $"{due} jobs are due",
                due == 1
                    ? "It's on Record work, ready to tick off once it's done."
                    : "They're on Record work, ready to tick off as each one is done.",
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
        CancellationToken cancellationToken)
    {
        var alerts = new List<Alert>();
        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        var heldIds = await PlantHealth.HeldContainerIdsAsync(holds, active, db, cancellationToken);
        if (heldIds.Count > 0)
        {
            alerts.Add(new Alert(
                "PlantHealthHold",
                $"{Plural(heldIds.Count, "tray is", "trays are")} on a plant health hold",
                "Keep held plants isolated and check the register before moving or selling them.",
                "register",
                heldIds.Count,
                "Problem"));
        }

        if (active.Count > 0)
        {
            alerts.AddIfAny(OperatorRegistrationAlert(settings));
        }

        alerts.AddIfAny(RenewalAlert(settings, today));

        var due = await PlantHealth.DueAsync(db, store, clock.GetUtcNow(), active, holds, cancellationToken);
        if (due.Count > 0)
        {
            var places = due.Select(t => t.Place ?? t.Code).Distinct(StringComparer.OrdinalIgnoreCase).Take(3);
            alerts.Add(new Alert("CropHealthCheckDue", $"{Plural(due.Count, "tray needs", "trays need")} a crop health check",
                $"Check {string.Join(", ", places)}. These trays have plants without a routine check in the last {PlantHealth.ReminderDays} days.",
                "register", due.Count, "Soon"));
        }

        return alerts;
    }

    private static Alert? OperatorRegistrationAlert(NurserySettings settings)
    {
        var partBMissing = PassportEndpoints.PartB(settings.RegistrationNumber) is null;
        var renewalMissing = settings.AuthorisationRenewsOn is null;
        if (!partBMissing && !renewalMissing)
        {
            return null;
        }

        var (title, why, level) = (partBMissing, renewalMissing) switch
        {
            (true, true) => (
                "Your APHA registration and renewal date are missing",
                "Add your operator registration number and authorisation renewal date under Settings, Nursery details before issuing plant passports.",
                "Problem"),
            (true, false) => (
                "Your APHA operator registration number is missing",
                "Add your professional operator registration number under Settings, Nursery details so Part B can print on UK Plant Passports.",
                "Problem"),
            _ => (
                "Your authorisation renewal date is missing",
                "Record when your plant health passport authorisation renews under Settings, Nursery details.",
                "Soon"),
        };

        return new Alert("OperatorRegistrationMissing", title, why, "nursery", 1, level);
    }

    private static Alert? RenewalAlert(NurserySettings settings, DateOnly today)
    {
        if (settings.AuthorisationRenewsOn is not { } date || date > today.AddDays(RenewalWarningDays))
        {
            return null;
        }

        var days = date.DayNumber - today.DayNumber;
        var why = days < 0
            ? $"It was due on {Day(date)}. Once you've renewed it, add the next renewal date in Nursery details."
            : days == 0
                ? "It's due today. Once it's renewed, add the next date in Nursery details."
                : $"It's due on {Day(date)}, which is in {Plural(days, "day", "days")}. Book the inspection, and once it's renewed, add the next date in Nursery details.";

        return new Alert("Authorisation", "Your plant health authorisation needs renewing", why, "nursery", 1, days < 0 ? "Problem" : "Soon");
    }

    private static async Task<Alert?> NoCostAsync(HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var startedBefore = clock.GetUtcNow().AddDays(-NoCostAfterDays);
        var settled = await db.Batches
            .Where(batch => db.EventLines.Where(line => line.BatchId == batch.Id)
                .Join(db.Events, line => line.EventId, e => e.Id, (line, e) => e.OccurredAt)
                .Min(occurredAt => (DateTimeOffset?)occurredAt) <= startedBefore)
            .Select(batch => batch.Id)
            .ToListAsync(cancellationToken);
        var count = (await BatchCostings.MissingAsync(db, settled, cancellationToken)).Count;

        return count == 0
            ? null
            : new Alert(
                "BatchesNoCost",
                count == 1 ? "1 batch has no cost yet" : $"{count} batches have no cost yet",
                count == 1
                    ? "Nobody has said what its seed or plants cost, so we can't work out what it has made. You can add the cost, or say that it isn't known."
                    : "Nobody has said what their seed or plants cost, so we can't work out what they have made. You can add each cost, or say that it isn't known.",
                "costs",
                count,
                "Tidy");
    }

    private static async Task<Alert?> OverdueInvoicesAsync(HortiplannerDbContext db, DateOnly today, CancellationToken cancellationToken)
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
                $"{Plural(overdue.Count, "invoice is", "invoices are")} overdue",
                overdue.Count == 1
                    ? $"It hasn't been marked as paid, and it was due on {Day(overdue.Min())}."
                    : $"They haven't been marked as paid. The oldest was due on {Day(overdue.Min())}.",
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
            .Count(id => stages.TryGetValue(id, out var stage) && stage.Stage != ProductionStage.Sown && now - stage.Since > TimeSpan.FromDays(UncountedTooLongDays));

        if (uncounted > 0)
        {
            alerts.Add(new Alert(
                "NotCountedLong",
                $"{Plural(uncounted, "tray of seedlings has", "trays of seedlings have")} gone three weeks without a count",
                "We know what was sown, but not how many plants came up. Counting them when you prick them out, or now if you have a minute, keeps the figures accurate.",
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
            && now - stage.Value.Since > TimeSpan.FromDays(ReadyTooLongDays));

        if (ready > 0)
        {
            alerts.Add(new Alert(
                "ReadyTooLong",
                $"{Plural(ready, "tray has", "trays have")} been ready for over four weeks",
                ready == 1
                    ? "It was marked ready for sale more than four weeks ago. It might need selling, potting on, or a look at its price."
                    : "They were marked ready for sale more than four weeks ago. They might need selling, potting on, or a look at their prices.",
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
        CancellationToken cancellationToken)
    {
        var alerts = new List<Alert>();
        var items = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        var active = items.Count == 0
            ? []
            : (await SeedStockReads.ShapeAsync(items, db, showCosts: false, cancellationToken))
                .Where(item => item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown)
                .ToList();

        var dueSoon = active.Where(item => item.SowBy is { } sowBy && sowBy <= today.AddDays(30)).ToList();
        if (dueSoon.Count > 0)
        {
            var expired = dueSoon.Any(item => item.SowBy!.Value < today);
            alerts.Add(new Alert(
                "SeedSowBy",
                $"{Plural(dueSoon.Count, "seed packet is", "seed packets are")} near or past its sow-by date",
                expired
                    ? "Some seed in stock is past its sow-by date. Check whether it is still worth sowing or mark it as discarded."
                    : "Some seed in stock reaches its sow-by date within 30 days. Open Seed stock to check what to sow next.",
                "seed-stock",
                dueSoon.Count,
                expired ? "Soon" : "Tidy"));
        }

        if (forOwner && checkPassports)
        {
            alerts.AddIfAny(await MissingPassportAlertAsync(db, active, liveStock, purposes, cancellationToken));
        }

        alerts.AddIfAny(SeedDetailsAlert(active));

        return alerts;
    }

    private static async Task<Alert?> MissingPassportAlertAsync(
        HortiplannerDbContext db,
        List<SeedStockReads.SeedStockResponse> active,
        List<ContainerStock> liveStock,
        Dictionary<Guid, BatchPurpose> purposes,
        CancellationToken cancellationToken)
    {
        var missingSeedPassports = active.Count(item => !item.OwnSavedSeed && item.PassportRequirement == SeedPassportRequirement.Required && !item.HasValidPassport);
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
                $"{Plural(missingPassport, "bought-in batch or seed lot needs", "bought-in batches and seed lots need")} a received plant passport",
                "These bought-in plants and regulated seeds don't have a received UK plant passport recorded yet."),
            ( > 0, 0) => (
                $"{Plural(missingBoughtInPassports, "bought-in batch needs", "bought-in batches need")} a received plant passport",
                "Bought-in plants for planting need a received UK plant passport recorded."),
            _ => (
                $"{Plural(missingSeedPassports, "seed lot needs", "seed lots need")} a received plant passport",
                "These seeds are on the GB plant passport list and don't have a received passport recorded yet."),
        };
        return new Alert("SeedPassportMissing", title, why, "resolve", missingPassport, "Soon");
    }

    private static async Task<Alert?> BatchProvenanceAlertAsync(
        List<ContainerStock> liveStock,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var count = await ResolveQueueEndpoints.CountBatchProvenanceGapsAsync(liveStock, db, cancellationToken);
        return count == 0
            ? null
            : new Alert(
                "BatchProvenanceGap",
                $"{Plural(count, "active batch has", "active batches have")} missing supplier or invoice details",
                "Open Missing details to link each batch to its seed lot or supplier invoice.",
                "resolve",
                count,
                "Soon");
    }

    private static async Task<List<Alert>> PlantComplianceAlertsAsync(
        List<ContainerStock> liveStock,
        HortiplannerDbContext db,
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
                $"{Plural(botanicalMissing, "growing plant needs", "growing plants need")} a full botanical name",
                "UK Plant Passport Part A needs genus and species, or genus followed by sp. Open Missing details to fill these in automatically.",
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
                $"{Plural(uncheckedXylella.Count, "plant needs", "plants need")} a Xylella host check",
                anyGrowing
                    ? "Confirm whether each plant can carry Xylella fastidiosa before issuing UK Plant Passports, including plants growing now."
                    : "Confirm whether each catalogue plant can carry Xylella fastidiosa for your plant health checks.",
                "resolve",
                uncheckedXylella.Count,
                anyGrowing ? "Soon" : "Tidy"));
        }

        return alerts;
    }

    private static Alert? SeedDetailsAlert(List<SeedStockReads.SeedStockResponse> active)
    {
        var sownDetailsMissing = active
            .Where(item => item.RemainingUncertain || (item.PlantId is null && item.BatchCount > 0))
            .ToList();
        if (sownDetailsMissing.Count == 0)
        {
            return null;
        }

        var anyUnmatchedSown = sownDetailsMissing.Any(item => item.PlantId is null && item.BatchCount > 0);
        var title = anyUnmatchedSown
            ? $"{Plural(sownDetailsMissing.Count, "sown seed packet needs", "sown seed packets need")} details checked"
            : sownDetailsMissing.Count == 1
                ? "1 seed packet needs its remaining amount checked"
                : $"{sownDetailsMissing.Count} seed packets need their remaining amounts checked";
        var why = anyUnmatchedSown
            ? sownDetailsMissing.Count == 1
                ? "A sown seed packet needs its remaining amount checked or a plant matched. Open Missing details to update it in one go."
                : "Some sown seed packets need their remaining amounts checked or a plant matched. Open Missing details to update them in one go."
            : sownDetailsMissing.Count == 1
                ? "Part of this packet was sown without measuring how much was used. Open Missing details to confirm what is left."
                : "Part of these packets was sown without measuring how much was used. Open Missing details to confirm what is left.";

        return new Alert("SeedDetailsMissing", title, why, "resolve", sownDetailsMissing.Count, "Tidy");
    }

    private static async Task<List<Alert>> ClimateAlertsAsync(HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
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

        var sensorIds = sensors.Select(sensor => sensor.Id).ToArray();
        var latestReadings = await db.SensorReadings
            .AsNoTracking()
            .Where(reading => sensorIds.Contains(reading.SensorId))
            .GroupBy(reading => reading.SensorId)
            .Select(group => group.OrderByDescending(reading => reading.TakenAt).ThenByDescending(reading => reading.Id).First())
            .ToDictionaryAsync(reading => reading.SensorId, cancellationToken);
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
        alerts.AddIfAny(ClimateFrostAlert(active, now, recentSince));
        alerts.AddIfAny(ClimateHotAlert(active, now, recentSince));
        alerts.AddIfAny(ClimateStaleAlert(active, now, now.AddHours(-ClimateStaleHours)));
        return alerts;
    }

    private static Alert? ClimateFrostAlert(List<SensorStatus> active, DateTimeOffset now, DateTimeOffset recentSince)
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
            ? $"Frost risk in {coldest.Place}"
            : $"Frost risk in {frostPlaces.Count} places";
        var why = frostPlaces.Count == 1
            ? $"{coldest.Place} is at {TemperatureText(coldest.Temperature!.Value)}, recorded {Age(now, coldest.TakenAt)}. Check heaters and fleece."
            : $"{JoinNames([.. frostPlaces.Select(place => place.Place)], "other place", "other places")} are at or below 2 °C, with {coldest.Place} coldest at {TemperatureText(coldest.Temperature!.Value)}, recorded {Age(now, coldest.TakenAt)}. Check heaters and fleece.";
        return new Alert("ClimateFrost", title, why, "climate", frostPlaces.Count, "Problem");
    }

    private static Alert? ClimateHotAlert(List<SensorStatus> active, DateTimeOffset now, DateTimeOffset recentSince)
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
            ? $"High temperature in {hottest.Place}"
            : $"High temperature in {hotPlaces.Count} places";
        var why = hotPlaces.Count == 1
            ? $"{hottest.Place} reached {TemperatureText(hottest.Temperature!.Value)}, recorded {Age(now, hottest.TakenAt)}. Check vents and watering."
            : $"{JoinNames([.. hotPlaces.Select(place => place.Place)], "other place", "other places")} reached 38 °C or above, with {hottest.Place} hottest at {TemperatureText(hottest.Temperature!.Value)}, recorded {Age(now, hottest.TakenAt)}. Check vents and watering.";
        return new Alert("ClimateHot", title, why, "climate", hotPlaces.Count, "Soon");
    }

    private static Alert? ClimateStaleAlert(List<SensorStatus> active, DateTimeOffset now, DateTimeOffset staleBefore)
    {
        var staleSensors = active
            .Where(sensor => sensor.TakenAt < staleBefore)
            .OrderBy(sensor => sensor.TakenAt)
            .ThenBy(SensorLabel, StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (staleSensors.Count == 0)
        {
            return null;
        }

        var oldest = staleSensors[0];
        var title = staleSensors.Count == 1
            ? "1 climate sensor hasn't reported"
            : $"{staleSensors.Count} climate sensors haven't reported";
        var why = staleSensors.Count == 1
            ? $"{SensorLabel(oldest)} last sent a reading {Age(now, oldest.TakenAt)}. Check its power and connection."
            : $"{JoinNames([.. staleSensors.Select(SensorLabel)], "other sensor", "other sensors")} haven't sent a reading in over {ClimateStaleHours} hours, with {SensorLabel(oldest)} last heard from {Age(now, oldest.TakenAt)}. Check their power and connections.";
        return new Alert("ClimateStale", title, why, "climate", staleSensors.Count, "Soon");
    }

    private static string SensorLabel(SensorStatus sensor) =>
        string.Equals(sensor.SensorName, sensor.Place, StringComparison.OrdinalIgnoreCase)
            ? sensor.SensorName
            : $"{sensor.SensorName} in {sensor.Place}";

    private static string TemperatureText(decimal celsius) =>
        $"{celsius.ToString("0.0", CultureInfo.GetCultureInfo("en-GB"))} °C";

    private static string Age(DateTimeOffset now, DateTimeOffset when)
    {
        var elapsed = now - when;
        if (elapsed < TimeSpan.FromMinutes(1))
        {
            return "just now";
        }

        if (elapsed < TimeSpan.FromHours(1))
        {
            return $"{Plural((int)Math.Floor(elapsed.TotalMinutes), "minute", "minutes")} ago";
        }

        if (elapsed < TimeSpan.FromDays(1))
        {
            return $"{Plural((int)Math.Floor(elapsed.TotalHours), "hour", "hours")} ago";
        }

        return $"{Plural((int)Math.Floor(elapsed.TotalDays), "day", "days")} ago";
    }

    private static string JoinNames(List<string> names, string otherOne, string otherMany) => names.Count switch
    {
        0 => "",
        1 => names[0],
        2 => $"{names[0]} and {names[1]}",
        3 => $"{names[0]}, {names[1]} and {names[2]}",
        _ => $"{names[0]}, {names[1]} and {Plural(names.Count - 2, otherOne, otherMany)}",
    };

    private sealed record SensorStatus(string SensorName, Guid LocationId, string Place, DateTimeOffset TakenAt, decimal? Temperature);

    /// <param name="Kind">What sort of thing it is, so a screen can choose an icon.</param>
    /// <param name="Why">Why it appeared, in words.</param>
    /// <param name="Where">Where to deal with it: "record", "data", "nursery", "register", "plants", "climate", "invoices", "production", "seed-stock", "jobs", "costs" or "resolve".</param>
    /// <param name="Count">How many are behind the title, such as three overdue invoices.</param>
    /// <param name="Level">"Problem" (rose), "Soon" (amber) or "Tidy" (linen), for the card's visual level.</param>
    internal sealed record Alert(string Kind, string Title, string Why, string Where, int Count, string Level);
}
