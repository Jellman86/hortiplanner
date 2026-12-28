using System.Net;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>A consignment, its passports and its date sent always agree, whoever changes them and when.</summary>
public sealed class ConsignmentRecordTests(PostgresFixture database)
{
    private static TestClock ClockAt(int day) => new(new DateTimeOffset(2026, 12, day, 10, 0, 0, TimeSpan.Zero));

    private static string PassportPath(Guid consignment, Guid package) => $"/api/consignments/{consignment}/packages/{package}/passport";

    [Fact]
    public async Task Marking_a_passport_not_used_waits_for_a_change_to_its_consignment()
    {
        var clock = ClockAt(10);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var (id, package) = await ConsignAsync(nursery.Owner, "Hilltop", new DateOnly(2026, 12, 10), batch, tray, 5);
        await IssueAsync(nursery.Owner, id, package);

        await RefusedAsync("AlreadySent", await WhileAnotherChangeIsMadeAsync(
            nursery.App, id, () => PostAsync(nursery.Owner, $"{PassportPath(id, package)}/not-used", new { reason = "Not needed" }),
            $"UPDATE consignments SET sent_on = {new DateOnly(2026, 12, 9)} WHERE id = {id}"));
    }

    [Fact]
    public async Task A_passport_cannot_be_marked_not_used_once_its_plants_have_gone()
    {
        var clock = ClockAt(3);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var (id, package) = await ConsignAsync(nursery.Owner, "Hilltop", new DateOnly(2026, 12, 4), batch, tray, 5);
        await IssueAsync(nursery.Owner, id, package);

        clock.Advance(TimeSpan.FromDays(5));
        await RefusedAsync("AlreadySent", await PostAsync(nursery.Owner, $"{PassportPath(id, package)}/not-used", new { reason = "Customer cancelled" }));
        var passport = (await GetAsync(nursery.Owner, "/api/passport-register")).GetProperty("issued")[0].GetProperty("id").GetGuid();
        await RefusedAsync("AlreadySent", await PostAsync(nursery.Owner, $"/api/passports/{passport}/not-used", new { reason = "Customer cancelled" }));
        Assert.Equal(JsonValueKind.Null, (await GetAsync(nursery.Owner, "/api/passport-register")).GetProperty("issued")[0].GetProperty("voidedOn").ValueKind);
    }

