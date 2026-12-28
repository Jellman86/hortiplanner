using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>Short ways to record plants, consignments and plant health checks through the API.</summary>
internal static class PlantHealthRecords
{
    public static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    public static Task<JsonElement> GetAsync(HttpClient client, string path) =>
        client.GetFromJsonAsync<JsonElement>(Route(path), Cancellation);

    public static string? Text(this JsonElement element, string name) => element.GetProperty(name).GetString();

    public static async Task RegisterAsync(HttpClient owner)
    {
        using var saved = await owner.PutAsJsonAsync(Route("/api/settings/nursery"), new
        {
            name = "Example Nursery",
            address = "1 Nursery Lane",
            registrationNumber = "123456",
            passportAuthorisationStatus = "Yes",
            vatRegistered = false,
            paymentTermsDays = 30,
        }, Cancellation);
        saved.EnsureSuccessStatusCode();
    }

    public static async Task<(Guid Batch, Guid Tray)> StartAsync(
        TwoPersonNursery nursery, string name, DateTimeOffset at, int quantity = 40, string source = "SeedLot", Guid? parentBatchId = null)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = name, botanicalName = "Salvia officinalis", xylellaHost = false });
        var started = Json(await PostForTextAsync(nursery.Owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = at,
            plantId = plant,
            quantity,
            source,
            parentBatchId,
            originCountry = "GB",
            containerKind = "Tray",
        }));
        return (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
    }

    public static async Task<(Guid Id, Guid Package)> ConsignAsync(
        HttpClient owner, string sentTo, DateOnly sentOn, Guid batch, Guid tray, int quantity, Guid? invoiceLineId = null, string kind = "TradeSale")
    {
        var id = await AddAsync(owner, "/api/consignments", new
        {
            kind,
            sentTo,
            sentOn,
            packages = new[] { new { lines = new[] { new { containerId = tray, batchId = batch, quantity, invoiceLineId } } } },
        });
        var details = await GetAsync(owner, $"/api/consignments/{id}");
        return (id, details.GetProperty("packages")[0].GetProperty("id").GetGuid());
    }

    public static async Task IssueAsync(HttpClient owner, Guid consignment, Guid package) =>
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/consignments/{consignment}/packages/{package}/passport", new { examined = true }));

    public static async Task<Guid> SuspectAsync(HttpClient client, Guid tray, string findings = "Unusual leaf spots.")
    {
        var id = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(client, $"/api/containers/{tray}/plant-health", new { eventId = id, outcome = "Suspected", findings }));
        return id;
    }

    /// <summary>Checks the reply was refused with this code.</summary>
    public static async Task RefusedAsync(string problem, HttpResponseMessage reply)
    {
        using (reply)
        {
            Assert.Equal(HttpStatusCode.Conflict, reply.StatusCode);
            Assert.Equal(problem, Json(await reply.Content.ReadAsStringAsync(Cancellation)).Text("problem"));
        }
    }

    public static Task<HttpResponseMessage> PutAsync(HttpClient client, string path, object body) =>
        client.PutAsJsonAsync(Route(path), body, Cancellation);

    /// <summary>
    /// Holds a consignment as somebody else's change would, sends a request, then makes and saves the change.
    /// Returns the request's reply, so a test knows whether the request waited for the change.
    /// </summary>
    public static async Task<HttpResponseMessage> WhileAnotherChangeIsMadeAsync(
        TestApp app, Guid consignment, Func<Task<HttpResponseMessage>> send, FormattableString change)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        await using var transaction = await db.Database.BeginTransactionAsync(Cancellation);
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM consignments WHERE id = {consignment} FOR UPDATE", Cancellation);
        var sending = Task.Run(send, Cancellation);
        for (var i = 0; i < 200 && !sending.IsCompleted; i++)
        {
            var waiting = await db.Database.SqlQuery<int>($"SELECT count(*)::int AS \"Value\" FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'").SingleAsync(Cancellation);
            if (waiting > 0)
            {
                break;
            }

            await Task.Delay(50, Cancellation);
        }

        await db.Database.ExecuteSqlAsync(change, Cancellation);
        await transaction.CommitAsync(Cancellation);
        return await sending;
    }
}
