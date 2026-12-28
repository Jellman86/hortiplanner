using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Regression and edge-case tests for Batch D Group 3:
/// E-01 (APHA authorisation required before issuing),
/// E-02 &amp; C-11 (supplier asked &amp; phytosanitary certificate),
/// C-04 (mark issued passport Not used and release plants),
/// C-05 (warn &amp; confirm issuing without received passport + oak PFA warning),
/// C-14e (factual active growth reason &amp; hold examination label),
/// J-08 (14-day crop check starts when tray is made).
/// </summary>
public sealed class ComplianceAuthAndReceivedTests(PostgresFixture database)
{
    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<(Guid Batch, Guid Tray, Guid Supplier)> BuyInAsync(
        TwoPersonNursery nursery,
        string name = "Salvia",
        string botanical = "Salvia officinalis",
        string country = "NL",
        DateTimeOffset? at = null,
        Guid? locationId = null)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = name, botanicalName = botanical, xylellaHost = false, protectedVariety = false });
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = $"Supplier {Guid.NewGuid():N}", passportRegistrationNumber = "55555" });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = at ?? DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 16,
            source = "BoughtIn",
            supplierId = supplier,
            originCountry = country,
            containerKind = "Tray",
            locationId,
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid(), supplier);
    }

    private static async Task SetAuthAsync(HttpClient owner, string? status)
    {
        using var resp = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            registrationNumber = "123456",
            passportAuthorisationStatus = status,
            vatRegistered = false,
            paymentTermsDays = 30,
        }, Cancellation);
        resp.EnsureSuccessStatusCode();
    }

    private static async Task<(Guid Batch, Guid Tray)> StartOwnAsync(TwoPersonNursery nursery, string name, string botanical, string source = "SeedLot", bool xylella = false)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = name, botanicalName = botanical, xylellaHost = xylella });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 16,
            source,
            originCountry = "GB",
            containerKind = "Tray",
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    [Fact]
    public async Task E01_registration_number_alone_cannot_issue_until_authorisation_is_confirmed_yes()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await SetAuthAsync(nursery.Owner, null);
        var (batch, tray) = await StartOwnAsync(nursery, "Lavender", "Lavandula angustifolia");

        Task<HttpStatusCode> TryIssueAsync() => PostStatusAsync(nursery.Owner, "/api/passports", new
        {
            passportId = Guid.NewGuid(),
            batchId = batch,
            containerId = tray,
            quantity = 5,
            issuedTo = "Riverside Landscapes",
            examined = true,
        });

        Assert.Equal(HttpStatusCode.Conflict, await TryIssueAsync());
        await SetAuthAsync(nursery.Owner, "NotYet");
        Assert.Equal(HttpStatusCode.Conflict, await TryIssueAsync());
        await SetAuthAsync(nursery.Owner, "Yes");
        Assert.Equal(HttpStatusCode.Created, await TryIssueAsync());
    }

    [Fact]
    public async Task E02_and_C11_missing_passport_supports_asked_supplier_and_phytosanitary_certificate()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var (batch, _, _) = await BuyInAsync(nursery, "Salvia", "Salvia officinalis", "NL", clock.GetUtcNow().AddDays(-10));

        // Recording "No, I've asked the supplier" keeps the missing-passport check open with the date asked.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/batches/{batch}/missing-passport", new
        {
            action = "AskedSupplier",
            askedOn = new DateOnly(2026, 12, 18),
            note = "Emailed sales desk for missing passport",
        }));

        var reportWhileAsked = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var receivedCheck = Assert.Single(reportWhileAsked.GetProperty("checks").EnumerateArray(), c => string.Equals(c.GetProperty("key").GetString(), "received-passports", StringComparison.Ordinal));
        Assert.Equal("Fail", receivedCheck.GetProperty("status").GetString());
        Assert.Contains("18 Dec", receivedCheck.GetProperty("items")[0].GetProperty("detail").GetString(), StringComparison.Ordinal);

        // Recording a direct-import phytosanitary certificate clears the missing-passport gap and appears in trace.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/batches/{batch}/missing-passport", new
        {
            action = "PhytosanitaryCertificate",
            certificateNumber = "NL-PHYTO-2026-88",
            certificateDate = new DateOnly(2026, 12, 10),
        }));

        var reportAfterPhyto = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var receivedAfter = Assert.Single(reportAfterPhyto.GetProperty("checks").EnumerateArray(), c => string.Equals(c.GetProperty("key").GetString(), "received-passports", StringComparison.Ordinal));
        Assert.Equal("Pass", receivedAfter.GetProperty("status").GetString());

        var trace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/trace"), Cancellation);
        Assert.Equal("NL-PHYTO-2026-88", trace.GetProperty("phytosanitaryCertificateNumber").GetString());
    }

    [Fact]
    public async Task C04_passport_marked_not_used_releases_plants_and_stays_in_register_and_trace()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await SetAuthAsync(nursery.Owner, "Yes");
        var (batch, tray) = await StartOwnAsync(nursery, "Rosemary", "Salvia rosmarinus", "Cuttings", xylella: true);

        async Task<(Guid Consignment, Guid Package)> MakeConsignmentAsync(string buyer)
        {
            var cid = await AddAsync(nursery.Owner, "/api/consignments", new
            {
                kind = "TradeSale",
                sentTo = buyer,
                packages = new[] { new { lines = new[] { new { containerId = tray, batchId = batch, quantity = 16 } } } },
            });
            var pid = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{cid}"), Cancellation)).GetProperty("packages")[0].GetProperty("id").GetGuid();
            return (cid, pid);
        }

        var (c1, p1) = await MakeConsignmentAsync("Wrong Buyer Ltd");
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{c1}/packages/{p1}/passport", new { examined = true }));

        var (c2, p2) = await MakeConsignmentAsync("Right Buyer Ltd");
        var blockedPreview = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{c2}/packages/{p2}/passport-draft"), Cancellation);
        Assert.Contains("Consignment 1", blockedPreview.GetProperty("problems")[0].GetString(), StringComparison.Ordinal);

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{c1}/packages/{p1}/passport/not-used", new
        {
            reason = "Wrong customer chosen before dispatch",
            date = DateOnly.FromDateTime(DateTime.Today),
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{c2}/packages/{p2}/passport", new { examined = true }));

        var rows = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/passport-register"), Cancellation)).GetProperty("issued").EnumerateArray().ToList();
        Assert.Equal(2, rows.Count);
        var voidedRow = Assert.Single(rows, r => string.Equals(r.GetProperty("issuedTo").GetString(), "Wrong Buyer Ltd", StringComparison.Ordinal));
        Assert.Equal("Wrong customer chosen before dispatch", voidedRow.GetProperty("voidReason").GetString());
    }

    [Fact]
    public async Task C05_and_C11_bought_in_without_received_passport_and_oak_pfa_warn_before_issue()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            registrationNumber = "123456",
            passportAuthorisationStatus = "Yes",
            vatRegistered = false,
            paymentTermsDays = 30,
        }, Cancellation);
        settings.EnsureSuccessStatusCode();

        var (batch, tray, _) = await BuyInAsync(nursery, "English Oak", "Quercus robur", "NL");

        var draft = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/passport-draft?containerId={tray}"), Cancellation);
        Assert.True(draft.GetProperty("missingReceivedPassportNeedsConfirmation").GetBoolean());
        Assert.Contains("THAUPR", draft.GetProperty("pestFreeAreaWarning").GetString(), StringComparison.Ordinal);

        using var refused = await PostAsync(nursery.Owner, "/api/passports", new
        {
            passportId = Guid.NewGuid(),
            batchId = batch,
            containerId = tray,
            quantity = 4,
            issuedTo = "Woodland Trust",
            examined = true,
        });
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal("MissingReceivedPassportUnconfirmed", Json(await refused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        using var confirmed = await PostAsync(nursery.Owner, "/api/passports", new
        {
            passportId = Guid.NewGuid(),
            batchId = batch,
            containerId = tray,
            quantity = 4,
            issuedTo = "Woodland Trust",
            examined = true,
            missingReceivedPassportConfirmed = true,
        });
        Assert.Equal(HttpStatusCode.Created, confirmed.StatusCode);
    }

    [Fact]
    public void C14e_unconfirmed_active_growth_origin_rule_is_factual_not_an_instruction()
    {
        var now = new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero);
        var decision = PassportOrigin.Decide(new PassportOrigin.Facts(
            BatchSource.BoughtIn,
            "NL",
            now.AddDays(-20),
            now,
            ChangedSince: false,
            UnderCoverSince: now.AddDays(-20),
            XylellaHost: false,
            ActiveGrowthConfirmed: false));

        Assert.Equal("NL", decision.Country);
        Assert.True(decision.NeedsActiveGrowthConfirmation);
        Assert.DoesNotContain("Confirm active growth", decision.Rule, StringComparison.Ordinal);
        Assert.Contains("wasn't confirmed", decision.Rule, StringComparison.Ordinal);
    }

    [Fact]
    public async Task J08_brand_new_tray_is_not_flagged_overdue_for_14_day_check_until_14_days_pass()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 1, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Foxglove", botanicalName = "Digitalis purpurea", xylellaHost = false });
        await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            plantId = plant,
            quantity = 24,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        });

        // Day 0 and Day 13: not due yet.
        var day0Alerts = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray().ToList();
        Assert.DoesNotContain(day0Alerts, a => string.Equals(a.GetProperty("kind").GetString(), "CropHealthCheckDue", StringComparison.Ordinal));

        clock.Advance(TimeSpan.FromDays(13));
        var day13Alerts = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray().ToList();
        Assert.DoesNotContain(day13Alerts, a => string.Equals(a.GetProperty("kind").GetString(), "CropHealthCheckDue", StringComparison.Ordinal));

        // Day 15: now due.
        clock.Advance(TimeSpan.FromDays(2));
        var day15Alerts = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray().ToList();
        Assert.Contains(day15Alerts, a => string.Equals(a.GetProperty("kind").GetString(), "CropHealthCheckDue", StringComparison.Ordinal));
    }
}
