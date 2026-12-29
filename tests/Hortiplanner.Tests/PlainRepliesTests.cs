using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Email;
using Hortiplanner.Api.Localization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;
using static Hortiplanner.Tests.AssistantTests;
using static Hortiplanner.Tests.PlantHealthRecords;

namespace Hortiplanner.Tests;

/// <summary>What Hortiplanner says, leaves out and turns away.</summary>
public sealed class PlainRepliesTests(PostgresFixture database)
{
    private static readonly string[] UkWords = ["APHA", "inspection", "plant passport", "plant health", "legislation.gov.uk", "gov.uk", "Xylella", "registration"];

    [Fact]
    public async Task With_plant_passports_off_the_report_email_and_digest_say_nothing_about_uk_rules()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await StartAsync(nursery, "Sage", DateTimeOffset.UtcNow.AddDays(-20));
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = "Thyme" });
        var supplier = await AddAsync(nursery.Owner, "/api/suppliers", new { name = "Dutch Plants" });
        await PostForTextAsync(nursery.Owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-20), plantId = plant, quantity = 5, source = "BoughtIn", supplierId = supplier, originCountry = "NL", containerKind = "Tray" });
        using (var off = await PutAsync(nursery.Owner, "/api/settings/features/Passports", new { on = false }))
        {
            Assert.Equal(HttpStatusCode.NoContent, off.StatusCode);
        }

        var report = await GetAsync(nursery.Owner, "/api/inspection-readiness");
        Assert.DoesNotContain(report.GetProperty("checks").EnumerateArray(), check => string.Equals(check.Text("key"), "operator-registration", StringComparison.Ordinal));
        Assert.DoesNotContain(report.GetProperty("checks").EnumerateArray(), check => string.Equals(check.Text("basis"), "Law", StringComparison.Ordinal));
        AssertPlain(report.GetProperty("checks").GetRawText());

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var services = scope.ServiceProvider;
        var db = services.GetRequiredService<HortiplannerDbContext>();
        var store = services.GetRequiredService<EventStore>();
        var clock = services.GetRequiredService<TimeProvider>();
        var settings = await db.GetNurserySettingsAsync(Cancellation);
        var built = await Hortiplanner.Api.Passports.InspectionReadinessEndpoints.BuildReportAsync(db, store, clock, Cancellation);
        var alerts = await Hortiplanner.Api.Reminders.AlertEndpoints.ListAsync(db, store, clock, forOwner: true, Cancellation);
        foreach (var email in new[]
        {
            EmailContentBuilder.BuildAlertDigestEmail(settings, alerts, built, ["sam@example.test"], clock),
            EmailContentBuilder.BuildInspectionReadinessEmail(built, "Sam", null, includeOptionalTidying: true, ["sam@example.test"], clock),
        })
        {
            AssertPlain(email.Subject);
            AssertPlain(email.TextBody);
            AssertPlain(email.HtmlBody);
        }
    }

    private static void AssertPlain(string text) =>
        Assert.All(UkWords, word => Assert.DoesNotContain(word, text, StringComparison.OrdinalIgnoreCase));

    [Fact]
    public async Task The_assistant_is_not_sent_the_names_of_people_in_the_records()
    {
        var clock = new TestClock(new DateTimeOffset(2026, 12, 27, 10, 0, 0, TimeSpan.Zero));
        var openRouter = new PretendOpenRouter();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock, outsideWorld: openRouter);
        await SetUpAsync(nursery, openRouter, forStaff: true, shareBusinessData: true);
        await RegisterAsync(nursery.Owner);
        var (batch, tray) = await StartAsync(nursery, "Sage", clock.GetUtcNow().AddDays(-5));
        var hold = await SuspectAsync(nursery.Staff, tray, "Leaf scorch.");
        clock.Advance(TimeSpan.FromHours(1));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/plant-health/apha-report", new { eventId = Guid.NewGuid(), holdId = hold, reportedBy = "Robin Caller", reportedOn = new DateOnly(2026, 12, 27), reference = "APHA-77", notes = "Keep the door shut" }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{tray}/treatments", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow(),
            product = "Approved Spray",
            dose = "5ml/L",
            area = "House 1",
            inspectorInstruction = new { who = "Inspector Morgan", instructedOn = new DateOnly(2026, 12, 27), note = "Spray and isolate" },
        }));
        var traced = await GetAsync(nursery.Owner, $"/api/batches/{batch}/trace");
        var (code, trace) = (traced.GetProperty("containers")[0].Text("labelCode"), traced.Text("traceabilityCode"));

        var sent = new StringBuilder();
        foreach (var (tool, args) in new[]
        {
            ("tray", $$"""{"label":"{{code}}"}"""),
            ("lifecycles", $$"""{"query":"{{trace}}"}"""),
            ("treatments", "{}"),
            ("losses", "{}"),
            ("nursery_status", "{}"),
            ("plant_health", """{"scope":"examinations"}"""),
            ("plant_health", """{"scope":"holds"}"""),
            ("plant_health", "{}"),
            ("needs_a_look", "{}"),
        })
        {
            sent.AppendLine(await RunToolAsync(nursery.Owner, openRouter, tool, args));
        }

        var all = sent.ToString();
        Assert.Contains("APHA-77", all, StringComparison.Ordinal);
        Assert.Contains("Spray and isolate", all, StringComparison.Ordinal);
        foreach (var name in new[] { "Robin Caller", "Inspector Morgan", "Sam Fielding", "Alex Moss" })
        {
            Assert.DoesNotContain(name, all, StringComparison.Ordinal);
        }
    }

    private static async Task<string> RunToolAsync(HttpClient client, PretendOpenRouter openRouter, string tool, string args)
    {
        openRouter.Questions.Clear();
        openRouter.Tool = tool;
        openRouter.ToolArguments = args;
        using var reply = await client.PostAsJsonAsync(Route("/api/assistant/ask"), new { messages = new[] { new { role = "user", text = "Check" } } }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, reply.StatusCode);
        return JsonNode.Parse(openRouter.Questions[^1].Body)!["messages"]!.AsArray()
            .Last(message => string.Equals(message?["role"]?.GetValue<string>(), "tool", StringComparison.Ordinal))!["content"]!.GetValue<string>();
    }

    [Theory]
    [InlineData("{}")]
    [InlineData("""{"credential":null}""")]
    [InlineData("""{"credential":"text"}""")]
    [InlineData("""{"credential":{}}""")]
    public async Task Signing_in_without_a_passkey_reply_is_turned_away(string body)
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        using var visitor = Client(app);
        foreach (var asked in new[] { false, true })
        {
            if (asked)
            {
                await PostForTextAsync(visitor, "/api/account/passkey-options");
            }

            using var content = new StringContent(body, Encoding.UTF8, "application/json");
            using var reply = await visitor.PostAsync(Route("/api/account/sign-in"), content, Cancellation);
            Assert.True(reply.StatusCode is HttpStatusCode.BadRequest or HttpStatusCode.Unauthorized, $"{body}: {reply.StatusCode}");
        }
    }

    [Theory]
    [InlineData("fr", "0.5", "one")]
    [InlineData("fr", "1.5", "one")]
    [InlineData("fr", "1.99", "one")]
    [InlineData("fr", "2", "other")]
    [InlineData("fr", "2.5", "other")]
    [InlineData("en", "1.5", "other")]
    [InlineData("de", "0.5", "other")]
    public void Decimals_use_the_right_plural_form(string lang, string amount, string expected) =>
        Assert.Equal(expected, AppLanguage.PluralCategory(lang, decimal.Parse(amount, CultureInfo.InvariantCulture)));
}
