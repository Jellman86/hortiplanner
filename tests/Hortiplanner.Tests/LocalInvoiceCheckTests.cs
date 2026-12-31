using System.Text.Json;
using Hortiplanner.Api.Buying;
using Xunit;

namespace Hortiplanner.Tests;

/// <summary>
/// Reads real invoices kept outside the repository, when HORTIPLANNER_INVOICE_PDFS lists them (separated by ':'), and
/// prints what was read. HORTIPLANNER_INVOICE_BUYER is the nursery's name as the invoices give it. Skipped otherwise.
/// Real invoices are never committed: the repository is public.
/// </summary>
public sealed class LocalInvoiceCheckTests
{
    private static readonly JsonSerializerOptions Indented = new(JsonSerializerDefaults.Web) { WriteIndented = true };

    [Fact]
    public void Real_invoices_listed_locally_read_without_warnings()
    {
        var paths = Environment.GetEnvironmentVariable("HORTIPLANNER_INVOICE_PDFS");
        Assert.SkipWhen(string.IsNullOrWhiteSpace(paths), "No local invoices were given.");

        var buyer = Environment.GetEnvironmentVariable("HORTIPLANNER_INVOICE_BUYER") ?? "Example Nursery";

        foreach (var path in paths!.Split(':', StringSplitOptions.RemoveEmptyEntries))
        {
            var draft = InvoiceReconciler.Reconcile(InvoiceReader.Read(File.ReadAllBytes(path), buyer), new VatPercentages(20, 5));
            TestContext.Current.TestOutputHelper?.WriteLine(JsonSerializer.Serialize(draft, Indented));
            Assert.NotEmpty(draft.Lines);
            Assert.Empty(draft.Warnings);
        }
    }
}
