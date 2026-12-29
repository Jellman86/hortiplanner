using System.Globalization;
using System.Security.Claims;
using System.Text;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Selling;

/// <summary>Simple single-entry records of money in and out. For the owner.</summary>
internal static class MoneyEndpoints
{
    private const int TakingsShown = 60;

    public static void MapMoneyEndpoints(this IEndpointRouteBuilder app)
    {
        var money = app.MapGroup("/api/money").RequireAuthorization(AccountServices.OwnerPolicy);
        money.MapGet("/takings", ListTakingsAsync);
        money.MapPost("/takings", AddTakingAsync).Produces<TakingCreated>(StatusCodes.Status201Created);
        money.MapPost("/takings/{id:guid}/void", VoidTakingAsync);
        money.MapGet("/summary", GetSummaryAsync);
        money.MapGet("/export.csv", ExportAsync).Produces(StatusCodes.Status200OK, contentType: "text/csv");
    }

    private static string Month(DateOnly date) => date.ToString("yyyy-MM", CultureInfo.InvariantCulture);

    internal static async Task<List<TakingResponse>> ListTakingsAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        await db.TillTakings
            .AsNoTracking()
            .Where(taking => taking.VoidedAt == null)
            .OrderByDescending(taking => taking.TakenOn)
            .Take(TakingsShown)
            .Select(taking => new TakingResponse(taking.Id, taking.TakenOn, taking.Amount, taking.Notes))
            .ToListAsync(cancellationToken);

