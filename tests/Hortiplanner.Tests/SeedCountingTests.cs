using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Work;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class SeedCountingTests(PostgresFixture database)
{
    private static readonly DateTimeOffset Sown = DateTimeOffset.UtcNow.AddDays(-10);

    private static async Task<Guid> AddAsync(HttpClient client, string path, object body) =>
        Json(await PostForTextAsync(client, path, body)).GetProperty("id").GetGuid();

    private static async Task<(Guid Plant, Guid Batch, Guid Tray, string Label)> SowAsync(TwoPersonNursery nursery, string sownAs = "About", decimal? amount = 200, DateTimeOffset? at = null)
    {
        var plant = await AddAsync(nursery.Owner, "/api/plants", new { commonName = $"Primula {Guid.NewGuid():N}", xylellaHost = false, protectedVariety = false });
        var started = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = at ?? Sown, plantId = plant, quantity = 0, source = "SeedLot", originCountry = "GB", containerKind = "Tray", sownAs, sownAmount = amount }));
        return (plant, started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid(), started.GetProperty("labelCode").GetString()!);
    }

    private static async Task<JsonElement> LineAsync(HttpClient client, string label) =>
        (await client.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{label}"), Cancellation)).GetProperty("contents")[0];

    private static async Task<int> ContentsAsync(HttpClient client, string label) =>
        (await client.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{label}"), Cancellation)).GetProperty("contents").GetArrayLength();

    private static Task<HttpStatusCode> CountAsync(HttpClient client, Guid tray, Guid batch, int counted, DateTimeOffset? at = null) =>
        PostStatusAsync(client, $"/api/containers/{tray}/count", new { eventId = Guid.NewGuid(), occurredAt = at ?? DateTimeOffset.UtcNow, batchId = batch, counted });

    private static async Task<JsonElement> PlantFiguresAsync(HttpClient owner, Guid plant) =>
        (await owner.GetFromJsonAsync<JsonElement>(Route("/api/figures"), Cancellation)).GetProperty("plants").EnumerateArray().Single(row => row.GetProperty("plantId").GetGuid() == plant);

    [Fact]
    public void An_existing_germination_request_keeps_its_serialized_shape_for_retries()
    {
        Guid? absentId = null;
        int? absentCount = null;
        var previous = new { EventId = Guid.NewGuid(), OccurredAt = Sown, CountEventId = absentId, BatchId = absentId, Counted = absentCount, Rough = false };
        var current = new WorkEndpoints.GerminatedRequest(previous.EventId, previous.OccurredAt);

        Assert.Equal(JsonSerializer.Serialize(previous), JsonSerializer.Serialize(current));
    }

    [Fact]
    public async Task Production_can_record_germination_without_counting_and_retry_it_after_the_stage_changes()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, _, tray, label) = await SowAsync(nursery);
        var request = new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, onlyIfSown = true };
        var path = $"/api/containers/{tray}/germinated";

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, path, request));
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Staff, path, request));

        var production = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/production"), Cancellation);
        var row = Assert.Single(production.EnumerateArray());
        Assert.Equal("Germinated", row.GetProperty("stage").GetString());
        Assert.True(row.GetProperty("notCounted").GetBoolean());
        Assert.Equal(200, row.GetProperty("sown").GetProperty("sownAmount").GetDecimal());
        Assert.Equal(0, (await LineAsync(nursery.Staff, label)).GetProperty("quantity").GetInt32());

        using var duplicate = await nursery.Staff.PostAsJsonAsync(Route(path), request with { eventId = Guid.NewGuid() }, Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
        Assert.Equal("NoLongerSown", (await duplicate.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Seed_sown_without_a_count_is_there_but_not_counted_until_someone_counts_it()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, batch, tray, label) = await SowAsync(nursery);

        var line = await LineAsync(nursery.Staff, label);
        Assert.True(line.GetProperty("notCounted").GetBoolean());
        Assert.Equal(0, line.GetProperty("quantity").GetInt32());

        // What went in is shown instead: about 200 seeds.
        Assert.Equal("About", line.GetProperty("sown").GetProperty("sownAs").GetString());
        Assert.Equal(200, line.GetProperty("sown").GetProperty("sownAmount").GetDecimal());

        var active = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/containers/active"), Cancellation);
        var activeLine = active.EnumerateArray().Single(container => container.GetProperty("id").GetGuid() == tray).GetProperty("contents")[0];
        Assert.Equal("About", activeLine.GetProperty("sown").GetProperty("sownAs").GetString());
        var production = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/production"), Cancellation);
        var row = production.EnumerateArray().Single(row => row.GetProperty("containerId").GetGuid() == tray);
        Assert.True(row.GetProperty("notCounted").GetBoolean());
        Assert.Equal(200, row.GetProperty("sown").GetProperty("sownAmount").GetDecimal());

        // Germinated, then roughly how many are up.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/germinated", new { eventId = Guid.NewGuid(), occurredAt = Sown.AddDays(5) }));
        Assert.Equal(HttpStatusCode.Created, await CountAsync(nursery.Staff, tray, batch, 150, Sown.AddDays(5).AddMinutes(1)));

        line = await LineAsync(nursery.Staff, label);
        Assert.False(line.GetProperty("notCounted").GetBoolean());
        Assert.Equal(150, line.GetProperty("quantity").GetInt32());
        Assert.Equal(JsonValueKind.Null, line.GetProperty("sown").ValueKind);

        // The first count is where it starts, and germination is about 150 of about 200.
        var figures = await PlantFiguresAsync(nursery.Owner, plant);
        Assert.Equal(150, figures.GetProperty("started").GetInt32());
        Assert.Equal(0, figures.GetProperty("adjusted").GetInt32());
        Assert.Equal(0.75, figures.GetProperty("germinationRate").GetDouble(), 3);
        Assert.True(figures.GetProperty("germinationApproximate").GetBoolean());
    }

    [Fact]
    public async Task Seed_waiting_to_come_up_is_not_called_uncounted_but_seedlings_up_for_weeks_are()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        async Task<bool> RemindedAsync() =>
            (await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation)).EnumerateArray().Any(alert => string.Equals(alert.GetProperty("kind").GetString(), "NotCountedLong", StringComparison.Ordinal));

        // Sown a month ago and not up yet: there's nothing to count.
        var (_, _, tray, _) = await SowAsync(nursery, at: DateTimeOffset.UtcNow.AddDays(-30));
        Assert.False(await RemindedAsync());

        // Up for over three weeks with nobody counting them: now it's worth a count.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/germinated", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-22) }));
        Assert.True(await RemindedAsync());
    }

    [Fact]
    public async Task Pricking_out_of_an_uncounted_tray_counts_whats_taken_and_whats_left()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, batch, tray, label) = await SowAsync(nursery, "Grams", 0.5m);

        object Body(int? left) => new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, type = "PrickedOut", batchId = batch, quantity = 60, containerKind = "Tray", leftInTray = left, countEventId = Guid.NewGuid() };

        using var unanswered = await PostAsync(nursery.Staff, $"/api/containers/{tray}/transfer", Body(null));
        Assert.Equal(HttpStatusCode.Conflict, unanswered.StatusCode);

        var moved = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/transfer", Body(20)));
        var newLabel = moved.GetProperty("labelCode").GetString()!;
        Assert.Equal(20, (await LineAsync(nursery.Staff, label)).GetProperty("quantity").GetInt32());
        Assert.Equal(60, (await LineAsync(nursery.Staff, newLabel)).GetProperty("quantity").GetInt32());

        // Undoing the move leaves the count: everything is back in the tray, counted.
        using var undo = await PostAsync(nursery.Staff, $"/api/events/{moved.GetProperty("eventId").GetGuid()}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow });
        Assert.Equal(HttpStatusCode.Created, undo.StatusCode);
        var line = await LineAsync(nursery.Staff, label);
        Assert.Equal((80, false), (line.GetProperty("quantity").GetInt32(), line.GetProperty("notCounted").GetBoolean()));
    }

    [Fact]
    public async Task Losses_before_any_count_are_all_of_them_or_some_and_all_ends_the_tray()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, batch, tray, label) = await SowAsync(nursery);

        object Loss(bool? all) => new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, quantity = 0, reason = "FailedToGerminate", all };

        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/losses", Loss(null)));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/losses", Loss(false)));
        Assert.True((await LineAsync(nursery.Staff, label)).GetProperty("notCounted").GetBoolean());

        var all = Json(await PostForTextAsync(nursery.Staff, $"/api/containers/{tray}/losses", Loss(true)));
        Assert.Equal(0, await ContentsAsync(nursery.Staff, label));

        // None came up: a real nought for germination.
        Assert.Equal(0, (await PlantFiguresAsync(nursery.Owner, plant)).GetProperty("germinationRate").GetDouble());

        using var undo = await PostAsync(nursery.Staff, $"/api/events/{all.GetProperty("eventId").GetGuid()}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow });
        Assert.Equal(HttpStatusCode.Created, undo.StatusCode);
        Assert.True((await LineAsync(nursery.Staff, label)).GetProperty("notCounted").GetBoolean());
    }

    [Fact]
    public async Task Seed_sown_by_weight_gives_no_germination_rate_and_a_sowing_has_no_number_to_correct()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, batch, tray, _) = await SowAsync(nursery, "Grams", 0.5m);
        await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/germinated", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddMinutes(-2) });
        Assert.Equal(HttpStatusCode.Created, await CountAsync(nursery.Staff, tray, batch, 300));

        var figures = await PlantFiguresAsync(nursery.Owner, plant);
        Assert.Equal(300, figures.GetProperty("started").GetInt32());
        Assert.Equal(JsonValueKind.Null, figures.GetProperty("germinationRate").ValueKind);

        var history = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{tray}/history"), Cancellation);
        var sowing = history.EnumerateArray().Single(entry => string.Equals(entry.GetProperty("type").GetString(), "Sown", StringComparison.Ordinal));
        using var refused = await PostAsync(nursery.Staff, $"/api/events/{sowing.GetProperty("eventId").GetGuid()}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, quantity = 40 });
        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
    }

    [Fact]
    public async Task Edit_batch_corrects_how_seed_was_sown_but_never_makes_up_a_number()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, batch, _, _) = await SowAsync(nursery);

        object Edit(string sownAs, decimal? amount, int? quantity = null) =>
            new { plantId = plant, source = "SeedLot", originCountry = "GB", sownAs, sownAmount = amount, quantity };

        using var counted = await nursery.Staff.PutAsJsonAsync(Route($"/api/batches/{batch}"), Edit("Counted", null), Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, counted.StatusCode);
        using var number = await nursery.Staff.PutAsJsonAsync(Route($"/api/batches/{batch}"), Edit("About", 200, quantity: 50), Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, number.StatusCode);

        using var grams = await nursery.Staff.PutAsJsonAsync(Route($"/api/batches/{batch}"), Edit("Grams", 1.5m), Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, grams.StatusCode);

        var details = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}"), Cancellation);
        Assert.Equal(("Grams", 1.5m), (details.GetProperty("sownAs").GetString(), details.GetProperty("sownAmount").GetDecimal()));
        var change = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/trace"), Cancellation)).GetProperty("corrections").EnumerateArray());
        Assert.Equal(("Sown", "About 200 seeds", "1.5 g"), (change.GetProperty("field").GetString(), change.GetProperty("before").GetString(), change.GetProperty("after").GetString()));
    }

    [Fact]
    public async Task Germinated_with_no_count_gives_no_rate_and_undoing_the_first_count_makes_it_uncounted_again()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, batch, tray, label) = await SowAsync(nursery);
        await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/germinated", new { eventId = Guid.NewGuid(), occurredAt = Sown.AddDays(4) });

        Assert.Equal(JsonValueKind.Null, (await PlantFiguresAsync(nursery.Owner, plant)).GetProperty("germinationRate").ValueKind);

        var countId = Guid.NewGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/count", new { eventId = countId, occurredAt = Sown.AddDays(5), batchId = batch, counted = 120 }));
        Assert.False((await LineAsync(nursery.Staff, label)).GetProperty("notCounted").GetBoolean());

        using var undo = await PostAsync(nursery.Staff, $"/api/events/{countId}/correct", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow });
        Assert.Equal(HttpStatusCode.Created, undo.StatusCode);
        Assert.True((await LineAsync(nursery.Staff, label)).GetProperty("notCounted").GetBoolean());
    }

    [Fact]
    public async Task A_resent_prick_out_is_recognised_and_late_losses_follow_the_count()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, batch, tray, label) = await SowAsync(nursery);
        var body = new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, type = "PrickedOut", batchId = batch, quantity = 30, containerKind = "Tray", leftInTray = 12, countEventId = Guid.NewGuid() };

        using var first = await PostAsync(nursery.Staff, $"/api/containers/{tray}/transfer", body);
        using var again = await PostAsync(nursery.Staff, $"/api/containers/{tray}/transfer", body);
        Assert.Equal((HttpStatusCode.Created, HttpStatusCode.OK), (first.StatusCode, again.StatusCode));
        Assert.Equal(12, (await LineAsync(nursery.Staff, label)).GetProperty("quantity").GetInt32());

        // "Some" queued before the count arrived can't be a number now; "all" takes what's there.
        using var some = await PostAsync(nursery.Staff, $"/api/containers/{tray}/losses", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, quantity = 0, reason = "Pest", all = false });
        Assert.Equal("NowCounted", Json(await some.Content.ReadAsStringAsync(Cancellation)).GetProperty("problem").GetString());
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/losses", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, quantity = 0, reason = "Pest", all = true }));
        Assert.Equal(0, await ContentsAsync(nursery.Staff, label));
    }

    [Fact]
    public async Task Seed_sown_by_weight_is_offered_a_guess_from_earlier_counts()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, first, firstTray, _) = await SowAsync(nursery, "Grams", 2m);
        var second = Json(await PostForTextAsync(nursery.Staff, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = Sown, plantId = plant, quantity = 0, source = "SeedLot", originCountry = "GB", containerKind = "Tray", sownAs = "Grams", sownAmount = 0.5m })).GetProperty("batchId").GetGuid();

        var nothingYet = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{second}/seedling-guess"), Cancellation);
        Assert.Equal(JsonValueKind.Null, nothingYet.GetProperty("perGram").ValueKind);

        Assert.Equal(HttpStatusCode.Created, await CountAsync(nursery.Staff, firstTray, first, 300, Sown.AddDays(7)));
        // A later count doesn't change what the weight gave when it came up.
        Assert.Equal(HttpStatusCode.Created, await CountAsync(nursery.Staff, firstTray, first, 250, Sown.AddDays(9)));

        var guess = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{second}/seedling-guess"), Cancellation);
        Assert.Equal(150m, guess.GetProperty("perGram").GetDecimal());
        Assert.Equal(75, guess.GetProperty("forThisBatch").GetInt32());
        Assert.Equal(1, guess.GetProperty("from").GetInt32());
    }

    [Fact]
    public async Task A_rough_guess_at_germination_is_counted_properly_when_pricked_out()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, batch, tray, label) = await SowAsync(nursery);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/count", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddHours(-1), batchId = batch, counted = 200, rough = true }));

        var guessed = await LineAsync(nursery.Staff, label);
        Assert.Equal(200, guessed.GetProperty("quantity").GetInt32());
        Assert.True(guessed.GetProperty("rough").GetBoolean());

        // There were really 150 taken and 30 left: that count replaces the guess, just before the pricking out.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/transfer", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, type = "PrickedOut", batchId = batch, quantity = 150, containerKind = "Tray", leftInTray = 30, countEventId = Guid.NewGuid() }));

        var left = await LineAsync(nursery.Staff, label);
        Assert.Equal(30, left.GetProperty("quantity").GetInt32());
        Assert.False(left.GetProperty("rough").GetBoolean());
    }

    [Fact]
    public async Task A_tray_lost_altogether_stays_lost_when_an_earlier_count_arrives_late()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, batch, tray, label) = await SowAsync(nursery);
        var lostAt = DateTimeOffset.UtcNow.AddMinutes(-10);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/losses", new { eventId = Guid.NewGuid(), occurredAt = lostAt, batchId = batch, quantity = 0, reason = "Pest", all = true }));

        // Counted on a phone with no signal before they were lost, and sent once it was back.
        Assert.Equal(HttpStatusCode.Created, await CountAsync(nursery.Staff, tray, batch, 30, lostAt.AddMinutes(-5)));
        Assert.Equal(0, await ContentsAsync(nursery.Staff, label));

        // A count after the loss still stands: the plants found there are real.
        Assert.Equal(HttpStatusCode.Created, await CountAsync(nursery.Staff, tray, batch, 4));
        Assert.Equal(4, (await nursery.Staff.GetFromJsonAsync<JsonElement>(Route($"/api/containers/by-label/{label}"), Cancellation)).GetProperty("contents")[0].GetProperty("quantity").GetInt32());
    }

    [Fact]
    public async Task A_tray_lost_before_anyone_counted_it_shows_in_losses_by_reason()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, batch, tray, _) = await SowAsync(nursery);
        // Some lost first, which isn't a tray lost; then the rest.
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/losses", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddMinutes(-5), batchId = batch, quantity = 0, reason = "Pest", all = false }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/losses", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId = batch, quantity = 0, reason = "Pest", all = true }));

        var reason = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/figures"), Cancellation)).GetProperty("losses").EnumerateArray());
        Assert.Equal("Pest", reason.GetProperty("reason").GetString());
        Assert.Equal(0, reason.GetProperty("quantity").GetInt32());
        Assert.Equal(1, reason.GetProperty("uncountedTrays").GetInt32());
    }

    [Theory]
    [InlineData("About", "0")]
    [InlineData("About", "12.5")]
    [InlineData("Grams", "-1")]
    public async Task Edit_batch_refuses_a_sowing_that_makes_no_sense(string sownAs, string amount)
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, batch, _, _) = await SowAsync(nursery);

        using var response = await nursery.Staff.PutAsJsonAsync(Route($"/api/batches/{batch}"), new { plantId = plant, source = "SeedLot", originCountry = "GB", sownAs, sownAmount = decimal.Parse(amount, System.Globalization.CultureInfo.InvariantCulture) }, Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Partial_prick_out_can_leave_uncounted_source_tray_uncounted_and_keep_sowing_history()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (_, batch, tray, label) = await SowAsync(nursery, "About", 232m);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/germinated", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow }));

        using var transfer = await nursery.Staff.PostAsJsonAsync(
            Route($"/api/containers/{tray}/transfer"),
            new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, type = "PrickedOut", batchId = batch, quantity = 24, containerKind = "PotGroup", keepUncounted = true },
            Cancellation);
        Assert.Equal(HttpStatusCode.Created, transfer.StatusCode);
        var targetLabel = (await transfer.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("labelCode").GetString()!;

        await AssertUncountedSourceAndTargetAsync(nursery.Staff, label, targetLabel, 24, 232);
        await AssertSowingAndPrickoutRecordsAsync(nursery, batch, tray, label);
        await AssertCountingSettlesAndBlocksKeepUncountedAsync(nursery.Staff, batch, tray, label);
    }

    private static async Task AssertUncountedSourceAndTargetAsync(HttpClient client, string sourceLabel, string targetLabel, int moved, decimal sownAmount)
    {
        var sourceLine = await LineAsync(client, sourceLabel);
        Assert.True(sourceLine.GetProperty("notCounted").GetBoolean());
        Assert.Equal(0, sourceLine.GetProperty("quantity").GetInt32());
        Assert.Equal("About", sourceLine.GetProperty("sown").GetProperty("sownAs").GetString());
        Assert.Equal(sownAmount, sourceLine.GetProperty("sown").GetProperty("sownAmount").GetDecimal());
        Assert.Equal(sownAmount, sourceLine.GetProperty("sownOriginally").GetProperty("sownAmount").GetDecimal());

        var targetLine = await LineAsync(client, targetLabel);
        Assert.False(targetLine.GetProperty("notCounted").GetBoolean());
        Assert.Equal(moved, targetLine.GetProperty("quantity").GetInt32());
        Assert.Equal(JsonValueKind.Null, targetLine.GetProperty("sown").ValueKind);
        Assert.Equal("About", targetLine.GetProperty("sownOriginally").GetProperty("sownAs").GetString());
        Assert.Equal(sownAmount, targetLine.GetProperty("sownOriginally").GetProperty("sownAmount").GetDecimal());
    }

    private static async Task AssertSowingAndPrickoutRecordsAsync(TwoPersonNursery nursery, Guid batch, Guid tray, string sourceLabel)
    {
        var history = await nursery.Staff.GetFromJsonAsync<JsonElement[]>(Route($"/api/containers/{tray}/history"), Cancellation);
        Assert.NotNull(history);
        var sownEntry = Assert.Single(history, e => string.Equals(e.GetProperty("type").GetString(), "Sown", StringComparison.Ordinal));
        Assert.Equal("About", sownEntry.GetProperty("sown").GetProperty("sownAs").GetString());
        Assert.Equal(232, sownEntry.GetProperty("sown").GetProperty("sownAmount").GetDecimal());
        var prickEntry = Assert.Single(history, e => string.Equals(e.GetProperty("type").GetString(), "PrickedOut", StringComparison.Ordinal));
        Assert.True(prickEntry.GetProperty("details").GetProperty("uncountedSource").GetBoolean());
        Assert.Equal(24, prickEntry.GetProperty("details").GetProperty("moved").GetInt32());

        var trace = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batch}/trace"), Cancellation);
        var traceStep = Assert.Single(trace.GetProperty("steps").EnumerateArray(), s => string.Equals(s.GetProperty("type").GetString(), "PrickedOut", StringComparison.Ordinal));
        Assert.Equal(sourceLabel, traceStep.GetProperty("fromLabelCode").GetString());

        var lifecycle = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batch}"), Cancellation);
        Assert.Equal(24, lifecycle.GetProperty("summary").GetProperty("growingNow").GetInt32());
        Assert.True(lifecycle.GetProperty("summary").GetProperty("notCounted").GetBoolean());
        var sownTimeline = Assert.Single(lifecycle.GetProperty("timeline").EnumerateArray(), i => string.Equals(i.GetProperty("eventType").GetString(), "Sown", StringComparison.Ordinal));
        Assert.Equal("About 232 seeds", sownTimeline.GetProperty("delta").GetString());
    }

    private static async Task AssertCountingSettlesAndBlocksKeepUncountedAsync(HttpClient client, Guid batch, Guid tray, string label)
    {
        Assert.Equal(HttpStatusCode.Created, await CountAsync(client, tray, batch, 15));
        var settledLine = await LineAsync(client, label);
        Assert.False(settledLine.GetProperty("notCounted").GetBoolean());
        Assert.Equal(15, settledLine.GetProperty("quantity").GetInt32());
        Assert.Equal(JsonValueKind.Null, settledLine.GetProperty("sown").ValueKind);
        Assert.Equal(232, settledLine.GetProperty("sownOriginally").GetProperty("sownAmount").GetDecimal());

        using var conflict = await client.PostAsJsonAsync(
            Route($"/api/containers/{tray}/transfer"),
            new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, type = "PrickedOut", batchId = batch, quantity = 5, containerKind = "PotGroup", keepUncounted = true },
            Cancellation);
        Assert.Equal(HttpStatusCode.Conflict, conflict.StatusCode);
        var refused = await conflict.Content.ReadFromJsonAsync<JsonElement>(Cancellation);
        Assert.Equal("NowCounted", refused.GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Partial_prick_out_from_rough_tray_can_leave_rest_uncounted_or_rough()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);

        var (_, batchA, trayA, labelA) = await SowAsync(nursery, "About", 120m);
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{trayA}/germinated", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, countEventId = Guid.NewGuid(), batchId = batchA, counted = 50, rough = true }));

        using var transferA = await nursery.Staff.PostAsJsonAsync(
            Route($"/api/containers/{trayA}/transfer"),
            new
            {
                eventId = Guid.NewGuid(),
                occurredAt = DateTimeOffset.UtcNow,
                type = "PrickedOut",
                batchId = batchA,
                quantity = 20,
                containerKind = "PotGroup",
                keepUncounted = true,
                countEventId = Guid.NewGuid(),
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.Created, transferA.StatusCode);
        var targetALabel = (await transferA.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("labelCode").GetString()!;

        var leftA = await LineAsync(nursery.Staff, labelA);
        Assert.True(leftA.GetProperty("notCounted").GetBoolean());
        Assert.Equal(0, leftA.GetProperty("quantity").GetInt32());
        var movedA = await LineAsync(nursery.Staff, targetALabel);
        Assert.Equal(20, movedA.GetProperty("quantity").GetInt32());
        Assert.False(movedA.GetProperty("rough").GetBoolean());

        var (_, batchB, trayB, labelB) = await SowAsync(nursery, "About", 120m);
        using var transferB = await nursery.Staff.PostAsJsonAsync(
            Route($"/api/containers/{trayB}/transfer"),
            new
            {
                eventId = Guid.NewGuid(),
                occurredAt = DateTimeOffset.UtcNow,
                type = "PrickedOut",
                batchId = batchB,
                quantity = 20,
                containerKind = "Tray",
                leftInTray = 30,
                leftRough = true,
                countEventId = Guid.NewGuid(),
            },
            Cancellation);
        Assert.Equal(HttpStatusCode.Created, transferB.StatusCode);
        var targetBLabel = (await transferB.Content.ReadFromJsonAsync<JsonElement>(Cancellation)).GetProperty("labelCode").GetString()!;

        var leftB = await LineAsync(nursery.Staff, labelB);
        Assert.False(leftB.GetProperty("notCounted").GetBoolean());
        Assert.Equal(30, leftB.GetProperty("quantity").GetInt32());
        Assert.True(leftB.GetProperty("rough").GetBoolean());
        var movedB = await LineAsync(nursery.Staff, targetBLabel);
        Assert.Equal(20, movedB.GetProperty("quantity").GetInt32());
        Assert.False(movedB.GetProperty("rough").GetBoolean());
    }

    [Fact]
    public async Task Post_hoc_sowing_edit_updates_container_history_and_lifecycle_timeline()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        var (plant, batch, tray, label) = await SowAsync(nursery, "About", 100m);

        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(nursery.Staff, $"/api/containers/{tray}/germinated", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, countEventId = Guid.NewGuid(), batchId = batch, counted = 60, rough = false }));

        using var edit = await nursery.Staff.PutAsJsonAsync(
            Route($"/api/batches/{batch}"),
            new { plantId = plant, source = "SeedLot", originCountry = "GB", sownAs = "About", sownAmount = 232 },
            Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, edit.StatusCode);

        var line = await LineAsync(nursery.Staff, label);
        Assert.False(line.GetProperty("notCounted").GetBoolean());
        Assert.Equal(60, line.GetProperty("quantity").GetInt32());
        Assert.Equal("About", line.GetProperty("sownOriginally").GetProperty("sownAs").GetString());
        Assert.Equal(232, line.GetProperty("sownOriginally").GetProperty("sownAmount").GetDecimal());

        var history = await nursery.Staff.GetFromJsonAsync<JsonElement[]>(Route($"/api/containers/{tray}/history"), Cancellation);
        Assert.NotNull(history);
        var sownEntry = Assert.Single(history, e => string.Equals(e.GetProperty("type").GetString(), "Sown", StringComparison.Ordinal));
        Assert.Equal("About", sownEntry.GetProperty("sown").GetProperty("sownAs").GetString());
        Assert.Equal(232, sownEntry.GetProperty("sown").GetProperty("sownAmount").GetDecimal());

        var lifecycle = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route($"/api/lifecycles/batch/{batch}"), Cancellation);
        var sownTimeline = Assert.Single(lifecycle.GetProperty("timeline").EnumerateArray(), i => string.Equals(i.GetProperty("eventType").GetString(), "Sown", StringComparison.Ordinal));
        Assert.Equal("About 232 seeds", sownTimeline.GetProperty("delta").GetString());
    }
}
