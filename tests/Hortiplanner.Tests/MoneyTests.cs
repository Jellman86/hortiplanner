using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class MoneyTests(PostgresFixture database)
{
    private static readonly DateOnly Day = new(2026, 3, 14);

    private static string Month(DateOnly date) => date.ToString("yyyy-MM", CultureInfo.InvariantCulture);

    private static Task<HttpStatusCode> AddTakingAsync(HttpClient owner, DateOnly takenOn, decimal amount) =>
        PostStatusAsync(owner, "/api/money/takings", new { takenOn, amount, notes = "Busy Saturday" });

    private static Task<JsonElement> GetAsync(HttpClient client, string path) =>
        client.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);

    private static async Task<Guid> AddSupplierAsync(HttpClient owner, string name = "Hillside Plants") =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddPurchaseAsync(HttpClient owner, Guid supplierId, DateOnly purchasedOn, decimal netCost, decimal vat, string reference = "INV-1") =>
        Json(await PostForTextAsync(owner, "/api/purchases", new { supplierId, purchasedOn, reference, lines = new[] { new { description = "Compost", netCost, vat } } })).GetProperty("id").GetGuid();

    [Fact]
    public async Task A_days_takings_are_recorded_and_listed()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        Assert.Equal(HttpStatusCode.Created, await AddTakingAsync(nursery.Owner, Day, 312.40m));

        var taking = (await GetAsync(nursery.Owner, "/api/money/takings")).EnumerateArray().Single();
        Assert.Equal(312.40m, taking.GetProperty("amount").GetDecimal());
        Assert.Equal("Busy Saturday", taking.GetProperty("notes").GetString());
    }

    [Fact]
    public async Task A_day_can_only_be_entered_once_until_it_is_voided()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await AddTakingAsync(nursery.Owner, Day, 100m);

        Assert.Equal(HttpStatusCode.Conflict, await AddTakingAsync(nursery.Owner, Day, 200m));

        var id = (await GetAsync(nursery.Owner, "/api/money/takings"))[0].GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/money/takings/{id}/void"));

        Assert.Equal(HttpStatusCode.Created, await AddTakingAsync(nursery.Owner, Day, 200m));
        Assert.Equal(200m, (await GetAsync(nursery.Owner, "/api/money/takings")).EnumerateArray().Single().GetProperty("amount").GetDecimal());
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(1.005)]
    public async Task Invalid_amounts_are_refused(double amount)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        Assert.Equal(HttpStatusCode.BadRequest, await AddTakingAsync(nursery.Owner, Day, (decimal)amount));
    }

    [Fact]
    public async Task A_future_date_is_refused()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        Assert.Equal(HttpStatusCode.BadRequest, await AddTakingAsync(nursery.Owner, DateOnly.FromDateTime(DateTime.UtcNow.AddDays(5)), 10m));
    }

    [Fact]
    public async Task The_summary_shows_income_spending_and_what_is_owed_by_month()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var april = new DateOnly(2026, 4, 2);
        await AddTakingAsync(nursery.Owner, Day, 100m);
        await AddTakingAsync(nursery.Owner, Day.AddDays(1), 50.50m);
        await AddTakingAsync(nursery.Owner, april, 75m);
        var paid = await AddPurchaseAsync(nursery.Owner, supplier, Day, 40m, 8m);
        await AddPurchaseAsync(nursery.Owner, supplier, april, 10m, 2m);
        await PostStatusAsync(nursery.Owner, $"/api/purchases/{paid}/paid", new { paidOn = Day });

        var summary = await GetAsync(nursery.Owner, "/api/money/summary");

        Assert.Equal(12m, summary.GetProperty("owed").GetDecimal());
        var months = summary.GetProperty("months");
        Assert.Equal(Month(april), months[0].GetProperty("month").GetString());
        Assert.Equal(75m, months[0].GetProperty("income").GetDecimal());
        Assert.Equal(12m, months[0].GetProperty("spending").GetDecimal());
        Assert.Equal(150.50m, months[1].GetProperty("income").GetDecimal());
        Assert.Equal(48m, months[1].GetProperty("spending").GetDecimal());
    }

    [Fact]
    public async Task Voided_records_are_left_out_of_the_summary()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var initial = await GetAsync(nursery.Owner, "/api/money/summary");
        Assert.False(initial.GetProperty("vatRegistered").GetBoolean());
        Assert.Equal(0, initial.GetProperty("unpaidPurchases").GetInt32());
        Assert.Equal(0, initial.GetProperty("unpaidInvoices").GetInt32());
        Assert.Equal(0m, initial.GetProperty("owedNet").GetDecimal());
        Assert.Equal(0m, initial.GetProperty("owedToUsNet").GetDecimal());

        var supplier = await AddSupplierAsync(nursery.Owner);
        var purchase = Json(await PostForTextAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = Day,
            reference = "VOID-1",
            lines = new[]
            {
                new { description = "Plug plants", netCost = 15m, vat = 3m, kind = "Plants" },
                new { description = "Pots", netCost = 10m, vat = 2m, kind = "Sundries" },
            },
        })).GetProperty("id").GetGuid();
        await PostStatusAsync(nursery.Owner, $"/api/purchases/{purchase}/void", new { reason = "Entered twice" });

        var summary = await GetAsync(nursery.Owner, "/api/money/summary");

        Assert.False(summary.GetProperty("vatRegistered").GetBoolean());
        Assert.Equal(0m, summary.GetProperty("owed").GetDecimal());
        Assert.Equal(0m, summary.GetProperty("owedNet").GetDecimal());
        Assert.Equal(0m, summary.GetProperty("owedToUs").GetDecimal());
        Assert.Equal(0m, summary.GetProperty("owedToUsNet").GetDecimal());
        Assert.Equal(0, summary.GetProperty("unpaidPurchases").GetInt32());
        Assert.Equal(0, summary.GetProperty("unpaidInvoices").GetInt32());
        Assert.Equal(0, summary.GetProperty("months").GetArrayLength());
    }

    private static async Task<Guid> AddPurchaseLinesAsync(HttpClient owner, Guid supplierId, DateOnly purchasedOn, string reference, params object[] lines) =>
        Json(await PostForTextAsync(owner, "/api/purchases", new { supplierId, purchasedOn, reference, lines })).GetProperty("id").GetGuid();

    private static async Task<Guid> AddCustomerAsync(HttpClient owner)
    {
        await NameNurseryAsync(owner);
        return Json(await PostForTextAsync(owner, "/api/customers", new { name = "Hilltop Garden Centre", address = "1 High Street", email = "buyer@example.com" })).GetProperty("id").GetGuid();
    }

    private static async Task<Guid> IssueInvoiceAsync(HttpClient owner, Guid customerId, DateOnly issuedOn, string description, int quantity, decimal unitPrice, decimal vatRate) =>
        Json(await PostForTextAsync(owner, "/api/invoices", new { customerId, issuedOn, notes = "", lines = new[] { new { description, quantity, unitPrice, vatRate } } })).GetProperty("id").GetGuid();

    private static async Task SetVatRegisteredAsync(HttpClient owner, bool registered)
    {
        using var settings = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            address = "Nursery Lane",
            vatNumber = registered ? "GB123456789" : null,
            hasLogo = false,
            vatRegistered = registered,
            paymentTermsDays = 14,
        }, Cancellation);
        settings.EnsureSuccessStatusCode();
    }

    private static void AssertKindTotals(JsonElement totals, decimal seed, decimal plants, decimal sundries)
    {
        Assert.Equal(seed, totals.GetProperty("seed").GetDecimal());
        Assert.Equal(plants, totals.GetProperty("plants").GetDecimal());
        Assert.Equal(sundries, totals.GetProperty("sundries").GetDecimal());
    }

    [Fact]
    public async Task The_summary_breaks_down_vat_registered_months_by_kind_and_counts_unpaid_items()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await SetVatRegisteredAsync(nursery.Owner, registered: true);

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var currentMonth = new DateOnly(today.Year, today.Month, 1);
        var previousMonth = currentMonth.AddMonths(-1);
        var supplier = await AddSupplierAsync(nursery.Owner);
        var customer = await AddCustomerAsync(nursery.Owner);

        await AddTakingAsync(nursery.Owner, previousMonth, 100m);
        await AddTakingAsync(nursery.Owner, currentMonth, 80m);

        var paidPurchase = await AddPurchaseLinesAsync(nursery.Owner, supplier, previousMonth, "INV-10",
            new { description = "Herb seed", netCost = 25m, vat = 0m, kind = "Seed" },
            new { description = "Plug trays", netCost = 40m, vat = 8m, kind = "Plants" });
        await PostStatusAsync(nursery.Owner, $"/api/purchases/{paidPurchase}/paid", new { paidOn = previousMonth });

        await AddPurchaseLinesAsync(nursery.Owner, supplier, previousMonth, "INV-11",
            new { description = "Compost", netCost = 30m, vat = 6m, kind = "Sundries" });

        var voidedPurchase = await AddPurchaseLinesAsync(nursery.Owner, supplier, previousMonth, "INV-VOID",
            new { description = "Voided plugs", netCost = 50m, vat = 10m, kind = "Plants" },
            new { description = "Voided pots", netCost = 20m, vat = 4m, kind = "Sundries" });
        await PostStatusAsync(nursery.Owner, $"/api/purchases/{voidedPurchase}/void", new { reason = "Entered twice" });

        await AddPurchaseLinesAsync(nursery.Owner, supplier, currentMonth, "INV-12",
            new { description = "Young perennials", netCost = 60m, vat = 12m, kind = "Plants" },
            new { description = "Pots", netCost = 15m, vat = 3m, kind = "Sundries" });

        await IssueInvoiceAsync(nursery.Owner, customer, previousMonth, "Lavender", 10, 5m, 20m);
        var paidInvoice = await IssueInvoiceAsync(nursery.Owner, customer, currentMonth, "Salvia", 5, 10m, 20m);
        await PostStatusAsync(nursery.Owner, $"/api/invoices/{paidInvoice}/paid", new { paidOn = today });
        var creditedInvoice = await IssueInvoiceAsync(nursery.Owner, customer, currentMonth, "Geranium", 4, 10m, 20m);
        await PostStatusAsync(nursery.Owner, $"/api/invoices/{creditedInvoice}/credit");

        var summary = await GetAsync(nursery.Owner, "/api/money/summary");
        AssertVatRegisteredSummary(summary, currentMonth, previousMonth);
    }

    private static void AssertVatRegisteredSummary(JsonElement summary, DateOnly currentMonth, DateOnly previousMonth)
    {
        Assert.True(summary.GetProperty("vatRegistered").GetBoolean());
        Assert.Equal(126m, summary.GetProperty("owed").GetDecimal());
        Assert.Equal(105m, summary.GetProperty("owedNet").GetDecimal());
        Assert.Equal(2, summary.GetProperty("unpaidPurchases").GetInt32());
        Assert.Equal(60m, summary.GetProperty("owedToUs").GetDecimal());
        Assert.Equal(50m, summary.GetProperty("owedToUsNet").GetDecimal());
        Assert.Equal(1, summary.GetProperty("unpaidInvoices").GetInt32());

        var months = summary.GetProperty("months");
        Assert.Equal(2, months.GetArrayLength());

        var current = months[0];
        Assert.Equal(Month(currentMonth), current.GetProperty("month").GetString());
        Assert.Equal(140m, current.GetProperty("income").GetDecimal());
        Assert.Equal(130m, current.GetProperty("incomeNet").GetDecimal());
        Assert.Equal(90m, current.GetProperty("spending").GetDecimal());
        Assert.Equal(75m, current.GetProperty("spendingNet").GetDecimal());
        AssertKindTotals(current.GetProperty("spendingByKind"), 0m, 72m, 18m);
        AssertKindTotals(current.GetProperty("spendingByKindNet"), 0m, 60m, 15m);

        var previous = months[1];
        Assert.Equal(Month(previousMonth), previous.GetProperty("month").GetString());
        Assert.Equal(160m, previous.GetProperty("income").GetDecimal());
        Assert.Equal(150m, previous.GetProperty("incomeNet").GetDecimal());
        Assert.Equal(109m, previous.GetProperty("spending").GetDecimal());
        Assert.Equal(95m, previous.GetProperty("spendingNet").GetDecimal());
        AssertKindTotals(previous.GetProperty("spendingByKind"), 25m, 48m, 36m);
        AssertKindTotals(previous.GetProperty("spendingByKindNet"), 25m, 40m, 30m);
    }

    private static async Task<string> ExportAsync(HttpClient owner)
    {
        using var response = await owner.GetAsync(Route("/api/money/export.csv"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("text/csv", response.Content.Headers.ContentType?.MediaType);
        return await response.Content.ReadAsStringAsync(Cancellation);
    }

    [Fact]
    public async Task The_export_lists_money_in_and_out_for_an_accountant()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await AddTakingAsync(nursery.Owner, Day, 100m);
        await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner), Day.AddDays(1), 40m, 8m);

        var lines = (await ExportAsync(nursery.Owner)).Split('\n', StringSplitOptions.RemoveEmptyEntries);

        Assert.Contains("Date,Type,Who", lines[0], StringComparison.Ordinal);
        Assert.Equal("2026-03-14,Income,\"Till takings\",,\"Busy Saturday\",100.00,0.00,100.00,,", lines[1]);
        Assert.Equal("2026-03-15,Spending,\"Hillside Plants\",\"INV-1\",\"Compost\",40.00,8.00,48.00,,Yes", lines[2]);
    }

    [Fact]
    public async Task The_export_does_not_claim_takings_have_no_vat_once_registered()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await AddTakingAsync(nursery.Owner, Day, 120m);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { vatRegistered = true, vatNumber = "GB123456789", paymentTermsDays = 14 }, Cancellation);
        Assert.True(settings.IsSuccessStatusCode);

        var lines = (await ExportAsync(nursery.Owner)).Split('\n', StringSplitOptions.RemoveEmptyEntries);

        Assert.Equal("2026-03-14,Income,\"Till takings\",,\"Busy Saturday\",,,120.00,,", lines[1]);
    }

    [Fact]
    public async Task Text_cannot_become_a_spreadsheet_formula_or_break_the_columns()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await AddPurchaseAsync(nursery.Owner, await AddSupplierAsync(nursery.Owner, "=HYPERLINK(\"http://x\")"), Day, 1m, 0m, "a,b");

        var csv = await ExportAsync(nursery.Owner);

        Assert.Contains("\"'=HYPERLINK(\"\"http://x\"\")\"", csv, StringComparison.Ordinal);
        Assert.Contains("\"a,b\"", csv, StringComparison.Ordinal);
    }

    [Fact]
    public async Task The_database_refuses_to_alter_a_recorded_total()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await AddTakingAsync(nursery.Owner, Day, 100m);
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();

        var update = await Assert.ThrowsAsync<PostgresException>(() =>
            db.TillTakings.ExecuteUpdateAsync(set => set.SetProperty(t => t.Amount, 1m), Cancellation));
        var delete = await Assert.ThrowsAsync<PostgresException>(() => db.TillTakings.ExecuteDeleteAsync(Cancellation));

        Assert.Contains("append-only", update.MessageText, StringComparison.Ordinal);
        Assert.Contains("append-only", delete.MessageText, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Money_is_for_the_owner()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var stranger = Client(nursery.App);

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/money/summary"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/money/export.csv"));
        Assert.Equal(HttpStatusCode.Forbidden, await AddTakingAsync(nursery.Staff, Day, 1m));
        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(stranger, "/api/money/takings"));
    }
}
