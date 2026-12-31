using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Settings;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class StaffPrivacyTests(PostgresFixture database)
{
    private const string StaffPassword = "cedar-watering-can-41";

    private static readonly byte[] SmallPng = Convert.FromBase64String(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0eQAAAAASUVORK5CYII=");

    private static readonly byte[] SmallWav =
    [
        (byte)'R', (byte)'I', (byte)'F', (byte)'F', 38, 0, 0, 0,
        (byte)'W', (byte)'A', (byte)'V', (byte)'E',
        (byte)'f', (byte)'m', (byte)'t', (byte)' ', 16, 0, 0, 0, 1, 0, 1, 0,
        0x40, 0x1f, 0, 0, 0x80, 0x3e, 0, 0, 2, 0, 16, 0,
        (byte)'d', (byte)'a', (byte)'t', (byte)'a', 2, 0, 0, 0, 0, 0,
    ];

    private static async Task<(Guid Id, string ApiToken)> ProvisionAllCredentialsAsync(
        TestApp app,
        HttpClient owner,
        TestAuthenticator staffKey)
    {
        var id = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Robin Shaw", password = StaffPassword, pin = "4821" }))
            .GetProperty("id")
            .GetGuid();

        using var phone = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/account/sign-in/password", new { userId = id, password = StaffPassword }));
        var passkeyOptions = await PostForTextAsync(phone, "/api/account/settings/passkey-options");
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/account/settings/passkey", new { credential = Json(staffKey.Register(passkeyOptions)) }));

        using (var picContent = new ByteArrayContent(SmallPng))
        {
            picContent.Headers.ContentType = new MediaTypeHeaderValue("image/png");
            using var picRes = await owner.PutAsync(Route($"/api/staff/{id}/picture"), picContent, Cancellation);
            Assert.Equal(HttpStatusCode.NoContent, picRes.StatusCode);
        }

        using (var tuneContent = new ByteArrayContent(SmallWav))
        {
            tuneContent.Headers.ContentType = new MediaTypeHeaderValue("audio/wav");
            using var tuneRes = await owner.PutAsync(Route($"/api/staff/{id}/tune"), tuneContent, Cancellation);
            Assert.Equal(HttpStatusCode.NoContent, tuneRes.StatusCode);
        }

        await using (var scope = app.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            db.UserLogins.Add(new IdentityUserLogin<Guid>
            {
                UserId = id,
                LoginProvider = "oidc:https://idp.example.test/",
                ProviderKey = "sub-robin",
                ProviderDisplayName = "Staff login",
            });
            await db.SaveChangesAsync(Cancellation);
        }

        using var promote = await owner.PutAsJsonAsync(Route($"/api/staff/{id}/owner"), new { isOwner = true }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, promote.StatusCode);

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(phone, "/api/account/sign-in/password", new { userId = id, password = StaffPassword }));
        var apiToken = Json(await PostForTextAsync(phone, "/api/settings/api-tokens", new { name = "Robin script", canWrite = false }))
            .GetProperty("token")
            .GetString()!;

        return (id, apiToken);
    }

    [Fact]
    public async Task Archiving_a_person_clears_their_sign_ins_picture_tune_and_tokens()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        using var staffKey = new TestAuthenticator();

        var (id, apiToken) = await ProvisionAllCredentialsAsync(app, owner, staffKey);

        using var bench = Client(app);
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/account/sign-in/password", new { userId = id, password = StaffPassword }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(bench, "/api/bench/stations", new { name = "Potting bench" }));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/archive"));

        await using (var scope = app.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            var archived = await db.Users.AsNoTracking().SingleAsync(u => u.Id == id, Cancellation);
            Assert.NotNull(archived.ArchivedAt);
            Assert.Null(archived.PasswordHash);
            Assert.Null(archived.PinHash);
            Assert.False(archived.NameOnlySignIn);
            Assert.False(await db.UserPasskeys.AnyAsync(p => p.UserId == id, Cancellation));
            Assert.False(await db.UserLogins.AnyAsync(l => l.UserId == id, Cancellation));
            Assert.False(await db.PersonPictures.AnyAsync(p => p.UserId == id, Cancellation));
            Assert.False(await db.SignInTunes.AnyAsync(t => t.UserId == id, Cancellation));
            Assert.All(
                await db.ApiTokens.Where(t => t.UserId == id).ToListAsync(Cancellation),
                token => Assert.NotNull(token.RevokedAt));
        }

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/restore"));

        using var returning = Client(app);
        Assert.Equal(HttpStatusCode.Unauthorized, await PostStatusAsync(returning, "/api/account/sign-in/password", new { userId = id, password = StaffPassword }));
        Assert.Equal(HttpStatusCode.Unauthorized, await SignInAsync(returning, staffKey));
        Assert.Equal(HttpStatusCode.Unauthorized, await PostStatusAsync(bench, "/api/bench/sign-in", new { userId = id, pin = "4821" }));

        using var tokenClient = Client(app);
        tokenClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiToken);
        Assert.Equal(HttpStatusCode.Unauthorized, await GetStatusAsync(tokenClient, "/api/plants"));

        const string newPassword = "hazel spade bench 82";
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{id}/password", new { password = newPassword }));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(returning, "/api/account/sign-in/password", new { userId = id, password = newPassword }));
    }

    [Fact]
    public async Task Erasing_a_leaver_removes_conversations_and_replaces_name_unless_passport_records_exist()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);

        var regularId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Chris Vale", password = StaffPassword }))
            .GetProperty("id")
            .GetGuid();
        var inspectorId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Pat Hollis", password = StaffPassword }))
            .GetProperty("id")
            .GetGuid();

        await SeedConversationsAndExaminationAsync(app, regularId, inspectorId);

        // Active staff cannot be erased until archived.
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(owner, $"/api/staff/{regularId}/erase"));

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{regularId}/archive"));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{inspectorId}/archive"));

        // Leaver with no passport records has conversations deleted and name replaced.
        var regularResult = Json(await PostForTextAsync(owner, $"/api/staff/{regularId}/erase"));
        Assert.False(regularResult.GetProperty("nameKeptForPassports").GetBoolean());
        Assert.Equal(1, regularResult.GetProperty("conversationsRemoved").GetInt32());

        // Leaver who recorded a plant health examination keeps their name for passport records, while conversations still go.
        var inspectorResult = Json(await PostForTextAsync(owner, $"/api/staff/{inspectorId}/erase"));
        Assert.True(inspectorResult.GetProperty("nameKeptForPassports").GetBoolean());
        Assert.Equal(1, inspectorResult.GetProperty("conversationsRemoved").GetInt32());

        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var regular = await db.Users.AsNoTracking().SingleAsync(u => u.Id == regularId, Cancellation);
        var inspector = await db.Users.AsNoTracking().SingleAsync(u => u.Id == inspectorId, Cancellation);
        Assert.DoesNotContain("Chris", regular.UserName!, StringComparison.OrdinalIgnoreCase);
        Assert.Equal("Pat Hollis", inspector.UserName);
        Assert.False(await db.AssistantConversations.AnyAsync(c => c.OwnerId == regularId || c.OwnerId == inspectorId, Cancellation));

        // GET /api/staff remembers removal for BOTH leavers (even when the name was kept for passport records).
        var listed = (await owner.GetFromJsonAsync<System.Text.Json.JsonElement>(Route("/api/staff"), Cancellation))
            .EnumerateArray()
            .ToList();
        var regularRow = listed.Single(m => m.GetProperty("id").GetGuid() == regularId);
        var inspectorRow = listed.Single(m => m.GetProperty("id").GetGuid() == inspectorId);
        Assert.True(regularRow.GetProperty("detailsRemoved").GetBoolean());
        Assert.True(regularRow.GetProperty("nameReplaced").GetBoolean());
        Assert.True(inspectorRow.GetProperty("detailsRemoved").GetBoolean());
        Assert.False(inspectorRow.GetProperty("nameReplaced").GetBoolean());

        // Leaver whose name was replaced cannot be restored; leaver whose name was kept CAN be welcomed back, clearing the mark.
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(owner, $"/api/staff/{regularId}/restore"));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{inspectorId}/restore"));

        var afterRestore = (await owner.GetFromJsonAsync<System.Text.Json.JsonElement>(Route("/api/staff"), Cancellation))
            .EnumerateArray()
            .Single(m => m.GetProperty("id").GetGuid() == inspectorId);
        Assert.False(afterRestore.GetProperty("archived").GetBoolean());
        Assert.False(afterRestore.GetProperty("detailsRemoved").GetBoolean());
    }

    [Theory]
    [InlineData("VoidedPassport")]
    [InlineData("ConsignmentCreated")]
    [InlineData("LatePassportNote")]
    [InlineData("ConsignmentNotSent")]
    [InlineData("HoldPlaced")]
    [InlineData("HoldReleased")]
    [InlineData("AphaReported")]
    [InlineData("TreatmentInspectorInstruction")]
    [InlineData("MoveInspectorInstruction")]
    [InlineData("BatchPhytosanitary")]
    [InlineData("SeedStockPhytosanitary")]
    public async Task Statutory_compliance_records_keep_the_leavers_name_in_both_list_and_removal(string recordKind)
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var ownerId = (await owner.GetFromJsonAsync<System.Text.Json.JsonElement>(Route("/api/account/me"), Cancellation))
            .GetProperty("id")
            .GetGuid();

        var staffId = Json(await PostForTextAsync(owner, "/api/staff", new { name = "Morgan Hale", password = StaffPassword }))
            .GetProperty("id")
            .GetGuid();

        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Lavender", botanicalName = "Lavandula angustifolia" }))
            .GetProperty("id")
            .GetGuid();

        Guid? seedStockId = null;
        if (string.Equals(recordKind, "SeedStockPhytosanitary", StringComparison.Ordinal))
        {
            seedStockId = Json(await PostForTextAsync(owner, "/api/seed-stock", new
            {
                plantId,
                description = "Imported lavender seed",
                unit = "Packets",
                initialAmount = 1,
                originCountry = "NL",
            }))
                .GetProperty("id")
                .GetGuid();
        }

        await SeedComplianceRecordAsync(app, plantId, ownerId, staffId, seedStockId, recordKind);

        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, $"/api/staff/{staffId}/archive"));

        // Staff list must report hasPassportRecords: true before removal.
        var before = (await owner.GetFromJsonAsync<System.Text.Json.JsonElement>(Route("/api/staff"), Cancellation))
            .EnumerateArray()
            .Single(m => m.GetProperty("id").GetGuid() == staffId);
        Assert.True(before.GetProperty("hasPassportRecords").GetBoolean(), $"Expected hasPassportRecords=true for {recordKind}");

        // Removal must keep the name, remember detailsRemoved, and allow welcoming back.
        var result = Json(await PostForTextAsync(owner, $"/api/staff/{staffId}/erase"));
        Assert.True(result.GetProperty("nameKeptForPassports").GetBoolean(), $"Expected nameKeptForPassports=true for {recordKind}");

        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var user = await db.Users.AsNoTracking().SingleAsync(u => u.Id == staffId, Cancellation);
        Assert.Equal("Morgan Hale", user.UserName);
    }

    private static async Task SeedComplianceRecordAsync(TestApp app, Guid plantId, Guid ownerId, Guid staffId, Guid? seedStockId, string recordKind)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var now = DateTimeOffset.UtcNow;
        var today = DateOnly.FromDateTime(now.UtcDateTime);

        if (string.Equals(recordKind, "SeedStockPhytosanitary", StringComparison.Ordinal))
        {
            await db.SeedStock
                .Where(stock => stock.Id == seedStockId!.Value)
                .ExecuteUpdateAsync(set => set
                    .SetProperty(s => s.PhytosanitaryCertificateNumber, "PHYTO-S1")
                    .SetProperty(s => s.PhytosanitaryCertificateDate, today)
                    .SetProperty(s => s.PhytosanitaryCertificateRecordedBy, staffId)
                    .SetProperty(s => s.PhytosanitaryCertificateRecordedAt, now), Cancellation);
            return;
        }

        var batch = new Batch
        {
            Id = Guid.CreateVersion7(),
            PlantId = plantId,
            TraceabilityCode = $"B-{Guid.NewGuid():N}"[..12],
            Source = BatchSource.SeedLot,
            OriginCountry = "GB",
            PhytosanitaryCertificateNumber = string.Equals(recordKind, "BatchPhytosanitary", StringComparison.Ordinal) ? "PHYTO-B1" : null,
            PhytosanitaryCertificateDate = string.Equals(recordKind, "BatchPhytosanitary", StringComparison.Ordinal) ? today : null,
            PhytosanitaryCertificateRecordedBy = string.Equals(recordKind, "BatchPhytosanitary", StringComparison.Ordinal) ? staffId : null,
            PhytosanitaryCertificateRecordedAt = string.Equals(recordKind, "BatchPhytosanitary", StringComparison.Ordinal) ? now : null,
        };
        var container = new Container { Id = Guid.CreateVersion7(), Kind = ContainerKind.Tray, LabelCode = $"C-{Guid.NewGuid():N}"[..10] };
        db.Batches.Add(batch);
        db.Containers.Add(container);

        AddComplianceSpecificRow(db, batch, container, ownerId, staffId, recordKind, now, today);
        await db.SaveChangesAsync(Cancellation);
    }

    private static void AddComplianceSpecificRow(
        HortiplannerDbContext db, Batch batch, Container container,
        Guid ownerId, Guid staffId, string recordKind, DateTimeOffset now, DateOnly today)
    {
        if (string.Equals(recordKind, "VoidedPassport", StringComparison.Ordinal))
        {
            var exam = new Event { Id = Guid.CreateVersion7(), Type = EventType.Examined, ContainerId = container.Id, OccurredAt = now, RecordedBy = ownerId, Payload = """{"plantHealth":"Clear"}""" };
            db.Events.Add(exam);
            db.IssuedPassports.Add(new IssuedPassport
            {
                Id = Guid.CreateVersion7(),
                BatchId = batch.Id,
                ContainerId = container.Id,
                ExaminationEventId = exam.Id,
                Quantity = 5,
                PartA = "Lavandula angustifolia",
                PartB = "GB-123456",
                PartC = batch.TraceabilityCode,
                PartD = "GB",
                OriginRule = "Grown in GB",
                IssuedTo = "Trade Buyer",
                IssuedOn = today,
                IssuedBy = ownerId,
                VoidedAt = now,
                VoidedBy = staffId,
                VoidReason = "Not used",
            });
            return;
        }

        if (string.Equals(recordKind, "ConsignmentCreated", StringComparison.Ordinal)
            || string.Equals(recordKind, "LatePassportNote", StringComparison.Ordinal)
            || string.Equals(recordKind, "ConsignmentNotSent", StringComparison.Ordinal))
        {
            db.Consignments.Add(ConsignmentFor(recordKind, ownerId, staffId, now, today));
            return;
        }

        var (eventType, payload) = recordKind switch
        {
            "HoldPlaced" => (EventType.Examined, """{"plantHealth":"Suspected","findings":"Leaf scorch","heldBatches":[]}"""),
            "HoldReleased" => (EventType.Examined, """{"plantHealth":"Released","releaseKind":"InspectorCleared","findings":"Cleared by APHA"}"""),
            "AphaReported" => (EventType.Examined, """{"plantHealth":"AphaReported","reportedBy":"Morgan Hale","reportedOn":"2026-12-27"}"""),
            "TreatmentInspectorInstruction" => (EventType.Treated, """{"product":"Fungicide A","dose":"2 ml/L","area":"1 bench","inspectorInstruction":{"who":"APHA Inspector","instructedOn":"2026-12-27","note":"Apply as directed"}}"""),
            "MoveInspectorInstruction" => (EventType.Moved, """{"inspectorInstruction":{"who":"APHA Inspector","instructedOn":"2026-12-27","note":"Move to isolation bench"}}"""),
            _ => default,
        };
        if (payload is not null)
        {
            db.Events.Add(new Event { Id = Guid.CreateVersion7(), Type = eventType, ContainerId = container.Id, OccurredAt = now, RecordedBy = staffId, Payload = payload });
        }
    }

    private static Consignment ConsignmentFor(string recordKind, Guid ownerId, Guid staffId, DateTimeOffset now, DateOnly today)
    {
        var isCreated = string.Equals(recordKind, "ConsignmentCreated", StringComparison.Ordinal);
        var isLate = string.Equals(recordKind, "LatePassportNote", StringComparison.Ordinal);
        var isNotSent = string.Equals(recordKind, "ConsignmentNotSent", StringComparison.Ordinal);
        return new Consignment
        {
            Id = Guid.CreateVersion7(),
            Number = isCreated ? 9000 : isLate ? 9001 : 9002,
            Kind = ConsignmentKind.TradeSale,
            SentTo = "Trade Buyer",
            SentOn = today,
            CreatedBy = isCreated ? staffId : ownerId,
            LatePassportActionDate = isLate ? today : null,
            LatePassportActionNote = isLate ? "Replacement posted" : null,
            LatePassportRecordedAt = isLate ? now : null,
            LatePassportRecordedBy = isLate ? staffId : null,
            NotSentAt = isNotSent ? now : null,
            NotSentBy = isNotSent ? staffId : null,
            NotSentReason = isNotSent ? "Cancelled" : null,
        };
    }

    private static async Task SeedConversationsAndExaminationAsync(TestApp app, Guid regularId, Guid inspectorId)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var now = DateTimeOffset.UtcNow;

        foreach (var ownerId in new[] { regularId, inspectorId })
        {
            var conversation = new AssistantConversation
            {
                OwnerId = ownerId,
                Title = "Private question",
                CreatedAt = now,
                UpdatedAt = now,
            };
            db.AssistantConversations.Add(conversation);
            db.AssistantMessages.Add(new AssistantMessage
            {
                ConversationId = conversation.Id,
                Role = "user",
                Text = "What should I pot on today?",
                CreatedAt = now,
            });
        }

        db.Events.Add(new Event
        {
            Id = Guid.CreateVersion7(),
            Type = EventType.Moved,
            OccurredAt = now,
            RecordedBy = regularId,
            Payload = "{}",
        });

        db.Events.Add(new Event
        {
            Id = Guid.CreateVersion7(),
            Type = EventType.Examined,
            OccurredAt = now,
            RecordedBy = inspectorId,
            Payload = """{"outcome":"Clear"}""",
        });
        await db.SaveChangesAsync(Cancellation);
    }

    [Fact]
    public async Task Unused_customers_can_be_deleted_and_leave_no_name_in_history_while_invoiced_customers_cannot()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await NameNurseryAsync(nursery.Owner);
        var unusedId = Json(await PostForTextAsync(nursery.Owner, "/api/customers", new { name = "Briar End Florist", address = "4 Oak Way", email = "briar@example.invalid", phone = "01234567890" }))
            .GetProperty("id")
            .GetGuid();
        var usedId = Json(await PostForTextAsync(nursery.Owner, "/api/customers", new { name = "Hilltop Garden Centre", address = "1 High Street" }))
            .GetProperty("id")
            .GetGuid();

        using (var nurseryRes = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/nursery"), new { name = "Example Nursery", address = "1 Nursery Lane", paymentTermsDays = 30 }, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, nurseryRes.StatusCode);
        }

        Assert.Equal(
            HttpStatusCode.Created,
            await PostStatusAsync(nursery.Owner, "/api/invoices", new { customerId = usedId, lines = new[] { new { description = "Lavender 9cm", quantity = 2, unitPrice = 3.50m, vatBand = "Standard" } } }));

        using var deleteUnused = await nursery.Owner.DeleteAsync(Route($"/api/customers/{unusedId}"), Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, deleteUnused.StatusCode);

        using var deleteUsed = await nursery.Owner.DeleteAsync(Route($"/api/customers/{usedId}"), Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, deleteUsed.StatusCode);

        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        Assert.False(await db.Customers.AnyAsync(c => c.Id == unusedId, Cancellation));
        Assert.True(await db.Customers.AnyAsync(c => c.Id == usedId, Cancellation));
        var auditText = string.Join('\n', await db.CatalogueChanges.AsNoTracking().Where(c => c.Entity == nameof(Customer)).Select(c => c.Changes).ToListAsync(Cancellation));
        Assert.DoesNotContain("Briar End Florist", auditText, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Daily_retention_worker_removes_expired_conversations_and_old_email_deliveries()
    {
        var clock = new TestClock();
        await using var app = await CreateAppAsync(database, clock: clock);
        using var owner = Client(app);
        using var ownerKey = new TestAuthenticator();
        await SetUpOwnerAsync(owner, ownerKey);
        var ownerId = (await owner.GetFromJsonAsync<System.Text.Json.JsonElement>(Route("/api/account/me"), Cancellation))
            .GetProperty("id")
            .GetGuid();

        var now = clock.GetUtcNow();
        await using (var scope = app.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            var oldConv = new AssistantConversation { OwnerId = ownerId, Title = "Old question", CreatedAt = now.AddDays(-400), UpdatedAt = now.AddDays(-370) };
            var recentConv = new AssistantConversation { OwnerId = ownerId, Title = "Recent question", CreatedAt = now.AddDays(-10), UpdatedAt = now.AddDays(-5) };
            db.AssistantConversations.AddRange(oldConv, recentConv);
            db.AssistantMessages.Add(new AssistantMessage { ConversationId = oldConv.Id, Role = "user", Text = "Old text", CreatedAt = now.AddDays(-370) });
            db.EmailDeliveries.AddRange(
                new EmailDelivery { Kind = "Test", Recipients = "old@example.invalid", Subject = "Old test", Status = "Sent", SentAt = now.AddDays(-95) },
                new EmailDelivery { Kind = "Test", Recipients = "recent@example.invalid", Subject = "Recent test", Status = "Sent", SentAt = now.AddDays(-10) });
            await db.SaveChangesAsync(Cancellation);
        }

        var worker = app.Services.GetRequiredService<DataRetentionWorker>();
        var result = await worker.RunOnceAsync(Cancellation);
        Assert.Equal(1, result.ConversationsDeleted);
        Assert.Equal(1, result.EmailDeliveriesDeleted);

        await using (var scope = app.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
            Assert.Equal(["Recent question"], await db.AssistantConversations.Select(c => c.Title).ToListAsync(Cancellation));
            Assert.Equal(["Recent test"], await db.EmailDeliveries.Select(d => d.Subject).ToListAsync(Cancellation));
        }
    }
}