    private static async Task<IResult> AddTakingAsync(TakingRequest request, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var maxDate = DateOnly.FromDateTime(clock.GetLocalNow().DateTime).AddDays(1);
        if (request.Amount < 0 || request.Amount != decimal.Round(request.Amount, 2) || request.TakenOn > maxDate)
        {
            return TypedResults.BadRequest();
        }

        var taking = new TillTaking
        {
            TakenOn = request.TakenOn,
            Amount = request.Amount,
            Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim(),
            RecordedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
        };

        db.TillTakings.Add(taking);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
            return TypedResults.Created($"/api/money/takings/{taking.Id}", new TakingCreated(taking.Id));
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return TypedResults.Conflict();
        }
    }

    private static async Task<IResult> VoidTakingAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.TillTakings.FindAsync([id], cancellationToken) is not { } taking)
        {
            return TypedResults.NotFound();
        }

        taking.VoidedAt ??= DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<List<Purchase>> LivePurchasesAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        await db.Purchases.AsNoTracking().Include(purchase => purchase.Lines).Where(purchase => purchase.VoidedAt == null).ToListAsync(cancellationToken);

    private static readonly KindTotals NoKindSpending = new(0m, 0m, 0m);

    private static decimal Gross(Purchase purchase) => purchase.Lines.Sum(line => line.NetCost + line.Vat);

    private static decimal Net(Purchase purchase) => purchase.Lines.Sum(line => line.NetCost);

    /// <summary>What a purchase spent on the nursery: every line, unless lines not for the nursery are left out.</summary>
    private static IEnumerable<PurchaseLine> Spent(Purchase purchase, bool countNotForNursery) =>
        purchase.Lines.Where(line => countNotForNursery || !line.NotForNursery);

    private static KindTotals ByKind(IEnumerable<Purchase> purchases, bool gross, bool countNotForNursery)
    {
        decimal seed = 0m;
        decimal plants = 0m;
        decimal sundries = 0m;

        foreach (var line in purchases.SelectMany(purchase => Spent(purchase, countNotForNursery)))
        {
            var amount = gross ? line.NetCost + line.Vat : line.NetCost;
            switch (line.Kind)
            {
                case PurchaseLineKind.Seed:
                    seed += amount;
                    break;
                case PurchaseLineKind.Plants:
                    plants += amount;
                    break;
                case PurchaseLineKind.Sundries:
                    sundries += amount;
                    break;
            }
        }

        return new KindTotals(seed, plants, sundries);
    }

    /// <summary>Each month's money in and out, newest first, leaving out lines not for the nursery unless they count.</summary>
    private static List<MonthFigures> Months(
        Dictionary<string, decimal> income,
        Dictionary<string, decimal> incomeNet,
        List<Purchase> purchases,
        bool countAll)
    {
        var purchasesByMonth = purchases.GroupBy(purchase => Month(purchase.PurchasedOn), StringComparer.Ordinal).ToList();
        var spending = purchasesByMonth.ToDictionary(group => group.Key, group => group.Sum(purchase => Spent(purchase, countAll).Sum(line => line.NetCost + line.Vat)), StringComparer.Ordinal);
        var spendingNet = purchasesByMonth.ToDictionary(group => group.Key, group => group.Sum(purchase => Spent(purchase, countAll).Sum(line => line.NetCost)), StringComparer.Ordinal);
        var spendingByKind = purchasesByMonth.ToDictionary(group => group.Key, group => ByKind(group, gross: true, countAll), StringComparer.Ordinal);
        var spendingByKindNet = purchasesByMonth.ToDictionary(group => group.Key, group => ByKind(group, gross: false, countAll), StringComparer.Ordinal);

        return income.Keys.Union(spending.Keys, StringComparer.Ordinal)
            .OrderDescending(StringComparer.Ordinal)
            .Select(month => new MonthFigures(
                month,
                income.GetValueOrDefault(month),
                spending.GetValueOrDefault(month),
                incomeNet.GetValueOrDefault(month),
                spendingNet.GetValueOrDefault(month),
                spendingByKind.GetValueOrDefault(month, NoKindSpending),
                spendingByKindNet.GetValueOrDefault(month, NoKindSpending)))
            .ToList();
    }

    private const decimal VatThreshold = 90_000m;
    private const decimal VatNearLimit = 85_000m;
    private const decimal VatApproaching = 75_000m;

    private static string VatThresholdLevelFor(bool vatRegistered, decimal rolling12) =>
        vatRegistered ? "Registered"
        : rolling12 > VatThreshold ? "Exceeded"
        : rolling12 >= VatNearLimit ? "NearLimit"
        : rolling12 >= VatApproaching ? "Approaching"
        : "None";

    internal static (DateOnly Start, DateOnly End) UkTaxYear(DateOnly today)
    {
        var startYear = today.Month > 4 || (today.Month == 4 && today.Day >= 6) ? today.Year : today.Year - 1;
        return (new DateOnly(startYear, 4, 6), new DateOnly(startYear + 1, 4, 5));
    }

    private sealed record InvoiceEntry(string Month, decimal Gross, decimal Net, Invoice Invoice, InvoiceTotals Totals);

    private static List<MonthFigures> BuildMonths(
        IEnumerable<TillTaking> takings,
        IEnumerable<InvoiceEntry> invoiceEntries,
        List<Purchase> purchases,
        bool countAll)
    {
        var income = takings.Select(taking => (Month: Month(taking.TakenOn), Amount: taking.Amount))
            .Concat(invoiceEntries.Select(entry => (entry.Month, Amount: entry.Gross)))
            .GroupBy(entry => entry.Month, StringComparer.Ordinal)
            .ToDictionary(group => group.Key, group => group.Sum(entry => entry.Amount), StringComparer.Ordinal);
        var incomeNet = takings.Select(taking => (Month: Month(taking.TakenOn), Amount: taking.Amount))
            .Concat(invoiceEntries.Select(entry => (entry.Month, Amount: entry.Net)))
            .GroupBy(entry => entry.Month, StringComparer.Ordinal)
            .ToDictionary(group => group.Key, group => group.Sum(entry => entry.Amount), StringComparer.Ordinal);

        return Months(income, incomeNet, purchases, countAll);
    }

    internal static async Task<MoneySummary> GetSummaryAsync(HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var windowStart = today.AddYears(-1).AddDays(1);
        var (taxYearStart, taxYearEnd) = UkTaxYear(today);
        var takings = await db.TillTakings.AsNoTracking().Where(taking => taking.VoidedAt == null).ToListAsync(cancellationToken);
        var purchases = await LivePurchasesAsync(db, cancellationToken);
        var invoices = await db.Invoices.AsNoTracking().Include(invoice => invoice.Lines).ToListAsync(cancellationToken);
        var credited = invoices.Where(invoice => invoice.CreditsInvoiceId is not null).Select(invoice => invoice.CreditsInvoiceId!.Value).ToHashSet();
        var settings = await db.NurserySettings.AsNoTracking()
            .Select(row => new { row.VatRegistered, row.CountNotForNurserySpending })
            .FirstOrDefaultAsync(cancellationToken);
        var vatRegistered = settings?.VatRegistered ?? false;
        var countAll = settings?.CountNotForNurserySpending ?? false;

        // Trade invoices count as income when issued; a credit note takes its invoice back out.
        var invoiceEntries = invoices
            .Select(invoice =>
            {
                var totals = InvoiceTotals.Of(invoice.Lines);
                var sign = invoice.Kind == InvoiceKind.CreditNote ? -1 : 1;
                return new InvoiceEntry(Month(invoice.IssuedOn), sign * totals.Total, sign * totals.Net, invoice, totals);
            })
            .ToList();

        var months = BuildMonths(takings, invoiceEntries, purchases, countAll);
        var taxYearMonths = BuildMonths(
            takings.Where(t => t.TakenOn >= taxYearStart && t.TakenOn <= taxYearEnd),
            invoiceEntries.Where(e => e.Invoice.IssuedOn >= taxYearStart && e.Invoice.IssuedOn <= taxYearEnd),
            purchases.Where(p => p.PurchasedOn >= taxYearStart && p.PurchasedOn <= taxYearEnd).ToList(),
            countAll);
        List<PurchaseLine> leftOut = countAll ? [] : purchases.SelectMany(purchase => purchase.Lines).Where(line => line.NotForNursery).ToList();
        var rolling12 = takings.Where(t => t.TakenOn >= windowStart && t.TakenOn <= today).Sum(t => t.Amount)
            + invoiceEntries.Where(e => e.Invoice.IssuedOn >= windowStart && e.Invoice.IssuedOn <= today).Sum(e => e.Gross);

        // What is owed to a supplier is the whole invoice, whatever was for the nursery.
        var unpaidPurchasesList = purchases.Where(purchase => purchase.PaidOn is null).ToList();
        var unpaidInvoicesList = invoiceEntries
            .Where(entry => entry.Invoice.Kind == InvoiceKind.Invoice && entry.Invoice.PaidOn is null && !credited.Contains(entry.Invoice.Id))
            .ToList();

        return new MoneySummary(
            months,
            unpaidPurchasesList.Sum(Gross),
            unpaidInvoicesList.Sum(entry => entry.Totals.Total),
            unpaidPurchasesList.Sum(Net),
            unpaidInvoicesList.Sum(entry => entry.Totals.Net),
            unpaidPurchasesList.Count,
            unpaidInvoicesList.Count,
            vatRegistered,
            leftOut.Sum(line => line.NetCost + line.Vat),
            leftOut.Sum(line => line.NetCost),
            countAll,
            rolling12,
            VatThresholdLevelFor(vatRegistered, rolling12),
            taxYearMonths,
            taxYearStart,
            taxYearEnd);
    }

    /// <summary>Quotes a value for CSV, and stops a spreadsheet treating text as a formula.</summary>
    private static string Cell(string? value)
    {
        var text = value ?? string.Empty;

        if (text.Length > 0 && "=+-@\t\r".Contains(text[0], StringComparison.Ordinal))
        {
            text = "'" + text;
        }

        return $"\"{text.Replace("\"", "\"\"", StringComparison.Ordinal)}\"";
    }

    private static string Amount(decimal value) => value.ToString("0.00", CultureInfo.InvariantCulture);

    private static string Day(DateOnly? date) => date?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) ?? string.Empty;

    /// <summary>
    /// A day's takings. Once registered for VAT, a till total has VAT in it but doesn't say how much, so the net and the
    /// VAT are left empty for the accountant to fill in rather than claimed to be none.
    /// </summary>
    private static string TakingRow(TillTaking taking, bool vatRegistered) =>
        $"{Day(taking.TakenOn)},Income,{Cell("Till takings")},,{Cell(taking.Notes)},{(vatRegistered ? "," : $"{Amount(taking.Amount)},0.00")},{Amount(taking.Amount)},,";

    /// <summary>One row per invoice, with credit notes as negative income.</summary>
    private static string InvoiceRow(Invoice invoice)
    {
        var totals = InvoiceTotals.Of(invoice.Lines);
        var sign = invoice.Kind == InvoiceKind.CreditNote ? -1 : 1;
        var label = invoice.Kind == InvoiceKind.CreditNote ? "Credit note" : "Invoice";
        var vat = totals.Vat.Sum(rate => rate.Vat);

        return $"{Day(invoice.IssuedOn)},Income,{Cell(invoice.CustomerName)},{Cell($"{label} {invoice.Number:D4}")},{Cell(label)},{Amount(sign * totals.Net)},{Amount(sign * vat)},{Amount(sign * totals.Total)},{Day(invoice.PaidOn)},";
    }

    private static async Task<IResult> ExportAsync(DateOnly? from, DateOnly? to, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (from is not null && to is not null && from > to)
        {
            return TypedResults.BadRequest();
        }

        var takings = await db.TillTakings.AsNoTracking().Where(taking => taking.VoidedAt == null).ToListAsync(cancellationToken);
        var purchases = await LivePurchasesAsync(db, cancellationToken);
        var suppliers = await db.Suppliers.AsNoTracking().ToDictionaryAsync(supplier => supplier.Id, supplier => supplier.Name, cancellationToken);
        var invoices = await db.Invoices.AsNoTracking().Include(invoice => invoice.Lines).ToListAsync(cancellationToken);

        var vatRegistered = await db.NurserySettings.AsNoTracking().Select(row => (bool?)row.VatRegistered).FirstOrDefaultAsync(cancellationToken) ?? false;

        var rows = takings
            .Select(taking => (Date: taking.TakenOn, Line: TakingRow(taking, vatRegistered)))
            .Concat(purchases.SelectMany(purchase => purchase.Lines.Select(line => (
                Date: purchase.PurchasedOn,
                Line: $"{Day(purchase.PurchasedOn)},Spending,{Cell(suppliers[purchase.SupplierId])},{Cell(purchase.Reference)},{Cell(line.Description)},{Amount(line.NetCost)},{Amount(line.Vat)},{Amount(line.NetCost + line.Vat)},{Day(purchase.PaidOn)},{(line.NotForNursery ? "No" : "Yes")}"))))
            .Concat(invoices.Select(invoice => (Date: invoice.IssuedOn, Line: InvoiceRow(invoice))))
            .Where(row => (from is null || row.Date >= from.Value) && (to is null || row.Date <= to.Value))
            .OrderBy(row => row.Date)
            .Select(row => row.Line);

        var csv = new StringBuilder("Date,Type,Who,Reference,Description,Net,VAT,Total,Paid on,For the nursery\n");

        foreach (var row in rows)
        {
            csv.Append(row).Append('\n');
        }

        var fileName = from is { } f && to is { } t
            ? $"hortiplanner-money-{f:yyyy-MM-dd}-to-{t:yyyy-MM-dd}.csv"
            : "hortiplanner-money.csv";

        // The byte order mark tells Excel the file is UTF-8.
        return TypedResults.File(Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(csv.ToString())).ToArray(), "text/csv", fileName);
    }

    internal sealed record TakingRequest(DateOnly TakenOn, decimal Amount, string? Notes);

    internal sealed record TakingCreated(Guid Id);

    internal sealed record TakingResponse(Guid Id, DateOnly TakenOn, decimal Amount, string? Notes);

    internal sealed record KindTotals(decimal Seed, decimal Plants, decimal Sundries);

    internal sealed record MonthFigures(
        string Month,
        decimal Income,
        decimal Spending,
        decimal IncomeNet,
        decimal SpendingNet,
        KindTotals SpendingByKind,
        KindTotals SpendingByKindNet);

    /// <param name="Owed">Still owed to suppliers.</param>
    /// <param name="OwedToUs">Still owed by customers on trade invoices.</param>
    /// <param name="NotForNurseryLeftOut">Spending on lines marked as not for the nursery that the figures leave out, with VAT.</param>
    /// <param name="NotForNurseryLeftOutNet">The same before VAT.</param>
    /// <param name="CountsNotForNursery">Whether the nursery counts lines not for the nursery as spending.</param>
    internal sealed record MoneySummary(
        IReadOnlyList<MonthFigures> Months,
        decimal Owed,
        decimal OwedToUs,
        decimal OwedNet,
        decimal OwedToUsNet,
        int UnpaidPurchases,
        int UnpaidInvoices,
        bool VatRegistered,
        decimal NotForNurseryLeftOut = 0m,
        decimal NotForNurseryLeftOutNet = 0m,
        bool CountsNotForNursery = false,
        decimal Rolling12MonthsIncome = 0m,
        string VatThresholdLevel = "None",
        IReadOnlyList<MonthFigures>? TaxYearMonths = null,
        DateOnly? TaxYearStart = null,
        DateOnly? TaxYearEnd = null);
}
