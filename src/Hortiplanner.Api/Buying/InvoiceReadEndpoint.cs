using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Settings;
using Microsoft.AspNetCore.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Suggests a purchase from a supplier's PDF or photographed invoice, for a person to check before saving. Asked for
/// "application/x-ndjson", it answers a line at a time as it goes, such as <c>{"stage":"Reading"}</c>, and ends with
/// <c>{"stage":"Done","draft":{…}}</c>, so a slower reader can show its progress; otherwise it answers with the draft.
/// Pass <c>?engine=ai</c> to opt in to reading through the nursery's configured OpenRouter model.
/// </summary>
internal static class InvoiceReadEndpoint
{
    private const string Stream = "application/x-ndjson";
    internal const string OcrUnavailableReason = "OcrUnavailable";

    /// <summary>One step of reading an invoice, sent as a line of its own while streaming.</summary>
    internal sealed record ReadProgress(string Stage, int? Page = null, int? Pages = null, InvoiceDraft? Draft = null, string? Reason = null);

    /// <summary>Why an AI invoice read could not run or complete.</summary>
    internal sealed record ReadRefused(string Reason);

    private sealed record DraftOutcome(InvoiceDraft? Draft, string? FailureReason = null);

    /// <summary>What was read, and how many scanned pages had to be left out because the reader for scans couldn't be reached.</summary>
    private sealed record Extraction(InvoiceReading? Reading, string Source, string? FailureReason = null, int ScannedPagesNotRead = 0, bool WasClipped = false);

    private sealed record PdfText(InvoiceReading Reading, List<TextRow> Rows, List<int> ScannedPages);

    private sealed record ReadServices(
        ClaimsPrincipal User,
        HortiplannerDbContext Db,
        InvoiceOcrClient Ocr,
        AssistantKeys Keys,
        AskLimiter Limiter,
        IHttpClientFactory Clients,
        TimeProvider Clock,
        ILoggerFactory Logs);

    public static async Task<IResult> ReadAsync(
        HttpRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        InvoiceOcrClient ocr,
        AssistantKeys keys,
        AskLimiter limiter,
        IHttpClientFactory clients,
        TimeProvider clock,
        ILoggerFactory logs,
        IOptions<JsonOptions> json,
        string? engine = null,
        CancellationToken cancellationToken = default)
    {
        if (!TryParseEngine(engine, out var useAi))
        {
            return TypedResults.BadRequest();
        }

        var (content, tooLarge) = await ReadBodyAsync(request.Body, cancellationToken);

        if (tooLarge)
        {
            return TypedResults.StatusCode(StatusCodes.Status413PayloadTooLarge);
        }

        if (content.Length == 0 || InvoiceText.DetectContentType(content) is not { } contentType)
        {
            return TypedResults.BadRequest();
        }

        var services = new ReadServices(user, db, ocr, keys, limiter, clients, clock, logs);
        return await RespondAsync(request, content, contentType, useAi, services, json.Value.SerializerOptions, cancellationToken);
    }

    public static async Task<IResult> ReadReceiptAsync(
        Guid id,
        HttpRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        InvoiceOcrClient ocr,
        AssistantKeys keys,
        AskLimiter limiter,
        IHttpClientFactory clients,
        TimeProvider clock,
        ILoggerFactory logs,
        IOptions<JsonOptions> json,
        string? engine = null,
        CancellationToken cancellationToken = default)
    {
        if (!TryParseEngine(engine, out var useAi))
        {
            return TypedResults.BadRequest();
        }

        var receipt = await db.PurchaseReceipts.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id && r.RemovedAt == null, cancellationToken);
        if (receipt is null)
        {
            return TypedResults.NotFound();
        }

        if (receipt.Content.Length == 0 || InvoiceText.DetectContentType(receipt.Content) is not { } contentType)
        {
            return TypedResults.BadRequest();
        }

