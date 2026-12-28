using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>Who to warn about a suspected pest, and what a hold keeps when plants are checked again.</summary>
public sealed class HoldRecordTests(PostgresFixture database)
{
    private static readonly DateOnly Today = new(2026, 12, 10);

    private static TestClock Clock() => new(new DateTimeOffset(2026, 12, 10, 10, 0, 0, TimeSpan.Zero));

    private static async Task<List<JsonElement>> ToWarnAsync(TwoPersonNursery nursery, Guid tray)
    {
        var health = await GetAsync(nursery.Owner, $"/api/containers/{tray}/plant-health");
        return health.TryGetProperty("onwardRecipients", out var recipients) ? [.. recipients.EnumerateArray()] : [];
    }

    private static async Task<List<JsonElement>> DeliveriesAsync(TwoPersonNursery nursery, Guid batch) =>
        [.. (await GetAsync(nursery.Owner, $"/api/batches/{batch}/trace")).GetProperty("deliveries").EnumerateArray()];

    private static async Task<List<Guid>> FoundAsync(TwoPersonNursery nursery, string name) =>
        [.. (await GetAsync(nursery.Owner, $"/api/trace?q={Uri.EscapeDataString(name)}")).EnumerateArray().Select(match => match.GetProperty("batchId").GetGuid())];

    [Fact]
    public async Task Everyone_sent_plants_is_listed_whether_or_not_a_passport_went_with_them()
    {
        var clock = Clock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        await ConsignAsync(nursery.Owner, "Trade Buyer One", Today.AddDays(-2), batch, tray, 10);
        var (voided, voidedPackage) = await ConsignAsync(nursery.Owner, "Void Buyer", Today, batch, tray, 5);
        await IssueAsync(nursery.Owner, voided, voidedPackage);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{voided}/packages/{voidedPackage}/passport/not-used", new { reason = "Label torn" }));
        await ConsignAsync(nursery.Owner, "Next Week Buyer", Today.AddDays(5), batch, tray, 3);
        var (never, _) = await ConsignAsync(nursery.Owner, "Never Buyer", Today, batch, tray, 3);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{never}/not-sent", new { reason = "Cancelled" }));
        await SuspectAsync(nursery.Owner, tray);

        foreach (var listed in new[] { await ToWarnAsync(nursery, tray), await DeliveriesAsync(nursery, batch) })
        {
            Assert.Equal(["Void Buyer", "Trade Buyer One"], listed.Select(row => row.Text("recipient")), StringComparer.Ordinal);
            Assert.Equal([5, 10], listed.Select(row => row.GetProperty("quantity").GetInt32()));
            Assert.All(listed, row => Assert.True(row.GetProperty("withoutPassport").GetBoolean()));
            Assert.All(listed, row => Assert.Contains("no plant passport", row.Text("reference"), StringComparison.OrdinalIgnoreCase));
            Assert.Equal("2026-12-08", listed[1].Text("date"));
            Assert.Equal(1, listed[1].GetProperty("consignmentNumber").GetInt32());
        }

        Assert.Equal([batch], await FoundAsync(nursery, "trade buyer"));
        Assert.Equal([batch], await FoundAsync(nursery, "Void Buyer"));
        Assert.Empty(await FoundAsync(nursery, "Next Week Buyer"));
        Assert.Empty(await FoundAsync(nursery, "Never Buyer"));
    }

    [Fact]
    public async Task One_delivery_with_a_passport_and_an_invoice_is_listed_once()
    {
        var clock = Clock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop Garden Centre" });
        await PostForTextAsync(nursery.Owner, "/api/invoices", new { customerId = customer, lines = new[] { new { description = "Sage", quantity = 12, unitPrice = 3m, vatRate = 0m, containerId = tray, batchId = batch } } });
        var invoiced = (await GetAsync(nursery.Owner, "/api/consignments/invoiced"))[0].GetProperty("invoiceLineId").GetGuid();
        Assert.Equal([batch], await FoundAsync(nursery, "Hilltop"));

        var (id, package) = await ConsignAsync(nursery.Owner, "Hilltop, Unit 4", Today, batch, tray, 8, invoiced);
        await IssueAsync(nursery.Owner, id, package);
        await SuspectAsync(nursery.Owner, tray);

        foreach (var listed in new[] { await ToWarnAsync(nursery, tray), await DeliveriesAsync(nursery, batch) })
        {
            // Eight went in the consignment. The other four on the invoice have no consignment, so the invoice is listed for those.
            Assert.Equal(2, listed.Count);
            var sent = Assert.Single(listed, row => row.GetProperty("consignmentNumber").ValueKind == JsonValueKind.Number);
            Assert.Equal(("Hilltop, Unit 4", 8, false, "Hilltop Garden Centre"),
                (sent.Text("recipient"), sent.GetProperty("quantity").GetInt32(), sent.GetProperty("withoutPassport").GetBoolean(), sent.Text("billedTo")));
            Assert.Equal(1, Assert.Single(sent.GetProperty("invoiceNumbers").EnumerateArray()).GetInt32());
            Assert.Single(sent.GetProperty("passportCodes").EnumerateArray());
            var rest = Assert.Single(listed, row => row.GetProperty("consignmentNumber").ValueKind == JsonValueKind.Null);
            Assert.Equal(("Hilltop Garden Centre", 4), (rest.Text("recipient"), rest.GetProperty("quantity").GetInt32()));
        }
    }

