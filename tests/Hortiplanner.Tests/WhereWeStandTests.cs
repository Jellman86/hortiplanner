using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>
/// Server tests for the "Where we stand" page, yearly self-declarations, past gaps archive,
/// and staff-safe Home plant health summary.
/// </summary>
public sealed class WhereWeStandTests(PostgresFixture database)
{
    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task RegisterAuthorisedNurseryAsync(HttpClient owner)
    {
        using var reg = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Meadowbank Nursery",
            address = "1 Lane",
            registrationNumber = "123456",
            passportAuthorisationStatus = "Yes",
            authorisationRenewsOn = new DateOnly(2027, 9, 1),
        }, Cancellation);
        reg.EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task WhereWeStand_separates_legal_items_from_good_practice()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 9, 30, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAuthorisedNurseryAsync(nursery.Owner);

        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Brook Plugs Ltd" });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Coral bells", botanicalName = "Heuchera sanguinea", xylellaHost = false });

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId = supplier,
            purchasedOn = new DateOnly(2026, 12, 1),
            reference = "INV-1",
            lines = new[] { new { description = "Pots", kind = "Sundries", quantity = 10, netCost = 5m, vat = 1m } },
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-20),
            plantId = plant,
            quantity = 20,
            source = "SeedLot",
            supplierId = supplier,
            originCountry = "GB",
            containerKind = "Tray",
        }));

        var clear = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        Assert.Empty(clear.GetProperty("needsDoingToday").EnumerateArray());
        var gpKinds = clear.GetProperty("goodPractice").EnumerateArray().Select(item => item.GetProperty("kind").GetString()).ToList();
        Assert.Contains("CropCheck", gpKinds, StringComparer.Ordinal);
        Assert.Contains("PurchaseReceipts", gpKinds, StringComparer.Ordinal);
        Assert.Contains(clear.GetProperty("comingUp").EnumerateArray(), item =>
            string.Equals(item.GetProperty("date").GetString(), "2027-04-30", StringComparison.Ordinal));
    }

    private static async Task<JsonElement> StartBatchAsync(
        HttpClient client, Guid plantId, Guid? supplierId, string source, int quantity, DateTimeOffset at, Guid? locationId = null) =>
        Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = at,
            plantId,
            quantity,
            source,
            supplierId,
            originCountry = "GB",
            containerKind = "Tray",
            locationId,
        }));

    [Fact]
    public async Task WhereWeStand_tracks_missed_consignments_asked_suppliers_and_past_gaps()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 9, 30, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAuthorisedNurseryAsync(nursery.Owner);

        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Brook Plugs Ltd" });
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Riverside Landscapes", address = "2 High St" });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Coral bells", botanicalName = "Heuchera sanguinea", xylellaHost = false });
        var ownBatch = await StartBatchAsync(nursery.Owner, plant, supplier, "SeedLot", 20, clock.GetUtcNow().AddDays(-10));
        var consignment = Json(await PostForTextAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "TradeSale",
            customerId = customer,
            sentTo = "Riverside Landscapes",
            sentOn = new DateOnly(2026, 12, 24),
            packages = new[] { new { lines = new[] { new { containerId = ownBatch.GetProperty("containerId").GetGuid(), batchId = ownBatch.GetProperty("batchId").GetGuid(), quantity = 5 } } } },
        })).GetProperty("id").GetGuid();

        var bought = await StartBatchAsync(nursery.Owner, plant, supplier, "BoughtIn", 24, clock.GetUtcNow().AddDays(-3));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/batches/{bought.GetProperty("batchId").GetGuid()}/missing-passport", new
        {
            action = "AskedSupplier",
            askedOn = new DateOnly(2026, 12, 22),
            note = "Emailed Brook Plugs",
        }));

        var withIssues = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        var lawItems = withIssues.GetProperty("needsDoingToday").EnumerateArray().ToList();
        Assert.Contains(lawItems, item =>
            string.Equals(item.GetProperty("kind").GetString(), "ConsignmentPassport", StringComparison.Ordinal)
            && item.GetProperty("sentence").GetString()!.Contains("yesterday without a plant passport", StringComparison.Ordinal));
        Assert.Contains(lawItems, item =>
            string.Equals(item.GetProperty("kind").GetString(), "ReceivedPassport", StringComparison.Ordinal)
            && item.GetProperty("sentence").GetString()!.Contains("You asked the supplier on 22 December", StringComparison.Ordinal));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{consignment}/late-passport-action", new
        {
            actionDate = new DateOnly(2026, 12, 25),
            note = "Spoke to APHA inspector and informed buyer.",
        }));
        var afterAction = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/where-we-stand"), Cancellation);
        Assert.DoesNotContain(afterAction.GetProperty("needsDoingToday").EnumerateArray(), item =>
            string.Equals(item.GetProperty("kind").GetString(), "ConsignmentPassport", StringComparison.Ordinal));
        var gap = Assert.Single(afterAction.GetProperty("pastGaps").EnumerateArray());
        Assert.Equal("Spoke to APHA inspector and informed buyer.", gap.GetProperty("actionNote").GetString());
    }

    [Fact]
    public async Task Declarations_persist_for_owner_and_staff_cannot_access_owner_compliance_endpoints()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);

        using var staffGet = await nursery.Staff.GetAsync(Route("/api/where-we-stand"), Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, staffGet.StatusCode);

        using var staffPut = await nursery.Staff.PutAsJsonAsync(Route("/api/settings/compliance-declarations"), new { key = "pestPlan", note = "No" }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, staffPut.StatusCode);

        using var badKey = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/compliance-declarations"), new { key = "unknown", note = "x" }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, badKey.StatusCode);

        using var ok = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/compliance-declarations"), new { key = "pestPlan", note = "Sam contacts APHA" }, Cancellation);
        ok.EnsureSuccessStatusCode();
        var updated = Json(await ok.Content.ReadAsStringAsync(Cancellation)).EnumerateArray().ToList();
        var pestPlan = Assert.Single(updated, item => string.Equals(item.GetProperty("key").GetString(), "pestPlan", StringComparison.Ordinal));
        Assert.True(pestPlan.GetProperty("confirmedThisYear").GetBoolean());
        Assert.Equal("2026-12-25", pestPlan.GetProperty("confirmedOn").GetString());
        Assert.Equal("Sam contacts APHA", pestPlan.GetProperty("note").GetString());
    }

    [Fact]
    public async Task StaffHomeHealth_shows_due_benches_and_holds_without_leaking_customers_or_money()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero));
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);

        var site = await AddAsync(nursery.Owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        var bench = await AddAsync(nursery.Owner, "/api/locations", new { name = "Bench 1", kind = "Bench", parentId = site });
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Secret Trade Customer Ltd", address = "1 Secret Road" });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia", xylellaHost = true });

        var dueTray = await StartBatchAsync(nursery.Owner, plant, null, "SeedLot", 30, clock.GetUtcNow().AddDays(-20), bench);
        var heldTray = await StartBatchAsync(nursery.Owner, plant, null, "SeedLot", 15, clock.GetUtcNow().AddDays(-5), bench);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{heldTray.GetProperty("containerId").GetGuid()}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            outcome = "Suspected",
            findings = "Leaf scorch",
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/invoices", new
        {
            customerId = customer,
            lines = new[] { new { description = "Lavender", quantity = 5, unitPrice = 50m, vatRate = 0m } },
        }));

        var raw = await nursery.Staff.GetStringAsync(Route("/api/staff-home-health"), Cancellation);
        Assert.DoesNotContain("Secret Trade Customer", raw, StringComparison.OrdinalIgnoreCase);
        // The invoice's total. A record's id can have the same digits in it by chance, so ids are left out.
        Assert.DoesNotContain("250", Regex.Replace(raw, "[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}", "", RegexOptions.ExplicitCapture, TimeSpan.FromSeconds(1)), StringComparison.Ordinal);

        var data = Json(raw);
        Assert.Equal(1, data.GetProperty("duePlacesCount").GetInt32());
        Assert.Equal(1, data.GetProperty("dueTraysCount").GetInt32());
        var hold = Assert.Single(data.GetProperty("activeHolds").EnumerateArray());
        Assert.Equal(heldTray.GetProperty("labelCode").GetString(), hold.GetProperty("labelCode").GetString());
        Assert.NotEqual(dueTray.GetProperty("containerId").GetGuid(), heldTray.GetProperty("containerId").GetGuid());
    }
}
