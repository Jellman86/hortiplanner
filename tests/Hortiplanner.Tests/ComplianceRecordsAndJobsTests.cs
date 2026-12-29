using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Regression and edge-case tests for Batch D Group 5:
/// C-10 (treatments automatically capture crop, MAPP number, list by date &amp; CSV),
/// E-08 (yearly calendar-date jobs across leap years &amp; owner-only jobs),
/// E-07 (VAT registration threshold warning &amp; tax-year / date-filtered money export).
/// </summary>
public sealed class ComplianceRecordsAndJobsTests(PostgresFixture database)
{
    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    [Fact]
    public async Task C10_treatments_list_and_csv_include_crop_mapp_number_dose_area_and_person()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 15, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", variety = "Hidcote", botanicalName = "Lavandula angustifolia" });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-10),
            plantId = plant,
            quantity = 20,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var tray = started.GetProperty("containerId").GetGuid();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/treatments", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            product = "SB Plant Invigorator",
            mappNumber = "MAPP 19999",
            dose = "10 ml in 5 litres",
            area = "Bench A",
        }));

        var list = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/treatments?from=2026-12-01&to=2026-12-31"), Cancellation)).EnumerateArray().ToList();
        var item = Assert.Single(list);
        Assert.Equal("SB Plant Invigorator", item.GetProperty("product").GetString());
        Assert.Equal("MAPP 19999", item.GetProperty("mappNumber").GetString());
        Assert.Equal("Bench A", item.GetProperty("area").GetString());
        Assert.Contains("Lavender 'Hidcote'", item.GetProperty("crop").GetString(), StringComparison.Ordinal);

        var csv = await nursery.Owner.GetStringAsync(Route("/api/treatments/export.csv?from=2026-12-01&to=2026-12-31"), Cancellation);
        Assert.Contains("MAPP number", csv, StringComparison.Ordinal);
        Assert.Contains("Lavender 'Hidcote'", csv, StringComparison.Ordinal);
        Assert.Contains("MAPP 19999", csv, StringComparison.Ordinal);

        using var staffTreatments = await nursery.Staff.GetAsync(Route("/api/treatments"), Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, staffTreatments.StatusCode);
    }

    [Fact]
    public async Task E08_yearly_jobs_do_not_drift_on_leap_years_and_owner_only_jobs_stay_hidden_from_staff()
    {
        var clock = new TestClock(new DateTimeOffset(2027, 4, 30, 9, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);

        var jobId = Json(await PostForTextAsync(nursery.Owner, "/api/jobs", new
        {
            title = "Check your registration details with APHA",
            everyDays = 365,
            yearlyMonth = 4,
            yearlyDay = 30,
            ownerOnly = true,
            firstDue = new DateOnly(2027, 4, 30),
        })).GetProperty("id").GetGuid();

        // Hidden from staff jobs list & alerts, and staff cannot mark it done.
        Assert.Empty((await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/jobs"), Cancellation)).EnumerateArray());
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, $"/api/jobs/{jobId}/done", new { }));

        // Owner marks it done on 30 April 2027 -> next due is 30 April 2028 (leap year: NOT 29 April!).
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/jobs/{jobId}/done", new { }));
        var ownerJob = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/jobs"), Cancellation)).EnumerateArray());
        Assert.Equal("2028-04-30", ownerJob.GetProperty("nextDue").GetString());

        // 29 Feb yearly job clamps cleanly to 28 Feb in non-leap year 2025.
        Assert.Equal(new DateOnly(2025, 2, 28), Hortiplanner.Api.Reminders.JobDates.NextYearlyAfter(new DateOnly(2024, 2, 29), 2, 29, new DateOnly(2024, 2, 29)));
    }

    [Fact]
    public async Task E07_money_summary_tracks_vat_threshold_and_csv_supports_date_range()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);

        // Previous tax year taking (should be excluded from 2026/27 tax year export).
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new { takenOn = new DateOnly(2026, 3, 20), amount = 5000m, notes = "Old tax year" }));
        // Rolling 12 months takings pushing over £75,000, then £85,000, then £90,000.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new { takenOn = new DateOnly(2026, 6, 1), amount = 71000m, notes = "Summer" }));

        var at76k = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
        Assert.Equal(76000m, at76k.GetProperty("rolling12MonthsIncome").GetDecimal());
        Assert.Equal("Approaching", at76k.GetProperty("vatThresholdLevel").GetString());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new { takenOn = new DateOnly(2026, 9, 1), amount = 10000m, notes = "Autumn" }));
        var at86k = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
        Assert.Equal("NearLimit", at86k.GetProperty("vatThresholdLevel").GetString());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new { takenOn = new DateOnly(2026, 11, 1), amount = 5000m, notes = "Winter" }));
        var at91k = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
        Assert.Equal("Exceeded", at91k.GetProperty("vatThresholdLevel").GetString());

        // Date-filtered CSV for UK tax year 2026/27 (6 April 2026 to 5 April 2027) excludes 20 March 2026.
        var csv = await nursery.Owner.GetStringAsync(Route("/api/money/export.csv?from=2026-04-06&to=2027-04-05"), Cancellation);
        Assert.Contains("Summer", csv, StringComparison.Ordinal);
        Assert.DoesNotContain("Old tax year", csv, StringComparison.Ordinal);
    }
}
