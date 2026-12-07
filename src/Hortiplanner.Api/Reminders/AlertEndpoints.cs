using System.Globalization;
using System.Security.Claims;
using Hortiplanner.Api.Accounts;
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

    /// <summary>A batch is given a week from its start before its missing cost is raised, in case it's on its way.</summary>
    private const int NoCostAfterDays = 7;

    public static void MapAlertEndpoints(this IEndpointRouteBuilder app) => app.MapGet("/api/alerts", GetAsync);

    private static Task<List<Alert>> GetAsync(ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken) =>
        ListAsync(db, store, clock, AccountServices.IsOwner(user), cancellationToken);

    private static string Day(DateOnly day) => day.ToString("ddd d MMM yyyy", CultureInfo.GetCultureInfo("en-GB"));

    private static string Plural(int count, string one, string many) => count == 1 ? $"1 {one}" : $"{count} {many}";

    /// <summary>
    /// The list in order: problems first, then things with a date, then jobs, then trays. The owner's includes the
    /// nursery-wide items; staff get jobs due and seedlings to count.
    /// </summary>
    internal static async Task<List<Alert>> ListAsync(HortiplannerDbContext db, EventStore store, TimeProvider clock, bool forOwner, CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var alerts = new List<Alert>();

        // Nothing is raised about a part of Hortiplanner the owner has turned off.
        var off = (await db.GetNurserySettingsAsync(cancellationToken)).FeaturesOff;

        if (forOwner)
        {
            alerts.AddIfAny(await BackupsAsync(db, clock, cancellationToken));
            alerts.AddIfAny(off.Contains(NurseryFeature.Passports) ? null : await RenewalAsync(db, today, cancellationToken));
            alerts.AddIfAny(off.Contains(NurseryFeature.Invoices) ? null : await OverdueInvoicesAsync(db, today, cancellationToken));
        }

        if (!off.Contains(NurseryFeature.Jobs))
        {
            alerts.AddIfAny(forOwner ? await LateJobsAsync(db, today, cancellationToken) : null);
            alerts.AddIfAny(await DueJobsAsync(db, today, cancellationToken));
        }

        var trays = await TraysAsync(db, store, clock, cancellationToken);
        alerts.AddRange(trays.Where(alert => forOwner || string.Equals(alert.Kind, "NotCountedLong", StringComparison.Ordinal)));

        alerts.AddRange(await SeedStockAlertsAsync(db, today, forOwner, !off.Contains(NurseryFeature.Passports), cancellationToken));

        // Tidying up comes last.
        alerts.AddIfAny(forOwner && !off.Contains(NurseryFeature.Costs) ? await NoCostAsync(db, clock, cancellationToken) : null);

        return alerts;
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

    private static async Task<Alert?> RenewalAsync(HortiplannerDbContext db, DateOnly today, CancellationToken cancellationToken)
    {
        var renews = (await db.GetNurserySettingsAsync(cancellationToken)).AuthorisationRenewsOn;

        if (renews is not { } date || date > today.AddDays(RenewalWarningDays))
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
    private static async Task<List<Alert>> TraysAsync(HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        var stock = await store.GetStockAsync(cancellationToken);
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

        var ready = stages.Count(stage => stage.Value.Stage == ProductionStage.Ready && now - stage.Value.Since > TimeSpan.FromDays(ReadyTooLongDays));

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
        CancellationToken cancellationToken)
    {
        var items = await db.SeedStock.AsNoTracking().ToListAsync(cancellationToken);
        if (items.Count == 0)
        {
            return [];
        }

        // Never expose costs here; only stock status, sow-by dates and passport compliance are read.
        var shaped = await SeedStockReads.ShapeAsync(items, db, showCosts: false, cancellationToken);
        var active = shaped.Where(item => item.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown).ToList();
        var alerts = new List<Alert>();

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
            var missingPassport = active.Count(item => item.PassportRequirement == SeedPassportRequirement.Required && !item.HasValidPassport);
            if (missingPassport > 0)
            {
                alerts.Add(new Alert(
                    "SeedPassportMissing",
                    $"{Plural(missingPassport, "seed lot needs", "seed lots need")} a received plant passport",
                    "These seeds are on the GB plant passport list and don't have a received passport recorded yet.",
                    "seed-stock",
                    missingPassport,
                    "Soon"));
            }
        }

        alerts.AddIfAny(SeedDetailsAlert(active));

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

    /// <param name="Kind">What sort of thing it is, so a screen can choose an icon.</param>
    /// <param name="Why">Why it appeared, in words.</param>
    /// <param name="Where">Where to deal with it: "record", "data", "nursery", "invoices", "production", "seed-stock", "jobs", "costs" or "resolve".</param>
    /// <param name="Count">How many are behind the title, such as three overdue invoices.</param>
    /// <param name="Level">"Problem" (red), "Soon" (amber) or "Tidy" (blue), for the card's coloured edge.</param>
    internal sealed record Alert(string Kind, string Title, string Why, string Where, int Count, string Level);
}
