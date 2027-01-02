using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Email;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Regression and edge-case tests for Batch D Group 4 (Holds):
/// E-05 (APHA call recording, mistake release, sibling origin tray, immediate hold email),
/// C-07 (backdated pre-hold treatment + owner inspector-ordered move &amp; treatment, while keeping sales/transfers blocked).
/// </summary>
public sealed class ComplianceHoldsTests(PostgresFixture database)
{
    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<(Guid Batch, Guid Tray, string Label)> StartBatchAsync(
        TwoPersonNursery nursery, string name, string botanical, DateTimeOffset at, Guid? locationId = null)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = name, botanicalName = botanical, xylellaHost = false });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = at,
            plantId = plant,
            quantity = 30,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            locationId,
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid(), started.GetProperty("labelCode").GetString()!);
    }

    [Fact]
    public async Task E05_hold_tracks_origin_tray_apha_report_and_mistake_release()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 10, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var (batch, originTray, originLabel) = await StartBatchAsync(nursery, "Geranium", "Geranium wallichianum", clock.GetUtcNow().AddDays(-10));
        var sibling = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{originTray}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-5),
            type = "PottedOn",
            batchId = batch,
            quantity = 10,
            containerKind = "PotGroup",
        })).GetProperty("containerId").GetGuid();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{originTray}/plant-health", new { eventId = Guid.NewGuid(), outcome = "Suspected", findings = "Unusual leaf spotting." }));

        var siblingHealth = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{sibling}/plant-health"), Cancellation);
        Assert.True(siblingHealth.GetProperty("onHold").GetBoolean());
        Assert.Equal(originLabel, siblingHealth.GetProperty("originTrayCode").GetString());

        var holdId = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{originTray}/plant-health"), Cancellation)).GetProperty("releaseHoldId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{originTray}/plant-health/apha-report", new
        {
            eventId = Guid.NewGuid(),
            holdId,
            reportedBy = "Sam Fielding",
            reportedOn = new DateOnly(2026, 12, 10),
            reference = "APHA-2026-991",
            notes = "Inspector visiting tomorrow morning.",
        }));
        var afterReport = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{originTray}/plant-health"), Cancellation);
        Assert.True(afterReport.GetProperty("onHold").GetBoolean());
        Assert.Equal("APHA-2026-991", afterReport.GetProperty("aphaReport").GetProperty("reference").GetString());

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, $"/api/containers/{originTray}/plant-health", new { eventId = Guid.NewGuid(), outcome = "Released", releaseKind = "Mistake", findings = "Wrong tray.", holdId }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{originTray}/plant-health", new { eventId = Guid.NewGuid(), outcome = "Released", releaseKind = "Mistake", findings = "False alarm: wind scorch.", holdId }));

        var register = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/passport-register"), Cancellation);
        Assert.Contains(register.GetProperty("examinations").EnumerateArray(), e => e.GetProperty("findings").GetString()!.Contains("mistake", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task C07_held_tray_accepts_pre_hold_treatment_and_owner_inspector_ordered_move_and_treatment_only()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 10, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var house = await AddAsync(nursery.Owner, "/api/locations", new { name = "House 1", kind = "Greenhouse", parentId = site });
        var isolation = await AddAsync(nursery.Owner, "/api/locations", new { name = "Isolation Bay", kind = "Greenhouse", parentId = site });
        var (batch, tray, _) = await StartBatchAsync(nursery, "Lavender", "Lavandula angustifolia", new DateTimeOffset(2026, 11, 20, 9, 0, 0, TimeSpan.Zero), house);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/plant-health", new { eventId = Guid.NewGuid(), outcome = "Suspected", findings = "Suspected pest." }));

        // Pre-hold treatment accepted; ordinary post-hold treatment/move refused.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/treatments", new { eventId = Guid.NewGuid(), occurredAt = new DateTimeOffset(2026, 12, 1, 10, 0, 0, TimeSpan.Zero), product = "SB Plant Invigorator", dose = "10 ml in 1 litre", area = "Bench A" }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/treatments", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow().AddHours(1), product = "Approved Spray", dose = "5 ml", area = "Isolation Bay" }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/move", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow().AddHours(1), locationId = isolation }));

        // Staff forbidden; owner with inspector instruction allowed for move & treatment only.
        var instruction = new { who = "Inspector Jones", instructedOn = new DateOnly(2026, 12, 10), note = "Isolate and treat" };
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/move", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow().AddHours(2), locationId = isolation, inspectorInstruction = instruction }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/move", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow().AddHours(2), locationId = isolation, inspectorInstruction = instruction }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/treatments", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow().AddHours(3), product = "Approved Spray", dose = "5 ml", area = "Isolation Bay", inspectorInstruction = instruction }));

        // Sales stay strictly blocked.
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/sold", new { eventId = Guid.NewGuid(), occurredAt = clock.GetUtcNow().AddHours(4), batchId = batch, quantity = 2 }));
    }

    private sealed class CapturingEmailSender(IConfiguration configuration, EmailSecrets secrets) : IEmailSender
    {
        public List<OutgoingEmail> Sent { get; } = [];
        public EffectiveEmailConfig ResolveConfig(NurserySettings settings) => SmtpEmailSender.ResolveEffectiveConfig(configuration, secrets, settings);
        public Task<EmailSendResult> SendAsync(EffectiveEmailConfig config, OutgoingEmail message, CancellationToken cancellationToken)
        {
            Sent.Add(message);
            return Task.FromResult(new EmailSendResult(true, null));
        }
    }

    [Fact]
    public async Task E05_recording_a_suspected_hold_emails_owner_and_hides_customers_from_staff()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 10, 10, 0, 0, TimeSpan.Zero));
        CapturingEmailSender? sender = null;
        await using var nursery = await TwoPersonNursery.CreateAsync(database, configureServices: services =>
        {
            services.RemoveAll<IEmailSender>();
            services.AddSingleton<IEmailSender>(sp => sender = new CapturingEmailSender(sp.GetRequiredService<IConfiguration>(), sp.GetRequiredService<EmailSecrets>()));
        }, clock: clock);

        using (var smtp = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/email"), new
        {
            smtpHost = "smtp.example.test",
            smtpPort = 587,
            smtpSecurity = "StartTls",
            fromAddress = "nursery@example.test",
            digestEnabled = false,
            digestFrequency = "Weekly",
            digestRecipients = "owner@example.test",
        }, Cancellation))
        {
            smtp.EnsureSuccessStatusCode();
        }

        var (batch, tray, label) = await StartBatchAsync(nursery, "Rosemary", "Salvia rosmarinus", clock.GetUtcNow().AddDays(-10));
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop Garden Centre" });
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/invoices", new { customerId = customer, lines = new[] { new { description = "Rosemary", quantity = 4, unitPrice = 3m, vatRate = 0m, containerId = tray, batchId = batch } } }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/plant-health", new { eventId = Guid.NewGuid(), outcome = "Suspected", findings = "Scorched leaves." }));

        var email = Assert.Single(sender!.Sent);
        Assert.Contains(label, email.Subject, StringComparison.Ordinal);
        Assert.Contains("0300 1000 313", email.TextBody, StringComparison.Ordinal);

        var ownerHealth = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{tray}/plant-health"), Cancellation);
        Assert.Contains(ownerHealth.GetProperty("onwardRecipients").EnumerateArray(), r => string.Equals(r.GetProperty("recipient").GetString(), "Hilltop Garden Centre", StringComparison.Ordinal));
        var staffHealth = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{tray}/plant-health"), Cancellation);
        Assert.False(staffHealth.TryGetProperty("onwardRecipients", out _));
    }
}
