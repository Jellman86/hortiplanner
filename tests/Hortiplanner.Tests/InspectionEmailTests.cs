using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Email;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class InspectionEmailTests(PostgresFixture database)
{
    private static readonly string[] SampleRecipients = ["a@example.com"];
    private static readonly string[] SteveRecipient = ["steve@example.com"];
    private static readonly string[] ExpectedDeliveryKinds = ["Test", "InspectionReadiness", "AlertDigest"];

    private sealed class FakeEmailSender(IConfiguration configuration, EmailSecrets secrets) : IEmailSender
    {
        public List<(EffectiveEmailConfig Config, OutgoingEmail Message)> Sent { get; } = [];

        public EmailSendResult NextResult { get; set; } = new(true, null);

        public EffectiveEmailConfig ResolveConfig(NurserySettings settings) =>
            SmtpEmailSender.ResolveEffectiveConfig(configuration, secrets, settings);

        public Task<EmailSendResult> SendAsync(EffectiveEmailConfig config, OutgoingEmail message, CancellationToken cancellationToken)
        {
            if (config.DisabledByEnvironment)
            {
                return Task.FromResult(new EmailSendResult(false, "Sending email is turned off on this server."));
            }

            if (NextResult.Succeeded)
            {
                Sent.Add((config, message));
            }

            return Task.FromResult(NextResult);
        }
    }

    private sealed record SeededGaps(
        Guid UncheckedPlantId,
        Guid ContainerId,
        Guid LavenderContainerId,
        Guid BatchId,
        Guid TomatoSeedStockId,
        Guid ChilliSeedStockId,
        Guid UncertainSeedStockId,
        Guid PurchaseId,
        Guid SupplierId);

    [Fact]
    public async Task Staff_cannot_read_inspection_readiness_or_email_endpoints()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/inspection-readiness"));
        Assert.Equal(HttpStatusCode.Forbidden, await GetStatusAsync(nursery.Staff, "/api/settings/email"));

        using var saveResp = await nursery.Staff.PutAsJsonAsync(Route("/api/settings/email"), new { smtpHost = "smtp.example.test" }, Cancellation);
        Assert.Equal(HttpStatusCode.Forbidden, saveResp.StatusCode);

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, "/api/settings/email/test", new { to = "a@example.com" }));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, "/api/inspection-readiness/email", new { recipients = SampleRecipients }));
        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, "/api/email/send-digest", new { }));
    }

    [Fact]
    public async Task Inspection_readiness_flags_all_eight_checks_and_flips_to_ready_when_resolved()
    {
        var clock = new TestClock();
        await using var nursery = await TwoPersonNursery.CreateAsync(database, clock: clock);

        var gaps = await SeedAllInspectionGapsAsync(nursery, clock);
        var before = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);

        Assert.Equal("ActionNeeded", before.GetProperty("overallStatus").GetString());
        AssertCheckStatus(before, "operator-registration", "Fail");
        AssertCheckStatus(before, "consignment-passports", "Pass");
        AssertCheckStatus(before, "plant-health-holds", "Fail");
        AssertCheckStatus(before, "health-examinations", "Warn");
        AssertCheckStatus(before, "xylella-checks", "Fail");
        AssertCheckStatus(before, "botanical-names", "Fail");
        AssertCheckStatus(before, "received-passports", "Fail");
        AssertCheckStatus(before, "batch-provenance", "Fail");
        AssertCheckStatus(before, "purchase-receipts", "Warn");
        AssertCheckStatus(before, "seed-balances", "Warn");

        await ResolveAllInspectionGapsAsync(nursery, gaps, clock);
        var after = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);

        Assert.Equal("Ready", after.GetProperty("overallStatus").GetString());
        Assert.Equal(0, after.GetProperty("actionNeededCount").GetInt32());
        Assert.Equal(0, after.GetProperty("attentionCount").GetInt32());
        Assert.Equal(10, after.GetProperty("readyCount").GetInt32());
        foreach (var check in after.GetProperty("checks").EnumerateArray())
        {
            Assert.Equal("Pass", check.GetProperty("status").GetString());
        }

        var xylellaCheck = FindCheck(after, "xylella-checks");
        Assert.Contains("confirmed Xylella host", xylellaCheck.GetProperty("summary").GetString(), StringComparison.Ordinal);
    }

    [Fact]
    public async Task Email_settings_protect_password_and_send_test_checklist_and_digest_emails()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(
            database,
            configureServices: services =>
            {
                services.RemoveAll<IEmailSender>();
                services.AddSingleton<FakeEmailSender>();
                services.AddSingleton<IEmailSender>(sp => sp.GetRequiredService<FakeEmailSender>());
            });

        var fake = nursery.App.Services.GetRequiredService<FakeEmailSender>();
        await ConfigureSmtpAndVerifySecretEncryptionAsync(nursery, fake);
        await VerifyTestChecklistAndDigestEmailsAsync(nursery, fake);
        await VerifyFailureAndPasswordClearAsync(nursery, fake);
    }

    [Fact]
    public async Task Email_kill_switch_blocks_all_sending_with_409()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(
            database,
            configureServices: services =>
            {
                services.RemoveAll<IEmailSender>();
                services.AddSingleton<FakeEmailSender>();
                services.AddSingleton<IEmailSender>(sp => sp.GetRequiredService<FakeEmailSender>());
            },
            settings: ("Email:Disabled", "true"));

        var fake = nursery.App.Services.GetRequiredService<FakeEmailSender>();

        using var save = await nursery.Owner.PutAsJsonAsync(
            Route("/api/settings/email"),
            new
            {
                smtpHost = "smtp.example.test",
                smtpPort = 587,
                smtpSecurity = "StartTls",
                smtpUsername = "mailer@example.test",
                smtpPassword = "synthetic-password",
                clearPassword = false,
                fromAddress = "nursery@example.test",
                fromName = "Croft View Nursery",
                digestEnabled = true,
                digestFrequency = "Daily",
                digestRecipients = "steve@example.com",
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, save.StatusCode);

        var settings = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/email"), Cancellation);
        Assert.True(settings.GetProperty("disabledByEnvironment").GetBoolean());

        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, "/api/settings/email/test", new { to = "steve@example.com" }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, "/api/inspection-readiness/email", new { recipients = SteveRecipient }));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, "/api/email/send-digest"));
        Assert.Empty(fake.Sent);
    }

    private static async Task<SeededGaps> SeedAllInspectionGapsAsync(TwoPersonNursery nursery, TestClock clock)
    {
        var supplierId = await AddIdAsync(nursery.Owner, "/api/suppliers", new { name = "Premier Seeds", supplies = "Seed" });
        var plantId = await AddIdAsync(nursery.Owner, "/api/plants", new
        {
            commonName = "Dog Rose",
            botanicalName = "Rosa",
            xylellaHost = (bool?)null,
            protectedVariety = false,
        });

        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-16),
            plantId,
            quantity = 20,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var containerId = started.GetProperty("containerId").GetGuid();
        var batchId = started.GetProperty("batchId").GetGuid();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{containerId}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Suspected",
            findings = "Spot observed on leaf",
        }));

        var (tomatoStockId, chilliStockId, uncertainStockId, lavenderContainerId) = await SeedSeedStoreGapsAsync(nursery, supplierId, clock);
        var purchaseId = await AddIdAsync(nursery.Owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = DateOnly.FromDateTime(clock.GetLocalNow().DateTime).AddDays(-3),
            reference = "INV-1001",
            lines = new[]
            {
                new { kind = "Seed", description = "Dog Rose seed", quantity = 1m, netCost = 5m, vat = 0m },
                new { kind = "Seed", description = "Lavender Munstead seed", quantity = 3m, netCost = 9m, vat = 0m },
            },
        });

        return new SeededGaps(plantId, containerId, lavenderContainerId, batchId, tomatoStockId, chilliStockId, uncertainStockId, purchaseId, supplierId);
    }

    private static async Task<(Guid TomatoStockId, Guid ChilliStockId, Guid UncertainStockId, Guid LavenderContainerId)> SeedSeedStoreGapsAsync(
        TwoPersonNursery nursery,
        Guid supplierId,
        TestClock clock)
    {
        var tomatoPlantId = await CreatePlantAsync(nursery.Owner, "Tomato", "Gardener's Delight", "Solanum lycopersicum", false);
        var tomatoStockId = await AddIdAsync(nursery.Owner, "/api/seed-stock", new
        {
            plantId = tomatoPlantId,
            description = "Tomato Gardener's Delight",
            supplierId,
            unit = "Packets",
            initialAmount = 2,
            sourceReference = "LOT-TOM-1",
            originCountry = "GB",
        });

        var chilliStockId = await AddIdAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Chilli Pepper Anaheim",
            supplierId,
            unit = "Packets",
            initialAmount = 1,
            sourceReference = "LOT-CHI-1",
            originCountry = "GB",
        });

        var lavPlantId = await CreatePlantAsync(nursery.Owner, "Lavender", "Munstead", "Lavandula angustifolia", false);
        var uncertainStockId = await AddIdAsync(nursery.Owner, "/api/seed-stock", new
        {
            plantId = lavPlantId,
            description = "Lavender Munstead",
            supplierId,
            unit = "Packets",
            initialAmount = 3,
            sourceReference = "LOT-LAV-3",
            originCountry = "GB",
        });

        var lavender = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = clock.GetUtcNow().AddDays(-15),
            plantId = lavPlantId,
            seedStockId = uncertainStockId,
            quantity = 10,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));

        return (tomatoStockId, chilliStockId, uncertainStockId, lavender.GetProperty("containerId").GetGuid());
    }

    private static Task<Guid> CreatePlantAsync(
        HttpClient client,
        string commonName,
        string? variety,
        string? botanicalName,
        bool? xylellaHost) =>
        AddIdAsync(client, "/api/plants", new { commonName, variety, botanicalName, xylellaHost, protectedVariety = false });

    private static async Task ResolveAllInspectionGapsAsync(TwoPersonNursery nursery, SeededGaps gaps, TestClock clock)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        using var nurseryResp = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Croft View Nursery",
            hasLogo = false,
            vatRegistered = false,
            paymentTermsDays = 30,
            registrationNumber = "GB-123456",
            passportAuthorisationStatus = "Yes",
            setsAuthorisationStatus = true,
            authorisationRenewsOn = today.AddDays(180),
            setsRenewal = true,
        }, Cancellation);
        nurseryResp.EnsureSuccessStatusCode();

        await ClearHealthHoldAndBotanicalAsync(nursery, gaps);
        await ResolveReceiptsAndProvenanceAsync(nursery, gaps);
        await ResolveSeedStockPassportsAndBalancesAsync(nursery, gaps, today);
    }

    private static async Task ClearHealthHoldAndBotanicalAsync(TwoPersonNursery nursery, SeededGaps gaps)
    {
        var health = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{gaps.ContainerId}/plant-health"), Cancellation);
        var holdId = health.GetProperty("releaseHoldId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{gaps.ContainerId}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Released",
            findings = "Cleared after inspection",
            holdId,
        }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{gaps.ContainerId}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Clear",
            findings = "Routine check clear",
        }));

        var partial = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        AssertCheckStatus(partial, "health-examinations", "Warn");
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/containers/{gaps.LavenderContainerId}/plant-health", new
        {
            eventId = Guid.NewGuid(),
            outcome = "Clear",
        }));

        using var updatePlant = await nursery.Owner.PutAsJsonAsync(Route($"/api/plants/{gaps.UncheckedPlantId}"), new
        {
            commonName = "Dog Rose",
            botanicalName = "Rosa canina",
            xylellaHost = true,
            protectedVariety = false,
        }, Cancellation);
        updatePlant.EnsureSuccessStatusCode();
    }

    private static async Task ResolveReceiptsAndProvenanceAsync(TwoPersonNursery nursery, SeededGaps gaps)
    {
        using var receiptContent = new ByteArrayContent("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF"u8.ToArray());
        receiptContent.Headers.ContentType = new("application/pdf");
        using var receiptResp = await nursery.Owner.PostAsync(Route($"/api/purchases/{gaps.PurchaseId}/receipts"), receiptContent, Cancellation);
        Assert.Equal(HttpStatusCode.Created, receiptResp.StatusCode);

        var purchase = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{gaps.PurchaseId}"), Cancellation);
        var dogRoseLineId = purchase.GetProperty("lines")[0].GetProperty("id").GetGuid();
        var lavenderLineId = purchase.GetProperty("lines")[1].GetProperty("id").GetGuid();

        var purchaseStocks = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/seed-stock?purchaseId={gaps.PurchaseId}"), Cancellation);
        var dogRoseStockId = purchaseStocks.EnumerateArray()
            .Single(item => item.GetProperty("purchaseLineId").GetGuid() == dogRoseLineId)
            .GetProperty("id").GetGuid();

        using var updateDogRoseStock = await nursery.Owner.PutAsJsonAsync(Route($"/api/seed-stock/{dogRoseStockId}"), new
        {
            plantId = gaps.UncheckedPlantId,
            description = "Dog Rose seed",
            supplierId = gaps.SupplierId,
            unit = "Packets",
            initialAmount = 1,
            originCountry = "GB",
        }, Cancellation);
        updateDogRoseStock.EnsureSuccessStatusCode();

        using var linkBatch = await nursery.Owner.PostAsJsonAsync(Route($"/api/batches/{gaps.BatchId}/link-source"), new
        {
            seedStockId = dogRoseStockId,
            seedStockUsed = 1m,
            fillMissingDetails = true,
        }, Cancellation);
        linkBatch.EnsureSuccessStatusCode();

        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{gaps.UncertainSeedStockId}/link-purchase-line", new
        {
            purchaseLineId = lavenderLineId,
            fillMissingDetails = true,
        }));
    }

    private static async Task ResolveSeedStockPassportsAndBalancesAsync(TwoPersonNursery nursery, SeededGaps gaps, DateOnly today)
    {
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, "/api/received-passports", new
        {
            receivedOn = today,
            supplierId = gaps.SupplierId,
            seedStockId = gaps.TomatoSeedStockId,
            partA = "Solanum lycopersicum",
            partB = "98765",
            partC = "LOT-TOM-1",
            partD = "GB",
            copiedFromLabelConfirmed = true,
        }));

        var checkedHerbId = await CreatePlantAsync(nursery.Owner, "Mint", null, "Mentha spicata", false);
        using var updateChilli = await nursery.Owner.PutAsJsonAsync(Route($"/api/seed-stock/{gaps.ChilliSeedStockId}"), new
        {
            plantId = checkedHerbId,
            description = "Mint Mentha spicata",
            supplierId = gaps.SupplierId,
            unit = "Packets",
            initialAmount = 1,
            originCountry = "GB",
        }, Cancellation);
        updateChilli.EnsureSuccessStatusCode();

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/seed-stock/{gaps.UncertainSeedStockId}/adjust", new
        {
            adjustmentId = Guid.NewGuid(),
            kind = "Finish",
            note = "Finished packet",
        }));
    }

    private static async Task ConfigureSmtpAndVerifySecretEncryptionAsync(TwoPersonNursery nursery, FakeEmailSender fake)
    {
        using var save = await nursery.Owner.PutAsJsonAsync(
            Route("/api/settings/email"),
            new
            {
                smtpHost = "smtp.example.test",
                smtpPort = 587,
                smtpSecurity = "StartTls",
                smtpUsername = "mailer@example.test",
                smtpPassword = "synthetic-smtp-password",
                clearPassword = false,
                fromAddress = "nursery@example.test",
                fromName = "Croft View Nursery",
                digestEnabled = true,
                digestFrequency = "Weekly",
                digestRecipients = "owner@example.test, steve@example.test",
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, save.StatusCode);

        var settingsJson = await nursery.Owner.GetStringAsync(Route("/api/settings/email"), Cancellation);
        Assert.DoesNotContain("synthetic-smtp-password", settingsJson, StringComparison.Ordinal);
        var settings = Json(settingsJson);
        Assert.True(settings.GetProperty("hasPassword").GetBoolean());
        Assert.True(settings.GetProperty("configured").GetBoolean());

        await AssertStoredPasswordEncryptedAsync(nursery);

        using var updateWithoutPassword = await nursery.Owner.PutAsJsonAsync(
            Route("/api/settings/email"),
            new
            {
                smtpHost = "smtp.example.test",
                smtpPort = 587,
                smtpSecurity = "StartTls",
                smtpUsername = "mailer@example.test",
                smtpPassword = (string?)null,
                clearPassword = false,
                fromAddress = "nursery@example.test",
                fromName = "Croft View Nursery",
                digestEnabled = true,
                digestFrequency = "Daily",
                digestRecipients = "steve@example.test",
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, updateWithoutPassword.StatusCode);

        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, "/api/settings/email/test", new { to = "steve@example.test" }));
        Assert.Single(fake.Sent);
        Assert.Equal("synthetic-smtp-password", fake.Sent[0].Config.Password);
    }

    private static async Task AssertStoredPasswordEncryptedAsync(TwoPersonNursery nursery)
    {
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var secrets = scope.ServiceProvider.GetRequiredService<EmailSecrets>();
        var row = await db.NurserySettings.AsNoTracking().SingleAsync(Cancellation);
        Assert.NotNull(row.EmailSmtpPassword);
        Assert.NotEqual("synthetic-smtp-password", row.EmailSmtpPassword, StringComparer.Ordinal);
        Assert.Equal("synthetic-smtp-password", secrets.Read(row.EmailSmtpPassword));
    }

    private static async Task VerifyTestChecklistAndDigestEmailsAsync(TwoPersonNursery nursery, FakeEmailSender fake)
    {
        var plantId = await AddIdAsync(nursery.Owner, "/api/plants", new
        {
            commonName = "Marigold",
            variety = "Sun & <Gold>",
            botanicalName = "Tagetes",
            xylellaHost = (bool?)null,
            protectedVariety = false,
        });
        var batch = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddHours(-2),
            plantId,
            quantity = 12,
            source = "SeedLot",
            sourceReference = "LOT<1>",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var batchCode = batch.GetProperty("labelCode").GetString()!;

        using var checklistResp = await nursery.Owner.PostAsJsonAsync(
            Route("/api/inspection-readiness/email"),
            new
            {
                recipients = SteveRecipient,
                recipientName = "Steve",
                note = "Check <tag> & invoice!",
                includeOptionalTidying = true,
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.OK, checklistResp.StatusCode);

        var email = fake.Sent[^1].Message;
        Assert.StartsWith("Hi Steve,", email.TextBody, StringComparison.Ordinal);
        Assert.Contains("Needs doing before the inspection", email.TextBody, StringComparison.Ordinal);
        Assert.Contains("Worth tidying up", email.TextBody, StringComparison.Ordinal);
        Assert.Contains("Already in good shape", email.TextBody, StringComparison.Ordinal);
        Assert.Contains("Tagetes", email.TextBody, StringComparison.Ordinal);
        Assert.Contains("Sun & <Gold>", email.TextBody, StringComparison.Ordinal);
        Assert.Contains("Sun &amp; &lt;Gold&gt;", email.HtmlBody, StringComparison.Ordinal);
        Assert.Contains("Check &lt;tag&gt; &amp; invoice!", email.HtmlBody, StringComparison.Ordinal);
        Assert.DoesNotContain("\u2014", email.Subject, StringComparison.Ordinal);
        Assert.DoesNotContain("\u2014", email.TextBody, StringComparison.Ordinal);
        Assert.DoesNotContain("\u2014", email.HtmlBody, StringComparison.Ordinal);
        Assert.NotNull(batchCode);

        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, "/api/email/send-digest"));

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var deliveries = await db.EmailDeliveries.AsNoTracking().OrderBy(d => d.SentAt).ToListAsync(Cancellation);
        Assert.Equal(3, deliveries.Count);
        Assert.Equal(ExpectedDeliveryKinds, deliveries.Select(d => d.Kind).ToArray());
        Assert.All(deliveries, d => Assert.Equal("Sent", d.Status));
    }

    private static async Task VerifyFailureAndPasswordClearAsync(TwoPersonNursery nursery, FakeEmailSender fake)
    {
        fake.NextResult = new EmailSendResult(false, "Simulated SMTP error");
        using var failedResp = await PostAsync(nursery.Owner, "/api/settings/email/test", new { to = "steve@example.test" });
        Assert.Equal(HttpStatusCode.BadGateway, failedResp.StatusCode);

        using var clearResp = await nursery.Owner.PutAsJsonAsync(
            Route("/api/settings/email"),
            new
            {
                smtpHost = "smtp.example.test",
                smtpPort = 587,
                smtpSecurity = "StartTls",
                smtpUsername = "mailer@example.test",
                smtpPassword = (string?)null,
                clearPassword = true,
                fromAddress = "nursery@example.test",
                fromName = "Croft View Nursery",
                digestEnabled = false,
                digestFrequency = "Weekly",
                digestRecipients = (string?)null,
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, clearResp.StatusCode);

        var settings = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/email"), Cancellation);
        Assert.False(settings.GetProperty("hasPassword").GetBoolean());
        Assert.Equal("Failed", settings.GetProperty("recentDeliveries")[0].GetProperty("status").GetString());
    }

    private static async Task<Guid> AddIdAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static JsonElement FindCheck(JsonElement report, string key) =>
        report.GetProperty("checks").EnumerateArray().Single(c => string.Equals(c.GetProperty("key").GetString(), key, StringComparison.Ordinal));

    private static void AssertCheckStatus(JsonElement report, string key, string expected) =>
        Assert.Equal(expected, FindCheck(report, key).GetProperty("status").GetString());

    [Fact]
    public async Task Confirmed_own_or_leftover_seed_batch_passes_inspection_batch_provenance()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var plantId = await CreatePlantAsync(nursery.Owner, "Scabiosa", "Blue Note", "Scabiosa columbaria", false);

        var startedFree = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-3),
            plantId,
            quantity = 20,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var freeBatchId = startedFree.GetProperty("batchId").GetGuid();

        var startedUnanswered = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            plantId,
            quantity = 15,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var unansweredBatchId = startedUnanswered.GetProperty("batchId").GetGuid();

        var initialReport = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        AssertCheckStatus(initialReport, "batch-provenance", "Fail");
        Assert.Equal(2, FindCheck(initialReport, "batch-provenance").GetProperty("count").GetInt32());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/batches/{freeBatchId}/costs", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            kind = "Material",
            answer = "Free",
        }));

        var middleReport = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        AssertCheckStatus(middleReport, "batch-provenance", "Fail");
        Assert.Equal(1, FindCheck(middleReport, "batch-provenance").GetProperty("count").GetInt32());

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Owner, $"/api/batches/{unansweredBatchId}/costs", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            kind = "Material",
            answer = "NotKnown",
        }));

        var finalReport = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        AssertCheckStatus(finalReport, "batch-provenance", "Pass");
        Assert.Equal(0, FindCheck(finalReport, "batch-provenance").GetProperty("count").GetInt32());
    }

    [Fact]
    public async Task Unmatched_unsown_shelf_seeds_do_not_warn_on_inspection_readiness()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var supplierId = await AddIdAsync(nursery.Owner, "/api/suppliers", new { name = "Chiltern Seeds", supplies = "Seeds" });

        await AddIdAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "Cosmos Purity 100 seeds",
            supplierId,
            unit = "Packets",
            initialAmount = 1,
            originCountry = "GB",
        });

        var withUnsownOnly = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        AssertCheckStatus(withUnsownOnly, "received-passports", "Pass");
        Assert.Equal(0, FindCheck(withUnsownOnly, "received-passports").GetProperty("count").GetInt32());

        var broadBeanId = await CreatePlantAsync(nursery.Owner, "Broad bean", "Aquadulce", "Vicia faba", false);
        await AddIdAsync(nursery.Owner, "/api/seed-stock", new
        {
            plantId = broadBeanId,
            description = "Broad bean Aquadulce",
            supplierId,
            unit = "Packets",
            initialAmount = 1,
            originCountry = "GB",
        });

        var withMatchedReview = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        AssertCheckStatus(withMatchedReview, "received-passports", "Warn");
        Assert.Equal(1, FindCheck(withMatchedReview, "received-passports").GetProperty("count").GetInt32());

        await AddIdAsync(nursery.Owner, "/api/seed-stock", new
        {
            description = "1849E Tomato Cherry (PP A:Solanum lycopersicum)",
            supplierId,
            unit = "Packets",
            initialAmount = 1,
            originCountry = "GB",
        });

        var withRegulated = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/inspection-readiness"), Cancellation);
        AssertCheckStatus(withRegulated, "received-passports", "Fail");
        Assert.Equal(2, FindCheck(withRegulated, "received-passports").GetProperty("count").GetInt32());
    }

    private static object SmtpPayload(string host, int port, string security, string? password, bool clearPassword, string? username = "mailer@example.test") => new
    {
        smtpHost = host,
        smtpPort = port,
        smtpSecurity = security,
        smtpUsername = username,
        smtpPassword = password,
        clearPassword,
        fromAddress = "nursery@example.test",
        fromName = "Croft View Nursery",
        digestEnabled = false,
        digestFrequency = "Weekly",
    };

    [Fact]
    public async Task Changing_smtp_server_username_or_dropping_encryption_requires_reentering_or_clearing_saved_password()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        using (var initial = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/email"), SmtpPayload("smtp.example.test", 587, "StartTls", "synthetic-smtp-password", false), Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, initial.StatusCode);
        }

        // Changing host without re-entering or clearing the saved password is refused.
        using (var hostChanged = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/email"), SmtpPayload("smtp.other.test", 587, "StartTls", null, false), Cancellation))
        {
            Assert.Equal(HttpStatusCode.BadRequest, hostChanged.StatusCode);
        }

        // Changing username without re-entering or clearing the saved password is also refused.
        using (var userChanged = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/email"), SmtpPayload("smtp.example.test", 587, "StartTls", null, false, username: "other@example.test"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.BadRequest, userChanged.StatusCode);
        }

        // Downgrading security to None with a saved password is also refused unless cleared or re-entered.
        using (var unencrypted = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/email"), SmtpPayload("smtp.example.test", 25, "None", null, false), Cancellation))
        {
            Assert.Equal(HttpStatusCode.BadRequest, unencrypted.StatusCode);
        }

        // Changing only the port keeps the saved password without requiring re-entry.
        using (var portOnly = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/email"), SmtpPayload("smtp.example.test", 2525, "StartTls", null, false), Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, portOnly.StatusCode);
        }

        var afterPort = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/email"), Cancellation);
        Assert.Equal(2525, afterPort.GetProperty("smtpPort").GetInt32());
        Assert.True(afterPort.GetProperty("hasPassword").GetBoolean());

        // Explicitly clearing the saved password when changing host succeeds and clears the password.
        using (var cleared = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/email"), SmtpPayload("smtp.other.test", 25, "None", null, true), Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, cleared.StatusCode);
        }

        var settings = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/settings/email"), Cancellation);
        Assert.Equal("smtp.other.test", settings.GetProperty("smtpHost").GetString());
        Assert.False(settings.GetProperty("hasPassword").GetBoolean());
    }
}
