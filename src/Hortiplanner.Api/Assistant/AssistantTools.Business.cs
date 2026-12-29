using System.Globalization;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Buying;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Figures;
using Hortiplanner.Api.Selling;

namespace Hortiplanner.Api.Assistant;

/// <summary>
/// Tier B owner-only opt-in financial and buying tools. Strictly withheld from staff, bench PIN sessions, and owner
/// sessions whenever <see cref="ToolContext.ShareBusinessData"/> is false.
/// </summary>
internal static partial class AssistantTools
{
    private const string BusinessDataDisabledMessage = "Nursery finances and buying records aren't shared with Ask Hortiplanner.";

    private static async Task<object> MoneySummaryAsync(JsonNode? arguments, ToolContext context)
    {
        if (!context.ShareBusinessData)
        {
            return new { problem = BusinessDataDisabledMessage };
        }

        var period = (Text(arguments, "period") ?? "12m").ToLowerInvariant();
        if (period is not ("12m" or "tax-year" or "year" or "all"))
        {
            period = "12m";
        }

        var summary = await MoneyEndpoints.GetSummaryAsync(context.Db, context.Clock, context.Cancellation);
        var takings = await MoneyEndpoints.ListTakingsAsync(context.Db, context.Cancellation);
        context.Saw("money", "summary", "Money");

        var vatMode = (Text(arguments, "vat_mode") ?? (summary.VatRegistered ? "ex" : "inc")).ToLowerInvariant();
        var useNet = string.Equals(vatMode, "ex", StringComparison.Ordinal);
        var ledger = BuildMoneyLedger(summary, period, useNet, context.Clock);

        return new
        {
            period,
            vatMode = useNet ? "Excluding VAT" : "Including VAT",
            vatRegistered = summary.VatRegistered,
            rolling12MonthsIncome = summary.VatRegistered ? (decimal?)null : summary.Rolling12MonthsIncome,
            vatThresholdLevel = summary.VatRegistered ? null : summary.VatThresholdLevel,
            ledger.TotalIncome,
            ledger.TotalSpending,
            netPosition = decimal.Round(ledger.TotalIncome - ledger.TotalSpending, 2),
            basis = "Use issue dates for invoices and credits, supplier invoice dates for spending and the day taken for till totals. Payment dates can differ. Till totals have no VAT breakdown. Current unpaid balances include VAT across all dates.",
            owedToSuppliers = summary.Owed,
            owedByCustomers = summary.OwedToUs,
            unpaidPurchasesCount = summary.UnpaidPurchases,
            unpaidInvoicesCount = summary.UnpaidInvoices,
            notForNurseryLeftOut = summary.CountsNotForNursery ? (decimal?)null : useNet ? summary.NotForNurseryLeftOutNet : summary.NotForNurseryLeftOut,
            trough = ledger.Trough is { } t ? new { month = t.Month, runningNet = t.RunningNet } : null,
            firstRecoveryToZeroOrAbove = ledger.BreakEven is { } b ? new { month = b.Month, runningNet = b.RunningNet } : null,
            ledger.SpendingMix,
            ledger.Months,
            recentTakings = takings.Take(15).Select(taking => new
            {
                takenOn = taking.TakenOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                amount = taking.Amount,
                notes = taking.Notes,
            }).ToList(),
        };
    }

    private sealed record MoneyLedgerSummary(
        decimal TotalIncome,
        decimal TotalSpending,
        (string Month, decimal RunningNet)? Trough,
        (string Month, decimal RunningNet)? BreakEven,
        List<object> SpendingMix,
        List<object> Months);

