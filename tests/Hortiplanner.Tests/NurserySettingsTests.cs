using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class NurserySettingsTests(PostgresFixture database)
{
    private static Task<HttpResponseMessage> SaveDetailsAsync(HttpClient owner, object payload) =>
        owner.PutAsJsonAsync(Route("/api/settings/nursery"), payload, Cancellation);

    [Fact]
    public async Task Registration_number_cannot_be_cleared_by_accident()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        using var initial = await SaveDetailsAsync(nursery.Owner, new
        {
            name = "Croft View Nursery",
            address = "12 Lane",
            registrationNumber = "123456",
            vatNumber = "GB123456789",
            hasLogo = false,
            vatRegistered = true,
            paymentTermsDays = 30,
        });
        Assert.Equal(HttpStatusCode.NoContent, initial.StatusCode);

        using var blanked = await SaveDetailsAsync(nursery.Owner, new
        {
            name = (string?)null,
            registrationNumber = (string?)null,
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 30,
        });
        Assert.Equal(HttpStatusCode.Conflict, blanked.StatusCode);
        var body = await blanked.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
        Assert.Equal("RegistrationNumberProtected", body.GetProperty("problem").GetString());

        using var spaces = await SaveDetailsAsync(nursery.Owner, new
        {
            name = "Croft View Nursery",
            registrationNumber = "   ",
            hasLogo = false,
            vatRegistered = true,
            paymentTermsDays = 30,
        });
        Assert.Equal(HttpStatusCode.Conflict, spaces.StatusCode);

        var preserved = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/nursery"), Cancellation);
        Assert.Equal("Croft View Nursery", preserved.GetProperty("name").GetString());
        Assert.Equal("123456", preserved.GetProperty("registrationNumber").GetString());
    }

    [Fact]
    public async Task Registration_number_can_be_changed_or_cleared_when_explicitly_requested()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        using var initial = await SaveDetailsAsync(nursery.Owner, new
        {
            name = "Croft View Nursery",
            registrationNumber = "123456",
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 30,
        });
        Assert.Equal(HttpStatusCode.NoContent, initial.StatusCode);

        using var updated = await SaveDetailsAsync(nursery.Owner, new
        {
            name = "Croft View Nursery",
            registrationNumber = "654321",
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 30,
        });
        Assert.Equal(HttpStatusCode.NoContent, updated.StatusCode);

        using var cleared = await SaveDetailsAsync(nursery.Owner, new
        {
            name = "Croft View Nursery",
            registrationNumber = (string?)null,
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 30,
            clearRegistrationNumber = true,
        });
        Assert.Equal(HttpStatusCode.NoContent, cleared.StatusCode);

        var afterClear = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/nursery"), Cancellation);
        Assert.Equal(JsonValueKind.Null, afterClear.GetProperty("registrationNumber").ValueKind);

        using var savedEmpty = await SaveDetailsAsync(nursery.Owner, new
        {
            name = "Croft View Nursery",
            registrationNumber = (string?)null,
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 14,
        });
        Assert.Equal(HttpStatusCode.NoContent, savedEmpty.StatusCode);
    }
}
