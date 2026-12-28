using System.Globalization;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Email;
using Hortiplanner.Api.Localization;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>Loads rich context for an active plant health hold and sends the immediate owner alert email.</summary>
internal static class PlantHealthDetails
{
    internal sealed record HeldTraySummary(Guid ContainerId, string LabelCode, string? Place, bool IsOrigin);

    internal sealed record AphaReportSummary(string ReportedBy, DateOnly ReportedOn, string? Reference, string? Notes, DateTimeOffset RecordedAt);

    internal sealed record HoldContext(
        Guid OriginContainerId,
        string OriginTrayCode,
        DateTimeOffset HoldStartedAt,
        string? HoldFindings,
        IReadOnlyList<HeldTraySummary> RelatedTrays,
        IReadOnlyList<OnwardDeliveries.OnwardRecipient>? OnwardRecipients,
        AphaReportSummary? AphaReport);

    internal static async Task<string?> FirstOwnerNameAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var ownerRoleId = await db.Roles.AsNoTracking()
            .Where(role => role.Name == AccountServices.OwnerRole)
            .Select(role => (Guid?)role.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (ownerRoleId is null)
        {
            return null;
        }

        return await db.Users.AsNoTracking()
            .Where(user => !user.IsTeamAccount && user.ArchivedAt == null
                && db.UserRoles.Any(ur => ur.UserId == user.Id && ur.RoleId == ownerRoleId.Value))
            .OrderBy(user => user.CreatedAt)
            .Select(user => user.UserName)
            .FirstOrDefaultAsync(cancellationToken);
    }

    internal static async Task<HoldContext> LoadContextAsync(
        PlantHealth.Hold originHold, bool isOwner, DateOnly today, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var originCode = await db.Containers.AsNoTracking()
            .Where(tray => tray.Id == originHold.ContainerId)
            .Select(tray => tray.LabelCode)
            .FirstOrDefaultAsync(cancellationToken) ?? ServerText.Say("common.unknownTray");
        HashSet<Guid> descendants = originHold.BatchIds.Length > 0
            ? (await BatchAncestry.DescendantIds(db, originHold.BatchIds).ToListAsync(cancellationToken)).ToHashSet()
            : [];
        var relatedTrays = await LoadRelatedTraysAsync(originHold.ContainerId, descendants, db, store, cancellationToken);
        var onward = isOwner && descendants.Count > 0
            ? (await OnwardDeliveries.LoadAsync([.. descendants], today, db, cancellationToken)).For(descendants)
            : null;
        var aphaReport = await LoadAphaReportAsync(originHold, db, cancellationToken);
        return new HoldContext(originHold.ContainerId, originCode, originHold.OccurredAt, originHold.Findings, relatedTrays, onward, aphaReport);
    }

    private static async Task<List<HeldTraySummary>> LoadRelatedTraysAsync(
        Guid originContainerId, HashSet<Guid> descendants, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        var active = await store.GetStockForBatchesAsync([.. descendants], cancellationToken);
        var containerIds = active
            .Select(row => row.ContainerId)
            .Append(originContainerId)
            .Distinct()
            .ToList();
        var codes = await db.Containers.AsNoTracking()
            .Where(tray => containerIds.Contains(tray.Id))
            .ToDictionaryAsync(tray => tray.Id, tray => tray.LabelCode, cancellationToken);
        var placements = await store.GetPlacementsAsync(containerIds, cancellationToken);
        var paths = await PlacePaths.LoadAsync(db, cancellationToken);

        return containerIds
            .Select(cid => new HeldTraySummary(
                cid,
                codes.GetValueOrDefault(cid) ?? ServerText.Say("common.unknownTray"),
                placements.GetValueOrDefault(cid)?.LocationId is { } locId ? paths.GetValueOrDefault(locId) : null,
                cid == originContainerId))
            .OrderByDescending(row => row.IsOrigin)
            .ThenBy(row => row.LabelCode, StringComparer.Ordinal)
            .ToList();
    }

    private static async Task<AphaReportSummary?> LoadAphaReportAsync(
        PlantHealth.Hold originHold, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var events = await db.Events.AsNoTracking()
            .Where(e => e.Type == EventType.Examined && e.ContainerId == originHold.ContainerId && e.OccurredAt >= originHold.OccurredAt)
            .OrderByDescending(e => e.OccurredAt)
            .ThenByDescending(e => e.RecordedAt)
            .ToListAsync(cancellationToken);
        foreach (var e in events)
        {
            if (ParseAphaReport(e, originHold) is { } report)
            {
                return report;
            }
        }

        return null;
    }