    private static MoneyLedgerSummary BuildMoneyLedger(MoneyEndpoints.MoneySummary summary, string period, bool useNet, TimeProvider clock)
    {
        var sourceMonths = string.Equals(period, "tax-year", StringComparison.Ordinal) && summary.TaxYearMonths is not null
            ? summary.TaxYearMonths
            : summary.Months;
        var byMonth = sourceMonths.ToDictionary(month => month.Month, StringComparer.Ordinal);
        var keys = SelectMoneyMonthKeys([.. byMonth.Keys], period, clock);
        decimal runningNet = 0m, totalIncome = 0m, totalSpending = 0m, seedSpend = 0m, plantsSpend = 0m, sundriesSpend = 0m;
        var rows = new List<(string Month, decimal Income, decimal Spending, decimal Difference, decimal RunningNet)>();

        foreach (var month in keys)
        {
            var entry = byMonth.GetValueOrDefault(month);
            var income = entry is null ? 0m : useNet ? entry.IncomeNet : entry.Income;
            var spending = entry is null ? 0m : useNet ? entry.SpendingNet : entry.Spending;
            var kinds = entry is null ? null : useNet ? entry.SpendingByKindNet : entry.SpendingByKind;
            var diff = decimal.Round(income - spending, 2);
            runningNet = decimal.Round(runningNet + diff, 2);
            totalIncome = decimal.Round(totalIncome + income, 2);
            totalSpending = decimal.Round(totalSpending + spending, 2);
            if (kinds is not null)
            {
                seedSpend = decimal.Round(seedSpend + kinds.Seed, 2);
                plantsSpend = decimal.Round(plantsSpend + kinds.Plants, 2);
                sundriesSpend = decimal.Round(sundriesSpend + kinds.Sundries, 2);
            }

            rows.Add((month, income, spending, diff, runningNet));
        }

        var troughRow = rows.Where(r => r.RunningNet < 0m).OrderBy(r => r.RunningNet).FirstOrDefault();
        (string, decimal)? trough = troughRow.Month is null ? null : (troughRow.Month, troughRow.RunningNet);
        (string, decimal)? breakEven = null;
        for (var i = 1; i < rows.Count; i++)
        {
            if (rows[i - 1].RunningNet < 0m && rows[i].RunningNet >= 0m)
            {
                breakEven = (rows[i].Month, rows[i].RunningNet);
                break;
            }
        }

        var mixTotal = seedSpend + plantsSpend + sundriesSpend;
        var mix = new[]
        {
            (Kind: "Sundries", Label: "Compost, pots and sundries", Amount: sundriesSpend),
            (Kind: "Seed", Label: "Seeds", Amount: seedSpend),
            (Kind: "Plants", Label: "Bought-in plants", Amount: plantsSpend),
        }
        .Where(item => item.Amount > 0m)
        .OrderByDescending(item => item.Amount)
        .Select(item => (object)new { kind = item.Kind, label = item.Label, amount = item.Amount, percentage = mixTotal > 0 ? (int)Math.Round(item.Amount / mixTotal * 100) : 0 })
        .ToList();

        var months = rows.ConvertAll<object>(row => new { month = row.Month, income = row.Income, spending = row.Spending, difference = row.Difference, runningNet = row.RunningNet });
        return new MoneyLedgerSummary(totalIncome, totalSpending, trough, breakEven, mix, months);
    }

