using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>Changes made to a consignment at the same moment are made one after the other.</summary>
public sealed class ConsignmentLockTests(PostgresFixture database)
{
    private static TestClock ClockAt(int day) => new(new DateTimeOffset(2026, 12, day, 10, 0, 0, TimeSpan.Zero));

    private static string PassportPath(Guid consignment, Guid package) => $"/api/consignments/{consignment}/packages/{package}/passport";

    [Fact]
    public async Task A_passport_waits_for_a_change_to_its_consignment_and_then_checks_it()
    {
        var clock = ClockAt(10);
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-30));

        var (never, neverPackage) = await ConsignAsync(nursery.Owner, "Hilltop", new DateOnly(2026, 12, 10), batch, tray, 5);
        await RefusedAsync("NotSent", await WhileAnotherChangeIsMadeAsync(
            nursery.App, never, () => PostAsync(nursery.Owner, PassportPath(never, neverPackage), new { examined = true }),
            $"UPDATE consignments SET not_sent_at = {clock.GetUtcNow()} WHERE id = {never}"));

        var (past, pastPackage) = await ConsignAsync(nursery.Owner, "Riverside", new DateOnly(2026, 12, 10), batch, tray, 5);
        await RefusedAsync("SentInPast", await WhileAnotherChangeIsMadeAsync(
            nursery.App, past, () => PostAsync(nursery.Owner, PassportPath(past, pastPackage), new { examined = true }),
            $"UPDATE consignments SET sent_on = {new DateOnly(2026, 12, 7)} WHERE id = {past}"));
    }
}
