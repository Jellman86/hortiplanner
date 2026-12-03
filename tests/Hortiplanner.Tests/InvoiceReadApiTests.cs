using System.Net;
using System.Net.Http.Headers;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>Reading a supplier's PDF invoice through the API: the supplier it's matched to, and the progress it streams.</summary>
public sealed class InvoiceReadApiTests(PostgresFixture database)
{
    private static async Task<Guid> AddSupplierAsync(HttpClient owner, string name) =>
        Json(await PostForTextAsync(owner, "/api/suppliers", new { name })).GetProperty("id").GetGuid();

    private static async Task<HttpResponseMessage> ReadAsync(HttpClient owner, byte[] pdf, string? accept = null)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, Route("/api/purchases/read-invoice")) { Content = new ByteArrayContent(pdf) };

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
}