    [Fact]
    public async Task Plants_that_never_went_take_their_passports_out_of_use_with_the_same_reason()
    {
        var clock = ClockAt(3);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var (id, package) = await ConsignAsync(nursery.Owner, "Hilltop", new DateOnly(2026, 12, 4), batch, tray, 5);
        await IssueAsync(nursery.Owner, id, package);
        clock.Advance(TimeSpan.FromDays(5));

        await RefusedAsync("ReasonNeeded", await PostAsync(nursery.Owner, $"/api/consignments/{id}/not-sent", new { reason = " " }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/consignments/{id}/not-sent", new { reason = "Customer cancelled" }));
        var passport = (await GetAsync(nursery.Owner, "/api/passport-register")).GetProperty("issued")[0];
        Assert.Equal(("2026-12-08", "Customer cancelled"), (passport.Text("voidedOn"), passport.Text("voidReason")));
        Assert.Equal("Customer cancelled", (await GetAsync(nursery.Owner, $"/api/consignments/{id}")).Text("notSentReason"));
    }

    [Fact]
    public async Task Not_used_cannot_be_dated_before_the_passport_was_issued_or_after_today()
    {
        var clock = ClockAt(3);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var (id, package) = await ConsignAsync(nursery.Owner, "Hilltop", new DateOnly(2026, 12, 8), batch, tray, 5);
        await IssueAsync(nursery.Owner, id, package);
        var single = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/passports", new { passportId = single, batchId = batch, containerId = tray, quantity = 2, issuedTo = "Riverside", examined = true }));

        clock.Advance(TimeSpan.FromDays(2));
        foreach (var path in new[] { $"{PassportPath(id, package)}/not-used", $"/api/passports/{single}/not-used" })
        {
            foreach (var wrong in new[] { new DateOnly(1990, 1, 1), new DateOnly(2026, 12, 2), new DateOnly(2026, 12, 6) })
            {
                Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, path, new { reason = "Not needed", date = wrong }));
            }

            Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, new { reason = "Not needed", date = new DateOnly(2026, 12, 4) }));
        }
    }

    [Fact]
    public async Task Correcting_the_date_sent_keeps_every_earlier_date()
    {
        var clock = ClockAt(3);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var (id, package) = await ConsignAsync(nursery.Owner, "Hilltop", new DateOnly(2026, 12, 2), batch, tray, 5);
        var sentOn = $"/api/consignments/{id}/sent-on";

        using (var early = await PutAsync(nursery.Owner, sentOn, new { sentOn = new DateOnly(2026, 12, 4), reason = "Typed the wrong day" }))
        {
            Assert.Equal(HttpStatusCode.NoContent, early.StatusCode);
        }

        await IssueAsync(nursery.Owner, id, package);
        clock.Advance(TimeSpan.FromDays(5));

        // While a passport stands, the date can only move to a day the passport could have gone with.
        await RefusedAsync("Issued", await PutAsync(nursery.Owner, sentOn, new { sentOn = new DateOnly(2026, 12, 2) }));
        using (var later = await PutAsync(nursery.Owner, sentOn, new { sentOn = new DateOnly(2026, 12, 6) }))
        {
            Assert.Equal(HttpStatusCode.NoContent, later.StatusCode);
        }

        using (var same = await PutAsync(nursery.Owner, sentOn, new { sentOn = new DateOnly(2026, 12, 6) }))
        {
            Assert.Equal(HttpStatusCode.NoContent, same.StatusCode);
        }

        using (var tooLong = await PutAsync(nursery.Owner, sentOn, new { sentOn = new DateOnly(2026, 12, 5), reason = new string('a', 501) }))
        {
            Assert.Equal(HttpStatusCode.BadRequest, tooLong.StatusCode);
        }

        var details = await GetAsync(nursery.Owner, $"/api/consignments/{id}");
        Assert.Equal("2026-12-06", details.Text("sentOn"));
        AssertDates(details.GetProperty("sentOnChanges"));
        AssertDates((await GetAsync(nursery.Owner, "/api/passport-register")).GetProperty("issued")[0].GetProperty("sentOnChanges"));
        var csv = await nursery.Owner.GetStringAsync(Route("/api/passport-register/issued.csv"), Cancellation);
        Assert.Contains("Date sent changes", csv, StringComparison.Ordinal);
        Assert.Contains("2026-12-02 changed to 2026-12-04 on 2026-12-03 by Sam Fielding (Typed the wrong day)", csv, StringComparison.Ordinal);
    }

    private static void AssertDates(JsonElement changes)
    {
        Assert.Equal(2, changes.GetArrayLength());
        Assert.Equal(("2026-12-02", "2026-12-04", "Typed the wrong day", "Sam Fielding"),
            (changes[0].Text("before"), changes[0].Text("after"), changes[0].Text("reason"), changes[0].Text("changedBy")));
        Assert.Equal(("2026-12-04", "2026-12-06", null, "Sam Fielding"),
            (changes[1].Text("before"), changes[1].Text("after"), changes[1].Text("reason"), changes[1].Text("changedBy")));
        Assert.StartsWith("2026-12-03", changes[0].Text("changedAt"), StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_consignment_recorded_by_mistake_can_still_be_removed_after_its_date_was_corrected()
    {
        var clock = ClockAt(3);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));
        var (id, _) = await ConsignAsync(nursery.Owner, "Hilltop", new DateOnly(2026, 12, 2), batch, tray, 5);
        using var changed = await PutAsync(nursery.Owner, $"/api/consignments/{id}/sent-on", new { sentOn = new DateOnly(2026, 12, 4) });
        Assert.Equal(HttpStatusCode.NoContent, changed.StatusCode);
        using var removed = await nursery.Owner.DeleteAsync(Route($"/api/consignments/{id}"), Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, removed.StatusCode);
    }
}
