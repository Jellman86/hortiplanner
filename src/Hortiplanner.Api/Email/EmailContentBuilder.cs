using System.Globalization;
using System.Net;
using System.Text;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Reminders;

namespace Hortiplanner.Api.Email;

/// <summary>Builds clean plain-text and HTML emails in plain UK English without em dashes.</summary>
internal static class EmailContentBuilder
{
    private const int MaxSubjectLength = 280;

    public static OutgoingEmail BuildTestEmail(
        NurserySettings settings,
        string recipientAddress,
        TimeProvider clock)
    {
        var nursery = Clean(settings.NurseryName) ?? "Your nursery";
        var when = FormatMoment(clock.GetUtcNow(), clock);
        var subject = Cap($"{nursery}: test email from Hortiplanner", MaxSubjectLength);

        var text = new StringBuilder();
        text.AppendLine("Hello,");
        text.AppendLine();
        text.AppendLine(CultureInfo.InvariantCulture, $"This is a test email from Hortiplanner for {nursery}.");
        text.AppendLine(CultureInfo.InvariantCulture, $"Sent on {when}.");
        text.AppendLine();
        text.AppendLine("Your outgoing mail settings are working, so inspection checklists and scheduled digests can now be delivered.");

        var bodyHtml = new StringBuilder();
        bodyHtml.Append("<p style=\"margin:0 0 14px;\">Hello,</p>");
        bodyHtml.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 14px;\">This is a test email from Hortiplanner for <strong>{Encode(nursery)}</strong>.</p>");
        bodyHtml.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 14px;color:#4f5d4e;\">Sent on {Encode(when)}.</p>");
        bodyHtml.Append("<div style=\"border:1px solid #dfd3bc;border-radius:8px;background:#fcf8ee;padding:12px 14px;\">");
        bodyHtml.Append("<p style=\"margin:0;\">Your outgoing mail settings are working, so inspection checklists and scheduled digests can now be delivered.</p>");
        bodyHtml.Append("</div>");