    private static List<string> SelectMoneyMonthKeys(List<string> recordedKeys, string period, TimeProvider clock)
    {
        if (recordedKeys.Count == 0)
        {
            return [];
        }

        recordedKeys.Sort(StringComparer.Ordinal);
        if (string.Equals(period, "all", StringComparison.Ordinal))
        {
            return recordedKeys;
        }

        var today = LocalToday(clock);
        var todayMonth = $"{today.Year:D4}-{today.Month:D2}";

        if (string.Equals(period, "12m", StringComparison.Ordinal))
        {
            var latest = recordedKeys[^1];
            var end = string.Compare(latest, todayMonth, StringComparison.Ordinal) > 0 ? latest : todayMonth;
            var endOrdinal = MonthOrdinal(end);
            return Enumerable.Range(0, 12).Select(offset => OrdinalToMonth(endOrdinal - 11 + offset)).ToList();
        }

        if (string.Equals(period, "tax-year", StringComparison.Ordinal))
        {
            var startYear = today.Month > 4 || (today.Month == 4 && today.Day >= 6) ? today.Year : today.Year - 1;
            var startOrdTax = MonthOrdinal($"{startYear:D4}-04");
            var endOrdTax = MonthOrdinal(todayMonth);
            return endOrdTax < startOrdTax ? [] : Enumerable.Range(startOrdTax, endOrdTax - startOrdTax + 1).Select(OrdinalToMonth).ToList();
        }

        var jan = $"{today.Year:D4}-01";
        var dec = $"{today.Year:D4}-12";
        var prefix = $"{today.Year:D4}-";
        var inYear = recordedKeys.Where(key => key.StartsWith(prefix, StringComparison.Ordinal)).ToList();
        var latestInYear = inYear.Count > 0 ? inYear[^1] : todayMonth;
        var yearEnd = string.Compare(latestInYear, todayMonth, StringComparison.Ordinal) > 0 ? latestInYear : todayMonth;
        if (string.Compare(yearEnd, dec, StringComparison.Ordinal) > 0)
        {
            yearEnd = dec;
        }

        var startOrd = MonthOrdinal(jan);
        var endOrd = MonthOrdinal(yearEnd);
        return endOrd < startOrd ? [] : Enumerable.Range(startOrd, endOrd - startOrd + 1).Select(OrdinalToMonth).ToList();
    }

    private static int MonthOrdinal(string monthKey)
    {
        var parts = monthKey.Split('-');
        return int.Parse(parts[0], CultureInfo.InvariantCulture) * 12 + (int.Parse(parts[1], CultureInfo.InvariantCulture) - 1);
    }

    private static string OrdinalToMonth(int ordinal) =>
        $"{ordinal / 12:D4}-{(ordinal % 12) + 1:D2}";

    private static async Task<object> PurchasesAsync(JsonNode? arguments, ToolContext context)
    {
        if (!context.ShareBusinessData)
        {
            return new { problem = BusinessDataDisabledMessage };
        }

        if (Id(arguments, "purchase_id") is { } purchaseId)
        {
            return await SinglePurchaseAsync(purchaseId, context);
        }

        var supplierQuery = Text(arguments, "supplier_query");
        var unpaidOnly = Flag(arguments, "unpaid_only") ?? false;
        var includeVoided = Flag(arguments, "include_voided") ?? false;

        var list = await PurchaseEndpoints.ListAsync(context.Db, includeVoided, supplierId: null, context.Cancellation);
        var filtered = list
            .Where(purchase => !unpaidOnly || (!purchase.Voided && purchase.PaidOn is null))
            .Where(purchase => string.IsNullOrEmpty(supplierQuery)
                || ContainsIgnoreCase(purchase.SupplierName, supplierQuery)
                || ContainsIgnoreCase(purchase.Reference, supplierQuery)
                || ContainsIgnoreCase(purchase.Notes, supplierQuery)
                || purchase.Lines.Any(line => ContainsIgnoreCase(line.Description, supplierQuery)))
            .ToList();

        context.Saw("money", "purchases", "Purchases");
        var active = filtered.Where(purchase => !purchase.Voided).ToList();
        var unpaid = active.Where(purchase => purchase.PaidOn is null).ToList();

        return new
        {
            count = filtered.Count,
            shown = Math.Min(filtered.Count, MostRows),
            activeNetTotal = active.Sum(purchase => purchase.NetTotal),
            activeVatTotal = active.Sum(purchase => purchase.VatTotal),
            activeGrossTotal = active.Sum(purchase => purchase.NetTotal + purchase.VatTotal),
            unpaidCount = unpaid.Count,
            unpaidGrossTotal = unpaid.Sum(purchase => purchase.NetTotal + purchase.VatTotal),
            purchases = filtered.Take(MostRows).Select(purchase => new
            {
                id = purchase.Id,
                supplier = purchase.SupplierName,
                purchasedOn = purchase.PurchasedOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                reference = purchase.Reference,
                paidOn = purchase.PaidOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                voided = purchase.Voided,
                netTotal = purchase.NetTotal,
                vatTotal = purchase.VatTotal,
                grossTotal = purchase.NetTotal + purchase.VatTotal,
                voidReason = purchase.VoidReason,
                lineCount = purchase.Lines.Count,
                notForNurseryGrossTotal = purchase.Lines.Where(line => line.NotForNursery).Sum(line => line.NetCost + line.Vat),
                linesPreview = purchase.Lines.Take(5).Select(line => line.NotForNursery ? $"{line.Description} ({line.Kind}, not for the nursery)" : $"{line.Description} ({line.Kind})").ToList(),
            }).ToList(),
        };
    }

