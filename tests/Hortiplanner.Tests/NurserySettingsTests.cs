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

    [Fact]
    public async Task Stale_nursery_details_save_is_rejected_without_overwriting_newer_changes()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        using var getA = await nursery.Owner.GetAsync(Route("/api/settings/nursery"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, getA.StatusCode);
        var initialVersion = (await getA.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("version").GetInt32();
        Assert.Equal(0, initialVersion);
        Assert.Equal("\"0\"", getA.Headers.ETag?.Tag);

        // Device B saves newer details first.
        using var saveB = await SaveDetailsAsync(nursery.Owner, DetailsPayload("Newer Device Nursery", "9 Greenhouse Road", "654321", "GB999888777", true, 14, initialVersion));
        Assert.Equal(HttpStatusCode.NoContent, saveB.StatusCode);
        Assert.Equal("\"1\"", saveB.Headers.ETag?.Tag);

        // Device A left an older page open and tries to save with version 0 -> rejected with 409 StaleDetails.
        using var staleA = await SaveDetailsAsync(nursery.Owner, DetailsPayload("Stale Device Nursery", "1 Old Lane", null, null, false, 30, initialVersion));
        Assert.Equal(HttpStatusCode.Conflict, staleA.StatusCode);
        Assert.Equal("StaleDetails", (await staleA.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());

        // Newer changes from Device B remain intact.
        var reloaded = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/nursery"), Cancellation);
        Assert.Equal((1, "Newer Device Nursery", "9 Greenhouse Road", "654321"), (
            reloaded.GetProperty("version").GetInt32(),
            reloaded.GetProperty("name").GetString(),
            reloaded.GetProperty("address").GetString(),
            reloaded.GetProperty("registrationNumber").GetString()));

        // Uploading a logo does not invalidate an open Nursery details form's version.
        byte[] minimalPng = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
        using (var logoUpload = new HttpRequestMessage(HttpMethod.Put, Route("/api/settings/nursery/logo")) { Content = new ByteArrayContent(minimalPng) })
        using (var logoRes = await nursery.Owner.SendAsync(logoUpload, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, logoRes.StatusCode);
        }

        // Saving with the fresh version (1) succeeds and advances to version 2.
        using var freshA = await SaveDetailsAsync(nursery.Owner, DetailsPayload("Updated After Reload", "9 Greenhouse Road", "654321", "GB999888777", true, 21, 1));
        Assert.Equal(HttpStatusCode.NoContent, freshA.StatusCode);
        Assert.Equal("\"2\"", freshA.Headers.ETag?.Tag);

        var finalDetails = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/nursery"), Cancellation);
        Assert.Equal((2, "Updated After Reload", 21), (
            finalDetails.GetProperty("version").GetInt32(),
            finalDetails.GetProperty("name").GetString(),
            finalDetails.GetProperty("paymentTermsDays").GetInt32()));
    }

    private static object DetailsPayload(string name, string address, string? reg, string? vat, bool vatRegistered, int days, int version) => new
    {
        name,
        address,
        registrationNumber = reg,
        vatNumber = vat,
        hasLogo = false,
        vatRegistered,
        paymentTermsDays = days,
        version,
    };
}