        return new OutgoingEmail([recipientAddress], subject, text.ToString().TrimEnd(), WrapHtmlLayout(nursery, "Test email from Hortiplanner", bodyHtml.ToString()));
    }

    public static OutgoingEmail BuildInspectionReadinessEmail(
        InspectionReadinessEndpoints.InspectionReadinessReport report,
        string? recipientName,
        string? note,
        bool includeOptionalTidying,
        IReadOnlyList<string> recipients,
        TimeProvider clock)
    {
        var nursery = Clean(report.NurseryName) ?? "Nursery";
        var greeting = Clean(recipientName) is { } name ? $"Hi {name}," : "Hello,";
        var cleanedNote = Clean(note);
        var generated = FormatMoment(report.GeneratedAt, clock);

        var requiredTodo = FilterChecks(report.Checks, "Required", pass: false);
        var optionalTodo = includeOptionalTidying ? FilterChecks(report.Checks, "Recommended", pass: false) : [];
        var alreadyGood = report.Checks.Where(check => string.Equals(check.Status, "Pass", StringComparison.Ordinal)).ToList();

        var actionItemCount = requiredTodo.Sum(CountOrOne) + optionalTodo.Sum(CountOrOne);
        var checklist = ChecklistName(report);
        var subject = actionItemCount == 0
            ? Cap($"{nursery}: {checklist} (checks clear)", MaxSubjectLength)
            : Cap($"{nursery}: {checklist} ({Plural(actionItemCount, "item", "items")} to check)", MaxSubjectLength);

        var text = BuildInspectionText(nursery, greeting, report, generated, cleanedNote, requiredTodo, optionalTodo, alreadyGood, includeOptionalTidying);
        var html = BuildInspectionHtml(nursery, greeting, report, generated, cleanedNote, requiredTodo, optionalTodo, alreadyGood, includeOptionalTidying);

        return new OutgoingEmail(recipients, subject, text, html);
    }

    public static OutgoingEmail BuildPlantHealthHoldEmail(
        NurserySettings settings,
        string trayCode,
        string? place,
        string recordedBy,
        string findings,
        IReadOnlyList<string> relatedTrays,
        IReadOnlyList<string> recipients,
        TimeProvider clock)
    {
        var nursery = Clean(settings.NurseryName) ?? "Your nursery";
        var when = FormatMoment(clock.GetUtcNow(), clock);
        var where = string.IsNullOrWhiteSpace(place) ? trayCode : $"{trayCode} ({place})";
        var subject = Cap($"{nursery}: plant health hold recorded on {trayCode}", MaxSubjectLength);

        var text = new StringBuilder();
        text.AppendLine("Hello,");
        text.AppendLine();
        text.AppendLine(CultureInfo.InvariantCulture, $"{recordedBy} put {where} on a plant health hold on {when}.");
        text.AppendLine(CultureInfo.InvariantCulture, $"What they saw: {findings}");
        if (relatedTrays.Count > 0)
        {
            text.AppendLine(CultureInfo.InvariantCulture, $"Related trays also held: {string.Join(", ", relatedTrays)}.");
        }

        text.AppendLine();
        text.AppendLine("Keep these plants isolated. Do not move, sell or treat them without instructions from APHA.");
        text.AppendLine("Report suspected notifiable pests or diseases straight away to APHA on 0300 1000 313, then record the call details on the tray in Hortiplanner.");

        var html = new StringBuilder();
        html.Append("<p style=\"margin:0 0 12px;\">Hello,</p>");
        html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 12px;\"><strong>{Encode(recordedBy)}</strong> put <strong>{Encode(where)}</strong> on a plant health hold on {Encode(when)}.</p>");
        html.Append("<div style=\"margin:0 0 14px;padding:12px 14px;border:1px solid #d9b6b2;border-radius:8px;background:#fdf4f3;\">");
        html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 6px;font-weight:700;color:#a3261b;\">What was seen</p><p style=\"margin:0;\">{Encode(findings)}</p>");
        html.Append("</div>");
        if (relatedTrays.Count > 0)
        {
            html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 12px;\"><strong>Related trays also held:</strong> {Encode(string.Join(", ", relatedTrays))}.</p>");
        }

        html.Append("<p style=\"margin:0 0 10px;\">Keep these plants isolated. Do not move, sell or treat them without instructions from APHA.</p>");
        html.Append("<p style=\"margin:0;\">Report suspected notifiable pests or diseases straight away to APHA on <strong>0300 1000 313</strong>, then record the call details on the tray in Hortiplanner.</p>");
        return new OutgoingEmail(recipients, subject, text.ToString().TrimEnd(), WrapHtmlLayout(nursery, $"Plant health hold on {trayCode}", html.ToString()));
    }

    public static OutgoingEmail BuildAlertDigestEmail(
        NurserySettings settings,
        IReadOnlyList<AlertEndpoints.Alert> alerts,
        InspectionReadinessEndpoints.InspectionReadinessReport report,
        IReadOnlyList<string> recipients,
        TimeProvider clock)
    {
        var nursery = Clean(settings.NurseryName) ?? "Nursery";
        var generated = FormatMoment(clock.GetUtcNow(), clock);
        var subject = alerts.Count == 0 && report.ActionNeededCount == 0 && report.AttentionCount == 0
            ? Cap($"{nursery}: Hortiplanner digest (all clear)", MaxSubjectLength)
            : Cap($"{nursery}: Hortiplanner alerts and {(report.PassportsOn ? "inspection" : "records")} digest", MaxSubjectLength);

        var attentionChecks = report.Checks.Where(check => !string.Equals(check.Status, "Pass", StringComparison.Ordinal)).ToList();
        var text = BuildDigestText(nursery, generated, alerts, report, attentionChecks);
        var html = BuildDigestHtml(nursery, generated, alerts, report, attentionChecks);

        return new OutgoingEmail(recipients, subject, text, html);
    }

    // Without UK plant passports there's no inspection to get ready for, only the nursery's own records to keep straight.
    private static string ChecklistName(InspectionReadinessEndpoints.InspectionReadinessReport report) =>
        report.PassportsOn ? "APHA inspection checklist" : "Nursery records checklist";

    private static string ChecklistOpening(InspectionReadinessEndpoints.InspectionReadinessReport report) =>
        report.PassportsOn ? "Here is the APHA plant health inspection checklist for" : "Here is the nursery records checklist for";

    private static string ToDoHeading(InspectionReadinessEndpoints.InspectionReadinessReport report) =>
        report.PassportsOn ? "Needs doing before the inspection" : "Needs doing";

    private static string BuildInspectionText(
        string nursery,
        string greeting,
        InspectionReadinessEndpoints.InspectionReadinessReport report,
        string generated,
        string? note,
        List<InspectionReadinessEndpoints.InspectionCheck> requiredTodo,
        List<InspectionReadinessEndpoints.InspectionCheck> optionalTodo,
        List<InspectionReadinessEndpoints.InspectionCheck> alreadyGood,
        bool includeOptionalTidying)
    {
        var text = new StringBuilder();
        text.AppendLine(greeting);
        text.AppendLine();
        text.AppendLine(CultureInfo.InvariantCulture, $"{ChecklistOpening(report)} {nursery}, generated on {generated}.");
        if (Clean(report.RegistrationNumber) is { } registrationNumber)
        {
            text.AppendLine(CultureInfo.InvariantCulture, $"APHA operator number: {registrationNumber}");
        }

        if (note is not null)
        {
            text.AppendLine();
            text.AppendLine("Note:");
            text.AppendLine(note);
        }

        AppendTextSection(text, ToDoHeading(report), requiredTodo, includeItems: true);
        if (includeOptionalTidying)
        {
            AppendTextSection(text, "Worth tidying up", optionalTodo, includeItems: true);
        }

        AppendTextSection(text, "Already in good shape", alreadyGood, includeItems: false);
        return text.ToString().TrimEnd();
    }

    private static string BuildInspectionHtml(
        string nursery,
        string greeting,
        InspectionReadinessEndpoints.InspectionReadinessReport report,
        string generated,
        string? note,
        List<InspectionReadinessEndpoints.InspectionCheck> requiredTodo,
        List<InspectionReadinessEndpoints.InspectionCheck> optionalTodo,
        List<InspectionReadinessEndpoints.InspectionCheck> alreadyGood,
        bool includeOptionalTidying)
    {
        var html = new StringBuilder();
        html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 12px;\">{Encode(greeting)}</p>");
        html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 12px;\">{ChecklistOpening(report)} <strong>{Encode(nursery)}</strong>, checked on {Encode(generated)}.</p>");

        if (Clean(report.RegistrationNumber) is { } registrationNumber)
        {
            html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 12px;color:#4f5d4e;\">APHA operator number: <strong>{Encode(registrationNumber)}</strong></p>");
        }

        if (note is not null)
        {
            html.Append("<div style=\"margin:0 0 16px;padding:12px 14px;border:1px solid #dfd3bc;border-radius:8px;background:#fcf8ee;\">");
            html.Append("<p style=\"margin:0 0 4px;font-weight:700;\">Personal note</p>");
            html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0;white-space:pre-line;\">{Encode(note)}</p>");
            html.Append("</div>");
        }

        AppendHtmlSection(html, ToDoHeading(report), requiredTodo, "#a3261b", "#fdf4f3", includeItems: true, "All required checks in Hortiplanner are currently clear.");
        if (includeOptionalTidying)
        {
            AppendHtmlSection(html, "Worth tidying up", optionalTodo, "#944420", "#fcf8ee", includeItems: true, "No optional tidy-up items are waiting.");
        }

        AppendHtmlSection(html, "Already in good shape", alreadyGood, "#245c34", "#f2f7f1", includeItems: false, "Nothing has passed yet.");
        return WrapHtmlLayout(nursery, ChecklistName(report), html.ToString());
    }

    private static string ToReviewHeading(InspectionReadinessEndpoints.InspectionReadinessReport report) =>
        report.PassportsOn ? "Inspection checks to review" : "Records to review";

    private static string BuildDigestText(
        string nursery,
        string generated,
        IReadOnlyList<AlertEndpoints.Alert> alerts,
        InspectionReadinessEndpoints.InspectionReadinessReport report,
        List<InspectionReadinessEndpoints.InspectionCheck> attentionChecks)
    {
        var text = new StringBuilder();
        text.AppendLine("Hello,");
        text.AppendLine();
        text.AppendLine(CultureInfo.InvariantCulture, $"Here is your Hortiplanner {(report.PassportsOn ? "alert and inspection readiness" : "alert and records")} digest for {nursery} ({generated}).");
        text.AppendLine();
        text.AppendLine(CultureInfo.InvariantCulture, $"Hortiplanner checks: {report.ReadyCount} clear, {report.AttentionCount} worth checking, {report.ActionNeededCount} needing action.");
        text.AppendLine();
        text.AppendLine("Needs a look:");
        if (alerts.Count == 0)
        {
            text.AppendLine("- Nothing needs a look right now.");
        }
        else
        {
            foreach (var alert in alerts)
            {
                text.AppendLine(CultureInfo.InvariantCulture, $"- {alert.Title}: {alert.Why}");
            }
        }

        if (attentionChecks.Count > 0)
        {
            text.AppendLine();
            text.AppendLine(CultureInfo.InvariantCulture, $"{ToReviewHeading(report)}:");
            foreach (var check in attentionChecks)
            {
                text.AppendLine(CultureInfo.InvariantCulture, $"- {check.Title} ({check.Priority}): {check.Summary}");
                AppendTextCheckItems(text, check, limit: 8);
            }
        }

        return text.ToString().TrimEnd();
    }

    private static string BuildDigestHtml(
        string nursery,
        string generated,
        IReadOnlyList<AlertEndpoints.Alert> alerts,
        InspectionReadinessEndpoints.InspectionReadinessReport report,
        List<InspectionReadinessEndpoints.InspectionCheck> attentionChecks)
    {
        var html = new StringBuilder();
        html.Append("<p style=\"margin:0 0 12px;\">Hello,</p>");
        html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 14px;\">Here is your Hortiplanner {(report.PassportsOn ? "alert and inspection readiness" : "alert and records")} digest for <strong>{Encode(nursery)}</strong> ({Encode(generated)}).</p>");
        html.Append("<div style=\"margin:0 0 16px;padding:12px 14px;border:1px solid #e2ddd0;border-radius:8px;background:#faf8f2;\">");
        html.Append("<p style=\"margin:0 0 4px;font-weight:700;\">Hortiplanner checks summary</p>");
        html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0;\">{report.ReadyCount} clear, {report.AttentionCount} worth checking, {report.ActionNeededCount} needing action.</p>");
        html.Append("</div>");
        html.Append("<h2 style=\"margin:16px 0 8px;font-size:16px;color:#18261c;\">Needs a look</h2>");
        if (alerts.Count == 0)
        {
            html.Append("<p style=\"margin:0 0 14px;color:#4f5d4e;\">Nothing needs a look right now.</p>");
        }
        else
        {
            html.Append("<ul style=\"margin:0 0 16px;padding-left:18px;\">");
            foreach (var alert in alerts)
            {
                html.Append(CultureInfo.InvariantCulture, $"<li style=\"margin:0 0 8px;\"><strong>{Encode(alert.Title)}</strong><br><span style=\"color:#4f5d4e;\">{Encode(alert.Why)}</span></li>");
            }
            html.Append("</ul>");
        }

        if (attentionChecks.Count > 0)
        {
            AppendHtmlSection(html, ToReviewHeading(report), attentionChecks, "#944420", "#fcf8ee", includeItems: true, "All checks are clear.");
        }

        return WrapHtmlLayout(nursery, report.PassportsOn ? "Alerts and inspection digest" : "Alerts and records digest", html.ToString());
    }

    private static void AppendTextSection(
        StringBuilder text,
        string heading,
        List<InspectionReadinessEndpoints.InspectionCheck> checks,
        bool includeItems)
    {
        text.AppendLine();
        text.AppendLine(heading);
        text.AppendLine(new string('-', heading.Length));

        if (checks.Count == 0)
        {
            text.AppendLine("None.");
            return;
        }

        foreach (var check in checks)
        {
            text.AppendLine(CultureInfo.InvariantCulture, $"* {check.Title}: {check.Summary}");
            if (includeItems && check.Items.Count > 0)
            {
                AppendTextCheckItems(text, check, limit: check.Items.Count);
            }
        }
    }

    private static void AppendTextCheckItems(StringBuilder text, InspectionReadinessEndpoints.InspectionCheck check, int limit)
    {
        foreach (var item in check.Items.Take(limit))
        {
            var code = string.IsNullOrWhiteSpace(item.Code) ? string.Empty : $"[{item.Code}] ";
            text.AppendLine(CultureInfo.InvariantCulture, $"  - {code}{item.Label}: {item.Detail}");
        }

        var shown = Math.Min(limit, check.Items.Count);
        if (check.Count > shown)
        {
            text.AppendLine(CultureInfo.InvariantCulture, $"  - Plus {check.Count - shown} more listed in Hortiplanner.");
        }
    }

    private static void AppendHtmlSection(
        StringBuilder html,
        string heading,
        List<InspectionReadinessEndpoints.InspectionCheck> checks,
        string accentColor,
        string surfaceColor,
        bool includeItems,
        string emptyMessage)
    {
        html.Append(CultureInfo.InvariantCulture, $"<h2 style=\"margin:18px 0 8px;font-size:16px;color:#18261c;\">{Encode(heading)}</h2>");
        if (checks.Count == 0)
        {
            html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 12px;color:#4f5d4e;\">{Encode(emptyMessage)}</p>");
            return;
        }

        foreach (var check in checks)
        {
            html.Append(CultureInfo.InvariantCulture, $"<div style=\"margin:0 0 10px;padding:12px 14px;border:1px solid #e2ddd0;border-radius:8px;background:{surfaceColor};\">");
            html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0 0 4px;font-weight:700;color:{accentColor};\">{Encode(check.Title)}</p>");
            html.Append(CultureInfo.InvariantCulture, $"<p style=\"margin:0;color:#18261c;\">{Encode(check.Summary)}</p>");

            if (includeItems && check.Items.Count > 0)
            {
                AppendHtmlCheckItems(html, check);
            }

            html.Append("</div>");
        }
    }

    private static void AppendHtmlCheckItems(StringBuilder html, InspectionReadinessEndpoints.InspectionCheck check)
    {
        html.Append("<ul style=\"margin:8px 0 0;padding-left:18px;color:#18261c;\">");
        foreach (var item in check.Items)
        {
            var codeHtml = string.IsNullOrWhiteSpace(item.Code)
                ? string.Empty
                : $"<code style=\"background:#fffdf8;border:1px solid #e2ddd0;border-radius:4px;padding:1px 5px;font-size:12px;\">{Encode(item.Code)}</code> ";
            html.Append(CultureInfo.InvariantCulture, $"<li style=\"margin:0 0 5px;\">{codeHtml}<strong>{Encode(item.Label)}</strong>: {Encode(item.Detail)}</li>");
        }

        if (check.Count > check.Items.Count)
        {
            html.Append(CultureInfo.InvariantCulture, $"<li style=\"margin:0;color:#4f5d4e;\">Plus {check.Count - check.Items.Count} more listed in Hortiplanner.</li>");
        }

        html.Append("</ul>");
    }

    private static List<InspectionReadinessEndpoints.InspectionCheck> FilterChecks(
        List<InspectionReadinessEndpoints.InspectionCheck> checks,
        string priority,
        bool pass) =>
        checks.Where(check => string.Equals(check.Priority, priority, StringComparison.Ordinal)
            && string.Equals(check.Status, "Pass", StringComparison.Ordinal) == pass).ToList();

    private static int CountOrOne(InspectionReadinessEndpoints.InspectionCheck check) =>
        check.Count > 0 ? check.Count : 1;

    private static string WrapHtmlLayout(string nurseryName, string title, string innerHtml) =>
        $"""
        <!DOCTYPE html>
        <html lang="en">
        <head><meta charset="utf-8"><title>{Encode(title)}</title></head>
        <body style="margin:0;padding:20px;background:#f5f2e9;color:#18261c;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.5;">
          <div style="max-width:680px;margin:0 auto;background:#fffdf8;border:1px solid #e2ddd0;border-radius:10px;padding:22px 24px;">
            <p style="margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#4f5d4e;">{Encode(nurseryName)} · Hortiplanner</p>
            <h1 style="margin:0 0 16px;font-size:21px;line-height:1.25;color:#18261c;">{Encode(title)}</h1>
            {innerHtml}
          </div>
        </body>
        </html>
        """;

    private static string Encode(string value) => WebUtility.HtmlEncode(value);

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static string Cap(string value, int max) => value.Length <= max ? value : value[..max];

    private static string Plural(int count, string one, string many) => count == 1 ? $"1 {one}" : $"{count} {many}";

    private static string FormatMoment(DateTimeOffset moment, TimeProvider clock)
    {
        var local = TimeZoneInfo.ConvertTime(moment, clock.LocalTimeZone);
        return local.ToString("d MMM yyyy 'at' HH:mm", CultureInfo.GetCultureInfo("en-GB"));
    }
}