    private static async Task<object> SinglePurchaseAsync(Guid purchaseId, ToolContext context)
    {
        var single = await PurchaseEndpoints.GetPurchaseAsync(purchaseId, context.Db, context.Cancellation);
        if (single is null)
        {
            return new { problem = "There's no such supplier invoice." };
        }

        context.Saw("purchase", single.Id.ToString(), $"{single.SupplierName} ({single.PurchasedOn:d MMM yyyy})");
        return new
        {
            id = single.Id,
            supplierId = single.SupplierId,
            supplier = single.SupplierName,
            purchasedOn = single.PurchasedOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            reference = single.Reference,
            notes = single.Notes,
            paidOn = single.PaidOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
            voided = single.Voided,
            voidReason = single.VoidReason,
            netTotal = single.NetTotal,
            vatTotal = single.VatTotal,
            grossTotal = single.NetTotal + single.VatTotal,
            receiptCount = single.ReceiptIds.Count,
            lines = single.Lines.Select(line => new
            {
                description = line.Description,
                kind = line.Kind.ToString(),
                quantity = line.Quantity,
                netCost = line.NetCost,
                vat = line.Vat,
                grossCost = line.NetCost + line.Vat,
                batchCount = line.BatchCount,
                seedStockId = line.SeedStockId,
                notForNursery = line.NotForNursery,
                inConsumables = line.InConsumables,
                potSize = line.StockPotSizeName,
                potsReceived = line.PotsReceived,
            }).ToList(),
        };
    }

    private static async Task<object> InvoicesSummaryAsync(JsonNode? arguments, ToolContext context)
    {
        if (!context.ShareBusinessData)
        {
            return new { problem = BusinessDataDisabledMessage };
        }

        var unpaidOnly = Flag(arguments, "unpaid_only") ?? false;
        var overdueOnly = Flag(arguments, "overdue_only") ?? false;
        var today = LocalToday(context.Clock);

        var all = await InvoiceEndpoints.ListAsync(context.Db, context.Cancellation);
        context.Saw("money", "invoices", "Invoices");

        bool IsUnpaid(InvoiceEndpoints.InvoiceSummary invoice) =>
            invoice.Kind == InvoiceKind.Invoice && invoice.PaidOn is null && !invoice.Credited;

        bool IsOverdue(InvoiceEndpoints.InvoiceSummary invoice) =>
            IsUnpaid(invoice) && invoice.DueOn is { } due && due < today;

        var filtered = all
            .Where(invoice => !unpaidOnly || IsUnpaid(invoice))
            .Where(invoice => !overdueOnly || IsOverdue(invoice))
            .ToList();

        var unpaidAll = all.Where(IsUnpaid).ToList();
        var overdueAll = all.Where(IsOverdue).ToList();

        // Customer personal contact fields (email, phone, address, VAT number) are never loaded or sent.
        return new
        {
            totalCount = all.Count,
            unpaidCount = unpaidAll.Count,
            unpaidTotal = unpaidAll.Sum(invoice => invoice.Total),
            overdueCount = overdueAll.Count,
            overdueTotal = overdueAll.Sum(invoice => invoice.Total),
            shown = Math.Min(filtered.Count, MostRows),
            invoices = filtered.Take(MostRows).Select(invoice => new
            {
                number = invoice.Number,
                kind = invoice.Kind.ToString(),
                customer = invoice.CustomerName,
                issuedOn = invoice.IssuedOn.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                dueOn = invoice.DueOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                paidOn = invoice.PaidOn?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                total = invoice.Total,
                credited = invoice.Credited,
                overdue = IsOverdue(invoice),
            }).ToList(),
        };
    }