    [Fact]
    public async Task Buyers_of_plants_grown_from_a_held_batch_are_listed_too()
    {
        var clock = Clock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var (parent, parentTray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var (child, childTray) = await StartAsync(nursery, "Sage cuttings", clock.GetUtcNow().AddDays(-10), source: "Cuttings", parentBatchId: parent);
        await ConsignAsync(nursery.Owner, "Cuttings Buyer", Today, child, childTray, 6);
        await SuspectAsync(nursery.Owner, parentTray);

        Assert.Equal("Cuttings Buyer", Assert.Single(await ToWarnAsync(nursery, parentTray)).Text("recipient"));
        Assert.Empty(await DeliveriesAsync(nursery, parent));
        var descendant = Assert.Single((await GetAsync(nursery.Owner, $"/api/batches/{parent}/trace")).GetProperty("descendants").EnumerateArray());
        Assert.Equal("Cuttings Buyer", Assert.Single(descendant.GetProperty("recipients").EnumerateArray()).GetString());
    }

    [Fact]
    public async Task A_second_suspected_check_adds_to_the_hold()
    {
        var clock = Clock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var first = await SuspectAsync(nursery.Owner, tray, "Unusual leaf spots.");
        clock.Advance(TimeSpan.FromHours(2));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/plant-health/apha-report", Report(first, "APHA-1")));
        clock.Advance(TimeSpan.FromHours(20));
        var second = await SuspectAsync(nursery.Owner, tray, "Stems wilting too.");

        var health = await GetAsync(nursery.Owner, $"/api/containers/{tray}/plant-health");
        Assert.Equal("APHA-1", health.GetProperty("aphaReport").Text("reference"));
        Assert.Equal(new DateTimeOffset(2026, 12, 10, 10, 0, 0, TimeSpan.Zero), health.GetProperty("holdStartedAt").GetDateTimeOffset());
        Assert.Contains("Unusual leaf spots.", health.Text("holdFindings"), StringComparison.Ordinal);
        Assert.Contains("Stems wilting too.", health.Text("holdFindings"), StringComparison.Ordinal);

        // A treatment given between the two checks was given during the hold.
        await RefusedAsync("PlantHealthHold", await PostAsync(nursery.Owner, $"/api/containers/{tray}/treatments", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = new DateTimeOffset(2026, 12, 10, 15, 0, 0, TimeSpan.Zero),
            product = "Approved Spray",
            mappNumber = "MAPP 11111",
            dose = "5ml/L",
            area = "House 1",
        }));

        // A report to APHA made from a form opened after either check is kept.
        clock.Advance(TimeSpan.FromHours(1));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/plant-health/apha-report", Report(second, "APHA-2")));
        clock.Advance(TimeSpan.FromHours(1));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/plant-health/apha-report", Report(first, "APHA-3")));
        Assert.Equal("APHA-3", (await GetAsync(nursery.Owner, $"/api/containers/{tray}/plant-health")).GetProperty("aphaReport").Text("reference"));
        await RefusedAsync("PlantHealthHoldChanged", await PostAsync(nursery.Owner, $"/api/containers/{tray}/plant-health", Release(Guid.NewGuid())));
        // The owner has to have seen the newest check before ending the hold.
        await RefusedAsync("PlantHealthHoldChanged", await PostAsync(nursery.Owner, $"/api/containers/{tray}/plant-health", Release(first)));
        Assert.Equal(second, health.GetProperty("releaseHoldId").GetGuid());
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/plant-health", Release(second)));
        Assert.False((await GetAsync(nursery.Owner, $"/api/containers/{tray}/plant-health")).GetProperty("onHold").GetBoolean());

        // The next hold starts afresh.
        clock.Advance(TimeSpan.FromHours(1));
        var third = await SuspectAsync(nursery.Owner, tray, "Spots again.");
        health = await GetAsync(nursery.Owner, $"/api/containers/{tray}/plant-health");
        Assert.Equal(("Spots again.", third), (health.Text("holdFindings"), health.GetProperty("releaseHoldId").GetGuid()));
        Assert.False(health.TryGetProperty("aphaReport", out _));
        await RefusedAsync("PlantHealthHoldChanged", await PostAsync(nursery.Owner, $"/api/containers/{tray}/plant-health", Release(first)));
        Assert.NotEqual(Guid.Empty, batch);
    }

    [Fact]
    public async Task A_hold_covers_the_batches_of_every_suspected_check_in_it()
    {
        var clock = Clock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var other = Json(await PostForTextAsync(nursery.Owner, $"/api/containers/{tray}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-1),
            type = "PottedOn",
            batchId = batch,
            quantity = 10,
            containerKind = "PotGroup",
        })).GetProperty("containerId").GetGuid();
        await SuspectAsync(nursery.Owner, tray);
        clock.Advance(TimeSpan.FromHours(1));
        await SuspectAsync(nursery.Owner, tray, "Seen again.");

        Assert.True((await GetAsync(nursery.Owner, $"/api/containers/{other}/plant-health")).GetProperty("onHold").GetBoolean());
        var summary = (await GetAsync(nursery.Owner, "/api/where-we-stand")).GetRawText();
        Assert.Contains("Seen again.", summary + (await GetAsync(nursery.Owner, $"/api/containers/{other}/plant-health")).GetRawText(), StringComparison.Ordinal);
    }

    private static object Report(Guid hold, string reference) =>
        new { eventId = Guid.NewGuid(), holdId = hold, reportedBy = "Sam Fielding", reportedOn = Today, reference };

    private static object Release(Guid hold) =>
        new { eventId = Guid.NewGuid(), outcome = "Released", findings = "Inspector was happy.", holdId = hold };
}
