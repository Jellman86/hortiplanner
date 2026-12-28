using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Regression and edge-case tests for Batch D Group 1:
/// C-01 (missed consignment passports), C-02 (no late passports + past gaps + Sent on in register),
/// C-06 (honest Xylella marking wording), C-08 (home gardener vs business), C-09 (clear checks vs Ready).
/// </summary>
public sealed class CompliancePassportsTests(PostgresFixture database)
{
    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<(Guid Batch, Guid Tray)> SowAsync(TwoPersonNursery nursery, string name, string botanical, DateTimeOffset? at = null)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = name, botanicalName = botanical, xylellaHost = false, protectedVariety = false });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = at ?? DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 40,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    private static async Task RegisterAsync(HttpClient owner, DateOnly? renewsOn = null)
    {
        using var resp = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            address = "1 Nursery Lane",
            registrationNumber = "123456",
            passportAuthorisationStatus = "Yes",
            vatRegistered = false,
            paymentTermsDays = 30,
            authorisationRenewsOn = renewsOn ?? DateOnly.FromDateTime(DateTime.Today.AddDays(180)),
            setsRenewal = true,
        }, Cancellation);
        resp.EnsureSuccessStatusCode();
    }

    private static Task<Guid> AddConsignmentAsync(HttpClient owner, string kind, string sentTo, DateOnly sentOn, Guid tray, Guid batch, int qty) =>
        AddAsync(owner, "/api/consignments", new
        {
            kind,
            sentTo,
            sentOn,
            packages = new[] { new { lines = new[] { new { containerId = tray, batchId = batch, quantity = qty } } } },
        });

    [Fact]
    public async Task C01_unpassported_consignment_sent_today_or_earlier_raises_alert_and_required_check()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner, new DateOnly(2027, 9, 1));
        var (batch, tray) = await SowAsync(nursery, "Coral bells", "Heuchera micrantha", clock.GetUtcNow().AddDays(-30));

        // Past trade consignment (must alert), future trade consignment (not yet), and today's in-person sale (no passport needed).
        var pastId = await AddConsignmentAsync(nursery.Owner, "TradeSale", "Riverside Landscapes", new DateOnly(2026, 12, 1), tray, batch, 5);
        await AddConsignmentAsync(nursery.Owner, "TradeSale", "Future Buyer", new DateOnly(2026, 12, 26), tray, batch, 5);
        await AddConsignmentAsync(nursery.Owner, "InPerson", "Home Gardener", new DateOnly(2026, 12, 25), tray, batch, 2);

        var alerts = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray().ToList();
        var missingAlert = Assert.Single(alerts, alert => string.Equals(alert.GetProperty("kind").GetString(), "ConsignmentPassportMissing", StringComparison.Ordinal));
        Assert.Equal("Problem", missingAlert.GetProperty("level").GetString());
        Assert.Equal(1, missingAlert.GetProperty("count").GetInt32());

        var report = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var check = Assert.Single(report.GetProperty("checks").EnumerateArray(), c => string.Equals(c.GetProperty("key").GetString(), "consignment-passports", StringComparison.Ordinal));
        Assert.Equal("Fail", check.GetProperty("status").GetString());
        Assert.Equal("Required", check.GetProperty("priority").GetString());
        Assert.Equal(1, check.GetProperty("count").GetInt32());

        // Recording what was done moves the gap out of active alerts/checks and keeps it on the consignment.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{pastId}/late-passport-action", new
        {
            actionDate = new DateOnly(2026, 12, 25),
            note = "Spoke to APHA inspector; recorded batch trace and notified buyer.",
        }));

        var alertsAfter = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray().ToList();
        Assert.DoesNotContain(alertsAfter, alert => string.Equals(alert.GetProperty("kind").GetString(), "ConsignmentPassportMissing", StringComparison.Ordinal));
        var reportAfter = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var checkAfter = Assert.Single(reportAfter.GetProperty("checks").EnumerateArray(), c => string.Equals(c.GetProperty("key").GetString(), "consignment-passports", StringComparison.Ordinal));
        Assert.Equal("Pass", checkAfter.GetProperty("status").GetString());

        var details = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{pastId}"), Cancellation);
        Assert.Equal("2026-12-25", details.GetProperty("latePassportActionDate").GetString());
        Assert.Contains("APHA inspector", details.GetProperty("latePassportActionNote").GetString(), StringComparison.Ordinal);
    }

    [Fact]
    public async Task C02_late_passport_is_refused_by_server_unless_date_sent_is_corrected_to_today_or_later()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner, new DateOnly(2027, 9, 1));
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia", clock.GetUtcNow().AddDays(-30));

        var id = await AddAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "TradeSale",
            sentTo = "Riverside Landscapes",
            sentOn = new DateOnly(2026, 12, 3),
            packages = new[] { new { lines = new[] { new { containerId = tray, batchId = batch, quantity = 5 } } } },
        });
        var details = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation);
        var packageId = details.GetProperty("packages")[0].GetProperty("id").GetGuid();

        // Preview and issue must refuse a consignment dated before today.
        var preview = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}/packages/{packageId}/passport-draft"), Cancellation);
        Assert.NotEmpty(preview.GetProperty("problems").EnumerateArray());
        Assert.Contains("3 December", preview.GetProperty("problems")[0].GetString(), StringComparison.Ordinal);

        using var lateIssue = await PostAsync(nursery.Owner, $"/api/consignments/{id}/packages/{packageId}/passport", new { examined = true });
        Assert.Equal(HttpStatusCode.Conflict, lateIssue.StatusCode);
        Assert.Equal("SentInPast", Json(await lateIssue.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        // Correcting the date sent to today lets the passport be issued normally.
        using var fixDate = await nursery.Owner.PutAsJsonAsync(Route($"/api/consignments/{id}/sent-on"), new { sentOn = new DateOnly(2026, 12, 25) }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, fixDate.StatusCode);

        using var issuedToday = await PostAsync(nursery.Owner, $"/api/consignments/{id}/packages/{packageId}/passport", new { examined = true });
        Assert.Equal(HttpStatusCode.Created, issuedToday.StatusCode);

        // Once issued, date sent can no longer be changed.
        using var changeAfterIssue = await nursery.Owner.PutAsJsonAsync(Route($"/api/consignments/{id}/sent-on"), new { sentOn = new DateOnly(2026, 12, 26) }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, changeAfterIssue.StatusCode);

        // Register and issued CSV both include Sent on.
        var register = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/passport-register"), Cancellation);
        var issuedRow = Assert.Single(register.GetProperty("issued").EnumerateArray());
        Assert.Equal("2026-12-25", issuedRow.GetProperty("sentOn").GetString());

        var csv = await nursery.Owner.GetStringAsync(Route("/api/passport-register/issued.csv"), Cancellation);
        Assert.Contains("Sent on", csv, StringComparison.Ordinal);
    }

    [Fact]
    public async Task C06_and_C09_xylella_and_readiness_wording_are_honest_and_separate_law_from_good_practice()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner, new DateOnly(2027, 9, 1));
        await SowAsync(nursery, "Lavender", "Lavandula angustifolia", clock.GetUtcNow().AddDays(-20));

        var report = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var xylella = Assert.Single(report.GetProperty("checks").EnumerateArray(), c => string.Equals(c.GetProperty("key").GetString(), "xylella-checks", StringComparison.Ordinal));
        Assert.DoesNotContain("have been checked for Xylella fastidiosa", xylella.GetProperty("summary").GetString(), StringComparison.Ordinal);
        Assert.Contains("marked as a Xylella host or not", xylella.GetProperty("summary").GetString(), StringComparison.Ordinal);

        var routineChecks = Assert.Single(report.GetProperty("checks").EnumerateArray(), c => string.Equals(c.GetProperty("key").GetString(), "health-examinations", StringComparison.Ordinal));
        Assert.Equal("GoodPractice", routineChecks.GetProperty("basis").GetString());
    }

    [Fact]
    public void C08_in_person_explanation_explicitly_excludes_landscapers_shops_councils_and_charities()
    {
        var (needed, why) = ConsignmentEndpoints.PassportNeeded(ConsignmentKind.InPerson);
        Assert.False(needed);
        Assert.Contains("home gardener", why, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("landscaper", why, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("charity", why, StringComparison.OrdinalIgnoreCase);
    }
}
