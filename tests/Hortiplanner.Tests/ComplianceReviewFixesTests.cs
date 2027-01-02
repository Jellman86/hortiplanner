using System.IO.Compression;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Email;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using UglyToad.PdfPig;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.AssistantTests;

namespace Hortiplanner.Tests;

/// <summary>
/// Regression tests proving each fix from the independent Batch D review (fixes-D.md).
/// </summary>
public sealed class ComplianceReviewFixesTests(PostgresFixture database)
{
    private static readonly string[] PassportPrinterLabels = ["PlantPassport", "PackagePassport"];

    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static string ReadPdfText(byte[] bytes)
    {
        using var pdf = PdfDocument.Open(bytes);
        return string.Join("\n", pdf.GetPages().Select(page => page.Text));
    }

    private static async Task ConfigureAuthorisedNurseryAsync(
        HttpClient owner,
        bool vatRegistered = false,
        string? paymentDetails = null)
    {
        using var settings = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            address = "1 Nursery Lane\nAnytown",
            registrationNumber = "123456",
            passportAuthorisationStatus = "Yes",
            setsAuthorisationStatus = true,
            authorisationRenewsOn = "2027-09-01",
            setsRenewal = true,
            vatRegistered,
            vatNumber = vatRegistered ? "GB123456789" : null,
            paymentTermsDays = 30,
            paymentDetails,
            setsPaymentDetails = paymentDetails is not null,
        }, Cancellation);
        settings.EnsureSuccessStatusCode();
    }

    private static async Task<(Guid PlantId, Guid BatchId, Guid ContainerId)> StartBoughtInDutchLavenderAsync(
        TwoPersonNursery nursery, TestClock clock)
    {
        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var greenhouse = await AddAsync(nursery.Owner, "/api/locations", new { name = "Glasshouse 1", kind = "Greenhouse", parentId = site });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula spica", xylellaHost = false });
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Dutch Plugs BV" });
        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-30),
            plantId = plant,
            supplierId = supplier,
            quantity = 40,
            source = "BoughtIn",
            originCountry = "NL",
            containerKind = "Tray",
            locationId = greenhouse,
        }));
        return (plant, started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    [Fact]
    public async Task Item01_not_used_single_passport_never_prints()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureAuthorisedNurseryAsync(nursery.Owner);
        var (_, batchId, containerId) = await StartBoughtInDutchLavenderAsync(nursery, clock);

        var singleId = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/passports", new
        {
            passportId = singleId,
            batchId,
            containerId,
            quantity = 5,
            issuedTo = "Brookside Garden Centre",
            examined = true,
            missingReceivedPassportConfirmed = true,
        }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/passports/{singleId}/not-used", new
        {
            reason = "Printed with wrong customer",
            date = new DateOnly(2026, 12, 27),
        }));

        using var pdfRes = await nursery.Owner.GetAsync(Route($"/api/labels/passports/{singleId}"), Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, pdfRes.StatusCode);
        var refusal = Json(await pdfRes.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("PassportNotUsed", refusal.GetProperty("problem").GetString());
        var msg = refusal.GetProperty("message").GetString()!;
        Assert.Contains("not used", msg, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("27 December 2026", msg, StringComparison.Ordinal);
        Assert.Contains("new", msg, StringComparison.OrdinalIgnoreCase);

        var printerId = await AddAsync(nursery.Owner, "/api/printers", new
        {
            name = "Bench Zebra",
            language = "Zpl",
            address = "127.0.0.1",
            port = 9100,
            dotsPerInch = 203,
            labels = PassportPrinterLabels,
        });
        using var direct = await PostAsync(nursery.Owner, $"/api/printers/{printerId}/print", new { kind = "PlantPassport", target = singleId.ToString(), copies = 1 });
        Assert.Equal(HttpStatusCode.Conflict, direct.StatusCode);
        Assert.Contains("27 December 2026", Json(await direct.Content.ReadAsStringAsync(Cancellation)).GetProperty("message").GetString()!, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Item01_not_used_package_passport_never_prints_or_mixes_into_replacement()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureAuthorisedNurseryAsync(nursery.Owner);
        var (plantId, batchId, containerId) = await StartBoughtInDutchLavenderAsync(nursery, clock);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Brookside Garden Centre", address = "4 High Street, York" });

        var consignmentId = Json(await PostForTextAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "TradeSale",
            customerId = customer,
            sentOn = new DateOnly(2026, 12, 27),
            packages = new[] { new { lines = new[] { new { containerId, batchId, quantity = 10 } } } },
        })).GetProperty("id").GetGuid();
        var detail = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consignmentId}"), Cancellation);
        var packageId = detail.GetProperty("packages")[0].GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignmentId}/packages/{packageId}/passport", new { examined = true, activeGrowthConfirmed = false, missingReceivedPassportConfirmed = true }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignmentId}/packages/{packageId}/passport/not-used", new { reason = "Wrong botanical name and origin", date = new DateOnly(2026, 12, 27) }));

        using var voidedPdf = await nursery.Owner.GetAsync(Route($"/api/labels/passports/{packageId}"), Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, voidedPdf.StatusCode);
        var refusal = Json(await voidedPdf.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("PassportNotUsed", refusal.GetProperty("problem").GetString());
        Assert.Contains("27 December 2026", refusal.GetProperty("message").GetString()!, StringComparison.Ordinal);

        // Change Part A and Part D (NL -> GB via active growth), then reissue on the SAME package.
        using var editPlant = await nursery.Owner.PutAsJsonAsync(Route($"/api/plants/{plantId}"), new { commonName = "Lavender", botanicalName = "Lavandula angustifolia", xylellaHost = false }, Cancellation);
        editPlant.EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignmentId}/packages/{packageId}/passport", new { examined = true, activeGrowthConfirmed = true, missingReceivedPassportConfirmed = true }));

        using var replacementPdf = await nursery.Owner.GetAsync(Route($"/api/labels/passports/{packageId}"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, replacementPdf.StatusCode);
        var pdfText = ReadPdfText(await replacementPdf.Content.ReadAsByteArrayAsync(Cancellation));
        Assert.Contains("Lavandula angustifolia", pdfText, StringComparison.Ordinal);
        Assert.Contains("GB", pdfText, StringComparison.Ordinal);
        Assert.DoesNotContain("Lavandula spica", pdfText, StringComparison.Ordinal);
        Assert.DoesNotContain("NL", pdfText, StringComparison.Ordinal);
    }

    private static (decimal Income, decimal Spending) SumMoneyCsv(string csv)
    {
        decimal income = 0m, spending = 0m;
        foreach (var line in csv.Split('\n', StringSplitOptions.RemoveEmptyEntries).Skip(1))
        {
            var cols = line.Split(',');
            var gross = decimal.Parse(cols[7].Trim('"'), System.Globalization.CultureInfo.InvariantCulture);
            if (string.Equals(cols[1].Trim('"'), "Income", StringComparison.Ordinal)) income += gross;
            else spending += gross;
        }

        return (income, spending);
    }

    [Fact]
    public async Task Item02_money_summary_splits_april_at_6_april_and_matches_tax_year_csv()
    {
        var clock = new TestClock(new DateTimeOffset(2027, 5, 10, 12, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "April Seeds Ltd" });
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "April Buyer Ltd", address = "1 Road" });

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new { takenOn = new DateOnly(2026, 4, 6), amount = 100m, notes = "Start 26/27" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new { takenOn = new DateOnly(2027, 4, 5), amount = 200m, notes = "End 26/27" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/invoices", new { customerId = customer, issuedOn = new DateOnly(2027, 4, 5), lines = new[] { new { description = "Salvia", quantity = 10, unitPrice = 5m, vatRate = 0m } } }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new { takenOn = new DateOnly(2027, 4, 6), amount = 500m, notes = "Start 27/28" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/invoices", new { customerId = customer, issuedOn = new DateOnly(2027, 4, 6), lines = new[] { new { description = "Thyme", quantity = 10, unitPrice = 8m, vatRate = 0m } } }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/purchases", new { supplierId = supplier, purchasedOn = new DateOnly(2027, 4, 5), reference = "P-5", lines = new[] { new { description = "Compost", kind = "Sundries", quantity = 1, netCost = 40m, vat = 0m } } }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/purchases", new { supplierId = supplier, purchasedOn = new DateOnly(2027, 4, 6), reference = "P-6", lines = new[] { new { description = "Pots", kind = "Sundries", quantity = 1, netCost = 75m, vat = 0m } } }));

        foreach (var (when, start, end, expectedInc, expectedSpend) in new[]
        {
            (new DateTimeOffset(2027, 4, 3, 10, 0, 0, TimeSpan.Zero), "2026-04-06", "2027-04-05", 350m, 40m),
            (new DateTimeOffset(2027, 4, 5, 10, 0, 0, TimeSpan.Zero), "2026-04-06", "2027-04-05", 350m, 40m),
            (new DateTimeOffset(2027, 4, 6, 10, 0, 0, TimeSpan.Zero), "2027-04-06", "2028-04-05", 580m, 75m),
            (new DateTimeOffset(2027, 5, 10, 10, 0, 0, TimeSpan.Zero), "2027-04-06", "2028-04-05", 580m, 75m),
        })
        {
            clock.Advance(when - clock.GetUtcNow());
            var summary = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
            Assert.Equal(start, summary.GetProperty("taxYearStart").GetString());
            Assert.Equal(end, summary.GetProperty("taxYearEnd").GetString());
            var taxMonths = summary.GetProperty("taxYearMonths").EnumerateArray().ToList();
            Assert.Equal(expectedInc, taxMonths.Sum(m => m.GetProperty("income").GetDecimal()));
            Assert.Equal(expectedSpend, taxMonths.Sum(m => m.GetProperty("spending").GetDecimal()));

            var csv = await nursery.Owner.GetStringAsync(Route($"/api/money/export.csv?from={start}&to={end}"), Cancellation);
            Assert.Equal((expectedInc, expectedSpend), SumMoneyCsv(csv));

            var calApr = Assert.Single(summary.GetProperty("months").EnumerateArray(), m => string.Equals(m.GetProperty("month").GetString(), "2027-04", StringComparison.Ordinal));
            Assert.Equal(830m, calApr.GetProperty("income").GetDecimal());
            Assert.Equal(115m, calApr.GetProperty("spending").GetDecimal());
        }
    }

    [Fact]
    public async Task Item03_vat_invoice_and_credit_note_show_total_vat_and_unregistered_shows_no_vat_wording()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureAuthorisedNurseryAsync(nursery.Owner, vatRegistered: true);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Brookside", address = "4 High Street, York" });

        var vatInvoiceId = Json(await PostForTextAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[]
            {
                new { description = "Plug at 33p", quantity = 3, unitPrice = 0.33m, vatRate = 20m },
                new { description = "Lavender", quantity = 1, unitPrice = 25.00m, vatRate = 20m },
                new { description = "Reduced item", quantity = 3, unitPrice = 1.15m, vatRate = 5m },
                new { description = "Tomato", quantity = 1, unitPrice = 15.00m, vatRate = 0m },
                new { description = "Thyme", quantity = 1, unitPrice = 9.00m, vatRate = 0m },
            },
        })).GetProperty("id").GetGuid();
        var vatCreditId = Json(await PostForTextAsync(nursery.Owner, $"/api/invoices/{vatInvoiceId}/credit")).GetProperty("id").GetGuid();

        foreach (var docId in new[] { vatInvoiceId, vatCreditId })
        {
            var text = ReadPdfText(await nursery.Owner.GetByteArrayAsync(Route($"/api/invoices/{docId}/pdf"), Cancellation));
            Assert.Contains("Net", text, StringComparison.Ordinal);
            Assert.Contains("£53.44", text, StringComparison.Ordinal);
            Assert.Contains("Total VAT", text, StringComparison.Ordinal);
            Assert.Contains("£5.37", text, StringComparison.Ordinal);
            Assert.Contains("Total", text, StringComparison.Ordinal);
            Assert.Contains("£58.81", text, StringComparison.Ordinal);
        }

        // Unregistered nursery must show NO VAT wording at all on either invoice or credit note.
        await ConfigureAuthorisedNurseryAsync(nursery.Owner, vatRegistered: false);
        var noVatInvId = Json(await PostForTextAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[] { new { description = "Foxglove", quantity = 6, unitPrice = 5.00m, vatRate = 0m } },
        })).GetProperty("id").GetGuid();
        var noVatCreditId = Json(await PostForTextAsync(nursery.Owner, $"/api/invoices/{noVatInvId}/credit")).GetProperty("id").GetGuid();

        foreach (var docId in new[] { noVatInvId, noVatCreditId })
        {
            var text = ReadPdfText(await nursery.Owner.GetByteArrayAsync(Route($"/api/invoices/{docId}/pdf"), Cancellation));
            Assert.Contains("£30.00", text, StringComparison.Ordinal);
            Assert.DoesNotContain("VAT", text, StringComparison.OrdinalIgnoreCase);
        }
    }

    [Fact]
    public async Task Item04_after_not_used_passport_owner_can_redate_or_mark_not_sent_while_keeping_register_record()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureAuthorisedNurseryAsync(nursery.Owner);
        var (_, batchId, containerId) = await StartBoughtInDutchLavenderAsync(nursery, clock);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Cancelled Order Ltd", address = "9 High Street" });

        var consignmentId = Json(await PostForTextAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "TradeSale",
            customerId = customer,
            sentOn = new DateOnly(2026, 12, 27),
            packages = new[] { new { lines = new[] { new { containerId, batchId, quantity = 5 } } } },
        })).GetProperty("id").GetGuid();
        var packageId = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consignmentId}"), Cancellation)).GetProperty("packages")[0].GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignmentId}/packages/{packageId}/passport", new { examined = true, missingReceivedPassportConfirmed = true }));
        // A passport still in use: marking the plants as never sent has to say why.
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignmentId}/not-sent", new { reason = " " }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignmentId}/packages/{packageId}/passport/not-used", new { reason = "Order cancelled before dispatch", date = new DateOnly(2026, 12, 27) }));

        // No active passport remains: correcting date sent MUST now succeed.
        using var redate = await nursery.Owner.PutAsJsonAsync(Route($"/api/consignments/{consignmentId}/sent-on"), new { sentOn = new DateOnly(2026, 12, 28) }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, redate.StatusCode);

        // Advance past sentOn so it would otherwise count as sent without a passport, then mark "plants never went".
        clock.Advance(TimeSpan.FromDays(2));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignmentId}/not-sent", new { reason = "Buyer cancelled delivery" }));

        // Consignment must stop counting as sent without a passport in Where we stand, alerts, and readiness.
        var wws = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        Assert.DoesNotContain(wws.GetProperty("needsDoingToday").EnumerateArray(), i => string.Equals(i.GetProperty("kind").GetString(), "ConsignmentPassport", StringComparison.Ordinal));
        var alerts = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation);
        Assert.DoesNotContain(alerts.EnumerateArray(), a => string.Equals(a.GetProperty("kind").GetString(), "ConsignmentPassportMissing", StringComparison.Ordinal));
        var readiness = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var consignmentCheck = Assert.Single(readiness.GetProperty("checks").EnumerateArray(), c => string.Equals(c.GetProperty("key").GetString(), "consignment-passports", StringComparison.Ordinal));
        Assert.Equal("Pass", consignmentCheck.GetProperty("status").GetString());

        // The not-used passport stays in the register permanently and DELETE is still refused.
        var register = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/passport-register"), Cancellation);
        var voidedRow = Assert.Single(register.GetProperty("issued").EnumerateArray());
        Assert.Equal("Order cancelled before dispatch", voidedRow.GetProperty("voidReason").GetString());
        using var del = await nursery.Owner.DeleteAsync(Route($"/api/consignments/{consignmentId}"), Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, del.StatusCode);
    }

    [Fact]
    public async Task Item05_changing_sent_date_keeps_late_passport_action_as_history()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureAuthorisedNurseryAsync(nursery.Owner);
        var (_, batchId, containerId) = await StartBoughtInDutchLavenderAsync(nursery, clock);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Redated Buyer Ltd", address = "4 High Street" });

        var consignmentId = Json(await PostForTextAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "TradeSale",
            customerId = customer,
            sentOn = new DateOnly(2026, 12, 26),
            packages = new[] { new { lines = new[] { new { containerId, batchId, quantity = 4 } } } },
        })).GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignmentId}/late-passport-action", new
        {
            actionDate = new DateOnly(2026, 12, 27),
            note = "Spoke to APHA inspector; realised date sent was typed wrong.",
        }));

        // Correcting sentOn to tomorrow clears it as an open gap, but must NOT wipe the recorded note, who or when.
        using var redate = await nursery.Owner.PutAsJsonAsync(Route($"/api/consignments/{consignmentId}/sent-on"), new { sentOn = new DateOnly(2026, 12, 28) }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, redate.StatusCode);

        var details = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consignmentId}"), Cancellation);
        Assert.Equal("2026-12-27", details.GetProperty("latePassportActionDate").GetString());
        Assert.Equal("Spoke to APHA inspector; realised date sent was typed wrong.", details.GetProperty("latePassportActionNote").GetString());
        Assert.False(string.IsNullOrWhiteSpace(details.GetProperty("latePassportRecordedBy").GetString()));
        Assert.Equal(JsonValueKind.String, details.GetProperty("latePassportRecordedAt").ValueKind);

        var wws = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        Assert.DoesNotContain(wws.GetProperty("needsDoingToday").EnumerateArray(), i => string.Equals(i.GetProperty("kind").GetString(), "ConsignmentPassport", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Item06_existing_nursery_with_prior_passports_can_keep_issuing_and_is_asked_once_on_where_we_stand()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureAuthorisedNurseryAsync(nursery.Owner);
        var (_, batchId, containerId) = await StartBoughtInDutchLavenderAsync(nursery, clock);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/passports", new
        {
            passportId = Guid.NewGuid(),
            batchId,
            containerId,
            quantity = 2,
            issuedTo = "Old Buyer Ltd",
            examined = true,
            missingReceivedPassportConfirmed = true,
        }));

        // Simulate a pre-migration existing nursery with issued passports and an unanswered authorisation flag.
        using (var scope = nursery.App.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            var settings = await db.NurserySettings.SingleAsync(Cancellation);
            settings.PassportAuthorisationStatus = null;
            await db.SaveChangesAsync(Cancellation);
        }

        // Can keep issuing new passports.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/passports", new
        {
            passportId = Guid.NewGuid(),
            batchId,
            containerId,
            quantity = 2,
            issuedTo = "Repeat Buyer Ltd",
            examined = true,
            missingReceivedPassportConfirmed = true,
        }));

        // Where we stand asks the owner once about APHA authorisation.
        var before = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        Assert.Contains(before.GetProperty("needsDoingToday").EnumerateArray(), item =>
            string.Equals(item.GetProperty("sentence").GetString(), "Has APHA authorised you to issue UK plant passports?", StringComparison.Ordinal));

        // Answering settles it.
        await ConfigureAuthorisedNurseryAsync(nursery.Owner);
        var after = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        Assert.DoesNotContain(after.GetProperty("needsDoingToday").EnumerateArray(), item =>
            string.Equals(item.GetProperty("sentence").GetString(), "Has APHA authorised you to issue UK plant passports?", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Item07_not_used_passports_marked_in_export_excluded_from_trace_and_noted_in_timeline()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureAuthorisedNurseryAsync(nursery.Owner);

        var (parentBatchId, childBatchId, childTrayId) = await SeedParentAndChildCuttingsAsync(nursery.Owner, clock);
        var singleId = await IssueAndVoidSinglePassportAsync(nursery.Owner, childBatchId, childTrayId, "Ghost Voided Buyer", "Customer cancelled before dispatch");
        await IssueAndVoidTomorrowConsignmentAsync(nursery.Owner, childBatchId, childTrayId, "Tomorrow Buyer Ltd", "Wrong box count");

        // 1. Full export passports-issued.csv includes Sent on, Not used on, Not used reason, Marked not used by.
        var csv = await ReadZipEntryAsync(nursery.Owner, "/api/export", "passports-issued.csv");
        var lines = csv.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        Assert.Contains("Sent on", lines[0], StringComparison.Ordinal);
        Assert.Contains("Not used on", lines[0], StringComparison.Ordinal);
        Assert.Contains("Not used reason", lines[0], StringComparison.Ordinal);
        Assert.Contains("Marked not used by", lines[0], StringComparison.Ordinal);
        var pkgRow = Assert.Single(lines.Skip(1), line => line.Contains("Tomorrow Buyer Ltd", StringComparison.Ordinal));
        Assert.Contains("2026-12-28", pkgRow, StringComparison.Ordinal);
        Assert.Contains("2026-12-27", pkgRow, StringComparison.Ordinal);
        Assert.Contains("Wrong box count", pkgRow, StringComparison.Ordinal);
        Assert.Contains("Sam Fielding", pkgRow, StringComparison.Ordinal);

        // 2. Parent trace must NOT list Ghost Voided Buyer as having received plants from the descendant batch.
        var trace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{parentBatchId}/trace"), Cancellation);
        var descendant = Assert.Single(trace.GetProperty("descendants").EnumerateArray());
        Assert.DoesNotContain(descendant.GetProperty("recipients").EnumerateArray(), r => string.Equals(r.GetString(), "Ghost Voided Buyer", StringComparison.Ordinal));

        // 3. Lifecycle timeline must say the passport was marked not used, and why.
        var lifecycle = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{childBatchId}"), Cancellation);
        var ghostItem = Assert.Single(lifecycle.GetProperty("timeline").EnumerateArray(), item =>
            string.Equals(item.GetProperty("id").GetString(), $"passport-issued-{singleId}", StringComparison.Ordinal));
        Assert.Contains("Not used", ghostItem.GetProperty("headline").GetString() + " " + ghostItem.GetProperty("stageLabel").GetString(), StringComparison.OrdinalIgnoreCase);
        Assert.Contains("Customer cancelled before dispatch", ghostItem.GetProperty("detail").GetString() ?? string.Empty, StringComparison.Ordinal);
    }

    private static async Task<(Guid ParentBatchId, Guid ChildBatchId, Guid ChildTrayId)> SeedParentAndChildCuttingsAsync(HttpClient owner, TestClock clock)
    {
        var plantId = await AddAsync(owner, "/api/plants", new { commonName = "Sage", botanicalName = "Salvia officinalis", xylellaHost = false });
        var parentStarted = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-20),
            plantId,
            quantity = 20,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var parentBatchId = parentStarted.GetProperty("batchId").GetGuid();
        var childStarted = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-5),
            plantId,
            quantity = 15,
            source = "Cuttings",
            parentBatchId,
            originCountry = "GB",
            containerKind = "Tray",
        }));
        return (parentBatchId, childStarted.GetProperty("batchId").GetGuid(), childStarted.GetProperty("containerId").GetGuid());
    }

    private static async Task<Guid> IssueAndVoidSinglePassportAsync(HttpClient owner, Guid batchId, Guid containerId, string issuedTo, string reason)
    {
        var singleId = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, "/api/passports", new
        {
            passportId = singleId,
            batchId,
            containerId,
            quantity = 4,
            issuedTo,
            examined = true,
        }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/passports/{singleId}/not-used", new
        {
            reason,
            date = new DateOnly(2026, 12, 27),
        }));
        return singleId;
    }

    private static async Task IssueAndVoidTomorrowConsignmentAsync(HttpClient owner, Guid batchId, Guid containerId, string sentTo, string reason)
    {
        var consId = Json(await PostForTextAsync(owner, "/api/consignments", new
        {
            kind = "TradeSale",
            sentTo,
            sentOn = new DateOnly(2026, 12, 28),
            packages = new[] { new { lines = new[] { new { containerId, batchId, quantity = 3 } } } },
        })).GetProperty("id").GetGuid();
        var cons = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consId}"), Cancellation);
        var pkgId = cons.GetProperty("packages")[0].GetProperty("id").GetGuid();
        var draft = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consId}/packages/{pkgId}/passport-draft"), Cancellation);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/consignments/{consId}/packages/{pkgId}/passport", new
        {
            passportId = Guid.NewGuid(),
            examined = true,
            fingerprint = draft.GetProperty("fingerprint").GetString(),
        }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/consignments/{consId}/packages/{pkgId}/passport/not-used", new
        {
            reason,
            date = new DateOnly(2026, 12, 27),
        }));
    }

    private static async Task<string> ReadZipEntryAsync(HttpClient client, string path, string entryName)
    {
        var zipBytes = await client.GetByteArrayAsync(Route(path), Cancellation);
        using var zip = new ZipArchive(new MemoryStream(zipBytes), ZipArchiveMode.Read);
        var entry = zip.GetEntry(entryName);
        Assert.NotNull(entry);
        using var reader = new StreamReader(entry!.Open());
        return await reader.ReadToEndAsync(Cancellation);
    }

    private static bool PropEq(JsonElement el, string prop, string expected) =>
        string.Equals(el.GetProperty(prop).GetString(), expected, StringComparison.Ordinal);

    [Fact]
    public async Task Item08_where_we_stand_wording_law_vs_good_practice_exemption_and_dedup()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 9, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);

        // 1. Nursery selling only in person to home gardeners (Article 65(3)(a)): missing registration is NOT "Law".
        using (var exemptSet = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Garden Gate Plants",
            address = "1 Lane",
            sellsTradeOrDistance = false,
            setsTradeOrDistance = true,
        }, Cancellation))
        {
            exemptSet.EnsureSuccessStatusCode();
        }

        var exemptReport = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        Assert.DoesNotContain(exemptReport.GetProperty("needsDoingToday").EnumerateArray(), i => PropEq(i, "id", "reg-missing"));
        var exemptNote = Assert.Single(exemptReport.GetProperty("goodPractice").EnumerateArray(), i => PropEq(i, "id", "reg-exempt-home-gardeners"));
        Assert.Equal("GoodPractice", exemptNote.GetProperty("basis").GetString());
        Assert.Contains("65(3)(a)", exemptNote.GetProperty("why").GetString(), StringComparison.Ordinal);

        // 2. Registered & authorised nursery without renewal date + duplicate yearly APHA job + unmarked Xylella plants + asked supplier batch.
        await SetupItem08RegisteredScenarioAsync(nursery.Owner, clock);
        var report = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        var needs = report.GetProperty("needsDoingToday").EnumerateArray().ToList();
        var comingUp = report.GetProperty("comingUp").EnumerateArray().ToList();
        var goodPractice = report.GetProperty("goodPractice").EnumerateArray().ToList();

        var growingXylella = Assert.Single(needs, i => PropEq(i, "id", "xylella-growing"));
        Assert.Contains("isn't marked as a Xylella host or not yet", growingXylella.GetProperty("sentence").GetString(), StringComparison.Ordinal);
        var catXylella = Assert.Single(goodPractice, i => PropEq(i, "id", "catalogue-xylella"));
        Assert.Contains("isn't marked as a Xylella host or not yet", catXylella.GetProperty("sentence").GetString(), StringComparison.Ordinal);

        var renewalReminder = Assert.Single(comingUp, i => PropEq(i, "title", "Record your authorisation renewal date"));
        Assert.Equal("GoodPractice", renewalReminder.GetProperty("basis").GetString());

        Assert.Single(comingUp, i => PropEq(i, "title", "Check your registration details with APHA") && PropEq(i, "date", "2027-04-30"));

        var askedItem = Assert.Single(needs, i => PropEq(i, "kind", "ReceivedPassport"));
        Assert.DoesNotContain("/", askedItem.GetProperty("actionLabel").GetString(), StringComparison.Ordinal);
        Assert.Equal("Record passport or ask again", askedItem.GetProperty("actionLabel").GetString());
    }

    private static async Task SetupItem08RegisteredScenarioAsync(HttpClient owner, TestClock clock)
    {
        using var reg = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Garden Gate Plants",
            address = "1 Lane",
            registrationNumber = "123456",
            passportAuthorisationStatus = "Yes",
            sellsTradeOrDistance = true,
            setsTradeOrDistance = true,
        }, Cancellation);
        reg.EnsureSuccessStatusCode();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, "/api/jobs", new
        {
            title = "Check your registration details with APHA",
            everyDays = 365,
            yearlyMonth = 4,
            yearlyDay = 30,
            ownerOnly = true,
            firstDue = new DateOnly(2027, 4, 30),
        }));

        var supplier = await AddAsync(owner, "/api/suppliers", new { name = "Brook Plugs Ltd" });
        var growingPlant = await AddAsync(owner, "/api/plants", new { commonName = "Sage", botanicalName = "Salvia sp." });
        await AddAsync(owner, "/api/plants", new { commonName = "Plum", botanicalName = "Prunus sp." });
        var bought = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-3),
            plantId = growingPlant,
            quantity = 12,
            source = "BoughtIn",
            supplierId = supplier,
            originCountry = "GB",
            containerKind = "Tray",
        }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/batches/{bought.GetProperty("batchId").GetGuid()}/missing-passport", new
        {
            action = "AskedSupplier",
            askedOn = new DateOnly(2026, 12, 26),
        }));
    }

    [Fact]
    public async Task Item10_inspector_instruction_shown_in_treatments_list_csv_full_export_and_timeline()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var batchId = await SeedHeldTrayWithInspectorWorkAsync(nursery.Owner, clock);

        var row = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/treatments?from=2026-12-01&to=2026-12-31"), Cancellation)).EnumerateArray());
        Assert.Equal("Inspector Morgan", row.GetProperty("inspectorWho").GetString());
        Assert.Equal("2026-12-27", row.GetProperty("inspectorInstructedOn").GetString());
        Assert.Equal("Spray and keep isolated", row.GetProperty("inspectorNote").GetString());

        var csv = await nursery.Owner.GetStringAsync(Route("/api/treatments/export.csv?from=2026-12-01&to=2026-12-31"), Cancellation);
        Assert.Contains("Inspector instruction", csv, StringComparison.Ordinal);
        Assert.Contains("Inspector Morgan", csv, StringComparison.Ordinal);
        Assert.Contains("Spray and keep isolated", csv, StringComparison.Ordinal);

        var fullCsv = await ReadZipEntryAsync(nursery.Owner, "/api/export", "treatments.csv");
        Assert.Contains("Inspector instruction", fullCsv, StringComparison.Ordinal);
        Assert.Contains("Inspector Morgan", fullCsv, StringComparison.Ordinal);
        Assert.Contains("Spray and keep isolated", fullCsv, StringComparison.Ordinal);

        var timeline = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batchId}"), Cancellation);
        var details = string.Join("\n", timeline.GetProperty("timeline").EnumerateArray().Select(t => t.GetProperty("detail").GetString()));
        Assert.Contains("Spray and keep isolated", details, StringComparison.Ordinal);
        Assert.Contains("Move to quarantine bay", details, StringComparison.Ordinal);
        Assert.Contains("Inspector instruction (Inspector Morgan, 27 Dec 2026)", details, StringComparison.Ordinal);
    }

    private static async Task<Guid> SeedHeldTrayWithInspectorWorkAsync(HttpClient owner, TestClock clock)
    {
        var siteId = await AddAsync(owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var quarantineId = await AddAsync(owner, "/api/locations", new { name = "Quarantine bay", kind = "Greenhouse", parentId = siteId });
        var plantId = await AddAsync(owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia", xylellaHost = true });
        var started = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-5),
            plantId,
            quantity = 10,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var trayId = started.GetProperty("containerId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{trayId}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            outcome = "Suspected",
            findings = "Leaf scorch",
        }));
        clock.Advance(TimeSpan.FromHours(1));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{trayId}/treatments", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            product = "Approved Spray",
            mappNumber = "MAPP 11111",
            dose = "5ml/L",
            area = "Quarantine",
            inspectorInstruction = new { who = "Inspector Morgan", instructedOn = new DateOnly(2026, 12, 27), note = "Spray and keep isolated" },
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{trayId}/move", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            locationId = quarantineId,
            inspectorInstruction = new { who = "Inspector Morgan", instructedOn = new DateOnly(2026, 12, 27), note = "Move to quarantine bay" },
        }));
        return batchId;
    }

    [Fact]
    public async Task Item11_received_passport_refuses_when_copied_from_label_not_confirmed()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Brook Plugs Ltd" });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia", xylellaHost = true });
        var batchId = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-1),
            plantId = plant,
            quantity = 20,
            source = "BoughtIn",
            supplierId = supplier,
            originCountry = "GB",
            containerKind = "Tray",
        })).GetProperty("batchId").GetGuid();

        using var unticked = await PostAsync(nursery.Owner, "/api/received-passports", new
        {
            batchId,
            supplierId = supplier,
            receivedOn = new DateOnly(2026, 12, 27),
            partA = "Lavandula angustifolia",
            partB = "998877",
            partC = "LOT-1",
            partD = "GB",
            copiedFromLabelConfirmed = false,
        });
        Assert.Equal(HttpStatusCode.BadRequest, unticked.StatusCode);
        var body = Json(await unticked.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("CopiedFromLabelRequired", body.GetProperty("problem").GetString());
        Assert.Contains("copied", body.GetProperty("message").GetString(), StringComparison.OrdinalIgnoreCase);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/received-passports", new
        {
            batchId,
            supplierId = supplier,
            receivedOn = new DateOnly(2026, 12, 27),
            partA = "Lavandula angustifolia",
            partB = "998877",
            partC = "LOT-1",
            partD = "GB",
            copiedFromLabelConfirmed = true,
        }));
    }

    [Fact]
    public async Task Item12_phytosanitary_certificates_included_in_received_csv_and_labelled_as_certificates()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Dutch Plugs BV" });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia", xylellaHost = true });
        var batchId = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-2),
            plantId = plant,
            quantity = 30,
            source = "BoughtIn",
            supplierId = supplier,
            originCountry = "NL",
            containerKind = "Tray",
        })).GetProperty("batchId").GetGuid();

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/batches/{batchId}/missing-passport", new
        {
            action = "PhytosanitaryCertificate",
            certificateNumber = "NL-PHYTO-2026-88",
            certificateDate = new DateOnly(2026, 12, 25),
        }));

        var register = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/passport-register"), Cancellation);
        var cert = Assert.Single(register.GetProperty("phytosanitaryCertificates").EnumerateArray());
        Assert.Equal("NL-PHYTO-2026-88", cert.GetProperty("certificateNumber").GetString());

        var csv = await nursery.Owner.GetStringAsync(Route("/api/passport-register/received.csv"), Cancellation);
        Assert.Contains("Record type", csv, StringComparison.Ordinal);
        Assert.Contains("Phytosanitary certificate", csv, StringComparison.Ordinal);
        Assert.Contains("NL-PHYTO-2026-88", csv, StringComparison.Ordinal);
        Assert.Contains("Dutch Plugs BV", csv, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Item13_credited_invoices_stay_in_onward_recipients_and_are_marked_credited()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia", xylellaHost = true });
        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-10),
            plantId = plant,
            quantity = 20,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var trayId = started.GetProperty("containerId").GetGuid();
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop Garden Centre", address = "1 High St" });

        var invoiceId = Json(await PostForTextAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[] { new { description = "Lavender", quantity = 5, unitPrice = 3m, vatRate = 0m, containerId = trayId, batchId } },
        })).GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/invoices/{invoiceId}/credit", new { }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{trayId}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Suspected",
            findings = "Suspected Xylella symptoms",
        }));

        var health = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{trayId}/plant-health"), Cancellation);
        var recipient = Assert.Single(health.GetProperty("onwardRecipients").EnumerateArray());
        Assert.Equal("Hilltop Garden Centre", recipient.GetProperty("recipient").GetString());
        Assert.Contains("credited", recipient.GetProperty("reference").GetString(), StringComparison.OrdinalIgnoreCase);
        Assert.True(recipient.GetProperty("credited").GetBoolean());
    }

    [Fact]
    public async Task Item14_old_invoice_without_saved_payment_details_never_prints_new_bank_details()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Brookside", address = "4 High Street, York" });
        var ownerId = await nursery.OwnerIdAsync();

        // Simulate a pre-migration invoice whose seller_payment_details column is NULL.
        var oldInvoiceId = Guid.CreateVersion7();
        await using (var scope = nursery.App.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            db.Invoices.Add(new Invoice
            {
                Id = oldInvoiceId,
                Number = 1,
                Kind = InvoiceKind.Invoice,
                CustomerId = customer,
                CustomerName = "Brookside",
                CustomerAddress = "4 High Street, York",
                SellerName = "Meadowbank Nursery",
                SellerAddress = "1 Lane",
                SellerPaymentDetails = null,
                IssuedOn = new DateOnly(2026, 6, 1),
                DueOn = new DateOnly(2026, 7, 1),
                VatCharged = false,
                IssuedBy = ownerId,
                Lines = { new InvoiceLine { Position = 0, Description = "Lavender", Quantity = 5, UnitPrice = 4.00m, VatRate = 0m } },
            });
            await db.SaveChangesAsync(Cancellation);
        }

        // Later add nursery bank details and issue a second invoice.
        using (var setPay = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Meadowbank Nursery",
            address = "1 Lane",
            paymentDetails = "Sort code 12-34-56\nAccount 87654321",
        }, Cancellation))
        {
            setPay.EnsureSuccessStatusCode();
        }

        var newInvoiceId = Json(await PostForTextAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[] { new { description = "Thyme", quantity = 4, unitPrice = 3.00m, vatRate = 0m } },
        })).GetProperty("id").GetGuid();

        var oldText = ReadPdfText(await nursery.Owner.GetByteArrayAsync(Route($"/api/invoices/{oldInvoiceId}/pdf"), Cancellation));
        Assert.DoesNotContain("How to pay", oldText, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("87654321", oldText, StringComparison.Ordinal);

        var newText = ReadPdfText(await nursery.Owner.GetByteArrayAsync(Route($"/api/invoices/{newInvoiceId}/pdf"), Cancellation));
        Assert.Contains("87654321", newText, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Item15_vat_threshold_exceeded_only_above_90000()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new
        {
            takenOn = new DateOnly(2026, 10, 1),
            amount = 90_000.00m,
            notes = "Exactly 90k",
        }));
        var at90k = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
        Assert.Equal(90_000.00m, at90k.GetProperty("rolling12MonthsIncome").GetDecimal());
        Assert.Equal("NearLimit", at90k.GetProperty("vatThresholdLevel").GetString());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/money/takings", new
        {
            takenOn = new DateOnly(2026, 10, 2),
            amount = 0.01m,
            notes = "One penny over",
        }));
        var over90k = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
        Assert.Equal(90_000.01m, over90k.GetProperty("rolling12MonthsIncome").GetDecimal());
        Assert.Equal("Exceeded", over90k.GetProperty("vatThresholdLevel").GetString());
    }

    private static async Task<string> RunAssistantToolAsync(HttpClient client, PretendOpenRouter openRouter, string tool, string args = "{}")
    {
        openRouter.Questions.Clear();
        openRouter.Tool = tool;
        openRouter.ToolArguments = args;
        using var res = await client.PostAsJsonAsync(Route("/api/assistant/ask"), new { messages = new[] { new { role = "user", text = $"Check {tool}" } } }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return JsonNode.Parse(openRouter.Questions[^1].Body)!["messages"]!.AsArray()
            .Last(m => string.Equals(m?["role"]?.GetValue<string>(), "tool", StringComparison.Ordinal))!["content"]!.GetValue<string>();
    }

    [Fact]
    public async Task Item19_assistant_tools_return_treatment_crops_mapp_inspector_job_fields_exam_kind_and_hide_owner_jobs_from_staff()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, forStaff: true);
        var houseId = await SeedItem19AssistantDataAsync(nursery.Owner, clock);

        var treatDetails = Json(await RunAssistantToolAsync(nursery.Owner, openRouter, "treatments")).GetProperty("work")[0].GetProperty("details");
        Assert.Contains("Lavender 'Hidcote'", treatDetails.GetProperty("crops").EnumerateArray().Select(c => c.GetString()), StringComparer.Ordinal);
        Assert.Equal("MAPP 11111", treatDetails.GetProperty("mappNumber").GetString());
        Assert.Equal("Spray and isolate", treatDetails.GetProperty("inspectorInstruction").GetProperty("note").GetString());
        Assert.DoesNotContain("Inspector Morgan", treatDetails.GetRawText(), StringComparison.Ordinal);

        var place = Json(await RunAssistantToolAsync(nursery.Owner, openRouter, "place", $$"""{"place_id":"{{houseId}}"}"""));
        var placeTreat = place.GetProperty("recentTreatments")[0].GetProperty("details");
        Assert.Equal("MAPP 11111", placeTreat.GetProperty("mappNumber").GetString());
        Assert.Contains("Lavender 'Hidcote'", placeTreat.GetProperty("crops").EnumerateArray().Select(c => c.GetString()), StringComparer.Ordinal);
        Assert.Equal("Spray and isolate", placeTreat.GetProperty("inspectorInstruction").GetProperty("note").GetString());
        Assert.DoesNotContain("Inspector Morgan", placeTreat.GetRawText(), StringComparison.Ordinal);
        var placeOwnerJob = Assert.Single(place.GetProperty("jobs").EnumerateArray(), j => PropEq(j, "title", "Secret APHA owner check"));
        Assert.Equal((4, 30, true), (placeOwnerJob.GetProperty("yearlyMonth").GetInt32(), placeOwnerJob.GetProperty("yearlyDay").GetInt32(), placeOwnerJob.GetProperty("ownerOnly").GetBoolean()));

        var ownerJob = Assert.Single(Json(await RunAssistantToolAsync(nursery.Owner, openRouter, "jobs")).EnumerateArray(), j => PropEq(j, "title", "Secret APHA owner check"));
        Assert.Equal((4, 30, true), (ownerJob.GetProperty("yearlyMonth").GetInt32(), ownerJob.GetProperty("yearlyDay").GetInt32(), ownerJob.GetProperty("ownerOnly").GetBoolean()));

        var staffJobsJson = await RunAssistantToolAsync(nursery.Staff, openRouter, "jobs");
        Assert.DoesNotContain("Secret APHA owner check", staffJobsJson, StringComparison.Ordinal);
        Assert.Contains("Water house 1", staffJobsJson, StringComparison.Ordinal);
        Assert.DoesNotContain("Secret APHA owner check", await RunAssistantToolAsync(nursery.Staff, openRouter, "place", $$"""{"place_id":"{{houseId}}"}"""), StringComparison.Ordinal);
        Assert.DoesNotContain("Secret APHA owner check", await RunAssistantToolAsync(nursery.Staff, openRouter, "needs_a_look"), StringComparison.Ordinal);

        var exams = Json(await RunAssistantToolAsync(nursery.Owner, openRouter, "plant_health", """{"scope":"examinations"}""")).GetProperty("examinations");
        Assert.Contains(exams.EnumerateArray(), e => PropEq(e, "kind", "HoldPlaced"));
    }

    private static async Task<Guid> SeedItem19AssistantDataAsync(HttpClient owner, TestClock clock)
    {
        var siteId = await AddAsync(owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var houseId = await AddAsync(owner, "/api/locations", new { name = "House 1", kind = "Greenhouse", parentId = siteId });
        var plantId = await AddAsync(owner, "/api/plants", new { commonName = "Lavender", variety = "Hidcote", botanicalName = "Lavandula angustifolia", xylellaHost = true });
        var trayId = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-5),
            plantId,
            quantity = 20,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            locationId = houseId,
        })).GetProperty("containerId").GetGuid();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{trayId}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Suspected",
            findings = "Leaf scorch",
        }));
        clock.Advance(TimeSpan.FromHours(1));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{trayId}/treatments", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            product = "Approved Spray",
            mappNumber = "MAPP 11111",
            dose = "5ml/L",
            area = "House 1",
            inspectorInstruction = new { who = "Inspector Morgan", instructedOn = new DateOnly(2026, 12, 27), note = "Spray and isolate" },
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, "/api/jobs", new
        {
            title = "Secret APHA owner check",
            everyDays = 365,
            yearlyMonth = 4,
            yearlyDay = 30,
            ownerOnly = true,
            locationId = houseId,
            firstDue = new DateOnly(2026, 12, 27),
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, "/api/jobs", new
        {
            title = "Water house 1",
            everyDays = 7,
            ownerOnly = false,
            locationId = houseId,
            firstDue = new DateOnly(2026, 12, 27),
        }));
        return houseId;
    }

    [Fact]
    public async Task Item21_batch_provenance_alert_separates_legal_supplier_from_good_practice_invoice_link()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Sage", botanicalName = "Salvia officinalis", xylellaHost = false });
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-2),
            plantId = plant,
            quantity = 10,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));

        var alerts = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray().ToList();
        var prov = Assert.Single(alerts, a => PropEq(a, "kind", "BatchProvenanceGap"));
        Assert.Contains("good practice", prov.GetProperty("why").GetString(), StringComparison.OrdinalIgnoreCase);
        Assert.Contains("supplier", prov.GetProperty("why").GetString(), StringComparison.OrdinalIgnoreCase);
    }

    private sealed class Item22EmailSender(IConfiguration configuration, EmailSecrets secrets) : IEmailSender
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
    public async Task Item22_uk_midnight_and_clock_changes_govern_late_passports_hold_times_and_tax_year()
    {
        var uk = TimeZoneInfo.FindSystemTimeZoneById("Europe/London");
        var clock = new TestClock(new DateTimeOffset(2027, 3, 27, 23, 59, 50, TimeSpan.Zero), uk);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await ConfigureAuthorisedNurseryAsync(nursery.Owner);
        var (batchId, trayId) = await SeedUkClockTestBatchAsync(nursery.Owner, clock);

        // Spring forward (28 March 2027): GMT -> BST (23-hour day).
        await AssertConsignmentPassportOutcomeAsync(nursery.Owner, batchId, trayId, new DateOnly(2027, 3, 27), HttpStatusCode.Created);
        clock.Advance(new DateTimeOffset(2027, 3, 28, 0, 0, 1, TimeSpan.Zero) - clock.GetUtcNow());
        await AssertConsignmentPassportOutcomeAsync(nursery.Owner, batchId, trayId, new DateOnly(2027, 3, 27), HttpStatusCode.Conflict);
        clock.Advance(new DateTimeOffset(2027, 3, 28, 22, 59, 59, TimeSpan.Zero) - clock.GetUtcNow());
        await AssertConsignmentPassportOutcomeAsync(nursery.Owner, batchId, trayId, new DateOnly(2027, 3, 28), HttpStatusCode.Created);
        clock.Advance(TimeSpan.FromSeconds(2));
        await AssertConsignmentPassportOutcomeAsync(nursery.Owner, batchId, trayId, new DateOnly(2027, 3, 28), HttpStatusCode.Conflict);

        // UK tax year changeover across BST midnight (5 April 23:59:59 BST vs 6 April 00:00:01 BST).
        clock.Advance(new DateTimeOffset(2027, 4, 5, 22, 59, 59, TimeSpan.Zero) - clock.GetUtcNow());
        var beforeTaxYear = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
        Assert.Equal(("2026-04-06", "2027-04-05"), (beforeTaxYear.GetProperty("taxYearStart").GetString(), beforeTaxYear.GetProperty("taxYearEnd").GetString()));
        clock.Advance(TimeSpan.FromSeconds(2));
        var afterTaxYear = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
        Assert.Equal(("2027-04-06", "2028-04-05"), (afterTaxYear.GetProperty("taxYearStart").GetString(), afterTaxYear.GetProperty("taxYearEnd").GetString()));

        // Autumn fall-back (31 Oct 2027, 25-hour day): fresh session so cookie doesn't expire across 7 months.
        var autumnClock = new TestClock(new DateTimeOffset(2027, 10, 30, 23, 0, 1, TimeSpan.Zero), uk);
        await using var autumnNursery = await TwoPersonNursery.CreateAsync(database, clock: autumnClock);
        await ConfigureAuthorisedNurseryAsync(autumnNursery.Owner);
        var (autumnBatch, autumnTray) = await SeedUkClockTestBatchAsync(autumnNursery.Owner, autumnClock, "Lavender");
        var (_, holdTray) = await SeedUkClockTestBatchAsync(autumnNursery.Owner, autumnClock, "Rosemary");
        await AssertConsignmentPassportOutcomeAsync(autumnNursery.Owner, autumnBatch, autumnTray, new DateOnly(2027, 10, 30), HttpStatusCode.Conflict);

        await AssertHoldAcrossAutumnClockChangeAndSkewAsync(autumnNursery, autumnClock, holdTray);

        autumnClock.Advance(new DateTimeOffset(2027, 10, 31, 23, 59, 59, TimeSpan.Zero) - autumnClock.GetUtcNow());
        await AssertConsignmentPassportOutcomeAsync(autumnNursery.Owner, autumnBatch, autumnTray, new DateOnly(2027, 10, 31), HttpStatusCode.Created);
        autumnClock.Advance(TimeSpan.FromSeconds(2));
        await AssertConsignmentPassportOutcomeAsync(autumnNursery.Owner, autumnBatch, autumnTray, new DateOnly(2027, 10, 31), HttpStatusCode.Conflict);
    }

    private static async Task<(Guid BatchId, Guid TrayId)> SeedUkClockTestBatchAsync(HttpClient owner, TestClock clock, string commonName = "Lavender")
    {
        var plant = await AddAsync(owner, "/api/plants", new { commonName, botanicalName = "Lavandula angustifolia", xylellaHost = false });
        var started = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-10),
            plantId = plant,
            quantity = 100,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    private static async Task AssertConsignmentPassportOutcomeAsync(HttpClient owner, Guid batchId, Guid trayId, DateOnly sentOn, HttpStatusCode expected)
    {
        var consId = Json(await PostForTextAsync(owner, "/api/consignments", new
        {
            kind = "TradeSale",
            sentTo = "Clock Buyer Ltd",
            sentOn,
            packages = new[] { new { lines = new[] { new { containerId = trayId, batchId, quantity = 1 } } } },
        })).GetProperty("id").GetGuid();
        var cons = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consId}"), Cancellation);
        var pkgId = cons.GetProperty("packages")[0].GetProperty("id").GetGuid();
        var draft = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consId}/packages/{pkgId}/passport-draft"), Cancellation);
        var status = await PostStatusAsync(owner, $"/api/consignments/{consId}/packages/{pkgId}/passport", new
        {
            passportId = Guid.NewGuid(),
            examined = true,
            authorisationConfirmed = true,
            fingerprint = draft.GetProperty("fingerprint").GetString(),
        });
        Assert.Equal(expected, status);
    }

    private static async Task AssertHoldAcrossAutumnClockChangeAndSkewAsync(TwoPersonNursery nursery, TestClock clock, Guid trayId)
    {
        // Advance to 31 Oct 2027 00:30 UTC (01:30 BST, first 01:30) and place hold.
        clock.Advance(new DateTimeOffset(2027, 10, 31, 0, 30, 0, TimeSpan.Zero) - clock.GetUtcNow());
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{trayId}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Suspected",
            findings = "Hold placed during BST 01:30",
        }));

        // Advance 1 real hour to 01:30 UTC (01:30 GMT, second 01:30).
        clock.Advance(TimeSpan.FromHours(1));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{trayId}/treatments", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = new DateTimeOffset(2027, 10, 31, 0, 25, 0, TimeSpan.Zero),
            product = "Pre-hold spray",
            dose = "2ml/L",
            area = "Bench 1",
        }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Staff, $"/api/containers/{trayId}/treatments", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = new DateTimeOffset(2027, 10, 31, 1, 15, 0, TimeSpan.Zero),
            product = "Repeated-hour post-hold spray",
            dose = "2ml/L",
            area = "Bench 1",
        }));

        // A client whose clock is 2h slow sends an occurredAt that looks pre-hold locally, but after skew adjustment is 01:25 UTC (post-hold): MUST be refused.
        using var skewedRequest = new HttpRequestMessage(HttpMethod.Post, Route($"/api/containers/{trayId}/treatments"))
        {
            Content = JsonContent.Create(new
            {
                eventId = Guid.NewGuid(),
                occurredAt = new DateTimeOffset(2027, 10, 30, 23, 25, 0, TimeSpan.Zero),
                product = "Skewed-clock spray",
                dose = "2ml/L",
                area = "Bench 1",
            }),
        };
        skewedRequest.Headers.Add(DeviceClock.Header, new DateTimeOffset(2027, 10, 30, 23, 30, 0, TimeSpan.Zero).ToString("O"));
        using var skewedResponse = await nursery.Staff.SendAsync(skewedRequest, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, skewedResponse.StatusCode);
    }

    [Fact]
    public async Task Item22_plant_health_hold_email_reaches_owners_only_with_full_details_and_logs_delivery()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        Item22EmailSender? sender = null;
        await using var nursery = await TwoPersonNursery.CreateAsync(database, configureServices: services =>
        {
            services.RemoveAll<IEmailSender>();
            services.AddSingleton<IEmailSender>(sp => sender = new Item22EmailSender(sp.GetRequiredService<IConfiguration>(), sp.GetRequiredService<EmailSecrets>()));
        }, clock: clock);

        await ConfigureEmailAndAccountsForHoldTestAsync(nursery);
        var (originTray, originLabel, siblingLabel) = await SeedRelatedHoldTraysAsync(nursery, clock);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{originTray}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Suspected",
            findings = "Leaf scorch on new shoots",
        }));

        var mail = Assert.Single(sender!.Sent);
        Assert.Contains("owner1@example.test", mail.To, StringComparer.OrdinalIgnoreCase);
        Assert.Contains("owner2@example.test", mail.To, StringComparer.OrdinalIgnoreCase);
        Assert.DoesNotContain("staff@example.test", mail.To, StringComparer.OrdinalIgnoreCase);
        Assert.DoesNotContain("archived-owner@example.test", mail.To, StringComparer.OrdinalIgnoreCase);
        Assert.DoesNotContain("fallback-digest@example.test", mail.To, StringComparer.OrdinalIgnoreCase);
        Assert.Contains(originLabel, mail.Subject, StringComparison.Ordinal);
        Assert.Contains("Alex Moss", mail.TextBody, StringComparison.Ordinal);
        Assert.Contains("Greenhouse 1", mail.TextBody, StringComparison.Ordinal);
        Assert.Contains("Leaf scorch on new shoots", mail.TextBody, StringComparison.Ordinal);
        Assert.Contains(siblingLabel, mail.TextBody, StringComparison.Ordinal);
        Assert.Contains("Tunnel 2", mail.TextBody, StringComparison.Ordinal);
        Assert.Contains("0300 1000 313", mail.TextBody, StringComparison.Ordinal);
        Assert.Contains("0300 1000 313", mail.HtmlBody, StringComparison.Ordinal);

        // Verify EmailDeliveries row logged with kind PlantHealthHold, then verify digest fallback when no owner has an email.
        await VerifyDeliveryAndDigestFallbackAsync(nursery, sender, clock);
    }

    private static async Task ConfigureEmailAndAccountsForHoldTestAsync(TwoPersonNursery nursery)
    {
        using var reg = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Meadowbank Nursery", address = "1 Lane" }, Cancellation);
        reg.EnsureSuccessStatusCode();
        using var smtp = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/email"), new
        {
            smtpHost = "smtp.example.test",
            smtpPort = 587,
            smtpSecurity = "StartTls",
            fromAddress = "nursery@example.test",
            digestEnabled = false,
            digestFrequency = "Weekly",
            digestRecipients = "fallback-digest@example.test",
        }, Cancellation);
        smtp.EnsureSuccessStatusCode();

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var ownerRoleId = await db.Roles.Where(r => r.Name == AccountServices.OwnerRole).Select(r => r.Id).SingleAsync(Cancellation);
        var ownerId = await nursery.OwnerIdAsync();
        await db.Users.Where(u => u.Id == ownerId).ExecuteUpdateAsync(s => s.SetProperty(u => u.Email, "owner1@example.test"), Cancellation);
        await db.Users.Where(u => u.Id == nursery.StaffId).ExecuteUpdateAsync(s => s.SetProperty(u => u.Email, "staff@example.test"), Cancellation);

        var owner2 = new AppUser { Id = Guid.CreateVersion7(), UserName = "Second Owner", NormalizedUserName = "SECOND OWNER", Email = "owner2@example.test", NormalizedEmail = "OWNER2@EXAMPLE.TEST" };
        var archived = new AppUser { Id = Guid.CreateVersion7(), UserName = "Old Owner", NormalizedUserName = "OLD OWNER", Email = "archived-owner@example.test", NormalizedEmail = "ARCHIVED-OWNER@EXAMPLE.TEST", ArchivedAt = DateTimeOffset.UtcNow.AddDays(-5) };
        db.Users.AddRange(owner2, archived);
        db.UserRoles.AddRange(new() { UserId = owner2.Id, RoleId = ownerRoleId }, new() { UserId = archived.Id, RoleId = ownerRoleId });
        await db.SaveChangesAsync(Cancellation);
    }

    private static async Task<(Guid OriginTray, string OriginLabel, string SiblingLabel)> SeedRelatedHoldTraysAsync(TwoPersonNursery nursery, TestClock clock)
    {
        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var house = await AddAsync(nursery.Owner, "/api/locations", new { name = "Greenhouse 1", kind = "Greenhouse", parentId = site });
        var tunnel = await AddAsync(nursery.Owner, "/api/locations", new { name = "Tunnel 2", kind = "Polytunnel", parentId = site });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia", xylellaHost = true });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-10),
            plantId = plant,
            quantity = 30,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            locationId = house,
        }));
        var originTray = started.GetProperty("containerId").GetGuid();
        var sibling = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{originTray}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-5),
            type = "PottedOn",
            batchId = started.GetProperty("batchId").GetGuid(),
            quantity = 10,
            containerKind = "PotGroup",
            locationId = tunnel,
        }));
        return (originTray, started.GetProperty("labelCode").GetString()!, sibling.GetProperty("labelCode").GetString()!);
    }

    private static async Task VerifyDeliveryAndDigestFallbackAsync(TwoPersonNursery nursery, Item22EmailSender sender, TestClock clock)
    {
        await using (var scope = nursery.App.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            var delivery = await db.EmailDeliveries.AsNoTracking().SingleAsync(d => d.Kind == "PlantHealthHold", Cancellation);
            Assert.Equal("Sent", delivery.Status);
            Assert.Contains("owner1@example.test", delivery.Recipients, StringComparison.OrdinalIgnoreCase);

            // Clear all owner emails so fallback to EmailDigestRecipients kicks in.
            var ownerRoleId = await db.Roles.Where(r => r.Name == AccountServices.OwnerRole).Select(r => r.Id).SingleAsync(Cancellation);
            await db.Users.Where(u => db.UserRoles.Any(ur => ur.UserId == u.Id && ur.RoleId == ownerRoleId))
                .ExecuteUpdateAsync(s => s.SetProperty(u => u.Email, (string?)null), Cancellation);
        }

        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Rosemary", botanicalName = "Salvia rosmarinus", xylellaHost = true });
        var tray2 = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-3),
            plantId = plant,
            quantity = 10,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        })).GetProperty("containerId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray2}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Suspected",
            findings = "Dieback seen",
        }));

        Assert.Equal(2, sender.Sent.Count);
        Assert.Equal(["fallback-digest@example.test"], sender.Sent[1].To);
    }

    [Fact]
    public async Task Item22_migrating_pre_batch_d_database_preserves_existing_records_across_all_migrations()
    {
        var connStr = await database.CreateDatabaseAsync();
        var ids = new PreBatchDIds(Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7(), Guid.CreateVersion7());

        await using (var preDb = database.CreateContext(connStr))
        {
            var migrator = preDb.GetInfrastructure().GetRequiredService<IMigrator>();
            await migrator.MigrateAsync("20261224094523_HideSpeciesPhoto", Cancellation);
            await SeedPreBatchDRowsAsync(preDb, ids);
            await migrator.MigrateAsync(cancellationToken: Cancellation);
        }

        await using var postDb = database.CreateContext(connStr);
        await AssertPreBatchDRowsPreservedAsync(postDb, ids);
    }

    private sealed record PreBatchDIds(
        Guid UserId, Guid PlantId, Guid SupplierId, Guid CustomerId, Guid ContainerId, Guid BatchId,
        Guid ExamEventId, Guid SeedStockId, Guid ReceivedPassportId, Guid ConsignmentId, Guid PackageId,
        Guid PackageLineId, Guid IssuedPassportId, Guid InvoiceId, Guid JobId);

    private static async Task SeedPreBatchDRowsAsync(HortiplannerDbContext db, PreBatchDIds ids)
    {
        var now = new DateTimeOffset(2026, 12, 20, 10, 0, 0, TimeSpan.Zero);
        var emptyJson = "{}";
        var examPayload = """{"findings":"Clear","forPassport":true}""";
        await db.Database.ExecuteSqlInterpolatedAsync($"""
            INSERT INTO "AspNetUsers" (id, user_name, normalized_user_name, email_confirmed, phone_number_confirmed, two_factor_enabled, lockout_enabled, access_failed_count, is_team_account, name_only_sign_in, created_at)
            VALUES ({ids.UserId}, 'Legacy Owner', 'LEGACY OWNER', false, false, false, false, 0, false, false, {now});
            INSERT INTO nursery_settings (id, nursery_name, address, registration_number, vat_registered, vat_number, payment_terms_days, count_not_for_nursery_spending, email_digest_enabled, email_digest_frequency, email_smtp_port, email_smtp_security, features_off, label_styles, map_uses_picture, sign_in_level)
            VALUES (1, 'Legacy Nursery', '1 Old Lane', '123456', true, 'GB123456789', 30, false, false, 'Weekly', 587, 'StartTls', ARRAY[]::text[], {emptyJson}::jsonb, false, 'PasswordOrPasskey')
            ON CONFLICT (id) DO UPDATE SET nursery_name = EXCLUDED.nursery_name, address = EXCLUDED.address, registration_number = EXCLUDED.registration_number, vat_registered = EXCLUDED.vat_registered, vat_number = EXCLUDED.vat_number;
            INSERT INTO plants (id, common_name, botanical_name, protected_variety, vat_band, xylella_host, hide_species_photo)
            VALUES ({ids.PlantId}, 'Tomato', 'Solanum lycopersicum', false, 'Zero', false, false);
            INSERT INTO suppliers (id, name, passport_registration_number) VALUES ({ids.SupplierId}, 'Old Seed Co', '654321');
            INSERT INTO customers (id, name, address) VALUES ({ids.CustomerId}, 'Old Buyer Ltd', '9 High St');
            INSERT INTO containers (id, kind, label_code, created_at) VALUES ({ids.ContainerId}, 'Tray', 'C000001', {now});
            INSERT INTO seed_stock (id, description, initial_amount, origin_country, own_saved_seed, plant_id, supplier_id, unit, created_by, created_at)
            VALUES ({ids.SeedStockId}, 'Legacy Tomato Seed', 2, 'NL', false, {ids.PlantId}, {ids.SupplierId}, 'Packets', {ids.UserId}, {now});
            INSERT INTO batches (id, plant_id, supplier_id, seed_stock_id, source, purpose, origin_country, traceability_code, created_at)
            VALUES ({ids.BatchId}, {ids.PlantId}, {ids.SupplierId}, {ids.SeedStockId}, 'BoughtIn', 'ForSale', 'NL', 'B000001', {now});
            INSERT INTO events (id, container_id, type, occurred_at, recorded_at, recorded_by, payload)
            VALUES ({ids.ExamEventId}, {ids.ContainerId}, 'Examined', {now}, {now}, {ids.UserId}, {examPayload}::jsonb);
            INSERT INTO received_passports (id, batch_id, supplier_id, received_on, part_a, part_b, part_c, part_d, status, recorded_by, created_at)
            VALUES ({ids.ReceivedPassportId}, {ids.BatchId}, {ids.SupplierId}, {new DateOnly(2026, 12, 18)}, 'Solanum lycopersicum', '654321', 'SUP-1', 'NL', 'Held', {ids.UserId}, {now});
            INSERT INTO consignments (id, number, kind, over_ten_miles, customer_id, sent_to, sent_on, created_by, created_at)
            VALUES ({ids.ConsignmentId}, 1, 'TradeSale', false, {ids.CustomerId}, 'Old Buyer Ltd', {new DateOnly(2026, 12, 20)}, {ids.UserId}, {now});
            INSERT INTO consignment_packages (id, consignment_id, number) VALUES ({ids.PackageId}, {ids.ConsignmentId}, 1);
            INSERT INTO package_lines (id, package_id, container_id, batch_id, quantity) VALUES ({ids.PackageLineId}, {ids.PackageId}, {ids.ContainerId}, {ids.BatchId}, 10);
            INSERT INTO issued_passports (id, batch_id, container_id, package_id, customer_id, quantity, part_a, part_b, part_c, part_d, origin_rule, active_growth_confirmed, issued_to, issued_on, examination_event_id, issued_by, created_at)
            VALUES ({ids.IssuedPassportId}, {ids.BatchId}, {ids.ContainerId}, {ids.PackageId}, {ids.CustomerId}, 10, 'Solanum lycopersicum', '123456', 'B000001', 'NL', 'Kept NL', false, 'Old Buyer Ltd', {new DateOnly(2026, 12, 20)}, {ids.ExamEventId}, {ids.UserId}, {now});
            INSERT INTO invoices (id, number, kind, customer_id, customer_name, customer_address, seller_name, seller_address, seller_vat_number, issued_on, due_on, vat_charged, issued_by, created_at)
            VALUES ({ids.InvoiceId}, 1, 'Invoice', {ids.CustomerId}, 'Old Buyer Ltd', '9 High St', 'Legacy Nursery', '1 Old Lane', 'GB123456789', {new DateOnly(2026, 12, 20)}, {new DateOnly(2027, 1, 19)}, true, {ids.UserId}, {now});
            INSERT INTO invoice_lines (id, invoice_id, position, description, quantity, unit_price, vat_rate, container_id, batch_id)
            VALUES ({Guid.CreateVersion7()}, {ids.InvoiceId}, 0, 'Tomato plants', 10, 2.50, 0, {ids.ContainerId}, {ids.BatchId});
            INSERT INTO jobs (id, title, every_days, next_due, created_at)
            VALUES ({ids.JobId}, 'Water tunnel 1', 7, {new DateOnly(2026, 12, 26)}, {now});
            """, Cancellation);
    }

    private static async Task AssertPreBatchDRowsPreservedAsync(HortiplannerDbContext db, PreBatchDIds ids)
    {
        var settings = await db.NurserySettings.AsNoTracking().SingleAsync(Cancellation);
        Assert.Equal(("Legacy Nursery", "123456", (string?)null, (string?)null, (bool?)null), (settings.NurseryName, settings.RegistrationNumber, settings.PassportAuthorisationStatus, settings.PaymentDetails, settings.SellsTradeOrDistance));
        Assert.Equal("{}", settings.ComplianceDeclarations);

        var issued = await db.IssuedPassports.AsNoTracking().SingleAsync(p => p.Id == ids.IssuedPassportId, Cancellation);
        Assert.Equal(("B000001", 10, (DateTimeOffset?)null, false), (issued.PartC, issued.Quantity, issued.VoidedAt, issued.MissingReceivedPassportConfirmed));

        var received = await db.Set<ReceivedPassport>().AsNoTracking().SingleAsync(p => p.Id == ids.ReceivedPassportId, Cancellation);
        Assert.Equal(("654321", ReceivedPassportStatus.Held, false), (received.PartB, received.Status, received.CopiedFromLabelConfirmed));

        var invoice = await db.Invoices.AsNoTracking().Include(i => i.Lines).SingleAsync(i => i.Id == ids.InvoiceId, Cancellation);
        Assert.Equal((1, "Legacy Nursery", (string?)null, (DateOnly?)null), (invoice.Number, invoice.SellerName, invoice.SellerPaymentDetails, invoice.SuppliedOn));
        Assert.Single(invoice.Lines);

        var consignment = await db.Consignments.AsNoTracking().Include(c => c.Packages).ThenInclude(p => p.Lines).SingleAsync(c => c.Id == ids.ConsignmentId, Cancellation);
        Assert.Equal((1, new DateOnly(2026, 12, 20), (DateTimeOffset?)null, (DateOnly?)null), (consignment.Number, consignment.SentOn, consignment.NotSentAt, consignment.LatePassportActionDate));
        Assert.Equal(10, Assert.Single(Assert.Single(consignment.Packages).Lines).Quantity);

        var stock = await db.SeedStock.AsNoTracking().SingleAsync(s => s.Id == ids.SeedStockId, Cancellation);
        Assert.Equal(("Legacy Tomato Seed", 2m, (string?)null, (DateOnly?)null), (stock.Description, stock.InitialAmount, stock.PhytosanitaryCertificateNumber, stock.SupplierPassportAskedOn));

        var job = await db.Jobs.AsNoTracking().SingleAsync(j => j.Id == ids.JobId, Cancellation);
        Assert.Equal(("Water tunnel 1", false, (int?)null, (int?)null), (job.Title, job.OwnerOnly, job.YearlyMonth, job.YearlyDay));
    }
}