    private static AphaReportSummary? ParseAphaReport(Event e, PlantHealth.Hold hold)
    {
        using var doc = JsonDocument.Parse(e.Payload);
        var root = doc.RootElement;
        if (root.ValueKind != JsonValueKind.Object
            || !root.TryGetProperty("plantHealth", out var kind) || !string.Equals(kind.GetString(), "AphaReported", StringComparison.Ordinal)
            || !root.TryGetProperty("holdId", out var h) || !Guid.TryParse(h.GetString(), out var parsedHold) || !hold.IsNamedBy(parsedHold))
        {
            return null;
        }

        var by = root.TryGetProperty("reportedBy", out var b) ? b.GetString() ?? "Someone" : "Someone";
        var onText = root.TryGetProperty("reportedOn", out var d) ? d.GetString() : null;
        var on = DateOnly.TryParseExact(onText, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)
            ? date
            : DateOnly.FromDateTime(e.OccurredAt.UtcDateTime);
        var reference = root.TryGetProperty("reference", out var r) && r.ValueKind == JsonValueKind.String ? r.GetString() : null;
        var notes = root.TryGetProperty("notes", out var n) && n.ValueKind == JsonValueKind.String ? n.GetString() : null;
        return new AphaReportSummary(by, on, reference, notes, e.RecordedAt);
    }

    internal static async Task TryEmailHoldAlertAsync(
        Guid containerId,
        Guid[] heldBatches,
        string findings,
        string recordedBy,
        HortiplannerDbContext db,
        EventStore store,
        IEmailSender emailSender,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        try
        {
            var settings = await db.GetNurserySettingsAsync(cancellationToken);
            var effective = emailSender.ResolveConfig(settings);
            if (!effective.Configured)
            {
                return;
            }

            var recipients = await OwnerAlertRecipientsAsync(settings, db, cancellationToken);
            if (recipients.Count == 0)
            {
                return;
            }

            HashSet<Guid> descendants = heldBatches.Length > 0
                ? (await BatchAncestry.DescendantIds(db, heldBatches).ToListAsync(cancellationToken)).ToHashSet()
                : [];
            var trays = await LoadRelatedTraysAsync(containerId, descendants, db, store, cancellationToken);
            var origin = trays.FirstOrDefault(row => row.IsOrigin);
            var trayCode = origin?.LabelCode ?? "Unknown tray";
            var related = trays.Where(row => !row.IsOrigin).Select(row => row.Place is null ? row.LabelCode : $"{row.LabelCode} ({row.Place})").ToList();
            var email = EmailContentBuilder.BuildPlantHealthHoldEmail(settings, trayCode, origin?.Place, recordedBy, findings, related, recipients, clock);
            var result = await emailSender.SendAsync(effective, email, cancellationToken);
            db.EmailDeliveries.Add(EmailEndpoints.NewDelivery("PlantHealthHold", recipients, email.Subject, result, sentBy: null, clock.GetUtcNow()));
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (Exception)
        {
            // Never let email delivery trouble undo or fail a saved plant health hold.
        }
    }

    private static async Task<List<string>> OwnerAlertRecipientsAsync(
        NurserySettings settings, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var ownerRoleId = await db.Roles.AsNoTracking()
            .Where(role => role.Name == AccountServices.OwnerRole)
            .Select(role => (Guid?)role.Id)
            .FirstOrDefaultAsync(cancellationToken);
        List<string> ownerEmails = ownerRoleId is null
            ? []
            : await db.Users.AsNoTracking()
                .Where(user => !user.IsTeamAccount && user.ArchivedAt == null && user.Email != null && user.Email != string.Empty
                    && db.UserRoles.Any(ur => ur.UserId == user.Id && ur.RoleId == ownerRoleId.Value))
                .Select(user => user.Email!)
                .ToListAsync(cancellationToken);

        var combined = new List<string>();
        foreach (var raw in ownerEmails)
        {
            if (EmailAddressValidator.TryNormalizeAddress(raw, out var normalized) && !combined.Contains(normalized, StringComparer.OrdinalIgnoreCase))
            {
                combined.Add(normalized);
            }
        }

        if (combined.Count == 0 && !string.IsNullOrWhiteSpace(settings.EmailDigestRecipients))
        {
            var (parsed, _) = EmailAddressValidator.ParseRecipientList(settings.EmailDigestRecipients);
            combined.AddRange(parsed);
        }

        return combined;
    }
}
