using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using UglyToad.PdfPig;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Regression and edge-case tests for Batch D Group 2:
/// C-03 (VAT mixed-rate 0% row + credit note original invoice date),
/// C-13 (refuse VAT invoice missing seller details),
/// J-09 (payment details snapshotted onto invoices),
/// C-14c (optional supply date on invoices).
/// </summary>
public sealed class ComplianceInvoicesTests(PostgresFixture database)
{
    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<string> ReadPdfTextAsync(HttpClient owner, Guid invoiceId)
    {
        var bytes = await owner.GetByteArrayAsync(Route($"/api/invoices/{invoiceId}/pdf"), Cancellation);
        using var pdf = PdfDocument.Open(bytes);
        return string.Join("\n", pdf.GetPages().Select(page => page.Text));
    }

    [Fact]
    public async Task C03_mixed_vat_invoice_shows_zero_rated_row_and_credit_note_shows_original_date()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            address = "1 Nursery Lane\nBakewell",
            vatNumber = "GB123456789",
            vatRegistered = true,
            paymentTermsDays = 30,
        }, Cancellation);
        settings.EnsureSuccessStatusCode();

        var customer = await AddAsync(nursery.Owner, "/api/customers", new
        {
            name = "Hilltop Garden Centre",
            address = "2 High Street\nMatlock",
            vatNumber = "GB987654321",
        });

        // Start here table exact numbers: Lavender 10 @ £2.50 (20%), Tomato 12 @ £1.25 (0%), Thyme 6 @ £1.50 (0%).
        var issued = Json(await PostForTextAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[]
            {
                new { description = "Lavender", quantity = 10, unitPrice = 2.50m, vatRate = 20m },
                new { description = "Tomato", quantity = 12, unitPrice = 1.25m, vatRate = 0m },
                new { description = "Thyme", quantity = 6, unitPrice = 1.50m, vatRate = 0m },
            },
        }));
        var invoiceId = issued.GetProperty("id").GetGuid();

        var invoiceText = await ReadPdfTextAsync(nursery.Owner, invoiceId);
        Assert.Contains("Goods at 20%", invoiceText, StringComparison.Ordinal);
        Assert.Contains("£25.00", invoiceText, StringComparison.Ordinal);
        Assert.Contains("£5.00", invoiceText, StringComparison.Ordinal);
        Assert.Contains("Goods at 0%", invoiceText, StringComparison.Ordinal);
        Assert.Contains("£24.00", invoiceText, StringComparison.Ordinal);
        Assert.Contains("no VAT", invoiceText, StringComparison.Ordinal);
        Assert.Contains("£54.00", invoiceText, StringComparison.Ordinal);

        // Credit note on a later day must still show the original invoice's date of issue (reg 15C(6)(e)).
        clock.Advance(TimeSpan.FromDays(3));
        var credit = Json(await PostForTextAsync(nursery.Owner, $"/api/invoices/{invoiceId}/credit"));
        var creditText = await ReadPdfTextAsync(nursery.Owner, credit.GetProperty("id").GetGuid());
        Assert.Contains("Cancels invoice 0001 of 25 December 2026", creditText, StringComparison.Ordinal);
        Assert.Contains("Goods at 0%", creditText, StringComparison.Ordinal);
        Assert.Contains("no VAT", creditText, StringComparison.Ordinal);
    }

    [Fact]
    public async Task C13_vat_invoice_is_refused_when_seller_name_address_or_vat_number_is_missing()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop", address = "1 High Street" });

        async Task SetNurseryAsync(string? name, string? address, string? vatNumber, bool vatRegistered)
        {
            using var resp = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
            {
                name,
                address,
                vatNumber,
                vatRegistered,
                paymentTermsDays = 30,
            }, Cancellation);
            resp.EnsureSuccessStatusCode();
        }

        // VAT on, all seller details empty -> refused 409 SellerDetailsMissing.
        await SetNurseryAsync(null, null, null, true);
        using var emptyRefused = await PostAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[] { new { description = "Lavender", quantity = 1, unitPrice = 5m, vatRate = 20m } },
        });
        Assert.Equal(HttpStatusCode.Conflict, emptyRefused.StatusCode);
        Assert.Equal("SellerDetailsMissing", Json(await emptyRefused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        // Missing only VAT number -> still refused.
        await SetNurseryAsync("Example Nursery", "1 Nursery Lane", null, true);
        using var noVatRefused = await PostAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[] { new { description = "Lavender", quantity = 1, unitPrice = 5m, vatRate = 20m } },
        });
        Assert.Equal(HttpStatusCode.Conflict, noVatRefused.StatusCode);

        // All three present -> allowed.
        await SetNurseryAsync("Example Nursery", "1 Nursery Lane", "GB123456789", true);
        using var ok = await PostAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[] { new { description = "Lavender", quantity = 1, unitPrice = 5m, vatRate = 20m } },
        });
        Assert.Equal(HttpStatusCode.Created, ok.StatusCode);
    }

    /// <summary>Who an invoice is from and where they are is needed on every invoice, with or without VAT.</summary>
    [Fact]
    public async Task An_invoice_without_vat_still_needs_the_nurserys_name_and_address()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop", address = "1 High Street" });

        async Task<(HttpStatusCode Status, string Body)> IssueWithAsync(string? name, string? address)
        {
            using var saved = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name, address, vatRegistered = false, paymentTermsDays = 30 }, Cancellation);
            saved.EnsureSuccessStatusCode();
            using var issued = await PostAsync(nursery.Owner, "/api/invoices", new
            {
                customerId = customer,
                lines = new[] { new { description = "Lavender", quantity = 1, unitPrice = 5m, vatRate = 0m } },
            });
            return (issued.StatusCode, await issued.Content.ReadAsStringAsync(Cancellation));
        }

        foreach (var (name, address) in new (string?, string?)[] { (null, "1 Nursery Lane"), ("Example Nursery", " ") })
        {
            var (status, body) = await IssueWithAsync(name, address);
            Assert.Equal(HttpStatusCode.Conflict, status);
            Assert.Equal("SellerDetailsMissing", Json(body).GetProperty("problem").GetString());
            Assert.Equal("Add the nursery's name and address under Settings, Nursery details before issuing an invoice.", Json(body).GetProperty("message").GetString());
        }

        Assert.Equal(HttpStatusCode.Created, (await IssueWithAsync("Example Nursery", "1 Nursery Lane")).Status);
    }

    [Fact]
    public async Task J09_and_C14c_payment_details_and_supply_date_appear_on_invoice_and_stay_snapshotted()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            address = "1 Nursery Lane",
            vatRegistered = false,
            paymentTermsDays = 30,
            paymentDetails = "Pay Example Nursery Ltd\nSort code 12-34-56\nAccount 87654321",
        }, Cancellation);
        settings.EnsureSuccessStatusCode();

        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop", address = "2 High Street" });
        var issued = Json(await PostForTextAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            suppliedOn = new DateOnly(2026, 12, 20),
            lines = new[] { new { description = "Foxglove", quantity = 10, unitPrice = 4m, vatRate = 0m } },
        }));
        var invoiceId = issued.GetProperty("id").GetGuid();

        // Change payment details afterwards; issued invoice must keep its snapshot.
        using var later = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            address = "1 Nursery Lane",
            vatRegistered = false,
            paymentTermsDays = 30,
            paymentDetails = "Sort code 99-99-99",
        }, Cancellation);
        later.EnsureSuccessStatusCode();

        var text = await ReadPdfTextAsync(nursery.Owner, invoiceId);
        Assert.Contains("Sort code 12-34-56", text, StringComparison.Ordinal);
        Assert.Contains("Account 87654321", text, StringComparison.Ordinal);
        Assert.Contains("20 December 2026", text, StringComparison.Ordinal);
        Assert.DoesNotContain("99-99-99", text, StringComparison.Ordinal);
    }
}
