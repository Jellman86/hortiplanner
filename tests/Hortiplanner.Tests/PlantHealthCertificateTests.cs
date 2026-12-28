using System.Net;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>A phytosanitary certificate written on the wrong batch or packet can be put right, and what it said is kept.</summary>
public sealed class PlantHealthCertificateTests(PostgresFixture database)
{
    private static TestClock Clock() => new(new DateTimeOffset(2026, 12, 10, 10, 0, 0, TimeSpan.Zero));

    private static object Certificate(string number, string? note = null, int day = 1) =>
        new { action = "PhytosanitaryCertificate", certificateNumber = number, certificateDate = new DateOnly(2026, 12, day), note };

    private static object Removal(string? note) => new { action = "RemovePhytosanitaryCertificate", note };

    [Fact]
    public async Task A_batch_certificate_can_be_replaced_or_removed_with_a_reason()
    {
        var clock = Clock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);
        await RegisterAsync(nursery.Owner);
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Dutch Plants" });
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Sage", botanicalName = "Salvia officinalis", xylellaHost = false });
        var batch = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-3),
            plantId = plant,
            quantity = 16,
            source = "BoughtIn",
            supplierId = supplier,
            originCountry = "NL",
            containerKind = "Tray",
        })).GetProperty("batchId").GetGuid();
        var path = $"/api/batches/{batch}/missing-passport";
        Assert.True(await IsMissingAsync(nursery.Owner));

        await RefusedAsync("NoCertificate", await PostAsync(nursery.Owner, path, Removal("Nothing there")));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, Certificate("NL-1")));
        Assert.False(await IsMissingAsync(nursery.Owner));

        // Sending the same certificate again changes nothing.
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, Certificate("NL-1")));
        await RefusedAsync("ReasonNeeded", await PostAsync(nursery.Owner, path, Certificate("NL-2", " ", 2)));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, path, Certificate("NL-2", new string('a', 501), 2)));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, Certificate("NL-2", "Copied from the wrong page", 2)));
        await RefusedAsync("ReasonNeeded", await PostAsync(nursery.Owner, path, Removal(null)));
        clock.Advance(TimeSpan.FromHours(1));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, Removal("It belongs to another batch")));

        Assert.True(await IsMissingAsync(nursery.Owner));
        var trace = await GetAsync(nursery.Owner, $"/api/batches/{batch}/trace");
        Assert.Equal(JsonValueKind.Null, trace.GetProperty("phytosanitaryCertificateNumber").ValueKind);
        AssertKept(trace.GetProperty("certificateChanges"));
        var register = await GetAsync(nursery.Owner, "/api/passport-register");
        Assert.Empty(register.GetProperty("phytosanitaryCertificates").EnumerateArray());
        AssertKept(register.GetProperty("certificateChanges"));
        Assert.Equal("Sage", register.GetProperty("certificateChanges")[0].Text("plantName"));
    }

    [Fact]
    public async Task A_seed_packet_certificate_can_be_replaced_or_removed_with_a_reason()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: Clock());
        await RegisterAsync(nursery.Owner);
        var stock = await SeedRecords.AddTomatoPacketAsync(nursery.Owner);
        var path = $"/api/seed-stock/{stock}/missing-passport";
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, Certificate("NL-1")));
        await RefusedAsync("ReasonNeeded", await PostAsync(nursery.Owner, path, Certificate("NL-2", null, 2)));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, Certificate("NL-2", "Copied from the wrong page", 2)));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, path, Removal("It belongs to another batch")));

        var detail = await GetAsync(nursery.Owner, $"/api/seed-stock/{stock}");
        Assert.False(detail.GetProperty("item").GetProperty("hasValidPassport").GetBoolean());
        AssertKept(detail.GetProperty("certificateChanges"));
    }

    [Fact]
    public async Task Kept_changes_come_out_in_the_export_and_go_when_records_are_cleared()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database, demo: true, clock: Clock());
        await RegisterAsync(nursery.Owner);
        var stock = await SeedRecords.AddTomatoPacketAsync(nursery.Owner);
        var path = $"/api/seed-stock/{stock}/missing-passport";
        await PostForTextAsync(nursery.Owner, path, Certificate("NL-1"));
        await PostForTextAsync(nursery.Owner, path, Removal("It belongs to another batch"));

        await using var exported = await nursery.Owner.GetStreamAsync(Route("/api/export"), Cancellation);
        using var copy = new MemoryStream();
        await exported.CopyToAsync(copy, Cancellation);
        copy.Position = 0;
        using var archive = new System.IO.Compression.ZipArchive(copy);
        using var reader = new StreamReader(archive.GetEntry("plant-health-record-changes.csv")!.Open());
        var rows = (await reader.ReadToEndAsync(Cancellation)).Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        Assert.Equal(2, rows.Length);
        Assert.Contains("NL-1", rows[1], StringComparison.Ordinal);
        Assert.Contains("It belongs to another batch", rows[1], StringComparison.Ordinal);
        Assert.Contains("Sam Fielding", rows[1], StringComparison.Ordinal);

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        Assert.Equal(1, await db.RecordCorrections.CountAsync(Cancellation));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, "/api/settings/clear-records", new { confirmation = "clear everything" }));
        Assert.Equal(0, await db.RecordCorrections.CountAsync(Cancellation));
    }

    private static async Task<bool> IsMissingAsync(HttpClient owner) =>
        (await GetAsync(owner, "/api/alerts")).EnumerateArray().Any(alert => string.Equals(alert.Text("kind"), "SeedPassportMissing", StringComparison.Ordinal));

    private static void AssertKept(JsonElement changes)
    {
        Assert.Equal(2, changes.GetArrayLength());
        Assert.Equal(("NL-1", "2026-12-01", "NL-2", "2026-12-02", "Copied from the wrong page", "Sam Fielding"),
            (changes[0].Text("previousNumber"), changes[0].Text("previousDate"), changes[0].Text("newNumber"), changes[0].Text("newDate"), changes[0].Text("reason"), changes[0].Text("changedBy")));
        Assert.Equal(("NL-2", "2026-12-02", null, null, "It belongs to another batch", "Sam Fielding"),
            (changes[1].Text("previousNumber"), changes[1].Text("previousDate"), changes[1].Text("newNumber"), changes[1].Text("newDate"), changes[1].Text("reason"), changes[1].Text("changedBy")));
        Assert.StartsWith("2026-12-10", changes[0].Text("changedAt"), StringComparison.Ordinal);
    }
}
