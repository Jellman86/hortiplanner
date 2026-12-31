using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using UglyToad.PdfPig;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class ConsignmentTests(PostgresFixture database)
{
    private static readonly string[] PassportLabels = ["PackagePassport"];

    [Theory]
    [InlineData("TradeSale", true)]
    [InlineData("DistanceSale", true)]
    [InlineData("InPerson", false)]
    [InlineData("OwnSite", false)]
    public void Trade_and_distance_sales_need_a_passport(string kind, bool needed) =>
        Assert.Equal(needed, ConsignmentEndpoints.PassportNeeded(Enum.Parse<ConsignmentKind>(kind)).Needed);

    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<(Guid Batch, Guid Tray)> SowAsync(TwoPersonNursery nursery, string name, string botanical)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = name, botanicalName = botanical, xylellaHost = false, protectedVariety = false });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, plantId = plant, quantity = 40, source = "SeedLot", originCountry = "GB", containerKind = "Tray" }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    private static object Line(Guid tray, Guid batch, int quantity) => new { containerId = tray, batchId = batch, quantity };

    [Fact]
    public async Task A_large_package_requires_the_complete_pdf_before_any_bytes_go_to_the_printer()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database, settings: [("Printing:AllowLocal", "true")]);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", registrationNumber = "123456", passportAuthorisationStatus = "Yes", vatRegistered = false, paymentTermsDays = 30 }, Cancellation);
        settings.EnsureSuccessStatusCode();
        using var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        var printer = await AddAsync(nursery.Owner, "/api/printers", new
        {
            name = "Test printer",
            address = "127.0.0.1",
            port = ((IPEndPoint)listener.LocalEndpoint).Port,
            language = "Zpl",
            dotsPerInch = 300,
            labels = PassportLabels,
        });
        var lines = new List<object>();
        for (var i = 0; i < 30; i++)
        {
            var (batch, tray) = await SowAsync(nursery, $"Lavender {i}", "Lavandula angustifolia");
            lines.Add(Line(tray, batch, 1));
        }

        var id = await AddAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "TradeSale",
            sentTo = "Example customer",
            packages = new[] { new { lines }, new { lines = lines.Take(1).ToList() } },
        });
        var path = Route($"/api/consignments/{id}");
        var packages = (await nursery.Owner.GetFromJsonAsync<JsonElement>(path, Cancellation)).GetProperty("packages");
        var large = packages[0].GetProperty("id").GetGuid();
        var small = packages[1].GetProperty("id").GetGuid();
        foreach (var package in new[] { large, small })
        {
            Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true }));
        }

        var print = $"/api/printers/{printer}/print";
        using var refused = await PostAsync(nursery.Owner, print, new { kind = "PackagePassport", target = large, copies = 2 });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, refused.StatusCode);
        Assert.Equal("MultiPagePassport", (await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
        Assert.False(listener.Pending());

        var codes = (await nursery.Owner.GetFromJsonAsync<JsonElement>(path, Cancellation)).GetProperty("packages")[0]
            .GetProperty("passport").GetProperty("lines").EnumerateArray().Select(line => line.GetProperty("partC").GetString()!).ToList();
        Assert.Equal(lines.Count, codes.Count);
        var bytes = await nursery.Owner.GetByteArrayAsync(Route($"/api/labels/passports/{large}?copies=2"), Cancellation);
        using var pdf = PdfDocument.Open(bytes);
        Assert.True(pdf.NumberOfPages > 2);
        var words = pdf.GetPages().SelectMany(page => page.GetWords()).Select(word => word.Text).ToList();
        Assert.All(codes, code => Assert.Equal(2, words.Count(word => string.Equals(word, code, StringComparison.Ordinal))));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, print, new { kind = "PackagePassport", target = small, copies = 1 }));
        Assert.True(listener.Pending());
    }

    [Fact]
    public async Task Each_package_gets_one_passport_covering_every_batch_in_it()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", registrationNumber = "123456", passportAuthorisationStatus = "Yes", hasLogo = false, vatRegistered = false, paymentTermsDays = 30 }, Cancellation);
        settings.EnsureSuccessStatusCode();
        var (lavender, lavenderTray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        var (sage, sageTray) = await SowAsync(nursery, "Sage", "Salvia officinalis");

        using var tooMany = await PostAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", sentTo = "Hilltop", packages = new[] { new { lines = new[] { Line(lavenderTray, lavender, 41) } } } });
        Assert.Equal(HttpStatusCode.Conflict, tooMany.StatusCode);

        var created = Json(await PostForTextAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "TradeSale",
            sentTo = "Hilltop Garden Centre",
            packages = new[] { new { lines = new[] { Line(lavenderTray, lavender, 10), Line(sageTray, sage, 5) } }, new { lines = new[] { Line(sageTray, sage, 5) } } },
        }));
        var id = created.GetProperty("id").GetGuid();
        Assert.Equal(1, created.GetProperty("number").GetInt32());

        var details = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation);
        Assert.True(details.GetProperty("passportNeeded").GetBoolean());
        var package = details.GetProperty("packages")[0].GetProperty("id").GetGuid();

        using var unexamined = await PostAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = false });
        Assert.Equal(HttpStatusCode.Conflict, unexamined.StatusCode);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true }));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true }));

        var passport = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation)).GetProperty("packages")[0].GetProperty("passport");
        // Each batch's name, code and origin stay together.
        var lines = passport.GetProperty("lines").EnumerateArray().ToList();
        Assert.Equal("Lavandula angustifolia", lines[0].GetProperty("partA").GetString());
        Assert.Equal("Salvia officinalis", lines[1].GetProperty("partA").GetString());
        Assert.All(lines, line => Assert.Equal("GB", line.GetProperty("partD").GetString()));
        Assert.Equal(10, lines[0].GetProperty("quantity").GetInt32());
        Assert.Equal("123456", passport.GetProperty("partB").GetString());

        using var label = await nursery.Owner.GetAsync(Route($"/api/labels/passports/{package}"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, label.StatusCode);
        Assert.StartsWith("%PDF", Encoding.ASCII.GetString(await label.Content.ReadAsByteArrayAsync(Cancellation), 0, 4), StringComparison.Ordinal);

        var trace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{lavender}/trace"), Cancellation);
        Assert.Equal("Hilltop Garden Centre", Assert.Single(trace.GetProperty("issuedPassports").EnumerateArray()).GetProperty("issuedTo").GetString());

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/consignments"));
    }

    [Fact]
    public async Task Plants_already_invoiced_can_still_go_in_a_consignment_with_a_passport()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", registrationNumber = "123456", passportAuthorisationStatus = "Yes", hasLogo = false, vatRegistered = false, paymentTermsDays = 30 }, Cancellation);
        settings.EnsureSuccessStatusCode();
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop Garden Centre" });
        using var invoiced = await PostAsync(nursery.Owner, "/api/invoices", new { customerId = customer, notes = "", lines = new[] { new { description = "Lavender", quantity = 12, unitPrice = 3m, vatRate = 0m, containerId = tray, batchId = batch } } });
        Assert.Equal(HttpStatusCode.Created, invoiced.StatusCode);

        var waiting = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/consignments/invoiced"), Cancellation)).EnumerateArray());
        Assert.Equal(12, waiting.GetProperty("left").GetInt32());
        var invoiceLine = waiting.GetProperty("invoiceLineId").GetGuid();

        // The tray and batch come from the invoice, whatever was sent.
        object Line(int quantity) => new { containerId = Guid.NewGuid(), batchId = Guid.NewGuid(), quantity, invoiceLineId = invoiceLine };
        using var tooMany = await PostAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", customerId = customer, packages = new[] { new { lines = new[] { Line(13) } } } });
        Assert.Equal(HttpStatusCode.Conflict, tooMany.StatusCode);
        var id = Json(await PostForTextAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", customerId = customer, packages = new[] { new { lines = new[] { Line(12) } } } })).GetProperty("id").GetGuid();
        Assert.Equal(0, (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/consignments/invoiced"), Cancellation)).GetArrayLength());

        var package = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation)).GetProperty("packages")[0];
        Assert.Equal(1, package.GetProperty("lines")[0].GetProperty("invoiceNumber").GetInt32());
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package.GetProperty("id").GetGuid()}/passport", new { examined = true }));
    }

    [Fact]
    public async Task Package_quantities_are_grouped_again_when_the_passport_is_issued()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456", passportAuthorisationStatus = "Yes" }, Cancellation);
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        var id = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", sentTo = "Hilltop", packages = new[] { new { lines = new[] { Line(tray, batch, 15), Line(tray, batch, 15) } } } });
        await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/count", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, counted = 20 });
        var package = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation)).GetProperty("packages")[0].GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true }));
    }

    [Fact]
    public async Task Packages_already_passported_still_count_against_the_stock_allocation()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456", passportAuthorisationStatus = "Yes" }, Cancellation);
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        var package = new { lines = new[] { Line(tray, batch, 15) } };
        var id = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", sentTo = "Hilltop", packages = new[] { package, package } });
        var other = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", sentTo = "Riverside", packages = new[] { package } });

        async Task<string[]> PassportPathsAsync(Guid consignment) =>
            [.. (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consignment}"), Cancellation))
                .GetProperty("packages").EnumerateArray()
                .Select(item => $"/api/consignments/{consignment}/packages/{item.GetProperty("id").GetGuid()}/passport")];

        var paths = await PassportPathsAsync(id);
        var examined = new { examined = true };
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, paths[0], examined));

        Task CountAsync(int counted) => PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/count",
            new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, counted });

        await CountAsync(20);
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, paths[0], examined));
        using var refused = await PostAsync(nursery.Owner, paths[1], examined);
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal("TooMany", (await refused.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());

        await CountAsync(40);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, paths[1], examined));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, Assert.Single(await PassportPathsAsync(other)), examined));
    }

    [Fact]
    public async Task A_cancelled_invoice_cannot_back_a_package_passport()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456", passportAuthorisationStatus = "Yes" }, Cancellation);
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop" });
        var invoice = Json(await PostForTextAsync(nursery.Owner, "/api/invoices", new { customerId = customer, lines = new[] { new { description = "Lavender", quantity = 10, unitPrice = 3m, vatRate = 0m, containerId = tray, batchId = batch } } })).GetProperty("id").GetGuid();
        var waiting = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/consignments/invoiced"), Cancellation))[0];
        var id = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", customerId = customer, packages = new[] { new { lines = new[] { new { containerId = tray, batchId = batch, quantity = 10, invoiceLineId = waiting.GetProperty("invoiceLineId").GetGuid() } } } } });
        await PostForTextAsync(nursery.Owner, $"/api/invoices/{invoice}/credit");
        var package = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation)).GetProperty("packages")[0].GetProperty("id").GetGuid();
        using var reply = await PostAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true });
        Assert.Equal(HttpStatusCode.Conflict, reply.StatusCode);
        Assert.Contains("InvoiceCancelled", await reply.Content.ReadAsStringAsync(Cancellation), StringComparison.Ordinal);
    }


    [Fact]
    public async Task Consignment_and_package_retries_refuse_changed_content()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456", passportAuthorisationStatus = "Yes" }, Cancellation);
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        var id = Guid.NewGuid();
        var body = new { id, kind = "TradeSale", sentTo = "Hilltop", packages = new[] { new { lines = new[] { Line(tray, batch, 10) } } } };
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/consignments", body));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, "/api/consignments", body));
        using var changed = await PostAsync(nursery.Owner, "/api/consignments", new { id, kind = "TradeSale", sentTo = "Hilltop", packages = new[] { new { lines = new[] { Line(tray, batch, 11) } } } });
        Assert.Equal(HttpStatusCode.Conflict, changed.StatusCode);
        var package = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation)).GetProperty("packages")[0].GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true, findings = "Healthy" }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true, findings = "Different" }));
    }

    [Fact]
    public async Task A_package_passport_preview_matches_what_is_issued_and_refuses_a_stale_preview()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456", passportAuthorisationStatus = "Yes" }, Cancellation);
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        var id = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", sentTo = "Hilltop", packages = new[] { new { lines = new[] { Line(tray, batch, 10) } } } });
        var package = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation)).GetProperty("packages")[0].GetProperty("id").GetGuid();

        var draft = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}/packages/{package}/passport-draft"), Cancellation);
        Assert.Empty(draft.GetProperty("problems").EnumerateArray());
        var fingerprint = draft.GetProperty("fingerprint").GetString();
        Assert.False(string.IsNullOrWhiteSpace(fingerprint));
        Assert.Equal("123456", draft.GetProperty("passport").GetProperty("partB").GetString());

        using var stale = await PostAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true, previewFingerprint = "stale-fingerprint" });
        Assert.Equal(HttpStatusCode.Conflict, stale.StatusCode);
        Assert.Equal("PassportPreviewChanged", Json(await stale.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true, previewFingerprint = fingerprint }));
    }

    [Fact]
    public async Task Own_site_movements_over_ten_miles_require_and_issue_a_package_passport()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456", passportAuthorisationStatus = "Yes" }, Cancellation);
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");

        var nearbyId = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "OwnSite", overTenMiles = false, sentTo = "Lower Field", packages = new[] { new { lines = new[] { Line(tray, batch, 5) } } } });
        var nearby = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{nearbyId}"), Cancellation);
        Assert.False(nearby.GetProperty("passportNeeded").GetBoolean());
        Assert.False(nearby.GetProperty("overTenMiles").GetBoolean());

        var farId = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "OwnSite", overTenMiles = true, sentTo = "North Nursery (18 miles)", packages = new[] { new { lines = new[] { Line(tray, batch, 10) } } } });
        var far = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{farId}"), Cancellation);
        Assert.True(far.GetProperty("passportNeeded").GetBoolean());
        Assert.True(far.GetProperty("overTenMiles").GetBoolean());

        var package = far.GetProperty("packages")[0].GetProperty("id").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{farId}/packages/{package}/passport", new { examined = true }));
    }

    [Fact]
    public async Task Package_passport_issue_requires_confirmation_when_authorisation_renewal_has_passed()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var today = DateOnly.FromDateTime(DateTime.Today);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456", passportAuthorisationStatus = "Yes", authorisationRenewsOn = today.AddDays(-5), setsRenewal = true }, Cancellation);
        settings.EnsureSuccessStatusCode();
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        var id = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", sentTo = "Hilltop", packages = new[] { new { lines = new[] { Line(tray, batch, 10) } } } });
        var package = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}"), Cancellation)).GetProperty("packages")[0].GetProperty("id").GetGuid();

        var draft = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{id}/packages/{package}/passport-draft"), Cancellation);
        Assert.True(draft.GetProperty("authorisationNeedsConfirmation").GetBoolean());

        using var refused = await PostAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true });
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal("AuthorisationUnconfirmed", Json(await refused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/packages/{package}/passport", new { examined = true, authorisationConfirmed = true }));
    }

    [Fact]
    public async Task A_consignment_warns_without_blocking_when_an_invoiced_line_belongs_to_another_customer()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456", passportAuthorisationStatus = "Yes" }, Cancellation);
        var (batch, tray) = await SowAsync(nursery, "Lavender", "Lavandula angustifolia");
        await NameNurseryAsync(nursery.Owner);
        var billed = await AddAsync(nursery.Owner, "/api/customers", new { name = "Oakwood Garden Centre" });
        var recipient = await AddAsync(nursery.Owner, "/api/customers", new { name = "Brookside Nursery" });
        await PostForTextAsync(nursery.Owner, "/api/invoices", new { customerId = billed, lines = new[] { new { description = "Lavender", quantity = 10, unitPrice = 3m, vatRate = 0m, containerId = tray, batchId = batch } } });
        var invoicedLineId = (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/consignments/invoiced"), Cancellation))[0].GetProperty("invoiceLineId").GetGuid();

        var sameId = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", customerId = billed, packages = new[] { new { lines = new[] { new { containerId = tray, batchId = batch, quantity = 4, invoiceLineId = invoicedLineId } } } } });
        var same = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{sameId}"), Cancellation);
        Assert.Equal(JsonValueKind.Null, same.GetProperty("recipientWarning").ValueKind);

        var dropShipId = await AddAsync(nursery.Owner, "/api/consignments", new { kind = "TradeSale", customerId = recipient, packages = new[] { new { lines = new[] { new { containerId = tray, batchId = batch, quantity = 6, invoiceLineId = invoicedLineId } } } } });
        var dropShip = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{dropShipId}"), Cancellation);
        Assert.Contains("Oakwood Garden Centre", dropShip.GetProperty("recipientWarning").GetString(), StringComparison.Ordinal);
        Assert.Contains("Brookside Nursery", dropShip.GetProperty("recipientWarning").GetString(), StringComparison.Ordinal);
        Assert.Equal("Oakwood Garden Centre", dropShip.GetProperty("packages")[0].GetProperty("lines")[0].GetProperty("invoicedCustomerName").GetString());

        var package = dropShip.GetProperty("packages")[0].GetProperty("id").GetGuid();
        var draft = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{dropShipId}/packages/{package}/passport-draft"), Cancellation);
        Assert.Contains("Oakwood Garden Centre", draft.GetProperty("recipientWarning").GetString(), StringComparison.Ordinal);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/consignments/{dropShipId}/packages/{package}/passport", new { examined = true }));
    }
}