    private static async Task<object> CostingFiguresAsync(JsonNode? arguments, ToolContext context)
    {
        if (!context.ShareBusinessData)
        {
            return new { problem = BusinessDataDisabledMessage };
        }

        context.Saw("money", "figures", "Figures");

        if (Flag(arguments, "missing_only") == true)
        {
            return await MissingCostsOnlyAsync(context);
        }

        var started = (Text(arguments, "started_in") ?? "this_year").ToLowerInvariant() switch
        {
            "last_year" => MoneyFigures.StartedIn.LastYear,
            "all" => MoneyFigures.StartedIn.All,
            _ => MoneyFigures.StartedIn.ThisYear,
        };

        var money = await MoneyFigures.GetAsync(context.Db, context.Clock, context.Cancellation, started);
        return ShapeCostingFigures(money, started);
    }

    private static async Task<object> MissingCostsOnlyAsync(ToolContext context)
    {
        var missing = await MissingCostEndpoints.ListAsync(context.Db, context.Store, context.Cancellation);
        return new
        {
            missingCount = missing.Count,
            shown = Math.Min(missing.Count, MostRows),
            missingBatches = missing.Take(MostRows).Select(item => new
            {
                code = item.TraceabilityCode,
                plant = PlantName(item.CommonName, item.Variety),
                source = item.Source.ToString(),
                startedAt = item.StartedAt?.ToString("d MMM yyyy", CultureInfo.GetCultureInfo("en-GB")),
                trays = item.Trays,
                canLinkSource = item.CanLinkSource,
            }).ToList(),
        };
    }

    private static object ShapeCostingFigures(MoneyFigures.Money money, MoneyFigures.StartedIn started)
    {
        var useBeforeVat = money.VatRegistered;
        decimal? Pick(BatchCostings.MoneyPair? pair) => pair is null ? null : decimal.Round(useBeforeVat ? pair.BeforeVat : pair.WithVat, 2);

        return new
        {
            startedIn = started.ToString(),
            figuresMode = useBeforeVat ? "Before VAT" : "With VAT",
            vatRegistered = money.VatRegistered,
            totals = new { taken = Pick(money.Totals.Taken), spent = Pick(money.Totals.Spent), made = Pick(money.Totals.Made), lost = Pick(money.Totals.Lost), money.Totals.Complete },
            unansweredBatches = money.Unanswered,
            notKnownBatches = money.NotKnown,
            till = new { taken = money.Till.Taken, fromTraysWithVat = money.Till.FromTrays.WithVat, fromTraysBeforeVat = money.Till.FromTrays.BeforeVat },
            byYear = money.ByYear.Select(group => new { group.Name, taken = Pick(group.Takings), cost = Pick(group.Cost), profit = Pick(group.Profit), group.Complete }).ToList(),
            bySupplier = money.BySupplier.Take(20).Select(group => new { group.Name, taken = Pick(group.Takings), cost = Pick(group.Cost), profit = Pick(group.Profit), group.Complete }).ToList(),
            plants = money.Plants
                .OrderByDescending(plant => Pick(plant.Takings) ?? 0m)
                .ThenBy(plant => plant.CommonName, StringComparer.OrdinalIgnoreCase)
                .Take(40)
                .Select(plant => new { plant = PlantName(plant.CommonName, plant.Variety), plant.Batches, plant.Sold, takings = Pick(plant.Takings), cost = Pick(plant.Cost), profit = Pick(plant.Profit), each = Pick(plant.Each), lostValue = Pick(plant.LostValue), plant.Complete })
                .ToList(),
        };
    }
}
