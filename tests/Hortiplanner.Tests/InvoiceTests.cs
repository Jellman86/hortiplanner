using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class InvoiceTests(PostgresFixture database)
{
    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static Task<Guid> AddCustomerAsync(HttpClient owner, string name = "Hilltop Garden Centre") =>
        AddAsync(owner, "/api/customers", new { name, address = "1 High Street\nAnytown", email = "buyer@example.com", phone = "", vatNumber = "" });

    private static async Task SetVatAsync(HttpClient owner, bool registered)
    {
        using var response = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", address = "Nursery Lane", phone = "", email = "", website = "", registrationNumber = "", vatNumber = registered ? "GB123456789" : null, hasLogo = false, vatRegistered = registered, paymentTermsDays = 14 }, Cancellation);
        response.EnsureSuccessStatusCode();
    }

    private static object Line(string description, int quantity, decimal unitPrice, decimal vatRate = 0, Guid? containerId = null, Guid? batchId = null) =>
        new { description, quantity, unitPrice, vatRate, containerId, batchId };

    private static Task<HttpResponseMessage> IssueAsync(HttpClient owner, Guid customerId, params object[] lines) =>
        PostAsync(owner, "/api/invoices", new { customerId, notes = "", lines });

    private static async Task<JsonElement> IssuedAsync(HttpClient owner, Guid customerId, params object[] lines)
    {
        using var response = await IssueAsync(owner, customerId, lines);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return Json(await response.Content.ReadAsStringAsync(Cancellation));
    }

    private static async Task<JsonElement> InvoiceAsync(HttpClient owner, Guid id) =>
        (await owner.GetFromJsonAsync<JsonElement>(Route("/api/invoices"), Cancellation)).EnumerateArray().Single(invoice => invoice.GetProperty("id").GetGuid() == id);

    private static async Task<(Guid Container, Guid Batch, string Label)> TrayAsync(TwoPersonNursery nursery, int quantity)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", xylellaHost = false, protectedVariety = false });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, plantId = plant, quantity, source = "SeedLot", originCountry = "GB", containerKind = "Tray" }));
        return (started.GetProperty("containerId").GetGuid(), started.GetProperty("batchId").GetGuid(), started.GetProperty("labelCode").GetString()!);
    }

    private static async Task<int> QuantityAsync(HttpClient client, string label)
    {
        var contents = (await client.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{label}"), Cancellation)).GetProperty("contents");
        return contents.GetArrayLength() == 0 ? 0 : contents[0].GetProperty("quantity").GetInt32();
    }

    [Fact]
    public async Task Invoices_are_numbered_without_gaps_and_print_as_pdfs()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddCustomerAsync(nursery.Owner);

        var first = await IssuedAsync(nursery.Owner, customer, Line("Lavender 9cm", 24, 3.5m));
        using var refused = await IssueAsync(nursery.Owner, customer, Line("Wrong", 1, 1m, vatRate: 20));
        var second = await IssuedAsync(nursery.Owner, customer, Line("Salvia 2L", 10, 7.25m), Line("Delivery", 1, 15m));

        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        Assert.Equal(1, first.GetProperty("number").GetInt32());
        Assert.Equal(2, second.GetProperty("number").GetInt32());
        Assert.Equal(87.5m, (await InvoiceAsync(nursery.Owner, second.GetProperty("id").GetGuid())).GetProperty("total").GetDecimal());

        using var pdf = await nursery.Owner.GetAsync(Route($"/api/invoices/{first.GetProperty("id").GetGuid()}/pdf"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, pdf.StatusCode);
        Assert.StartsWith("%PDF", Encoding.ASCII.GetString(await pdf.Content.ReadAsByteArrayAsync(Cancellation), 0, 4), StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_vat_registered_nursery_charges_vat_at_each_lines_rate()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await SetVatAsync(nursery.Owner, registered: true);
        var customer = await AddCustomerAsync(nursery.Owner);

        var issued = await IssuedAsync(nursery.Owner, customer, Line("Lavender 9cm", 10, 3m, vatRate: 20), Line("Tomato plants", 10, 2m, vatRate: 0));
        using var odd = await IssueAsync(nursery.Owner, customer, Line("Odd rate", 1, 1m, vatRate: 17.5m));

        Assert.Equal(56m, (await InvoiceAsync(nursery.Owner, issued.GetProperty("id").GetGuid())).GetProperty("total").GetDecimal());
        Assert.Equal(HttpStatusCode.BadRequest, odd.StatusCode);
    }

    [Fact]
    public async Task Lines_use_the_rates_set_under_settings_and_issued_invoices_keep_theirs()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await SetVatAsync(nursery.Owner, registered: true);
        var customer = await AddCustomerAsync(nursery.Owner);
        var before = await IssuedAsync(nursery.Owner, customer, Line("Lavender 9cm", 10, 3m, vatRate: 20));

        using var changed = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/vat-rates"), new { standard = 17.5m, reduced = 5m }, Cancellation);
        changed.EnsureSuccessStatusCode();

        var after = await IssuedAsync(nursery.Owner, customer, Line("Lavender 9cm", 10, 3m, vatRate: 17.5m));
        using var old = await IssueAsync(nursery.Owner, customer, Line("Lavender 9cm", 10, 3m, vatRate: 20));
        Assert.Equal(HttpStatusCode.BadRequest, old.StatusCode);
        Assert.Equal("VatRate", Json(await old.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        // An invoice dated before the change is checked against the rate of its own day.
        using var backdated = await PostAsync(nursery.Owner, "/api/invoices", new { customerId = customer, notes = "", issuedOn = DateOnly.FromDateTime(DateTime.Now).AddDays(-3), lines = new[] { Line("Lavender 9cm", 1, 3m, vatRate: 20) } });
        Assert.Equal(HttpStatusCode.Created, backdated.StatusCode);

        // The accountant's CSV still has the earlier invoice's VAT at 20%: £6.00 on £30.00.
        using var csv = await nursery.Owner.GetAsync(Route("/api/money/export.csv"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, csv.StatusCode);
        Assert.Contains(",30.00,6.00,36.00,", await csv.Content.ReadAsStringAsync(Cancellation), StringComparison.Ordinal);

        // The invoice from before keeps 20%, and so does its credit note.
        Assert.Equal(36m, (await InvoiceAsync(nursery.Owner, before.GetProperty("id").GetGuid())).GetProperty("total").GetDecimal());
        Assert.Equal(35.25m, (await InvoiceAsync(nursery.Owner, after.GetProperty("id").GetGuid())).GetProperty("total").GetDecimal());
        using var credit = await PostAsync(nursery.Owner, $"/api/invoices/{before.GetProperty("id").GetGuid()}/credit");
        Assert.Equal(HttpStatusCode.Created, credit.StatusCode);
        var creditId = Json(await credit.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();
        Assert.Equal(36m, Math.Abs((await InvoiceAsync(nursery.Owner, creditId)).GetProperty("total").GetDecimal()));
    }

    [Fact]
    public async Task Plants_taken_from_a_tray_leave_its_stock_and_a_credit_note_puts_them_back()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddCustomerAsync(nursery.Owner);
        var (container, batch, label) = await TrayAsync(nursery, 40);

        using var tooMany = await IssueAsync(nursery.Owner, customer, Line("Lavender", 41, 3m, containerId: container, batchId: batch));
        Assert.Equal(HttpStatusCode.Conflict, tooMany.StatusCode);

        var invoice = await IssuedAsync(nursery.Owner, customer, Line("Lavender", 30, 3m, containerId: container, batchId: batch));
        Assert.Equal(10, await QuantityAsync(nursery.Staff, label));

        var id = invoice.GetProperty("id").GetGuid();
        using var credit = await PostAsync(nursery.Owner, $"/api/invoices/{id}/credit");
        Assert.Equal(HttpStatusCode.Created, credit.StatusCode);
        Assert.Equal(2, Json(await credit.Content.ReadAsStringAsync(Cancellation)).GetProperty("number").GetInt32());
        Assert.Equal(40, await QuantityAsync(nursery.Staff, label));
        Assert.True((await InvoiceAsync(nursery.Owner, id)).GetProperty("credited").GetBoolean());

        using var again = await PostAsync(nursery.Owner, $"/api/invoices/{id}/credit");
        Assert.Equal(HttpStatusCode.Conflict, again.StatusCode);
    }

    [Fact]
    public async Task A_credit_note_puts_the_plants_back_even_after_the_tray_was_counted()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddCustomerAsync(nursery.Owner);
        var (container, batch, label) = await TrayAsync(nursery, 40);
        var invoice = await IssuedAsync(nursery.Owner, customer, Line("Lavender", 30, 3m, containerId: container, batchId: batch));
        Assert.Equal(10, await QuantityAsync(nursery.Staff, label));

        // A count after the sale finds the 10 that are left; the credit note then brings the 30 back.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{container}/count", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, counted = 10 }));
        using var credit = await PostAsync(nursery.Owner, $"/api/invoices/{invoice.GetProperty("id").GetGuid()}/credit");
        Assert.Equal(HttpStatusCode.Created, credit.StatusCode);

        Assert.Equal(40, await QuantityAsync(nursery.Staff, label));
    }

    [Fact]
    public async Task Unpaid_invoices_are_owed_to_the_nursery_until_paid_or_credited()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddCustomerAsync(nursery.Owner);
        var paid = (await IssuedAsync(nursery.Owner, customer, Line("Lavender", 10, 5m))).GetProperty("id").GetGuid();
        var credited = (await IssuedAsync(nursery.Owner, customer, Line("Salvia", 4, 5m))).GetProperty("id").GetGuid();
        await IssuedAsync(nursery.Owner, customer, Line("Geranium", 2, 5m));

        using var marked = await PostAsync(nursery.Owner, $"/api/invoices/{paid}/paid", new { paidOn = DateOnly.FromDateTime(DateTime.Today) });
        using var cancelled = await PostAsync(nursery.Owner, $"/api/invoices/{credited}/credit");

        var summary = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/money/summary"), Cancellation);
        Assert.Equal(10m, summary.GetProperty("owedToUs").GetDecimal());
        Assert.Equal(60m, summary.GetProperty("months")[0].GetProperty("income").GetDecimal());
    }

    [Fact]
    public async Task An_issued_invoice_cannot_be_changed_only_marked_paid()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        await NameNurseryAsync(owner);
        var customer = await AddCustomerAsync(owner);
        var id = (await IssuedAsync(owner, customer, Line("Lavender", 10, 5m))).GetProperty("id").GetGuid();

        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var refused = await Assert.ThrowsAnyAsync<Exception>(() => db.Invoices.Where(invoice => invoice.Id == id).ExecuteUpdateAsync(set => set.SetProperty(invoice => invoice.CustomerName, "Someone else"), Cancellation));
        Assert.Contains("append-only", refused.Message, StringComparison.OrdinalIgnoreCase);
        Assert.Equal(1, await db.Invoices.Where(invoice => invoice.Id == id).ExecuteUpdateAsync(set => set.SetProperty(invoice => invoice.PaidOn, DateOnly.FromDateTime(DateTime.Today)), Cancellation));
    }

    [Fact]
    public async Task Only_the_owner_keeps_customers_and_their_contact_details_can_be_forgotten()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddCustomerAsync(nursery.Owner);

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/customers"));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, "/api/customers", new { name = "hilltop garden centre" }));
        var invoice = (await IssuedAsync(nursery.Owner, customer, Line("Lavender", 1, 5m))).GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/customers/{customer}/forget"));

        var kept = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/customers"), Cancellation)).EnumerateArray().Single();
        Assert.Equal(JsonValueKind.Null, kept.GetProperty("email").ValueKind);
        Assert.Equal(JsonValueKind.Null, kept.GetProperty("address").ValueKind);
        using var pdf = await nursery.Owner.GetAsync(Route($"/api/invoices/{invoice}/pdf"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, pdf.StatusCode);
    }

    [Fact]
    public async Task A_pdf_invoice_is_read_into_suggested_purchase_lines()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddCustomerAsync(nursery.Owner);
        var invoice = (await IssuedAsync(nursery.Owner, customer, Line("Lavender 9cm", 24, 2.1m), Line("Compost 50L", 10, 6.5m))).GetProperty("id").GetGuid();
        using var pdf = await nursery.Owner.GetAsync(Route($"/api/invoices/{invoice}/pdf"), Cancellation);
        var bytes = await pdf.Content.ReadAsByteArrayAsync(Cancellation);

        using var body = new ByteArrayContent(bytes);
        using var read = await nursery.Owner.PostAsync(Route("/api/purchases/read-invoice"), body, Cancellation);
        Assert.Equal(HttpStatusCode.OK, read.StatusCode);
        var draft = Json(await read.Content.ReadAsStringAsync(Cancellation));

        Assert.Equal("0001", draft.GetProperty("reference").GetString());
        Assert.Equal(DateOnly.FromDateTime(DateTime.Today).ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture), draft.GetProperty("date").GetString());
        var lines = draft.GetProperty("lines").EnumerateArray().ToList();
        Assert.Equal(2, lines.Count);
        Assert.Equal("Lavender 9cm", lines[0].GetProperty("description").GetString());
        Assert.Equal(24, lines[0].GetProperty("quantity").GetInt32());
        Assert.Equal(50.40m, lines[0].GetProperty("netCost").GetDecimal());
        Assert.Equal(65.00m, lines[1].GetProperty("netCost").GetDecimal());

        using var notPdf = new ByteArrayContent("hello"u8.ToArray());
        using var refused = await nursery.Owner.PostAsync(Route("/api/purchases/read-invoice"), notPdf, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
    }

    [Fact]
    public async Task Invoice_retries_are_once_only_and_changed_content_is_refused()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddCustomerAsync(nursery.Owner);
        var (tray, batch, label) = await TrayAsync(nursery, 20);
        var id = Guid.NewGuid();
        var body = new { id, customerId = customer, lines = new[] { Line("Lavender", 5, 3, containerId: tray, batchId: batch) } };
        var replies = await Task.WhenAll(PostAsync(nursery.Owner, "/api/invoices", body), PostAsync(nursery.Owner, "/api/invoices", body));
        foreach (var reply in replies)
        {
            Assert.True(reply.IsSuccessStatusCode);
            reply.Dispose();
        }
        using var changed = await PostAsync(nursery.Owner, "/api/invoices", new { id, customerId = customer, lines = new[] { Line("Lavender", 6, 3, containerId: tray, batchId: batch) } });
        Assert.Equal(HttpStatusCode.Conflict, changed.StatusCode);
        Assert.Equal(15, await QuantityAsync(nursery.Staff, label));
        Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/invoices"), Cancellation)).EnumerateArray());
    }

    [Fact]
    public async Task Invoice_issuer_details_are_snapshots()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await SetVatAsync(nursery.Owner, registered: true);
        var customer = await AddCustomerAsync(nursery.Owner);
        var issued = await IssuedAsync(nursery.Owner, customer, Line("Lavender", 1, 3, 20));
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var id = issued.GetProperty("id").GetGuid();
        var invoice = await db.Invoices.Include(invoice => invoice.Lines).SingleAsync(invoice => invoice.Id == id, Cancellation);
        var later = new NurserySettings { NurseryName = "Changed", Address = "Elsewhere", VatNumber = "Different" };
        var document = JsonSerializer.SerializeToElement(Hortiplanner.Api.Selling.InvoiceDocument.Describe(invoice, later, null));
        Assert.Equal("Example Nursery", document.GetProperty("seller").GetProperty("name").GetString());
        Assert.Equal("Nursery Lane", document.GetProperty("seller").GetProperty("address")[0].GetString());
        Assert.Contains("GB123456789", document.GetProperty("seller").GetProperty("vat").GetString(), StringComparison.Ordinal);
    }

}
