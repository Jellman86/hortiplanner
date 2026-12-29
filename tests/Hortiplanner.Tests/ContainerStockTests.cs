using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Xunit;

namespace Hortiplanner.Tests;

// Tests share one database, so each creates its own batches and containers.
public sealed class ContainerStockTests(PostgresFixture database)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    private static string Unique(string name) => $"{name} {Guid.NewGuid():N}";

    private Event Work(
        EventType type,
        Guid? container = null,
        Guid? corrects = null,
        Guid? location = null,
        Guid? potSize = null,
        DateTimeOffset? occurredAt = null) => new()
        {
            Id = Guid.NewGuid(),
            Type = type,
            OccurredAt = occurredAt ?? DateTimeOffset.UtcNow,
            RecordedBy = database.UserId,
            ContainerId = container,
            CorrectsEventId = corrects,
            LocationId = location,
            PotSizeId = potSize,
        };

    private static Event Lines(Event work, params (Guid Container, Guid Batch, int Change)[] lines)
    {
        foreach (var (container, batch, change) in lines)
        {
            work.Lines.Add(new EventLine { ContainerId = container, BatchId = batch, QuantityChange = change });
        }

        return work;
    }

    private async Task SaveAsync(params object[] entities)
    {
        await using var db = database.CreateContext();
        db.AddRange(entities);
        await db.SaveChangesAsync(Cancellation);
    }

    private async Task<Guid> NewBatchAsync()
    {
        var plant = new Plant { CommonName = Unique("Lavender") };
        var batch = NewBatch(plant.Id, Unique("B"));
        await SaveAsync(plant, batch);
        return batch.Id;
    }

    private static Batch NewBatch(Guid plantId, string code, string origin = "GB") => new()
    {
        PlantId = plantId,
        TraceabilityCode = code,
        Source = BatchSource.SeedLot,
        OriginCountry = origin,
    };

    private async Task<Guid> NewContainerAsync(ContainerKind kind = ContainerKind.Tray)
    {
        var container = new Container { LabelCode = Unique("C"), Kind = kind };
        await SaveAsync(container);
        return container.Id;
    }

    private async Task<Guid> NewLocationAsync()
    {
        var site = new Location { Name = Unique("Site"), Kind = LocationKind.Site };
        var bench = new Location { Name = Unique("Bench"), Kind = LocationKind.Bench, ParentId = site.Id };
        await SaveAsync(site, bench);
        return bench.Id;
    }

    private async Task<AppendResult> AppendAsync(Event work)
    {
        await using var db = database.CreateContext();
        return await new EventStore(db, TimeProvider.System).AppendAsync(work, Cancellation);
    }

    private async Task<AppendResult> CountAsync(Guid container, Guid batch, int counted, DateTimeOffset? occurredAt = null, Guid? id = null)
    {
        await using var db = database.CreateContext();
        var work = Work(EventType.StockCounted, container, occurredAt: occurredAt);

        if (id is { } chosen)
        {
            work = new Event { Id = chosen, Type = work.Type, OccurredAt = work.OccurredAt, RecordedBy = work.RecordedBy, ContainerId = container };
        }

        return await new EventStore(db, TimeProvider.System).AppendStockCountAsync(work, batch, counted, Cancellation);
    }

    private static DateTimeOffset HoursAgo(int hours) => DateTimeOffset.UtcNow.AddHours(-hours);

    private async Task<(Guid Container, Guid Batch)> SownEarlierAsync(int quantity)
    {
        var (container, batch) = (await NewContainerAsync(), await NewBatchAsync());
        Assert.Equal(AppendResult.Stored, await AppendAsync(Lines(Work(EventType.Sown, container, occurredAt: HoursAgo(10)), (container, batch, quantity))));
        return (container, batch);
    }

    private async Task<ContainerState> StateAsync(Guid container)
    {
        await using var db = database.CreateContext();
        return await new EventStore(db, TimeProvider.System).GetContainerStateAsync(container, Cancellation);
    }

    private async Task<int> QuantityAsync(Guid container, Guid batch) =>
        (await StateAsync(container)).Contents.SingleOrDefault(c => c.BatchId == batch)?.Quantity ?? 0;

    private async Task<(Guid Container, Guid Batch)> SownAsync(int quantity)
    {
        var (container, batch) = (await NewContainerAsync(), await NewBatchAsync());
        Assert.Equal(AppendResult.Stored, await AppendAsync(Lines(Work(EventType.Sown, container), (container, batch, quantity))));
        return (container, batch);
    }

    [Fact]
    public async Task Losses_reduce_the_derived_count()
    {
        var (container, batch) = await SownAsync(10);

        await AppendAsync(Lines(Work(EventType.Lost, container), (container, batch, -3)));

        Assert.Equal(7, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task A_mixed_tray_counts_each_batch_separately()
    {
        var (container, first) = await SownAsync(10);
        var second = await NewBatchAsync();

        await AppendAsync(Lines(Work(EventType.Sown, container), (container, second, 4)));
        await AppendAsync(Lines(Work(EventType.Lost, container), (container, second, -1)));

        Assert.Equal(10, await QuantityAsync(container, first));
        Assert.Equal(3, await QuantityAsync(container, second));
    }

    [Fact]
    public async Task Potting_on_part_of_a_container_moves_plants_without_a_new_batch()
    {
        var (source, batch) = await SownAsync(10);
        var target = await NewContainerAsync();

        await AppendAsync(Lines(Work(EventType.PottedOn, target), (source, batch, -4), (target, batch, 4)));

        Assert.Equal(6, await QuantityAsync(source, batch));
        Assert.Equal(4, await QuantityAsync(target, batch));
    }

    [Fact]
    public async Task A_count_cannot_go_below_zero()
    {
        var (container, batch) = await SownAsync(2);
        var excessive = Lines(Work(EventType.Lost, container), (container, batch, -3));

        Assert.Equal(AppendResult.BelowZero, await AppendAsync(excessive));

        Assert.Equal(2, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task A_count_can_reach_exactly_zero_and_leaves_the_container_empty()
    {
        var (container, batch) = await SownAsync(2);

        Assert.Equal(AppendResult.Stored, await AppendAsync(Lines(Work(EventType.Lost, container), (container, batch, -2))));

        Assert.Empty((await StateAsync(container)).Contents);
    }

    [Fact]
    public async Task Resending_an_old_event_is_recognised_even_if_the_count_has_since_fallen()
    {
        var (container, batch) = await SownAsync(5);
        var loss = Lines(Work(EventType.Lost, container), (container, batch, -5));
        await AppendAsync(loss);

        var resent = new Event
        {
            Id = loss.Id,
            Type = EventType.Lost,
            OccurredAt = loss.OccurredAt,
            RecordedBy = loss.RecordedBy,
            ContainerId = container,
        };
        Lines(resent, (container, batch, -5));

        Assert.Equal(AppendResult.AlreadyStored, await AppendAsync(resent));
        Assert.Empty((await StateAsync(container)).Contents);
    }

    [Fact]
    public async Task Two_people_cannot_spend_the_same_stock_at_once()
    {
        var (container, batch) = await SownAsync(10);

        var results = await Task.WhenAll(
            Task.Run(() => AppendAsync(Lines(Work(EventType.Lost, container), (container, batch, -10))), Cancellation),
            Task.Run(() => AppendAsync(Lines(Work(EventType.Lost, container), (container, batch, -10))), Cancellation));

        Assert.Single(results, r => r == AppendResult.Stored);
        Assert.Single(results, r => r == AppendResult.BelowZero);
        Assert.Empty((await StateAsync(container)).Contents);
    }

    [Fact]
    public async Task A_correction_replaces_the_original_quantity()
    {
        var (container, batch) = await SownAsync(10);
        var loss = Lines(Work(EventType.Lost, container), (container, batch, -3));
        await AppendAsync(loss);

        await AppendAsync(Lines(Work(EventType.Corrected, container, corrects: loss.Id), (container, batch, -1)));

        Assert.Equal(9, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task A_correction_without_a_replacement_cancels_the_original()
    {
        var (container, batch) = await SownAsync(10);
        var loss = Lines(Work(EventType.Lost, container), (container, batch, -3));
        await AppendAsync(loss);

        await AppendAsync(Work(EventType.Corrected, container, corrects: loss.Id));

        Assert.Equal(10, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task A_correction_that_would_leave_a_negative_count_is_refused()
    {
        var (container, batch) = await NewContainerAndBatchAsync();
        var sown = Lines(Work(EventType.Sown, container), (container, batch, 10));
        await AppendAsync(sown);
        await AppendAsync(Lines(Work(EventType.Lost, container), (container, batch, -8)));

        var correction = Lines(Work(EventType.Corrected, container, corrects: sown.Id), (container, batch, 5));

        Assert.Equal(AppendResult.BelowZero, await AppendAsync(correction));
        Assert.Equal(2, await QuantityAsync(container, batch));
    }

    private async Task<(Guid Container, Guid Batch)> NewContainerAndBatchAsync() =>
        (await NewContainerAsync(), await NewBatchAsync());

    [Theory]
    [InlineData(7)]
    [InlineData(10)]
    [InlineData(14)]
    public async Task A_stock_count_sets_the_quantity(int counted)
    {
        var (container, batch) = await SownAsync(10);

        Assert.Equal(AppendResult.Stored, await CountAsync(container, batch, counted));

        Assert.Equal(counted, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task A_stock_count_records_the_difference_as_its_own_event_type()
    {
        var (container, batch) = await SownAsync(10);

        await CountAsync(container, batch, 7);

        await using var db = database.CreateContext();
        var adjustment = await db.EventLines
            .Where(l => l.ContainerId == container && l.QuantityChange == -3)
            .Join(db.Events, l => l.EventId, e => e.Id, (_, e) => e.Type)
            .SingleAsync(Cancellation);
        Assert.Equal(EventType.StockCounted, adjustment);
    }

    [Fact]
    public async Task A_container_is_where_its_latest_move_put_it()
    {
        var container = await NewContainerAsync();
        var (first, second) = (await NewLocationAsync(), await NewLocationAsync());

        await AppendAsync(Work(EventType.Moved, container, location: first));
        await AppendAsync(Work(EventType.Moved, container, location: second));

        Assert.Equal(second, (await StateAsync(container)).LocationId);
    }

    [Fact]
    public async Task A_move_arriving_late_from_an_offline_device_does_not_override_a_newer_one()
    {
        var container = await NewContainerAsync();
        var (newer, older) = (await NewLocationAsync(), await NewLocationAsync());

        await AppendAsync(Work(EventType.Moved, container, location: newer));
        await AppendAsync(Work(EventType.Moved, container, location: older, occurredAt: DateTimeOffset.UtcNow.AddHours(-2)));

        Assert.Equal(newer, (await StateAsync(container)).LocationId);
    }

    [Fact]
    public async Task Correcting_a_move_returns_the_container_to_its_previous_location()
    {
        var container = await NewContainerAsync();
        var (first, wrong) = (await NewLocationAsync(), await NewLocationAsync());
        await AppendAsync(Work(EventType.Moved, container, location: first, occurredAt: DateTimeOffset.UtcNow.AddMinutes(-5)));
        var mistake = Work(EventType.Moved, container, location: wrong);
        await AppendAsync(mistake);

        await AppendAsync(Work(EventType.Corrected, container, corrects: mistake.Id));

        Assert.Equal(first, (await StateAsync(container)).LocationId);
    }

    [Fact]
    public async Task Potting_on_sets_the_pot_size()
    {
        var pots = await NewContainerAsync(ContainerKind.PotGroup);
        var tray = await NewContainerAsync(ContainerKind.Tray);
        var potSize = new PotSize { Name = Unique("9cm") };
        await SaveAsync(potSize);

        await AppendAsync(Work(EventType.PottedOn, pots, potSize: potSize.Id));
        await AppendAsync(Work(EventType.PottedOn, tray, potSize: potSize.Id));

        Assert.Equal(potSize.Id, (await StateAsync(pots)).PotSizeId);
        Assert.Null((await StateAsync(tray)).PotSizeId);
    }

    [Fact]
    public async Task Event_lines_cannot_be_changed_or_removed()
    {
        var (container, _) = await SownAsync(5);
        await using var db = database.CreateContext();
        var lines = db.EventLines.Where(l => l.ContainerId == container);

        var update = await Assert.ThrowsAsync<PostgresException>(() =>
            lines.ExecuteUpdateAsync(set => set.SetProperty(l => l.QuantityChange, 50), Cancellation));
        var delete = await Assert.ThrowsAsync<PostgresException>(() => lines.ExecuteDeleteAsync(Cancellation));

        Assert.Contains("append-only", update.MessageText, StringComparison.Ordinal);
        Assert.Contains("append-only", delete.MessageText, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Event_lines_cannot_be_truncated()
    {
        await using var db = await database.CreateMigratedDatabaseAsync();

        var truncate = await Assert.ThrowsAsync<PostgresException>(() =>
            db.Database.ExecuteSqlRawAsync("TRUNCATE event_lines", Cancellation));

        Assert.Contains("append-only", truncate.MessageText, StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_traceability_code_cannot_be_used_twice()
    {
        var plant = new Plant { CommonName = Unique("Geum") };
        var code = Unique("t");
        await SaveAsync(plant, NewBatch(plant.Id, code));

        var exception = await Assert.ThrowsAsync<DbUpdateException>(() => SaveAsync(NewBatch(plant.Id, code.ToUpperInvariant())));

        Assert.Equal(PostgresErrorCodes.UniqueViolation, Assert.IsType<PostgresException>(exception.InnerException).SqlState);
    }

    [Theory]
    [InlineData("gb")]
    [InlineData("GBR")]
    [InlineData("")]
    public async Task An_origin_must_be_a_two_letter_code(string origin)
    {
        var plant = new Plant { CommonName = Unique("Aster") };

        var exception = await Assert.ThrowsAsync<DbUpdateException>(() => SaveAsync(plant, NewBatch(plant.Id, Unique("B"), origin)));

        Assert.Equal("ck_batches_origin_country", Assert.IsType<PostgresException>(exception.InnerException).ConstraintName);
    }

    [Fact]
    public async Task A_label_cannot_be_used_on_two_containers()
    {
        var label = Unique("c");
        await SaveAsync(new Container { LabelCode = label, Kind = ContainerKind.Tray });

        var exception = await Assert.ThrowsAsync<DbUpdateException>(() =>
            SaveAsync(new Container { LabelCode = label.ToUpperInvariant(), Kind = ContainerKind.PotGroup }));

        Assert.Equal(PostgresErrorCodes.UniqueViolation, Assert.IsType<PostgresException>(exception.InnerException).SqlState);
    }

    [Fact]
    public async Task A_plant_with_batches_cannot_be_deleted()
    {
        var plant = new Plant { CommonName = Unique("Salvia") };
        await SaveAsync(plant, NewBatch(plant.Id, Unique("B")));
        await using var db = database.CreateContext();

        var exception = await Assert.ThrowsAsync<PostgresException>(() =>
            db.Plants.Where(p => p.Id == plant.Id).ExecuteDeleteAsync(Cancellation));

        Assert.Equal(PostgresErrorCodes.RestrictViolation, exception.SqlState);
    }

    [Fact]
    public async Task A_count_arriving_late_is_compared_with_the_stock_when_it_was_made()
    {
        var (container, batch) = await SownEarlierAsync(100);

        // Counted 90 offline at 5 hours ago; meanwhile 10 more were lost an hour ago and recorded first.
        await AppendAsync(Lines(Work(EventType.Lost, container, occurredAt: HoursAgo(1)), (container, batch, -10)));
        Assert.Equal(AppendResult.Stored, await CountAsync(container, batch, 90, HoursAgo(5)));

        Assert.Equal(80, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task Work_from_before_a_count_arriving_late_leaves_the_count_standing()
    {
        var (container, batch) = await SownEarlierAsync(100);
        await CountAsync(container, batch, 90, HoursAgo(2));

        // A loss from before the count reaches the server afterwards: the count already saw its effect.
        Assert.Equal(AppendResult.Stored, await AppendAsync(Lines(Work(EventType.Lost, container, occurredAt: HoursAgo(5)), (container, batch, -10))));

        Assert.Equal(90, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task Undoing_work_from_before_a_count_leaves_the_count_standing()
    {
        var (container, batch) = await SownEarlierAsync(100);
        var loss = Lines(Work(EventType.Lost, container, occurredAt: HoursAgo(5)), (container, batch, -10));
        await AppendAsync(loss);
        await CountAsync(container, batch, 85, HoursAgo(2));

        Assert.Equal(AppendResult.Stored, await AppendAsync(Work(EventType.Corrected, container, corrects: loss.Id)));

        Assert.Equal(85, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task Undoing_a_count_brings_back_what_it_replaced_and_what_followed()
    {
        var (container, batch) = await SownEarlierAsync(100);
        var countId = Guid.NewGuid();
        await CountAsync(container, batch, 90, HoursAgo(5), countId);
        await AppendAsync(Lines(Work(EventType.Lost, container, occurredAt: HoursAgo(1)), (container, batch, -5)));
        Assert.Equal(85, await QuantityAsync(container, batch));

        Assert.Equal(AppendResult.Stored, await AppendAsync(Work(EventType.Corrected, container, corrects: countId)));

        Assert.Equal(95, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task A_later_count_still_holds_when_an_earlier_count_arrives()
    {
        var (container, batch) = await SownEarlierAsync(100);
        await CountAsync(container, batch, 70, HoursAgo(1));

        Assert.Equal(AppendResult.Stored, await CountAsync(container, batch, 95, HoursAgo(5)));

        Assert.Equal(70, await QuantityAsync(container, batch));
    }

    [Fact]
    public async Task A_count_of_a_batch_never_in_the_container_is_refused()
    {
        var (container, _) = await SownAsync(10);
        var stranger = await NewBatchAsync();

        Assert.Equal(AppendResult.NotInContainer, await CountAsync(container, stranger, 5));
    }

    [Fact]
    public async Task A_time_from_a_clock_running_ahead_is_brought_back_to_now()
    {
        var (container, batch) = await SownAsync(10);
        var loss = Lines(Work(EventType.Lost, container, occurredAt: DateTimeOffset.UtcNow.AddDays(3)), (container, batch, -1));

        await AppendAsync(loss);

        await using var db = database.CreateContext();
        var stored = await db.Events.SingleAsync(e => e.Id == loss.Id, Cancellation);
        Assert.True(stored.OccurredAt <= DateTimeOffset.UtcNow.AddMinutes(1));
    }

    [Fact]
    public async Task An_identifier_already_used_for_different_work_is_refused()
    {
        var (container, batch) = await SownAsync(10);
        var loss = Lines(Work(EventType.Lost, container), (container, batch, -1));
        await AppendAsync(loss);

        var clash = new Event { Id = loss.Id, Type = EventType.Note, OccurredAt = DateTimeOffset.UtcNow, RecordedBy = database.UserId, ContainerId = container };

        Assert.Equal(AppendResult.IdInUse, await AppendAsync(clash));
        Assert.Equal(AppendResult.AlreadyStored, await AppendAsync(Lines(new Event { Id = loss.Id, Type = EventType.Lost, OccurredAt = DateTimeOffset.UtcNow, RecordedBy = database.UserId, ContainerId = container }, (container, batch, -1))));
    }

    [Fact]
    public async Task Work_dated_before_a_later_count_cannot_take_more_than_the_tray_held_then()
    {
        var (container, batch) = await SownEarlierAsync(100);

        // 09:50: prick out 60 (leaving 40). 10:30: count 40.
        Assert.Equal(AppendResult.Stored, await AppendAsync(Lines(Work(EventType.PrickedOut, container, occurredAt: HoursAgo(3)), (container, batch, -60))));
        Assert.Equal(AppendResult.Stored, await CountAsync(container, batch, 40, HoursAgo(1)));

        // 10:00 (offline): sale of 80 when only 40 stood in the tray must be refused as BelowZeroBeforeCount.
        Assert.Equal(AppendResult.BelowZeroBeforeCount, await AppendAsync(Lines(Work(EventType.Sold, container, occurredAt: HoursAgo(2)), (container, batch, -80))));
        // Massive late loss of 5,000 before the count must also be refused as BelowZeroBeforeCount.
        Assert.Equal(AppendResult.BelowZeroBeforeCount, await AppendAsync(Lines(Work(EventType.Lost, container, occurredAt: HoursAgo(2)), (container, batch, -5000))));
        // A late count of 20 before a later loss of 60 would drive the tray below zero, so it is refused too.
        Assert.Equal(AppendResult.BelowZeroBeforeCount, await CountAsync(container, batch, 20, HoursAgo(4)));

        // A real shortage now (more than the 40 standing today) still returns BelowZero.
        Assert.Equal(AppendResult.BelowZero, await AppendAsync(Lines(Work(EventType.Lost, container, occurredAt: DateTimeOffset.UtcNow), (container, batch, -50))));

        // A legitimate late sale of 30 at 10:00 (when 40 stood there) is still accepted and leaves the 10:30 count at 40.
        Assert.Equal(AppendResult.Stored, await AppendAsync(Lines(Work(EventType.Sold, container, occurredAt: HoursAgo(2)), (container, batch, -30))));
        Assert.Equal(40, await QuantityAsync(container, batch));
    }
}
