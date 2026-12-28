using System.Net;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>Who confirmed what on Where we stand, and what is left of their name when they go.</summary>
public sealed class DeclarationTests(PostgresFixture database)
{
    private const string Path = "/api/settings/compliance-declarations";
    private const string Password = "cedar-watering-can-41";

    private static async Task<JsonElement> DeclarationAsync(HttpClient owner, string key) =>
        (await GetAsync(owner, "/api/where-we-stand")).GetProperty("declarations").EnumerateArray().Single(item => string.Equals(item.Text("key"), key, StringComparison.Ordinal));

    private static async Task<string> StoredAsync(TestApp app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>().NurserySettings.Select(row => row.ComplianceDeclarations).SingleAsync(Cancellation);
    }

    private static async Task StoreAsync(TestApp app, string declarations)
    {
        await using var scope = app.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>().NurserySettings
            .ExecuteUpdateAsync(set => set.SetProperty(row => row.ComplianceDeclarations, declarations), Cancellation);
    }

    private static async Task<(Guid Id, HttpClient Client)> AddOwnerAsync(TwoPersonNursery nursery, string name)
    {
        var id = await AddAsync(nursery.Owner, "/api/staff", new { name, password = Password });
        using var promoted = await PutAsync(nursery.Owner, $"/api/staff/{id}/owner", new { isOwner = true });
        Assert.Equal(HttpStatusCode.NoContent, promoted.StatusCode);
        var client = Client(nursery.App);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(client, "/api/account/sign-in/password", new { userId = id, password = Password }));
        return (id, client);
    }

    private static async Task RemoveDetailsAsync(HttpClient owner, Guid id)
    {
        using var demoted = await PutAsync(owner, $"/api/staff/{id}/owner", new { isOwner = false });
        Assert.Equal(HttpStatusCode.NoContent, demoted.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/archive"));
        await PostForTextAsync(owner, $"/api/staff/{id}/erase");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Removing_personal_details_takes_the_name_off_confirmations(bool savedWithNameOnly)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: new TestClock(new DateTimeOffset(2026, 12, 25, 10, 0, 0, TimeSpan.Zero)));
        await RegisterAsync(nursery.Owner);
        var (id, client) = await AddOwnerAsync(nursery, "Pat Leaver");
        using (client)
        {
            using var confirmed = await PutAsync(client, Path, new { key = "pestPlan", note = "Plan is in the office" });
            confirmed.EnsureSuccessStatusCode();
        }

        if (savedWithNameOnly)
        {
            await StoreAsync(nursery.App, """{"pestPlan":{"confirmedOn":"2026-12-25","confirmedBy":"Pat Leaver","note":"Plan is in the office"}}""");
        }

        Assert.Equal("Pat Leaver", (await DeclarationAsync(nursery.Owner, "pestPlan")).Text("confirmedBy"));
        await RemoveDetailsAsync(nursery.Owner, id);

        var after = await DeclarationAsync(nursery.Owner, "pestPlan");
        Assert.StartsWith("Former staff member", after.Text("confirmedBy"), StringComparison.Ordinal);
        Assert.Equal(("2026-12-25", "Plan is in the office"), (after.Text("confirmedOn"), after.Text("note")));
        Assert.DoesNotContain("Pat", await StoredAsync(nursery.App), StringComparison.Ordinal);
    }

    [Fact]
    public async Task Confirmations_made_at_the_same_moment_are_all_kept()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await RegisterAsync(nursery.Owner);
        string[] keys = [.. (await GetAsync(nursery.Owner, "/api/where-we-stand")).GetProperty("declarations").EnumerateArray().Select(item => item.Text("key")!)];
        Assert.True(keys.Length > 1);

        for (var round = 0; round < 10; round++)
        {
            await StoreAsync(nursery.App, "{}");
            var replies = await Task.WhenAll(keys.Select(key => PutAsync(nursery.Owner, Path, new { key })));
            foreach (var reply in replies)
            {
                using (reply)
                {
                    reply.EnsureSuccessStatusCode();
                }
            }

            using var stored = JsonDocument.Parse(await StoredAsync(nursery.App));
            Assert.Equal(keys.Length, stored.RootElement.EnumerateObject().Count());
        }
    }
}
