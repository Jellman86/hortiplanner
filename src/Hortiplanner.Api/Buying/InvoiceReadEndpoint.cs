using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Settings;
using Microsoft.AspNetCore.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Suggests a purchase from a supplier's PDF invoice, for a person to check before saving. Asked for
/// "application/x-ndjson", it answers a line at a time as it goes, such as <c>{"stage":"Reading"}</c>, and ends with
/// <c>{"stage":"Done","draft":{…}}</c>, so a slower reader can show its progress; otherwise it answers with the draft.
/// </summary>
internal static class InvoiceReadEndpoint
{
    private const string Stream = "application/x-ndjson";

    /// <summary>One step of reading an invoice, sent as a line of its own while streaming.</summary>
    internal sealed record ReadProgress(string Stage, int? Page = null, int? Pages = null, InvoiceDraft? Draft = null);

    public static async Task<IResult> ReadAsync(HttpRequest request, HortiplannerDbContext db, TimeProvider clock, IOptions<JsonOptions> json, CancellationToken cancellationToken)
    {
        using var buffer = new MemoryStream();
        await request.Body.CopyToAsync(buffer, cancellationToken);
        var content = buffer.ToArray();

        if (content.Length is 0 or > PurchaseEndpoints.MaxReceiptBytes || !content.AsSpan().StartsWith("%PDF-"u8))
        {
            return TypedResults.BadRequest();
        }

        if (!request.Headers.Accept.Any(accept => accept?.Contains(Stream, StringComparison.OrdinalIgnoreCase) == true))
        {
            var draft = await DraftAsync(content, db, clock, cancellationToken);
            return draft is null ? TypedResults.UnprocessableEntity() : TypedResults.Ok(draft);
        }

        return Results.Stream(
            async stream =>
            {
                async Task SendAsync(ReadProgress progress)
                {
                    await JsonSerializer.SerializeAsync(stream, progress, json.Value.SerializerOptions, cancellationToken);
                    await stream.WriteAsync("\n"u8.ToArray(), cancellationToken);
                    await stream.FlushAsync(cancellationToken);
                }

                await SendAsync(new ReadProgress("Reading"));
                InvoiceDraft? draft;

                try
                {
                    draft = await DraftAsync(content, db, clock, cancellationToken, () => SendAsync(new ReadProgress("Checking")));
                }
                catch (Exception exception) when (exception is not OperationCanceledException)
                {
                    // The stream always ends with what happened, so the page never waits for nothing.
                    draft = null;
                }

                await SendAsync(draft is null ? new ReadProgress("Failed") : new ReadProgress("Done", Draft: draft));
            },
            Stream);
    }

    /// <summary>The draft, or null when the PDF can't be read, such as a damaged or unusual one.</summary>
    private static async Task<InvoiceDraft?> DraftAsync(byte[] content, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken, Func<Task>? checking = null)
    {
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        InvoiceReading reading;

        try
        {
            reading = InvoiceReader.Read(content, settings.NurseryName);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            // The person types the purchase in instead.
            return null;
        }

        if (checking is not null && (reading.Totals.Net ?? reading.Totals.Vat ?? reading.Totals.Total) is not null)
        {
            await checking();
        }

        var day = reading.Date ?? DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var (standard, reduced) = await VatRates.PairAsync(db, day, cancellationToken);
        var suppliers = await db.Suppliers.AsNoTracking()
            .Where(supplier => supplier.ArchivedAt == null)
            .Select(supplier => new { supplier.Id, supplier.Name })
            .ToListAsync(cancellationToken);

        try
        {
            var draft = InvoiceReconciler.Reconcile(reading, new VatPercentages(standard, reduced));
            var match = SupplierMatch.Find(suppliers.Select(supplier => (supplier.Id, supplier.Name)).ToList(), reading.SupplierName, reading.Text);

            return draft with
            {
                SupplierId = match?.Id,
                SupplierName = match is { } found && reading.SupplierName is null ? found.Name : draft.SupplierName,
            };
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            // Figures that can't be worked out, such as absurd amounts: the person types the purchase in instead.
            return null;
        }
    }
}
