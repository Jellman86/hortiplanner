using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class PassportTests(PostgresFixture database)
{
    private static readonly DateTimeOffset Now = new(2026, 11, 12, 10, 0, 0, TimeSpan.Zero);

    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task RegisterAsync(HttpClient owner, string? number)
    {
        using var response = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", address = "Nursery Lane", phone = "", email = "", website = "", registrationNumber = number, passportAuthorisationStatus = number is null ? null : "Yes", setsAuthorisationStatus = true, hasLogo = false, vatRegistered = false, paymentTermsDays = 30 }, Cancellation);
        response.EnsureSuccessStatusCode();
    }

    private static async Task<(Guid Batch, Guid Tray)> BuyInAsync(TwoPersonNursery nursery, string? botanical = "Lavandula angustifolia", bool? xylellaHost = false, string country = "NL")
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", botanicalName = botanical, xylellaHost, protectedVariety = false });
        var supplier = await AddAsync(nursery.Staff, "/api/suppliers", new { name = $"Supplier {Guid.NewGuid():N}" });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, plantId = plant, quantity = 40, source = "BoughtIn", supplierId = supplier, originCountry = country, containerKind = "Tray" }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    private static Task<JsonElement> DraftAsync(HttpClient client, Guid batch, Guid tray) =>
        client.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/passport-draft?containerId={tray}"), Cancellation);

    private static Task<HttpResponseMessage> IssueAsync(HttpClient client, Guid batch, Guid tray, int quantity = 10, bool examined = true, Guid? passportId = null, string? expectedPartD = null) =>
        PostAsync(client, "/api/passports", new { passportId = passportId ?? Guid.NewGuid(), batchId = batch, containerId = tray, quantity, issuedTo = "Hilltop Garden Centre", examined, expectedPartD, missingReceivedPassportConfirmed = true });

    private static async Task<(Guid Batch, Guid Tray)> BuyInAtAsync(TwoPersonNursery nursery, Guid place, DateTimeOffset when, string botanical = "Lavandula angustifolia")
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = $"{botanical} {Guid.NewGuid():N}", botanicalName = botanical, xylellaHost = false, protectedVariety = false });
        var supplier = await AddAsync(nursery.Staff, "/api/suppliers", new { name = $"Supplier {Guid.NewGuid():N}" });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = when, plantId = plant, quantity = 40, source = "BoughtIn", supplierId = supplier, originCountry = "NL", containerKind = "Tray", locationId = place }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    private static async Task<(Guid Outside, Guid Tunnel)> PlacesAsync(HttpClient owner)
    {
        var site = await AddAsync(owner, "/api/locations", new { name = "Meadowbrook", kind = "Site" });
        return (await AddAsync(owner, "/api/locations", new { name = "Standing ground", kind = "StandingBed", parentId = site }),
            await AddAsync(owner, "/api/locations", new { name = "Tunnel", kind = "Polytunnel", parentId = site }));
    }

    private static async Task<string> PartDAsync(HttpClient client, Guid batch, Guid tray) =>
        (await DraftAsync(client, batch, tray)).GetProperty("partD").GetString()!;

    private static PassportOrigin.Facts Facts(
        BatchSource source = BatchSource.BoughtIn,
        int daysHere = 1,
        bool changed = false,
        bool underCover = false,
        bool? host = false) =>
        new(source, "NL", Now.AddDays(-daysHere), Now, changed, underCover ? Now.AddDays(-daysHere) : null, host, ActiveGrowthConfirmed: true, OutsideSince: underCover ? null : Now.AddDays(-daysHere));

    [Fact]
    public async Task A_plant_health_hold_covers_the_batch_across_trays_until_the_owner_records_clearance()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "GB 123456");
        var (batch, tray) = await BuyInAsync(nursery);
        var potted = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            type = "PottedOn",
            batchId = batch,
            quantity = 10,
            containerKind = "PotGroup",
        })).GetProperty("containerId").GetGuid();
        var path = $"/api/containers/{tray}/plant-health";
        var suspected = new { eventId = Guid.NewGuid(), outcome = "Suspected", findings = "Unusual damage seen during checks." };
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, path, suspected));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, path, suspected));

        var status = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);
        var holdId = status.GetProperty("releaseHoldId").GetGuid();
        Assert.Equal(suspected.eventId, holdId);
        var draft = await DraftAsync(nursery.Owner, batch, potted);
        Assert.Contains(draft.GetProperty("problems").EnumerateArray(), problem => problem.GetString()!.Contains("plant health hold", StringComparison.Ordinal));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, path, new { eventId = Guid.NewGuid(), outcome = "Clear" }));
        using var refused = await IssueAsync(nursery.Owner, batch, potted);
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        var release = new { eventId = Guid.NewGuid(), outcome = "Released", findings = "Inspector confirmed the hold could end.", holdId };
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, path, release));
        // A second suspected check adds to the hold, and the owner has to have seen it before ending the hold.
        var again = suspected with { eventId = Guid.NewGuid() };
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, path, again));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, path, release));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, path, release with { eventId = Guid.NewGuid(), holdId = again.eventId }));
        using var issued = await IssueAsync(nursery.Owner, batch, potted);
        Assert.Equal(HttpStatusCode.Created, issued.StatusCode);
    }

    [Fact]
    public async Task Production_shows_an_inherited_health_hold_in_a_separate_tray()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var owner = nursery.Owner;
        await RegisterAsync(owner, "GB 123456");
        var plantId = await AddAsync(owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia" });
        var start = new { eventId = Guid.CreateVersion7(), occurredAt = DateTimeOffset.UtcNow, plantId, quantity = 20, source = "Cuttings", originCountry = "GB", containerKind = "Tray", parentBatchId = (Guid?)null };
        var parent = Json(await PostForTextAsync(owner, "/api/batches", start));
        var parentTray = parent.GetProperty("containerId").GetGuid();
        var child = Json(await PostForTextAsync(owner, "/api/batches", start with { eventId = Guid.CreateVersion7(), parentBatchId = parent.GetProperty("batchId").GetGuid() }));
        var childId = child.GetProperty("batchId").GetGuid();
        Assert.NotEqual(parentTray, child.GetProperty("containerId").GetGuid());

        async Task<JsonElement> ChildLifecycleAsync() =>
            (await owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles"), Cancellation))
                .EnumerateArray().Single(item => item.GetProperty("id").GetGuid() == childId);

        Assert.True((await ChildLifecycleAsync()).GetProperty("passportReady").GetBoolean());
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{parentTray}/plant-health",
            new { eventId = Guid.CreateVersion7(), outcome = "Suspected", findings = "Unusual leaf damage." }));

        var lifecycle = await ChildLifecycleAsync();
        Assert.True(lifecycle.GetProperty("onPlantHealthHold").GetBoolean());
        Assert.False(lifecycle.GetProperty("passportReady").GetBoolean());
    }

    [Fact]
    public async Task A_minor_problem_needs_a_note_is_registered_as_not_notifiable_and_leaves_holds_alone()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "GB 123456");
        var (_, tray) = await BuyInAsync(nursery);
        var path = $"/api/containers/{tray}/plant-health";

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, path, new { eventId = Guid.NewGuid(), outcome = "MinorProblem" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, path, new { eventId = Guid.NewGuid(), outcome = "MinorProblem", findings = "A few aphids on the new growth." }));
        var status = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);
        Assert.False(status.GetProperty("onHold").GetBoolean());

        var register = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/passport-register"), Cancellation);
        var examination = Assert.Single(register.GetProperty("examinations").EnumerateArray());
        Assert.Equal("Minor problem noted, not notifiable. A few aphids on the new growth.", examination.GetProperty("findings").GetString());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, path, new { eventId = Guid.NewGuid(), outcome = "Suspected", findings = "Leaf scorch on the edges." }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, path, new { eventId = Guid.NewGuid(), outcome = "MinorProblem", findings = "Mildew starting." }));
        status = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);
        Assert.True(status.GetProperty("onHold").GetBoolean());
    }

    [Theory]
    [InlineData(1, false, false, "NL")]
    [InlineData(15, false, true, "GB")]
    [InlineData(15, false, false, "NL")]
    [InlineData(29, false, false, "GB")]
    [InlineData(2, true, false, "GB")]
    public void Bought_in_plants_take_GB_once_grown_on_here(int daysHere, bool changed, bool underCover, string country) =>
        Assert.Equal(country, PassportOrigin.Decide(Facts(daysHere: daysHere, changed: changed, underCover: underCover)).Country);

    [Fact]
    public void Xylella_hosts_and_unchecked_plants_wait_a_year_and_plants_raised_here_are_GB()
    {
        Assert.Equal("NL", PassportOrigin.Decide(Facts(daysHere: 60) with { CeratocystisHost = true }).Country);
        Assert.Equal("NL", PassportOrigin.Decide(Facts(daysHere: 200, changed: true, host: true)).Country);
        Assert.Equal("NL", PassportOrigin.Decide(Facts(daysHere: 200, host: null)).Country);
        Assert.Equal("GB", PassportOrigin.Decide(Facts(daysHere: 400, host: true)).Country);
        Assert.Equal("GB", PassportOrigin.Decide(Facts(source: BatchSource.SeedLot)).Country);
        Assert.Contains("year", PassportOrigin.Decide(Facts(host: null)).Rule, StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("GB 123456", "123456")]
    [InlineData("gb-123456", "123456")]
    [InlineData("123456", "123456")]
    [InlineData(" GB - 123456 ", "123456")]
    [InlineData("GB", null)]
    [InlineData("  ", null)]
    public void Part_B_leaves_off_GB(string registration, string? partB) =>
        Assert.Equal(partB, PassportEndpoints.PartB(registration));

    [Fact]
    public async Task The_register_lists_what_was_issued_received_and_examined_and_trace_finds_a_batch_from_any_of_them()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "GB 123456");
        var (batch, tray) = await BuyInAsync(nursery);
        var details = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}"), Cancellation);
        var supplier = details.GetProperty("supplierId").GetGuid();
        var code = details.GetProperty("traceabilityCode").GetString()!;
        await AddAsync(nursery.Staff, "/api/received-passports", new { batchId = batch, supplierId = supplier, receivedOn = DateOnly.FromDateTime(DateTime.UtcNow), partA = "Lavandula angustifolia", partB = "98765", partC = "SUP-LOT-9", partD = "NL", copiedFromLabelConfirmed = true });
        using (var issued = await IssueAsync(nursery.Owner, batch, tray, expectedPartD: "NL"))
        {
            Assert.Equal(HttpStatusCode.Created, issued.StatusCode);
        }

        var register = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/passport-register"), Cancellation);
        Assert.Equal("GB 123456", register.GetProperty("operator").GetProperty("registrationNumber").GetString());
        var passport = Assert.Single(register.GetProperty("issued").EnumerateArray());
        Assert.Equal(("Hilltop Garden Centre", code, "SUP-LOT-9"), (passport.GetProperty("issuedTo").GetString(), passport.GetProperty("batchCode").GetString(), passport.GetProperty("supplierPassportCodes").GetString()));
        Assert.Equal("No pests or diseases seen", passport.GetProperty("findings").GetString());
        Assert.StartsWith("Supplier ", passport.GetProperty("boughtFrom").GetString(), StringComparison.Ordinal);
        var received = Assert.Single(register.GetProperty("received").EnumerateArray());
        Assert.Equal(("SUP-LOT-9", code), (received.GetProperty("partC").GetString(), received.GetProperty("batchCode").GetString()));
        var examination = Assert.Single(register.GetProperty("examinations").EnumerateArray());
        Assert.Equal(code, Assert.Single(examination.GetProperty("batchCodes").EnumerateArray()).GetString());
        Assert.True(examination.GetProperty("forPassport").GetBoolean());

        using (var csv = await nursery.Owner.GetAsync(Route("/api/passport-register/issued.csv"), Cancellation))
        {
            Assert.Equal("text/csv", csv.Content.Headers.ContentType?.MediaType);
            Assert.Contains("Hilltop Garden Centre", await csv.Content.ReadAsStringAsync(Cancellation), StringComparison.Ordinal);
        }

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/passport-register"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/passport-register/examinations.csv"));

        async Task<bool> TraceFindsAsync(string q) =>
            (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/trace?q={Uri.EscapeDataString(q)}"), Cancellation))
                .EnumerateArray().Any(match => match.GetProperty("batchId").GetGuid() == batch);
        Assert.True(await TraceFindsAsync("sup-lot"));
        Assert.True(await TraceFindsAsync("Hilltop"));
        Assert.True(await TraceFindsAsync("Supplier"));
        Assert.False(await TraceFindsAsync("Nobody by this name"));
    }

    [Fact]
    public async Task An_examination_lists_a_batch_kept_in_the_tray_by_a_counts_adjustment()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "GB 123456");
        var started = DateTimeOffset.UtcNow;
        var (batch, tray) = await BuyInAsync(nursery);
        await Task.Delay(50, Cancellation);
        var counted = DateTimeOffset.UtcNow;
        var lost = started + ((counted - started) / 2);
        using (var response = await PostAsync(nursery.Staff, $"/api/containers/{tray}/count", new { eventId = Guid.NewGuid(), occurredAt = counted, batchId = batch, counted = 10, rough = false }))
        {
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        }

        // 40 bought in; a count finds 10; a loss of 20 from before the count arrives afterwards, so the count absorbs it.
        using (var response = await PostAsync(nursery.Staff, $"/api/containers/{tray}/losses", new { eventId = Guid.NewGuid(), occurredAt = lost, batchId = batch, quantity = 20, reason = "Pest" }))
        {
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        }
        using (var issued = await IssueAsync(nursery.Owner, batch, tray, quantity: 5, expectedPartD: "NL"))
        {
            Assert.True(issued.StatusCode == HttpStatusCode.Created, await issued.Content.ReadAsStringAsync(Cancellation));
        }

        var register = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/passport-register"), Cancellation);
        var examination = Assert.Single(register.GetProperty("examinations").EnumerateArray());
        Assert.Single(examination.GetProperty("batchCodes").EnumerateArray());
    }

    [Fact]
    public async Task A_passport_is_issued_after_an_examination_and_kept_with_who_it_went_to()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "GB 123456");
        var (batch, tray) = await BuyInAsync(nursery);

        var draft = await DraftAsync(nursery.Staff, batch, tray);
        Assert.Equal(("Lavandula angustifolia", "123456", "NL", 40), (draft.GetProperty("partA").GetString(), draft.GetProperty("partB").GetString(), draft.GetProperty("partD").GetString(), draft.GetProperty("available").GetInt32()));
        Assert.Empty(draft.GetProperty("problems").EnumerateArray());

        using var unexamined = await IssueAsync(nursery.Staff, batch, tray, examined: false);
        Assert.Equal(HttpStatusCode.Conflict, unexamined.StatusCode);
        using var tooMany = await IssueAsync(nursery.Staff, batch, tray, quantity: 41);
        Assert.Equal(HttpStatusCode.Conflict, tooMany.StatusCode);

        using var changed = await IssueAsync(nursery.Staff, batch, tray, expectedPartD: "GB");
        Assert.Equal("Changed", Json(await changed.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        // A retry after a lost reply finds the passport already issued.
        var id = Guid.NewGuid();
        using var issued = await IssueAsync(nursery.Staff, batch, tray, passportId: id, expectedPartD: "NL");
        Assert.Equal(HttpStatusCode.Created, issued.StatusCode);
        using var retried = await IssueAsync(nursery.Staff, batch, tray, passportId: id, expectedPartD: "NL");
        Assert.Equal(HttpStatusCode.OK, retried.StatusCode);
        Assert.Equal(id, Json(await issued.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid());

        var kept = Assert.Single((await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/passports?batchId={batch}"), Cancellation)).EnumerateArray());
        Assert.Equal("Hilltop Garden Centre", kept.GetProperty("issuedTo").GetString());
        Assert.Equal(10, kept.GetProperty("quantity").GetInt32());

        var history = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{tray}/history"), Cancellation);
        var examination = history.EnumerateArray().Single(entry => string.Equals(entry.GetProperty("type").GetString(), "Examined", StringComparison.Ordinal));

        // The examination stays with the passport.
        using var undo = await PostAsync(nursery.Staff, $"/api/events/{examination.GetProperty("eventId").GetGuid()}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow });
        Assert.Equal(HttpStatusCode.Conflict, undo.StatusCode);

        var trace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/trace"), Cancellation);
        Assert.Equal(id, Assert.Single(trace.GetProperty("issuedPassports").EnumerateArray()).GetProperty("id").GetGuid());

        using var label = await nursery.Staff.GetAsync(Route($"/api/labels/passports/{id}"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, label.StatusCode);
        Assert.StartsWith("%PDF", Encoding.ASCII.GetString(await label.Content.ReadAsByteArrayAsync(Cancellation), 0, 4), StringComparison.Ordinal);
    }

    [Fact]
    public async Task Only_the_owner_and_whoever_issued_a_passport_see_who_it_went_to()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "123456");
        var (batch, tray) = await BuyInAsync(nursery);
        using var issued = await IssueAsync(nursery.Owner, batch, tray);

        var seen = Assert.Single((await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/passports?batchId={batch}"), Cancellation)).EnumerateArray());
        Assert.Equal(JsonValueKind.Null, seen.GetProperty("issuedTo").ValueKind);
        Assert.Equal(HttpStatusCode.BadRequest, await GetStatusAsync(nursery.Staff, "/api/passports"));
    }

    [Fact]
    public async Task Part_d_follows_where_these_plants_have_been_not_the_rest_of_the_batch()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (outside, tunnel) = await PlacesAsync(nursery.Owner);

        // Potting on some of a batch makes only those grown on here.
        var (batch, tray) = await BuyInAtAsync(nursery, outside, DateTimeOffset.UtcNow.AddDays(-2));
        var potted = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-1), type = "PottedOn", batchId = batch, quantity = 10, containerKind = "PotGroup" })).GetProperty("containerId").GetGuid();
        Assert.Equal("NL", await PartDAsync(nursery.Staff, batch, tray));
        Assert.Equal("GB", await PartDAsync(nursery.Staff, batch, potted));

        // Two weeks under cover count from when the tray went under cover.
        var (moved, movedTray) = await BuyInAtAsync(nursery, outside, DateTimeOffset.UtcNow.AddDays(-15));
        await PostForTextAsync(nursery.Staff, $"/api/containers/{movedTray}/move", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddHours(-1), locationId = tunnel });
        Assert.Equal("NL", await PartDAsync(nursery.Staff, moved, movedTray));

        var (covered, coveredTray) = await BuyInAtAsync(nursery, tunnel, DateTimeOffset.UtcNow.AddDays(-15));
        Assert.Equal("NL", await PartDAsync(nursery.Staff, covered, coveredTray));
        Assert.True((await DraftAsync(nursery.Staff, covered, coveredTray)).GetProperty("needsActiveGrowthConfirmation").GetBoolean());

        // Plane trees host Ceratocystis platani, so they wait a year.
        var (plane, planeTray) = await BuyInAtAsync(nursery, tunnel, DateTimeOffset.UtcNow.AddDays(-30), "Platanus x hispanica");
        Assert.Equal("NL", await PartDAsync(nursery.Staff, plane, planeTray));
    }

    [Fact]
    public async Task Moving_a_parent_place_under_cover_starts_a_new_interval_for_the_tray()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var (outside, tunnel) = await PlacesAsync(nursery.Owner);
        var bay = await AddAsync(nursery.Owner, "/api/locations", new { name = "Bay", kind = "Bench", parentId = outside });
        var bench = await AddAsync(nursery.Owner, "/api/locations", new { name = "Bench", kind = "Bench", parentId = bay });
        var (batch, tray) = await BuyInAtAsync(nursery, bench, clock.GetUtcNow().AddDays(-20));

        async Task MoveBayAsync(Guid parentId)
        {
            using var response = await nursery.Owner.PutAsJsonAsync(Route($"/api/locations/{bay}/parent"), new { parentId }, Cancellation);
            Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        }

        async Task<bool> CanConfirmGrowthAsync() =>
            (await DraftAsync(nursery.Staff, batch, tray)).GetProperty("needsActiveGrowthConfirmation").GetBoolean();

        await MoveBayAsync(tunnel);
        Assert.False(await CanConfirmGrowthAsync());
        clock.Advance(TimeSpan.FromDays(15));
        Assert.True(await CanConfirmGrowthAsync());

        await MoveBayAsync(outside);
        Assert.False(await CanConfirmGrowthAsync());
        clock.Advance(TimeSpan.FromDays(15));
        Assert.False(await CanConfirmGrowthAsync());
        clock.Advance(TimeSpan.FromDays(14));
        Assert.True(await CanConfirmGrowthAsync());
    }

    [Fact]
    public async Task Nothing_is_issued_without_a_botanical_name_and_a_registration_number()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (batch, tray) = await BuyInAsync(nursery, botanical: null);

        Assert.Equal(2, (await DraftAsync(nursery.Staff, batch, tray)).GetProperty("problems").GetArrayLength());
        using var refused = await IssueAsync(nursery.Staff, batch, tray);
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal("CannotIssue", Json(await refused.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Anyone_can_record_a_suppliers_registration_numbers_but_not_their_contact_details()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddAsync(nursery.Staff, "/api/suppliers", new { name = "Chiltern Seeds", passportRegistrationNumber = "GB 1234", otherRegistrations = "Seed standards: 5678" });

        using var changed = await nursery.Staff.PutAsJsonAsync(Route($"/api/suppliers/{supplier}/registrations"), new { passportRegistrationNumber = "GB 9999", otherRegistrations = "Seed standards: 5678" }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, changed.StatusCode);
        using var refused = await nursery.Staff.PutAsJsonAsync(Route($"/api/suppliers/{supplier}"), new { name = "Chiltern Seeds", phone = "01234" }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, refused.StatusCode);

        var seen = Assert.Single((await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/suppliers"), Cancellation)).EnumerateArray());
        Assert.Equal("GB 9999", seen.GetProperty("passportRegistrationNumber").GetString());
        Assert.Equal("Seed standards: 5678", seen.GetProperty("otherRegistrations").GetString());
    }

    [Fact]
    public async Task An_older_app_saving_a_supplier_keeps_its_other_registrations()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Chiltern Seeds", otherRegistrations = "Seed standards: 5678" });
        string? Others(JsonElement suppliers) => Assert.Single(suppliers.EnumerateArray()).GetProperty("otherRegistrations").GetString();

        using var older = await nursery.Owner.PutAsJsonAsync(Route($"/api/suppliers/{supplier}"), new { name = "Chiltern Seeds", phone = "01234" }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, older.StatusCode);
        Assert.Equal("Seed standards: 5678", Others(await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/suppliers"), Cancellation)));

        using var cleared = await nursery.Owner.PutAsJsonAsync(Route($"/api/suppliers/{supplier}"), new { name = "Chiltern Seeds", otherRegistrations = "" }, Cancellation);
        Assert.Null(Others(await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/suppliers"), Cancellation)));
    }

    [Fact]
    public async Task A_seed_packets_sow_by_date_is_kept_and_corrected_like_other_details()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Cosmos", xylellaHost = false, protectedVariety = false });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, plantId = plant, quantity = 10, source = "SeedLot", originCountry = "GB", containerKind = "Tray", sowBy = "2027-12-31" }));
        var batch = started.GetProperty("batchId").GetGuid();

        Assert.Equal("2027-12-31", (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}"), Cancellation)).GetProperty("sowBy").GetString());

        using var edited = await nursery.Staff.PutAsJsonAsync(Route($"/api/batches/{batch}"), new { plantId = plant, source = "SeedLot", originCountry = "GB", sowBy = "2028-06-30" }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, edited.StatusCode);

        var trace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/trace"), Cancellation);
        Assert.Equal("2028-06-30", trace.GetProperty("sowBy").GetString());
        var change = Assert.Single(trace.GetProperty("corrections").EnumerateArray());
        Assert.Equal(("Sow by", "2027-12", "2028-06"), (change.GetProperty("field").GetString(), change.GetProperty("before").GetString(), change.GetProperty("after").GetString()));
    }

    [Theory]
    [InlineData(true, 15)]
    [InlineData(false, 29)]
    public void Time_rules_need_a_confirmation_of_active_growth(bool covered, int days)
    {
        var facts = Facts(daysHere: days, underCover: covered) with { ActiveGrowthConfirmed = false };
        var decision = PassportOrigin.Decide(facts);
        Assert.Equal("NL", decision.Country);
        Assert.True(decision.NeedsActiveGrowthConfirmation);
        Assert.Equal("GB", PassportOrigin.Decide(facts with { ActiveGrowthConfirmed = true }).Country);
    }

    [Theory]
    [InlineData("ZZ", false)]
    [InlineData("UK", false)]
    [InlineData("GB", true)]
    [InlineData("NL", true)]
    [InlineData("AX", true)]
    public void Part_d_uses_assigned_country_codes(string country, bool valid) => Assert.Equal(valid, PassportParts.Country(country));

    [Theory]
    [InlineData("Lavender", false)]
    [InlineData("Lavandula", false)]
    [InlineData("Lavandula sp.", true)]
    [InlineData("Lavandula angustifolia", true)]
    [InlineData("Lavandula   angustifolia", true)]
    public void Botanical_names_need_genus_and_species_or_sp(string name, bool valid) => Assert.Equal(valid, PassportParts.Botanical(name));

    [Fact]
    public async Task A_changed_passport_retry_is_refused()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "12345");
        var (batch, tray) = await BuyInAsync(nursery);
        var id = Guid.NewGuid();
        using var first = await IssueAsync(nursery.Staff, batch, tray, passportId: id);
        using var same = await IssueAsync(nursery.Staff, batch, tray, passportId: id);
        using var changed = await IssueAsync(nursery.Staff, batch, tray, quantity: 11, passportId: id);
        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        Assert.Equal(HttpStatusCode.OK, same.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, changed.StatusCode);
    }

    [Fact]
    public async Task Active_growth_is_confirmed_and_recorded_at_issue()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "12345");
        var (_, tunnel) = await PlacesAsync(nursery.Owner);
        var (batch, tray) = await BuyInAtAsync(nursery, tunnel, DateTimeOffset.UtcNow.AddDays(-15));
        var id = Guid.NewGuid();
        using var issued = await PostAsync(nursery.Staff, "/api/passports", new { passportId = id, batchId = batch, containerId = tray, quantity = 10, issuedTo = "Hilltop", examined = true, expectedPartD = "GB", activeGrowthConfirmed = true, missingReceivedPassportConfirmed = true });
        Assert.Equal(HttpStatusCode.Created, issued.StatusCode);
        var passport = (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/passports?batchId={batch}"), Cancellation))[0];
        Assert.Equal("GB", passport.GetProperty("partD").GetString());
        Assert.Contains("confirmed in active growth", passport.GetProperty("originRule").GetString(), StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_seed_batch_can_record_its_received_passport_and_refuses_an_incomplete_one()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Tomato", botanicalName = "Solanum lycopersicum", xylellaHost = false, protectedVariety = false });
        var supplier = await AddAsync(nursery.Staff, "/api/suppliers", new { name = "Seed Co", passportRegistrationNumber = "GB 54321" });
        var sown = DateOnly.FromDateTime(DateTime.Today);

        using var bad = await PostAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 20,
            source = "SeedLot",
            supplierId = supplier,
            originCountry = "GB",
            containerKind = "Tray",
            seedPassport = new { receivedOn = sown.AddDays(1), partA = "Solanum lycopersicum", partB = "GB 54321", partC = "LOT-1", partD = "NL" },
        });
        Assert.Equal(HttpStatusCode.BadRequest, bad.StatusCode);

        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 20,
            source = "SeedLot",
            supplierId = supplier,
            originCountry = "GB",
            containerKind = "Tray",
            seedPassport = new { receivedOn = sown, partA = "Solanum lycopersicum", partB = "GB 54321", partC = "LOT-99", partD = "nl" },
        }));
        var batch = started.GetProperty("batchId").GetGuid();
        var received = Assert.Single((await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/received-passports?batchId={batch}"), Cancellation)).EnumerateArray());
        Assert.Equal(("Solanum lycopersicum", "GB 54321", "LOT-99", "NL"), (
            received.GetProperty("partA").GetString(),
            received.GetProperty("partB").GetString(),
            received.GetProperty("partC").GetString(),
            received.GetProperty("partD").GetString()));
    }

    private static async Task AssertHeldBlockedAsync(TwoPersonNursery nursery, Guid targetTray, Guid batch, Guid tunnel, Guid customer)
    {
        static async Task CheckHoldAsync(HttpResponseMessage response)
        {
            Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
            Assert.Equal("PlantHealthHold", Json(await response.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
        }

        using var move = await PostAsync(nursery.Staff, $"/api/containers/{targetTray}/move", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, locationId = tunnel });
        await CheckHoldAsync(move);
        using var transfer = await PostAsync(nursery.Staff, $"/api/containers/{targetTray}/transfer", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, type = "PottedOn", batchId = batch, quantity = 2, containerKind = "PotGroup" });
        await CheckHoldAsync(transfer);
        using var treat = await PostAsync(nursery.Staff, $"/api/containers/{targetTray}/treatments", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, product = "SB Invigorator", dose = "10 ml/L", area = "1 bench" });
        await CheckHoldAsync(treat);
        using var ready = await PostAsync(nursery.Staff, $"/api/containers/{targetTray}/ready", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow });
        await CheckHoldAsync(ready);
        using var sold = await PostAsync(nursery.Staff, $"/api/containers/{targetTray}/sold", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, quantity = 1 });
        await CheckHoldAsync(sold);
        using var invoice = await PostAsync(nursery.Owner, "/api/invoices", new { customerId = customer, lines = new[] { new { description = "Lavender", quantity = 1, unitPrice = 3m, vatRate = 0m, containerId = targetTray, batchId = batch } } });
        await CheckHoldAsync(invoice);
        using var consignment = await PostAsync(nursery.Owner, "/api/consignments", new { kind = "InPerson", sentTo = "Walk-in buyer", packages = new[] { new { lines = new[] { new { containerId = targetTray, batchId = batch, quantity = 1 } } } } });
        await CheckHoldAsync(consignment);
    }

    [Fact]
    public async Task A_plant_health_hold_blocks_moves_transfers_treatments_ready_sales_invoices_and_consignments_until_released()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner, "GB 123456");
        var (outside, tunnel) = await PlacesAsync(nursery.Owner);
        var (batch, tray) = await BuyInAtAsync(nursery, outside, DateTimeOffset.UtcNow.AddDays(-2));
        var siblingTray = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            type = "PottedOn",
            batchId = batch,
            quantity = 10,
            containerKind = "PotGroup",
            locationId = outside,
        })).GetProperty("containerId").GetGuid();
        await NameNurseryAsync(nursery.Owner);
        var customer = await AddAsync(nursery.Owner, "/api/customers", new { name = "Hilltop Garden Centre" });

        var holdEventId = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/plant-health",
            new { eventId = holdEventId, outcome = "Suspected", findings = "Suspected quarantine symptoms." }));

        await AssertHeldBlockedAsync(nursery, tray, batch, tunnel, customer);
        await AssertHeldBlockedAsync(nursery, siblingTray, batch, tunnel, customer);

        // Counting, recording a loss and adding a note remain allowed while isolated.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/notes", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, note = "Isolated on quarantine bench." }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/losses", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, quantity = 1, reason = "Disease" }));

        var readiness = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var holdsCheck = readiness.GetProperty("checks").EnumerateArray().Single(c => string.Equals(c.GetProperty("key").GetString(), "plant-health-holds", StringComparison.Ordinal));
        Assert.Equal(("Fail", 2), (holdsCheck.GetProperty("status").GetString(), holdsCheck.GetProperty("count").GetInt32()));

        var alerts = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation);
        var holdAlert = alerts.EnumerateArray().Single(a => string.Equals(a.GetProperty("kind").GetString(), "PlantHealthHold", StringComparison.Ordinal));
        Assert.Equal(2, holdAlert.GetProperty("count").GetInt32());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/plant-health",
            new { eventId = Guid.NewGuid(), outcome = "Released", findings = "APHA cleared the stock.", holdId = holdEventId }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{siblingTray}/move", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, locationId = tunnel }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/invoices", new { customerId = customer, lines = new[] { new { description = "Lavender", quantity = 1, unitPrice = 3m, vatRate = 0m, containerId = siblingTray, batchId = batch } } }));
    }

    [Fact]
    public async Task Overdue_authorisation_requires_confirmation_at_passport_issue_while_current_authorisation_does_not()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var today = DateOnly.FromDateTime(DateTime.Today);
        await SaveRenewalAsync(nursery.Owner, today.AddDays(-3));

        var (batch, tray) = await BuyInAsync(nursery);
        var draft = await DraftAsync(nursery.Owner, batch, tray);
        Assert.True(draft.GetProperty("authorisationNeedsConfirmation").GetBoolean());
        Assert.Contains("passed", draft.GetProperty("authorisationWarning").GetString(), StringComparison.OrdinalIgnoreCase);

        using var unconfirmed = await IssueAsync(nursery.Owner, batch, tray);
        Assert.Equal(HttpStatusCode.Conflict, unconfirmed.StatusCode);
        Assert.Equal("AuthorisationUnconfirmed", Json(await unconfirmed.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());

        using var confirmed = await PostAsync(nursery.Owner, "/api/passports", new
        {
            passportId = Guid.NewGuid(),
            batchId = batch,
            containerId = tray,
            quantity = 10,
            issuedTo = "Hilltop Garden Centre",
            examined = true,
            authorisationConfirmed = true,
            missingReceivedPassportConfirmed = true,
        });
        Assert.Equal(HttpStatusCode.Created, confirmed.StatusCode);

        await SaveRenewalAsync(nursery.Owner, today.AddDays(180));
        var freshDraft = await DraftAsync(nursery.Owner, batch, tray);
        Assert.False(freshDraft.GetProperty("authorisationNeedsConfirmation").GetBoolean());
        Assert.Equal(JsonValueKind.Null, freshDraft.GetProperty("authorisationWarning").ValueKind);
        using var issuedNormally = await IssueAsync(nursery.Owner, batch, tray);
        Assert.Equal(HttpStatusCode.Created, issuedNormally.StatusCode);
    }

    private static async Task SaveRenewalAsync(HttpClient client, DateOnly renewsOn)
    {
        using var response = await client.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            registrationNumber = "GB 123456",
            passportAuthorisationStatus = "Yes",
            setsAuthorisationStatus = true,
            authorisationRenewsOn = renewsOn,
            setsRenewal = true,
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 30,
        }, Cancellation);
        response.EnsureSuccessStatusCode();
    }

    private static async Task<Guid> StartBoughtInBatchAsync(HttpClient client, Guid plant, Guid supplier, int quantity, string purpose = "ForSale", object? seedPassport = null) =>
        Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity,
            source = "BoughtIn",
            purpose,
            supplierId = supplier,
            originCountry = "GB",
            containerKind = "Tray",
            seedPassport,
        })).GetProperty("batchId").GetGuid();

    [Fact]
    public async Task Bought_in_batches_track_received_passports_across_start_readiness_alerts_and_resolve_queue()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia", xylellaHost = true, protectedVariety = false });
        var supplier = await AddAsync(nursery.Staff, "/api/suppliers", new { name = "Plug Growers Ltd", passportRegistrationNumber = "112233" });
        var today = DateOnly.FromDateTime(DateTime.Today);

        var withPassport = await StartBoughtInBatchAsync(nursery.Staff, plant, supplier, 20, seedPassport: new { receivedOn = today, partA = "Lavandula angustifolia", partB = "112233", partC = (string?)null, partD = "GB" });
        Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/received-passports?batchId={withPassport}"), Cancellation)).EnumerateArray());

        _ = await StartBoughtInBatchAsync(nursery.Staff, plant, supplier, 5, purpose: "PersonalUse");
        var missingBatch = await StartBoughtInBatchAsync(nursery.Staff, plant, supplier, 30);

        var readiness = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var receivedCheck = readiness.GetProperty("checks").EnumerateArray().Single(c => string.Equals(c.GetProperty("key").GetString(), "received-passports", StringComparison.Ordinal));
        Assert.Equal(("Fail", 1), (receivedCheck.GetProperty("status").GetString(), receivedCheck.GetProperty("count").GetInt32()));

        var alerts = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation);
        Assert.Contains(alerts.EnumerateArray(), a => string.Equals(a.GetProperty("kind").GetString(), "SeedPassportMissing", StringComparison.Ordinal) && a.GetProperty("count").GetInt32() == 1);

        var resolve = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/resolve"), Cancellation);
        var item = Assert.Single(resolve.GetProperty("items").EnumerateArray(), i => string.Equals(i.GetProperty("category").GetString(), "SeedPassportMissing", StringComparison.Ordinal));
        Assert.Equal(missingBatch, item.GetProperty("batchId").GetGuid());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/received-passports", new
        {
            batchId = missingBatch,
            supplierId = supplier,
            receivedOn = today,
            partA = "Lavandula angustifolia",
            partB = "112233",
            partC = "PLUG-77",
            partD = "GB",
            copiedFromLabelConfirmed = true,
        }));

        var afterReadiness = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        var afterCheck = afterReadiness.GetProperty("checks").EnumerateArray().Single(c => string.Equals(c.GetProperty("key").GetString(), "received-passports", StringComparison.Ordinal));
        Assert.Equal("Pass", afterCheck.GetProperty("status").GetString());
    }

    [Fact]
    public void Helianthus_seed_rules_require_passports_for_annual_sunflower_only()
    {
        Assert.Equal(SeedPassportRequirement.Required, SeedPassportRules.Evaluate("Helianthus annuus", "Sunflower"));
        Assert.Equal(SeedPassportRequirement.NeedsReview, SeedPassportRules.Evaluate("Helianthus sp.", "Sunflower"));
        Assert.Equal(SeedPassportRequirement.NotRequired, SeedPassportRules.Evaluate("Helianthus debilis", "Cucumber-leaf sunflower"));
    }

    private static async Task<(Guid BatchId, Guid ContainerId)> StartBatchWithStageAsync(
        HttpClient client,
        Guid plant,
        Guid supplier,
        Guid potSize,
        string source,
        string? startingStage)
    {
        var started = Json(await PostForTextAsync(client, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId = plant,
            quantity = 12,
            source,
            supplierId = string.Equals(source, "BoughtIn", StringComparison.Ordinal) ? supplier : (Guid?)null,
            originCountry = "GB",
            containerKind = "PotGroup",
            potSizeId = potSize,
            startingStage,
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    private static (string Source, string? Stage, Guid PotSize, bool Expected)[] PropagatingCases(Guid nineCm, Guid plugPot) =>
    [
        ("SeedLot", null, nineCm, true),
        ("SeedLot", "Germinated", nineCm, true),
        ("SeedLot", "PrickedOut", nineCm, true),
        ("SeedLot", "PottedOn", nineCm, false),
        ("SeedLot", "Ready", nineCm, false),
        ("Cuttings", null, nineCm, true),
        ("Cuttings", "Germinated", nineCm, true),
        ("Cuttings", "PrickedOut", nineCm, true),
        ("Cuttings", "PottedOn", nineCm, false),
        ("Cuttings", "Ready", nineCm, false),
        ("BoughtIn", null, nineCm, false),
        ("BoughtIn", "Germinated", nineCm, false),
        ("BoughtIn", "PrickedOut", nineCm, false),
        ("BoughtIn", "PottedOn", nineCm, false),
        ("BoughtIn", "Ready", nineCm, false),
        ("SeedLot", "PottedOn", plugPot, true),
        ("Cuttings", "Ready", plugPot, true),
        ("BoughtIn", "Ready", plugPot, true),
    ];

    [Fact]
    public async Task Propagating_material_follows_shared_stage_and_pot_size_rules_on_draft_and_consignment()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        using (var settings = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { registrationNumber = "123456" }, Cancellation))
        {
            settings.EnsureSuccessStatusCode();
        }

        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Rosemary", botanicalName = "Salvia rosmarinus" });
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Hillside Plants" });
        var nineCm = await AddAsync(nursery.Owner, "/api/pot-sizes", new { name = "9cm" });
        var plugPot = await AddAsync(nursery.Owner, "/api/pot-sizes", new { name = "Plug liner" });

        var lines = new List<object>();
        var expected = new Dictionary<Guid, bool>();
        foreach (var (source, stage, potSize, isPropagating) in PropagatingCases(nineCm, plugPot))
        {
            var (batch, container) = await StartBatchWithStageAsync(nursery.Owner, plant, supplier, potSize, source, stage);
            var draft = await DraftAsync(nursery.Owner, batch, container);
            Assert.Equal(isPropagating, draft.GetProperty("propagatingMaterial").GetBoolean());
            lines.Add(new { containerId = container, batchId = batch, quantity = 6 });
            expected[batch] = isPropagating;
        }

        var consignmentId = await AddAsync(nursery.Owner, "/api/consignments", new
        {
            kind = "TradeSale",
            sentTo = "Hilltop Garden Centre",
            packages = new[] { new { lines } },
        });
        var consignment = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/consignments/{consignmentId}"), Cancellation);
        var actual = consignment.GetProperty("packages")[0].GetProperty("lines")
            .EnumerateArray()
            .ToDictionary(
                line => line.GetProperty("batchId").GetGuid(),
                line => line.GetProperty("propagatingMaterial").GetBoolean());
        Assert.Equal(expected.Count, actual.Count);
        foreach (var (batchId, isPropagating) in expected)
        {
            Assert.Equal(isPropagating, actual[batchId]);
        }
    }
}