        var services = new ReadServices(user, db, ocr, keys, limiter, clients, clock, logs);
        return await RespondAsync(request, receipt.Content, contentType, useAi, services, json.Value.SerializerOptions, cancellationToken);
    }

    private static bool TryParseEngine(string? engine, out bool useAi)
    {
        if (string.IsNullOrWhiteSpace(engine) || string.Equals(engine, "local", StringComparison.OrdinalIgnoreCase))
        {
            useAi = false;
            return true;
        }

        if (string.Equals(engine, "ai", StringComparison.OrdinalIgnoreCase))
        {
            useAi = true;
            return true;
        }

        useAi = false;
        return false;
    }

    private static async Task<IResult> RespondAsync(
        HttpRequest request,
        byte[] content,
        string contentType,
        bool useAi,
        ReadServices services,
        JsonSerializerOptions jsonOptions,
        CancellationToken cancellationToken)
    {
        if (!request.Headers.Accept.Any(accept => accept?.Contains(Stream, StringComparison.OrdinalIgnoreCase) == true))
        {
            return await PlainResultAsync(content, contentType, useAi, services, cancellationToken);
        }

        return Results.Stream(stream => StreamResultAsync(stream, content, contentType, useAi, services, jsonOptions, cancellationToken), Stream);
    }

    private static async Task<(byte[] Content, bool TooLarge)> ReadBodyAsync(Stream body, CancellationToken cancellationToken)
    {
        using var memory = new MemoryStream();
        var buffer = new byte[81920];
        int read;

        while ((read = await body.ReadAsync(buffer, cancellationToken)) > 0)
        {
            memory.Write(buffer, 0, read);

            if (memory.Length > PurchaseEndpoints.MaxReceiptBytes)
            {
                return ([], true);
            }
        }

        return (memory.ToArray(), false);
    }

    private static async Task<IResult> PlainResultAsync(
        byte[] content,
        string contentType,
        bool useAi,
        ReadServices services,
        CancellationToken cancellationToken)
    {
        var outcome = await DraftAsync(content, contentType, useAi, services, cancellationToken);

        if (outcome.Draft is not null)
        {
            return TypedResults.Ok(outcome.Draft);
        }

        if (string.Equals(outcome.FailureReason, OcrUnavailableReason, StringComparison.Ordinal))
        {
            return TypedResults.StatusCode(StatusCodes.Status503ServiceUnavailable);
        }

        return outcome.FailureReason is not null
            ? TypedResults.Conflict(new ReadRefused(outcome.FailureReason))
            : TypedResults.UnprocessableEntity();
    }

    private static async Task StreamResultAsync(
        Stream stream,
        byte[] content,
        string contentType,
        bool useAi,
        ReadServices services,
        JsonSerializerOptions jsonOptions,
        CancellationToken cancellationToken)
    {
        async Task SendAsync(ReadProgress progress)
        {
            await JsonSerializer.SerializeAsync(stream, progress, jsonOptions, cancellationToken);
            await stream.WriteAsync("\n"u8.ToArray(), cancellationToken);
            await stream.FlushAsync(cancellationToken);
        }

        await SendAsync(new ReadProgress("Reading"));
        DraftOutcome outcome;

        try
        {
            outcome = await DraftAsync(
                content,
                contentType,
                useAi,
                services,
                cancellationToken,
                (page, pages) => SendAsync(new ReadProgress("Reading", page, pages)),
                () => SendAsync(new ReadProgress("Checking")));
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            // The stream always ends with what happened, so the page never waits for nothing.
            outcome = new DraftOutcome(null);
        }

        await SendAsync(outcome.Draft is null
            ? new ReadProgress("Failed", Reason: outcome.FailureReason)
            : new ReadProgress("Done", Draft: outcome.Draft));
    }

    /// <summary>The draft, or a failure reason when the invoice can't be read.</summary>
    private static async Task<DraftOutcome> DraftAsync(
        byte[] content,
        string contentType,
        bool useAi,
        ReadServices services,
        CancellationToken cancellationToken,
        Func<int, int, Task>? onPage = null,
        Func<Task>? checking = null)
    {
        var extraction = useAi
            ? await ExtractWithAiAsync(content, contentType, services, cancellationToken)
            : await ExtractLocallyAsync(content, contentType, services, onPage, cancellationToken);

        if (extraction.Reading is null)
        {
            return new DraftOutcome(null, extraction.FailureReason);
        }

        var draft = await ReconcileAsync(extraction.Reading, extraction.Source, services.Db, services.Clock, checking, cancellationToken);

        // The digital pages' items are kept, and the person is told how many scanned pages weren't read.
        if (draft is not null && extraction.ScannedPagesNotRead > 0)
        {
            draft = draft with { Warnings = [.. draft.Warnings, new InvoiceWarning(InvoiceReconciler.ScannedPagesNotRead, extraction.ScannedPagesNotRead, null)] };
        }

        if (draft is not null && extraction.WasClipped)
        {
            draft = draft with { Warnings = [.. draft.Warnings, new InvoiceWarning("AiTextClipped", null, null)] };
        }

        return new DraftOutcome(draft);
    }

    private static async Task<Extraction> ExtractLocallyAsync(
        byte[] content,
        string contentType,
        ReadServices services,
        Func<int, int, Task>? onPage,
        CancellationToken cancellationToken)
    {
        var settings = await services.Db.GetNurserySettingsAsync(cancellationToken);
        return string.Equals(contentType, "application/pdf", StringComparison.Ordinal)
            ? await ExtractPdfAsync(content, settings.NurseryName, services.Ocr, onPage, cancellationToken)
            : await ExtractPhotoAsync(content, contentType, settings.NurseryName, services.Ocr, onPage, cancellationToken);
    }

    private static async Task<Extraction> ExtractWithAiAsync(
        byte[] content,
        string contentType,
        ReadServices services,
        CancellationToken cancellationToken)
    {
        var outcome = await AiInvoiceReader.ReadAsync(
            content,
            contentType,
            services.User,
            services.Db,
            services.Keys,
            services.Limiter,
            services.Clients,
            services.Clock,
            services.Logs,
            cancellationToken);
        return new Extraction(outcome.Reading, "Ai", outcome.FailureReason, WasClipped: outcome.WasClipped);
    }

    private static async Task<Extraction> ExtractPdfAsync(
        byte[] content,
        string? nurseryName,
        InvoiceOcrClient ocr,
        Func<int, int, Task>? onPage,
        CancellationToken cancellationToken)
    {
        var pdf = TryReadPdfText(content, nurseryName);
        var pdfReading = pdf?.Reading;
        var wordCount = pdf?.Rows.Sum(row => row.Words.Count) ?? 0;
        var looksScanned = pdfReading is not null && pdfReading.Lines.Count == 0 && wordCount < InvoiceText.MinimumTextLayerWords;
        var scannedPages = !looksScanned && pdf?.ScannedPages is { Count: > 0 } pages ? pages : null;

        if (pdfReading is not null && !looksScanned && scannedPages is null)
        {
            return new Extraction(pdfReading, "TextLayer");
        }

        if (!ocr.IsConfigured)
        {
            return scannedPages is not null
                ? WithoutScannedPages(pdfReading, scannedPages)
                : looksScanned && wordCount == 0
                    ? new Extraction(null, "Ocr", OcrUnavailableReason)
                    : new Extraction(pdfReading, "TextLayer");
        }

        var ocrRows = await ocr.ReadAsync(content, "application/pdf", onPage, scannedPages, cancellationToken);

        if (ocrRows is not null)
        {
            var rows = scannedPages is null || pdf is null ? ocrRows : MergeScannedPages(pdf.Rows, ocrRows, scannedPages);
            return new Extraction(InvoiceReader.Read(rows, nurseryName), "Ocr");
        }

        if (scannedPages is not null)
        {
            return WithoutScannedPages(pdfReading, scannedPages);
        }

        return pdfReading is not null && wordCount > 0
            ? new Extraction(pdfReading, "TextLayer")
            : new Extraction(null, "TextLayer", pdfReading is not null ? OcrUnavailableReason : null);
    }

    /// <summary>
    /// The reader for scans can't be reached: the digital pages' items are kept, with a warning, as long as there are some;
    /// with none, there's nothing worth filling in, so the person is told the reader isn't available.
    /// </summary>
    private static Extraction WithoutScannedPages(InvoiceReading? pdfReading, List<int> scannedPages) =>
        pdfReading is { Lines.Count: > 0 }
            ? new Extraction(pdfReading, "TextLayer", ScannedPagesNotRead: scannedPages.Count)
            : new Extraction(null, "Ocr", OcrUnavailableReason);

    private static async Task<Extraction> ExtractPhotoAsync(
        byte[] content,
        string contentType,
        string? nurseryName,
        InvoiceOcrClient ocr,
        Func<int, int, Task>? onPage,
        CancellationToken cancellationToken)
    {
        if (!ocr.IsConfigured)
        {
            return new Extraction(null, "Ocr", OcrUnavailableReason);
        }

        var ocrRows = await ocr.ReadAsync(content, contentType, onPage, pdfPages: null, cancellationToken);
        return ocrRows is null
            ? new Extraction(null, "Ocr", OcrUnavailableReason)
            : new Extraction(InvoiceReader.Read(ocrRows, nurseryName), "Ocr");
    }

    private static List<TextRow> MergeScannedPages(List<TextRow> pdfRows, IReadOnlyList<TextRow> ocrRows, List<int> scannedPages)
    {
        // Older OCR workers may return every page. Keep the embedded text on pages that already have it.
        var selected = ocrRows.Where(row => scannedPages.Contains(row.Page)).ToList();
        var replaced = selected.Select(row => row.Page).ToHashSet();
        return InvoiceText.DistinctPages(pdfRows.Where(row => !replaced.Contains(row.Page)).Concat(selected));
    }

    private static PdfText? TryReadPdfText(byte[] content, string? nurseryName)
    {
        try
        {
            var (rows, scannedPages) = InvoiceText.Read(content);
            return new PdfText(InvoiceReader.Read(rows, nurseryName), rows, scannedPages);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            // An unreadable text layer can still be read from the rendered pages by OCR.
            return null;
        }
    }

    private static async Task<InvoiceDraft?> ReconcileAsync(
        InvoiceReading reading,
        string source,
        HortiplannerDbContext db,
        TimeProvider clock,
        Func<Task>? checking,
        CancellationToken cancellationToken)
    {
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
            var draft = InvoiceReconciler.Reconcile(reading, new VatPercentages(standard, reduced), source);
            var match = SupplierMatch.Find(suppliers.Select(supplier => (supplier.Id, supplier.Name)).ToList(), reading.SupplierName, reading.Text);

            var reconciled = draft with
            {
                VatRates = new InvoiceVatRates(standard, reduced),
                SupplierId = match?.Id,
                SupplierName = match is { } found && (reading.SupplierName is null || InvoiceSupplierReader.ContactName(reading.SupplierName) is not null)
                    ? found.Name
                    : draft.SupplierName,
            };

            return await TryEnrichSeedLinesAsync(reconciled, db, cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            // Figures that can't be worked out, such as absurd amounts: the person types the purchase in instead.
            return null;
        }
    }

    private static async Task<InvoiceDraft> TryEnrichSeedLinesAsync(InvoiceDraft draft, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        try
        {
            if (draft.Lines.Count == 0)
            {
                return draft;
            }

            var supplierSuppliesSeed = await IsSeedSupplierAsync(draft.SupplierId, db, cancellationToken);
            var matcher = await PlantMatcher.LoadAsync(db, cancellationToken);
            var enriched = draft.Lines.Select(line => EnrichLine(line, supplierSuppliesSeed, matcher)).ToList();
            return draft with { Lines = enriched };
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            // Enrichment must never discard a valid reconciled invoice draft.
            return draft;
        }
    }

    private static async Task<bool> IsSeedSupplierAsync(Guid? supplierId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (supplierId is not { } id)
        {
            return false;
        }

        var supplies = await db.Suppliers.AsNoTracking()
            .Where(supplier => supplier.Id == id)
            .Select(supplier => supplier.Supplies)
            .FirstOrDefaultAsync(cancellationToken);

        if (supplies is not null && supplies.Contains("seed", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        var history = await db.PurchaseLines.AsNoTracking()
            .Join(db.Purchases.Where(p => p.SupplierId == id && p.VoidedAt == null), l => l.PurchaseId, p => p.Id, (l, _) => l.Kind)
            .Where(kind => kind != PurchaseLineKind.Sundries)
            .ToListAsync(cancellationToken);

        return history.Count >= 3 && history.Count(kind => kind == PurchaseLineKind.Seed) * 10 >= history.Count * 7;
    }

    private static DraftLine EnrichLine(DraftLine line, bool supplierSuppliesSeed, PlantMatcher matcher)
    {
        if (line.Kind == PurchaseLineKind.Sundries
            || SeedLineParser.IsSundryCue(line.Description)
            || SeedLineParser.IsVegetativeStockCue(line.Description))
        {
            return line;
        }

        string? reason = SeedLineParser.IsSeedCue(line.Description)
            ? "LineText"
            : supplierSuppliesSeed
                ? "Supplier"
                : null;
        if (reason is null)
        {
            return line;
        }

        var details = SeedLineParser.Parse(line.Description);
        var suggestion = SeedPlantSuggester.Suggest(
            line.Description,
            details,
            line.SuggestedCommonName,
            line.SuggestedVariety,
            line.SuggestedCategory,
            line.SuggestedVatBand);
        var match = matcher.Match(
            details.PlantQuery,
            details.InlinePassport?.BotanicalName ?? details.BotanicalHint,
            suggestion.CommonName,
            suggestion.Variety);
        return line with
        {
            Kind = PurchaseLineKind.Seed,
            KindSuggested = true,
            KindReason = reason,
            SeedDetails = details,
            SuggestedPlantId = match.SuggestedPlantId,
            PlantMatches = match.Candidates,
            SuggestedCommonName = suggestion.CommonName,
            SuggestedVariety = suggestion.Variety,
            SuggestedCategory = suggestion.Category,
            SuggestedVatBand = suggestion.VatBand,
        };
    }
}
