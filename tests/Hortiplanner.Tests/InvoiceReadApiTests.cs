using System.IO.Pipelines;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Hortiplanner.Api.Buying;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using UglyToad.PdfPig;
using UglyToad.PdfPig.Core;
using UglyToad.PdfPig.Writer;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>Reading a supplier's PDF or photographed invoice through the API: supplier matching, OCR fallback, and streamed progress.</summary>
public sealed class InvoiceReadApiTests(PostgresFixture database)
{
    private static readonly byte[] MinimalPng = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];

    // Valid 1-page blank PDF with no text layer, resembling an image-only scan.
    private static readonly byte[] BlankPdf = Encoding.ASCII.GetBytes(
        "%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] >>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \ntrailer<< /Size 4 /Root 1 0 R >>\nstartxref\n190\n%%EOF\n");

    private static async Task<Guid> AddSupplierAsync(HttpClient owner, string name) =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name })).GetProperty("id").GetGuid();

    private static async Task<HttpResponseMessage> ReadAsync(HttpClient owner, byte[] file, string? accept = null)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, Route("/api/purchases/read-invoice")) { Content = new ByteArrayContent(file) };

        if (accept is not null)
        {
            request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue(accept));
        }

        return await owner.SendAsync(request, Cancellation);
    }

    [Fact]
    public async Task The_supplier_is_matched_by_name_only_when_one_fits()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var oakridge = await AddSupplierAsync(nursery.Owner, "OAKRIDGE growing supplies");
        await AddSupplierAsync(nursery.Owner, "Larkspur Seed Company");
        await AddSupplierAsync(nursery.Owner, "Larkspur Seed Co");

        using var tax = await ReadAsync(nursery.Owner, await InvoiceFixtures.PdfAsync("tax-invoice"));
        Assert.Equal(HttpStatusCode.OK, tax.StatusCode);
        var draft = Json(await tax.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal(oakridge, draft.GetProperty("supplierId").GetGuid());
        Assert.Equal("Oakridge Growing Supplies", draft.GetProperty("supplierName").GetString());
        Assert.Equal("PerLine", draft.GetProperty("vatRounding").GetString());
        Assert.Equal("Standard", draft.GetProperty("lines")[0].GetProperty("vatBand").GetString());
        Assert.Equal(2.50m, draft.GetProperty("lines")[0].GetProperty("vat").GetDecimal());
        Assert.False(draft.GetProperty("lines")[3].GetProperty("isPlants").GetBoolean());

        // "Larkspur Seed Company Ltd" fits one supplier's name exactly once "Ltd" is set aside.
        using var seeds = await ReadAsync(nursery.Owner, await InvoiceFixtures.PdfAsync("seed-shop"));
        var seedDraft = Json(await seeds.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("Larkspur Seed Company Ltd", seedDraft.GetProperty("supplierName").GetString());
        Assert.Equal(JsonValueKind.String, seedDraft.GetProperty("supplierId").ValueKind);

        // No supplier fits Fernhollow, so only the name read is suggested.
        using var other = await ReadAsync(nursery.Owner, await InvoiceFixtures.PdfAsync("discount-columns"));
        var otherDraft = Json(await other.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal(JsonValueKind.Null, otherDraft.GetProperty("supplierId").ValueKind);
        Assert.Equal("TextLayer", otherDraft.GetProperty("source").GetString());
    }

    [Fact]
    public async Task Reading_can_stream_its_progress_a_line_at_a_time()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        using var response = await ReadAsync(nursery.Owner, await InvoiceFixtures.PdfAsync("trade-discount"), "application/x-ndjson");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/x-ndjson", response.Content.Headers.ContentType?.MediaType);

        var lines = (await response.Content.ReadAsStringAsync(Cancellation)).Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(Json).ToList();
        Assert.Equal(["Reading", "Checking", "Done"], lines.Select(line => line.GetProperty("stage").GetString()), StringComparer.Ordinal);

        var draft = lines[^1].GetProperty("draft");
        Assert.Equal("INV-30418", draft.GetProperty("reference").GetString());
        Assert.Equal("DiscountSpread", draft.GetProperty("warnings")[0].GetProperty("code").GetString());
        Assert.Equal(13.79m, draft.GetProperty("warnings")[0].GetProperty("found").GetDecimal());

        // A PDF that can't be read ends the stream with a failure, so the person types it in.
        using var broken = await ReadAsync(nursery.Owner, "%PDF-1.7 not really"u8.ToArray(), "application/x-ndjson");
        Assert.Contains("\"Failed\"", await broken.Content.ReadAsStringAsync(Cancellation), StringComparison.Ordinal);
    }

    [Fact]
    public async Task Absurd_amounts_still_give_an_answer_and_the_stream_always_finishes()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var pdf = await InvoiceFixtures.PdfAsync("absurd-amounts");

        using var plain = await ReadAsync(nursery.Owner, pdf);
        Assert.Equal(HttpStatusCode.OK, plain.StatusCode);
        var lines = Json(await plain.Content.ReadAsStringAsync(Cancellation)).GetProperty("lines");
        Assert.Equal("NoAmount", lines[0].GetProperty("unsureReason").GetString());
        Assert.Equal(6.00m, lines[1].GetProperty("netCost").GetDecimal());

        using var streamed = await ReadAsync(nursery.Owner, pdf, "application/x-ndjson");
        var stages = (await streamed.Content.ReadAsStringAsync(Cancellation)).Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(Json).ToList();
        Assert.Equal("Done", stages[^1].GetProperty("stage").GetString());
    }

    [Fact]
    public async Task Photos_and_textless_scans_report_unavailable_when_ocr_is_not_configured()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        using var photo = await ReadAsync(nursery.Owner, MinimalPng);
        Assert.Equal(HttpStatusCode.ServiceUnavailable, photo.StatusCode);

        using var streamedPhoto = await ReadAsync(nursery.Owner, MinimalPng, "application/x-ndjson");
        Assert.Equal(HttpStatusCode.OK, streamedPhoto.StatusCode);
        var photoLines = (await streamedPhoto.Content.ReadAsStringAsync(Cancellation)).Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(Json).ToList();
        Assert.Equal("Failed", photoLines[^1].GetProperty("stage").GetString());
        Assert.Equal("OcrUnavailable", photoLines[^1].GetProperty("reason").GetString());

        using var scan = await ReadAsync(nursery.Owner, BlankPdf, "application/x-ndjson");
        var scanLines = (await scan.Content.ReadAsStringAsync(Cancellation)).Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(Json).ToList();
        Assert.Equal("Failed", scanLines[^1].GetProperty("stage").GetString());
        Assert.Equal("OcrUnavailable", scanLines[^1].GetProperty("reason").GetString());
    }

    [Fact]
    public async Task The_ocr_deadline_covers_a_stalled_response_body()
    {
        var body = new Pipe();
        using var handler = new StubOcrHandler(_ => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StreamContent(body.Reader.AsStream()),
        });
        using var http = new HttpClient(handler, disposeHandler: false) { Timeout = TimeSpan.FromMilliseconds(250) };
        using var settings = new ConfigurationManager { ["InvoiceOcr:Url"] = "http://ocr.local:8081" };
        var ocr = new InvoiceOcrClient(http, settings, NullLogger<InvoiceOcrClient>.Instance);

        try
        {
            Assert.Null(await ocr.ReadAsync(MinimalPng, "image/png", null, pdfPages: null, Cancellation).WaitAsync(TimeSpan.FromSeconds(5), Cancellation));
        }
        finally
        {
            await body.Writer.CompleteAsync();
        }
    }

    [Fact]
    public async Task Photos_and_scanned_pdfs_use_ocr_streaming_progress_while_digital_pdfs_stay_local()
    {
        var ocrCalls = 0;
        var ocrPayload = SampleOcrStream();
        using var handler = new StubOcrHandler(_ =>
        {
            ocrCalls++;
            return new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent(ocrPayload, Encoding.UTF8, "application/x-ndjson"),
            };
        });

        await using var app = await CreateAppAsync(database, outsideWorld: handler, settings: ("InvoiceOcr:Url", "http://ocr.local:8081"));
        using var owner = Client(app);
        await SetUpOwnerAsync(owner, new TestAuthenticator());
        var oakridge = await AddSupplierAsync(owner, "Oakridge Growing Supplies");

        // Digital PDF uses the embedded text layer without touching the OCR sidecar.
        using var digital = await ReadAsync(owner, await InvoiceFixtures.PdfAsync("tax-invoice"));
        Assert.Equal(HttpStatusCode.OK, digital.StatusCode);
        Assert.Equal("TextLayer", Json(await digital.Content.ReadAsStringAsync(Cancellation)).GetProperty("source").GetString());
        Assert.Equal(0, ocrCalls);

        // Photo goes to OCR, streams per-page progress, matches supplier, and sets source to Ocr.
        using var photoStream = await ReadAsync(owner, MinimalPng, "application/x-ndjson");
        Assert.Equal(HttpStatusCode.OK, photoStream.StatusCode);
        var events = (await photoStream.Content.ReadAsStringAsync(Cancellation)).Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(Json).ToList();
        Assert.Equal(["Reading", "Reading", "Reading", "Checking", "Done"], events.Select(item => item.GetProperty("stage").GetString()), StringComparer.Ordinal);
        Assert.Equal((1, 2), (events[1].GetProperty("page").GetInt32(), events[1].GetProperty("pages").GetInt32()));
        Assert.Equal(2, events[2].GetProperty("page").GetInt32());

        var photoDraft = events[^1].GetProperty("draft");
        Assert.Equal("Ocr", photoDraft.GetProperty("source").GetString());
        Assert.Equal(oakridge, photoDraft.GetProperty("supplierId").GetGuid());
        Assert.Equal("OCR-9001", photoDraft.GetProperty("reference").GetString());
        Assert.Equal("2026-12-01", photoDraft.GetProperty("date").GetString());
        Assert.Single(photoDraft.GetProperty("lines").EnumerateArray());
        Assert.Equal(48.00m, photoDraft.GetProperty("lines")[0].GetProperty("netCost").GetDecimal());
        Assert.Equal(1, ocrCalls);

        // Textless scanned PDF automatically falls back to OCR.
        using var scan = await ReadAsync(owner, BlankPdf);
        Assert.Equal(HttpStatusCode.OK, scan.StatusCode);
        var scanDraft = Json(await scan.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("Ocr", scanDraft.GetProperty("source").GetString());
        Assert.Equal("OCR-9001", scanDraft.GetProperty("reference").GetString());
        Assert.Equal(2, ocrCalls);
    }

    private static string SampleOcrStream() =>
        string.Join('\n', [
            JsonSerializer.Serialize(new { stage = "Reading", page = 1, pages = 2 }),
            JsonSerializer.Serialize(new { stage = "Reading", page = 2, pages = 2 }),
            JsonSerializer.Serialize(new
            {
                stage = "Done",
                pages = 2,
                rows = new object[]
                {
                    new { page = 1, y = 760.0, words = new object[] { new { text = "Oakridge", left = 40.0, right = 110.0, bottom = 760.0, size = 14.0 }, new { text = "Growing", left = 115.0, right = 180.0, bottom = 760.0, size = 14.0 }, new { text = "Supplies", left = 185.0, right = 250.0, bottom = 760.0, size = 14.0 } } },
                    new { page = 1, y = 730.0, words = new object[] { new { text = "Invoice", left = 40.0, right = 90.0, bottom = 730.0, size = 10.0 }, new { text = "No:", left = 95.0, right = 115.0, bottom = 730.0, size = 10.0 }, new { text = "OCR-9001", left = 120.0, right = 185.0, bottom = 730.0, size = 10.0 } } },
                    new { page = 1, y = 710.0, words = new object[] { new { text = "Date:", left = 40.0, right = 70.0, bottom = 710.0, size = 10.0 }, new { text = "01/12/2026", left = 75.0, right = 140.0, bottom = 710.0, size = 10.0 } } },
                    new { page = 1, y = 660.0, words = new object[] { new { text = "Description", left = 40.0, right = 120.0, bottom = 660.0, size = 10.0 }, new { text = "Qty", left = 300.0, right = 325.0, bottom = 660.0, size = 10.0 }, new { text = "Net", left = 420.0, right = 460.0, bottom = 660.0, size = 10.0 } } },
                    new { page = 1, y = 635.0, words = new object[] { new { text = "Lavender", left = 40.0, right = 105.0, bottom = 635.0, size = 10.0 }, new { text = "plugs", left = 110.0, right = 150.0, bottom = 635.0, size = 10.0 }, new { text = "100", left = 300.0, right = 325.0, bottom = 635.0, size = 10.0 }, new { text = "£48.00", left = 420.0, right = 465.0, bottom = 635.0, size = 10.0 } } },
                    new { page = 2, y = 580.0, words = new object[] { new { text = "Net", left = 320.0, right = 345.0, bottom = 580.0, size = 10.0 }, new { text = "Total", left = 350.0, right = 385.0, bottom = 580.0, size = 10.0 }, new { text = "£48.00", left = 420.0, right = 465.0, bottom = 580.0, size = 10.0 } } },
                    new { page = 2, y = 560.0, words = new object[] { new { text = "VAT", left = 320.0, right = 345.0, bottom = 560.0, size = 10.0 }, new { text = "£9.60", left = 420.0, right = 465.0, bottom = 560.0, size = 10.0 } } },
                    new { page = 2, y = 540.0, words = new object[] { new { text = "Total", left = 320.0, right = 355.0, bottom = 540.0, size = 10.0 }, new { text = "£57.60", left = 420.0, right = 465.0, bottom = 540.0, size = 10.0 } } },
                },
            }),
        ]) + "\n";

    [Fact]
    public async Task A_mixed_pdf_keeps_the_digital_page_and_requests_only_the_scanned_page()
    {
        var original = await InvoiceFixtures.PdfAsync("two-pages");
        using var digital = PdfDocument.Open(original);
        var builder = new PdfDocumentBuilder();
        builder.AddPage(digital, 1);
        builder.AddPage(595, 842).AddPng(
            Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAFElEQVR4nGP8//8/AwwwMSAB3BwAlm4DBfIlvvkAAAAASUVORK5CYII="),
            new PdfRectangle(0, 0, 595, 842));
        var rows = InvoiceText.Rows(original).Where(row => row.Page == 2).ToList();
        var ocrPayload = JsonSerializer.Serialize(new { stage = "Done", rows }, JsonSerializerOptions.Web);
        using var handler = new StubOcrHandler(request =>
        {
            Assert.Equal("2", Assert.Single(request.Headers.GetValues("X-Invoice-Ocr-Pages")));
            return new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent(ocrPayload, Encoding.UTF8, "application/x-ndjson"),
            };
        });

        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: handler, settings: ("InvoiceOcr:Url", "http://ocr.local:8081"));
        var mixed = builder.Build();
        using var response = await ReadAsync(nursery.Owner, mixed);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var draft = Json(await response.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("Ocr", draft.GetProperty("source").GetString());
        var lines = draft.GetProperty("lines");
        Assert.Equal(45, lines.GetArrayLength());
        Assert.Equal("Geranium 'Rozanne' 1L pot, tray 1", lines[0].GetProperty("description").GetString());
        Assert.Equal("Geranium 'Rozanne' 1L pot, tray 45", lines[44].GetProperty("description").GetString());

        // Without the reader for scans, the digital page's items are kept and the person is told a scanned page wasn't read.
        await using var withoutOcr = await TwoPersonNursery.CreateAsync(database);
        using var unavailable = await ReadAsync(withoutOcr.Owner, mixed);
        Assert.Equal(HttpStatusCode.OK, unavailable.StatusCode);
        var partial = Json(await unavailable.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("TextLayer", partial.GetProperty("source").GetString());
        Assert.True(partial.GetProperty("lines").GetArrayLength() > 0);
        var skipped = partial.GetProperty("warnings").EnumerateArray().Single(warning => string.Equals(warning.GetProperty("code").GetString(), "ScannedPagesNotRead", StringComparison.Ordinal));
        Assert.Equal(1m, skipped.GetProperty("found").GetDecimal());
    }

    [Fact]
    public async Task A_scan_set_into_a_page_is_read_but_a_logo_is_not()
    {
        var original = await InvoiceFixtures.PdfAsync("two-pages");
        using var digital = PdfDocument.Open(original);
        var png = Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAFElEQVR4nGP8//8/AwwwMSAB3BwAlm4DBfIlvvkAAAAASUVORK5CYII=");
        using var builder = new PdfDocumentBuilder();
        builder.AddPage(digital, 1);
        // A receipt-sized scan two-thirds of the way across and about a third of the way down the page.
        builder.AddPage(595, 842).AddPng(png, new PdfRectangle(100, 400, 500, 700));
        // A small logo on an otherwise blank page.
        builder.AddPage(595, 842).AddPng(png, new PdfRectangle(40, 760, 140, 810));
        var requested = new List<string>();
        using var handler = new StubOcrHandler(request =>
        {
            requested.Add(Assert.Single(request.Headers.GetValues("X-Invoice-Ocr-Pages")));
            return new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent("""{"stage":"Done","rows":[]}""", Encoding.UTF8, "application/x-ndjson"),
            };
        });

        await using var nursery = await TwoPersonNursery.CreateAsync(database, outsideWorld: handler, settings: ("InvoiceOcr:Url", "http://ocr.local:8081"));
        using var response = await ReadAsync(nursery.Owner, builder.Build());

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(["2"], requested);
    }

    [Fact]
    public async Task A_saved_receipt_can_be_read_retrospectively_and_removed()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await nursery.Owner.PostAsJsonAsync("/api/suppliers", new { name = "Fieldgate Seeds" }, Cancellation);
        var supplierId = Json(await supplier.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();

        var created = await nursery.Owner.PostAsJsonAsync("/api/purchases", new
        {
            supplierId,
            purchasedOn = "2026-10-12",
            reference = "FG-PLACEHOLDER",
            lines = new[] { new { description = "Placeholder seed order", quantity = 1, netCost = 10.00m, vat = 0m, kind = "Seed" } },
        }, Cancellation);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var purchaseId = Json(await created.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();

        // Attach a saved PDF receipt.
        var pdf = await InvoiceFixtures.PdfAsync("two-pages");
        using var upload = new ByteArrayContent(pdf);
        using var attached = await nursery.Owner.PostAsync($"/api/purchases/{purchaseId}/receipts", upload, Cancellation);
        Assert.Equal(HttpStatusCode.Created, attached.StatusCode);
        var receiptId = Json(await attached.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();

        // Read the saved receipt retrospectively (plain JSON and streaming NDJSON).
        using var readPlain = await nursery.Owner.PostAsync($"/api/purchases/receipts/{receiptId}/read", content: null, Cancellation);
        Assert.Equal(HttpStatusCode.OK, readPlain.StatusCode);
        var draft = Json(await readPlain.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal("MP-5521", draft.GetProperty("reference").GetString());
        Assert.Equal(45, draft.GetProperty("lines").GetArrayLength());

        using var streamRequest = new HttpRequestMessage(HttpMethod.Post, $"/api/purchases/receipts/{receiptId}/read");
        streamRequest.Headers.Accept.ParseAdd("application/x-ndjson");
        using var streamResponse = await nursery.Owner.SendAsync(streamRequest, Cancellation);
        Assert.Equal(HttpStatusCode.OK, streamResponse.StatusCode);
        var ndjson = await streamResponse.Content.ReadAsStringAsync(Cancellation);
        Assert.Contains("\"stage\":\"Done\"", ndjson, StringComparison.Ordinal);

        // Remove the receipt cleanly.
        using var deleted = await nursery.Owner.DeleteAsync($"/api/purchases/{purchaseId}/receipts/{receiptId}", Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);

        using var missingAfterDelete = await nursery.Owner.PostAsync($"/api/purchases/receipts/{receiptId}/read", content: null, Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, missingAfterDelete.StatusCode);
    }

    private sealed class StubOcrHandler(Func<HttpRequestMessage, HttpResponseMessage> respond) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
            Task.FromResult(respond(request));
    }
}
