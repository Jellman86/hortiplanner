using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;
using Xunit;

namespace Hortiplanner.Tests;

public sealed class ReviewMigrationTests(PostgresFixture database)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Legacy_counts_are_backfilled_without_changing_the_ledger_and_absorb_late_work()
    {
        await using var db = await database.CreateMigratedDatabaseAsync();
        var person = new AppUser { Id = Guid.CreateVersion7(), UserName = "Test worker" };
        var plant = new Plant { CommonName = "Lavender" };
        var batch = new Batch { PlantId = plant.Id, TraceabilityCode = "B1", Source = BatchSource.SeedLot, OriginCountry = "GB" };
        var tray = new Container { LabelCode = "C1", Kind = ContainerKind.Tray };
        db.AddRange(person, plant, batch, tray);
        await db.SaveChangesAsync(Cancellation);
        var start = DateTimeOffset.UtcNow.AddDays(-2);
        Event Work(EventType type, DateTimeOffset at, int change)
        {
            var work = new Event { Id = Guid.CreateVersion7(), Type = type, OccurredAt = at, ContainerId = tray.Id, RecordedBy = person.Id };
            work.Lines.Add(new EventLine { BatchId = batch.Id, ContainerId = tray.Id, QuantityChange = change });
            return work;
        }
        var store = new EventStore(db, TimeProvider.System);
        Assert.Equal(AppendResult.Stored, await store.AppendAsync(Work(EventType.Sown, start, 40), Cancellation));
        var count = Work(EventType.StockCounted, start.AddHours(2), -5);
        Assert.Equal(AppendResult.Stored, await store.AppendAsync(count, Cancellation));
        await db.GetService<IMigrator>().MigrateAsync("20261112192133_InvoicedConsignments", Cancellation);
        await db.Database.MigrateAsync(Cancellation);
        db.ChangeTracker.Clear();
        Assert.Equal(35, (await db.Set<LegacyCount>().SingleAsync(Cancellation)).Counted);
        Assert.Equal("{}", (await db.Events.SingleAsync(e => e.Id == count.Id, Cancellation)).Payload);
        Assert.Equal(AppendResult.Stored, await store.AppendAsync(Work(EventType.Lost, start.AddHours(1), -3), Cancellation));
        Assert.Equal(35, Assert.Single((await store.GetContainerStateAsync(tray.Id, Cancellation)).Contents).Quantity);
    }

    [Fact]
    public async Task Older_consignments_and_certificates_come_through_and_their_corrections_are_kept_for_good()
    {
        await using var db = await database.CreateMigratedDatabaseAsync();
        await db.GetService<IMigrator>().MigrateAsync("20261227053508_StaffPersonalDetailsRemoved", Cancellation);
        var person = new AppUser { Id = Guid.CreateVersion7(), UserName = "Test worker" };
        var plant = new Plant { CommonName = "Sage" };
        var written = new DateOnly(2026, 11, 20);
        var batch = new Batch { PlantId = plant.Id, TraceabilityCode = "B1", Source = BatchSource.BoughtIn, OriginCountry = "NL", PhytosanitaryCertificateNumber = "NL-1", PhytosanitaryCertificateDate = written };
        var sent = new Consignment { Number = 1, Kind = ConsignmentKind.TradeSale, SentTo = "Hilltop", SentOn = written, CreatedBy = person.Id };
        db.AddRange(person, plant, batch, sent);
        await db.SaveChangesAsync(Cancellation);

        await db.Database.MigrateAsync(Cancellation);
        db.ChangeTracker.Clear();
        Assert.Equal("NL-1", (await db.Batches.SingleAsync(Cancellation)).PhytosanitaryCertificateNumber);
        Assert.Equal(written, (await db.Consignments.SingleAsync(Cancellation)).SentOn);
        Assert.Empty(await db.RecordCorrections.ToListAsync(Cancellation));

        var certificate = new RecordCorrection { BatchId = batch.Id, PreviousNumber = "NL-1", PreviousDate = written, Reason = "Wrong batch", CorrectedBy = person.Id, CorrectedAt = DateTimeOffset.UtcNow };
        var date = new RecordCorrection { ConsignmentId = sent.Id, PreviousDate = written, NewDate = written.AddDays(1), CorrectedBy = person.Id, CorrectedAt = DateTimeOffset.UtcNow };
        db.AddRange(certificate, date);
        await db.SaveChangesAsync(Cancellation);
        await Assert.ThrowsAsync<PostgresException>(() => db.RecordCorrections.ExecuteUpdateAsync(set => set.SetProperty(row => row.Reason, "Changed"), Cancellation));
        await Assert.ThrowsAsync<PostgresException>(() => db.RecordCorrections.ExecuteDeleteAsync(Cancellation));
        await Assert.ThrowsAsync<PostgresException>(() => db.Database.ExecuteSqlAsync($"TRUNCATE record_corrections", Cancellation));

        // Only removing the consignment takes the corrections to its date with it.
        await db.Consignments.ExecuteDeleteAsync(Cancellation);
        Assert.Equal(certificate.Id, (await db.RecordCorrections.SingleAsync(Cancellation)).Id);
        await db.GetService<IMigrator>().MigrateAsync("20261227053508_StaffPersonalDetailsRemoved", Cancellation);
        await db.Database.MigrateAsync(Cancellation);
    }

    [Fact]
    public async Task A_plants_single_picture_comes_through_as_its_main_photo()
    {
        await using var db = await database.CreateMigratedDatabaseAsync();
        var plant = new Plant { CommonName = "Lavender" };
        var other = new Plant { CommonName = "Foxglove" };
        db.AddRange(plant, other);
        await db.SaveChangesAsync(Cancellation);
        await db.GetService<IMigrator>().MigrateAsync("20261114101014_PersonPicture", Cancellation);
        byte[] picture = [0xFF, 0xD8, 0xFF, 7];
        await db.Database.ExecuteSqlAsync($"INSERT INTO plant_photos (plant_id, content_type, content) VALUES ({plant.Id}, 'image/jpeg', {picture}), ({other.Id}, 'image/jpeg', {picture})", Cancellation);

        await db.Database.MigrateAsync(Cancellation);
        db.ChangeTracker.Clear();

        // Each comes through as its plant's main photo, with an id of its own.
        Assert.Equal(2, (await db.PlantPhotos.Select(row => row.Id).Distinct().ToListAsync(Cancellation)).Count);
        Assert.Equal(2, await db.PlantPhotos.CountAsync(row => row.IsMain, Cancellation));
        var photo = await db.PlantPhotos.SingleAsync(row => row.PlantId == plant.Id, Cancellation);
        Assert.Equal(plant.Id, photo.PlantId);
        Assert.True(photo.IsMain);
        Assert.Equal(PlantPhotoKind.Other, photo.Kind);
        Assert.NotEqual(Guid.Empty, photo.Id);
        Assert.Null(photo.UploadedBy);
        Assert.Equal(picture, photo.Content);

        // A photo added since isn't the main one unless it says so.
        db.PlantPhotos.Add(new PlantPhoto { PlantId = plant.Id, ContentType = "image/jpeg", Content = picture });
        await db.SaveChangesAsync(Cancellation);
        Assert.Equal(1, await db.PlantPhotos.CountAsync(row => row.PlantId == plant.Id && row.IsMain, Cancellation));

        // Going back keeps each plant's main photo as its one picture.
        await db.GetService<IMigrator>().MigrateAsync("20261114101014_PersonPicture", Cancellation);
        Assert.Equal(2, await db.Database.SqlQueryRaw<int>("SELECT count(*)::int AS \"Value\" FROM plant_photos").SingleAsync(Cancellation));
        await db.Database.MigrateAsync(Cancellation);
    }

    [Fact]
    public async Task Seed_stock_usage_backfill_resolves_deterministic_within_pool_rows_and_skips_ambiguous_or_reversed()
    {
        await using var db = await database.CreateMigratedDatabaseAsync();
        var person = new AppUser { Id = Guid.CreateVersion7(), UserName = "Backfill tester" };
        var plant = new Plant { CommonName = "Cornflower" };
        db.AddRange(person, plant);
        await db.SaveChangesAsync(Cancellation);
        await db.GetService<IMigrator>().MigrateAsync("20261206212255_AssistantShareBusinessData", Cancellation);

        // Inserted as the schema stood then: today's model has container columns this migration hasn't got yet.
        var tray = new { Id = Guid.CreateVersion7() };
        await db.Database.ExecuteSqlAsync($"INSERT INTO containers (id, label_code, kind) VALUES ({tray.Id}, 'C-MIG', 'Tray')", Cancellation);

        var wholeStockId = await InsertLegacySeedStockAsync(db, "Whole lot", plant.Id, person.Id);
        var partStockId = await InsertLegacySeedStockAsync(db, "Part lot", plant.Id, person.Id);
        var overStockId = await InsertLegacySeedStockAsync(db, "Over-pool lot", plant.Id, person.Id);
        var mixedStockId = await InsertLegacySeedStockAsync(db, "Mixed Whole + Part", plant.Id, person.Id);

        var wholeBatchId = await InsertLegacyBatchAsync(db, "B-WHOLE", plant.Id, wholeStockId, "Whole");
        var partBatchId = await InsertLegacyBatchAsync(db, "B-PART", plant.Id, partStockId, "Part");
        var reversedBatchId = await InsertLegacyBatchAsync(db, "B-REV", plant.Id, wholeStockId, "Half");
        var overBatch1Id = await InsertLegacyBatchAsync(db, "B-OV1", plant.Id, overStockId, "Whole");
        var overBatch2Id = await InsertLegacyBatchAsync(db, "B-OV2", plant.Id, overStockId, "Whole");
        var mixedWholeBatchId = await InsertLegacyBatchAsync(db, "B-MX1", plant.Id, mixedStockId, "Whole");
        var mixedPartBatchId = await InsertLegacyBatchAsync(db, "B-MX2", plant.Id, mixedStockId, "Part");

        var start = DateTimeOffset.UtcNow.AddDays(-10);
        foreach (var batchId in new[] { wholeBatchId, partBatchId, overBatch1Id, overBatch2Id, mixedWholeBatchId, mixedPartBatchId })
        {
            AddSownEvent(db, batchId, tray.Id, person.Id, start, reversed: false);
        }

        AddSownEvent(db, reversedBatchId, tray.Id, person.Id, start, reversed: true);
        await db.SaveChangesAsync(Cancellation);

        await db.Database.MigrateAsync(Cancellation);
        db.ChangeTracker.Clear();

        Assert.Equal(1.000m, (await db.Batches.SingleAsync(b => b.Id == wholeBatchId, Cancellation)).SeedStockUsed);
        foreach (var nullBatchId in new[] { partBatchId, reversedBatchId, overBatch1Id, overBatch2Id, mixedWholeBatchId, mixedPartBatchId })
        {
            Assert.Null((await db.Batches.SingleAsync(b => b.Id == nullBatchId, Cancellation)).SeedStockUsed);
        }

        // Saving a Confirm adjustment must still allow rolling back BackfillSeedStockUsageAndConfirmKind cleanly.
        await AssertConfirmRollbackRoundTripAsync(db, partStockId, person.Id);
    }

    [Fact]
    public async Task Batch_purpose_own_seed_and_garden_bed_migration_defaults_existing_rows_and_rolls_back()
    {
        await using var db = await database.CreateMigratedDatabaseAsync();
        var person = new AppUser { Id = Guid.CreateVersion7(), UserName = "Purpose tester" };
        var plant = new Plant { CommonName = "Tomato", Variety = "Gardener's Delight", BotanicalName = "Solanum lycopersicum" };
        db.AddRange(person, plant);
        await db.SaveChangesAsync(Cancellation);
        await db.GetService<IMigrator>().MigrateAsync("20261206215720_BackfillSeedStockUsageAndConfirmKind", Cancellation);

        var stockId = await InsertLegacySeedStockAsync(db, "Tomato seed", plant.Id, person.Id);
        var batchId = await InsertLegacyBatchAsync(db, "B-PRE", plant.Id, stockId, "Whole");

        await db.Database.MigrateAsync(Cancellation);
        db.ChangeTracker.Clear();

        var migratedBatch = await db.Batches.SingleAsync(b => b.Id == batchId, Cancellation);
        var migratedStock = await db.SeedStock.SingleAsync(s => s.Id == stockId, Cancellation);
        Assert.Equal(BatchPurpose.ForSale, migratedBatch.Purpose);
        Assert.False(migratedStock.OwnSavedSeed);
        Assert.Null(migratedStock.ParentBatchId);

        db.Containers.Add(new Container { LabelCode = "C-BED1", Kind = ContainerKind.GardenBed });
        await db.SaveChangesAsync(Cancellation);
        Assert.Equal(1, await db.Containers.CountAsync(c => c.Kind == ContainerKind.GardenBed, Cancellation));

        // Remove the GardenBed container before rolling back the check constraint.
        await db.Database.ExecuteSqlAsync($"DELETE FROM containers WHERE label_code = 'C-BED1'", Cancellation);
        await db.GetService<IMigrator>().MigrateAsync("20261206215720_BackfillSeedStockUsageAndConfirmKind", Cancellation);
        await db.Database.MigrateAsync(Cancellation);
    }

    [Fact]
    public async Task Module_tray_cells_used_backfill_requires_one_unambiguous_count()
    {
        await using var db = await database.CreateMigratedDatabaseAsync();
        var person = new AppUser { Id = Guid.CreateVersion7(), UserName = "Tray backfill tester" };
        var plant = new Plant { CommonName = "Cosmos" };
        var batch = new Batch { PlantId = plant.Id, TraceabilityCode = "B-TRAY", Source = BatchSource.SeedLot, OriginCountry = "GB" };
        db.AddRange(person, plant, batch);
        await db.SaveChangesAsync(Cancellation);
        await db.GetService<IMigrator>().MigrateAsync("20261210223552_AskedFromOnAssistantMessages", Cancellation);

        var old = new OldTrays(db, person.Id, batch.Id);
        var sown = await old.ContainerAsync("C-SOWN", 104);
        var transferred = await old.ContainerAsync("C-TRANSFER", 104);
        var uncounted = await old.ContainerAsync("C-UNCOUNTED", 104);
        var ambiguous = await old.ContainerAsync("C-AMBIGUOUS", 104);
        var seedTray = await old.ContainerAsync("C-SEED", null);
        var corrected = await old.ContainerAsync("C-CORRECTED", 104);
        var overfull = await old.ContainerAsync("C-OVERFULL", 104);
        await old.WorkAsync(sown, "Sown", 210);
        await old.WorkAsync(transferred, "PrickedOut", 52, sown);
        await old.WorkAsync(uncounted, "Sown", 0);
        await old.WorkAsync(uncounted, "StockCounted", 210);
        await old.WorkAsync(ambiguous, "Sown", 210);
        await old.WorkAsync(ambiguous, "Received", 50);
        await old.WorkAsync(seedTray, "Sown", 100);
        await old.CorrectAsync(corrected, await old.WorkAsync(corrected, "Sown", 200));
        await old.WorkAsync(overfull, "Sown", 500);

        await db.Database.MigrateAsync(Cancellation);

        var counts = await db.Containers.ToDictionaryAsync(c => c.Id, c => c.CellsUsed, Cancellation);
        Assert.Equal(210, counts[sown]);
        Assert.Equal(52, counts[transferred]);
        Assert.Null(counts[uncounted]);
        Assert.Null(counts[ambiguous]);
        Assert.Null(counts[seedTray]);
        Assert.Null(counts[corrected]);
        Assert.Null(counts[overfull]);

        var error = await Assert.ThrowsAsync<Npgsql.PostgresException>(() =>
            db.Database.ExecuteSqlAsync($"UPDATE containers SET cells_used = 1 WHERE id = {seedTray}", Cancellation));
        Assert.Equal(Npgsql.PostgresErrorCodes.CheckViolation, error.SqlState);
        Assert.Equal("ck_containers_cells_used", error.ConstraintName);
    }

    /// <summary>Trays and work written as the schema stood before cells used, for the backfill to read.</summary>
    private sealed class OldTrays(HortiplannerDbContext db, Guid personId, Guid batchId)
    {
        public async Task<Guid> ContainerAsync(string label, int? cellsPerTray)
        {
            var id = Guid.CreateVersion7();
            await db.Database.ExecuteSqlAsync($"INSERT INTO containers (id, label_code, kind, trays, cells_per_tray) VALUES ({id}, {label}, 'Tray', 2.5, {cellsPerTray})", Cancellation);
            return id;
        }

        public async Task<Guid> WorkAsync(Guid target, string type, int count, Guid? source = null)
        {
            var id = Guid.CreateVersion7();
            await db.Database.ExecuteSqlAsync(
                $$"""
                INSERT INTO events (id, type, occurred_at, recorded_by, container_id, payload)
                VALUES ({{id}}, {{type}}, now(), {{personId}}, {{target}}, '{}')
                """,
                Cancellation);
            await db.Database.ExecuteSqlAsync($"INSERT INTO event_lines (event_id, container_id, batch_id, quantity_change) VALUES ({id}, {target}, {batchId}, {count})", Cancellation);
            if (source is { } from)
            {
                await db.Database.ExecuteSqlAsync($"INSERT INTO event_lines (event_id, container_id, batch_id, quantity_change) VALUES ({id}, {from}, {batchId}, {-count})", Cancellation);
            }

            return id;
        }

        public Task<int> CorrectAsync(Guid target, Guid mistaken) =>
            db.Database.ExecuteSqlAsync($"INSERT INTO events (id, type, occurred_at, recorded_by, container_id, corrects_event_id, payload) VALUES ({Guid.CreateVersion7()}, 'Corrected', now(), {personId}, {target}, {mistaken}, '{{}}')", Cancellation);
    }

    private static async Task<Guid> InsertLegacySeedStockAsync(HortiplannerDbContext db, string description, Guid plantId, Guid createdBy)
    {
        var id = Guid.CreateVersion7();
        var now = DateTimeOffset.UtcNow;
        await db.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO seed_stock (id, description, unit, initial_amount, plant_id, origin_country, created_by, created_at)
            VALUES ({id}, {description}, 'Packets', 1, {plantId}, 'GB', {createdBy}, {now})
            """,
            Cancellation);
        return id;
    }

    private static async Task<Guid> InsertLegacyBatchAsync(HortiplannerDbContext db, string code, Guid plantId, Guid stockId, string packetShare)
    {
        var id = Guid.CreateVersion7();
        var now = DateTimeOffset.UtcNow;
        await db.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO batches (id, plant_id, traceability_code, source, origin_country, seed_stock_id, sown_as, packet_share, created_at)
            VALUES ({id}, {plantId}, {code}, 'SeedLot', 'GB', {stockId}, 'Packet', {packetShare}, {now})
            """,
            Cancellation);
        return id;
    }

    private static void AddSownEvent(HortiplannerDbContext db, Guid batchId, Guid trayId, Guid personId, DateTimeOffset start, bool reversed)
    {
        var ev = new Event { Id = Guid.CreateVersion7(), Type = EventType.Sown, OccurredAt = start, ContainerId = trayId, RecordedBy = personId };
        ev.Lines.Add(new EventLine { BatchId = batchId, ContainerId = trayId, QuantityChange = 0 });
        db.Events.Add(ev);
        if (reversed)
        {
            db.Events.Add(new Event { Id = Guid.CreateVersion7(), Type = EventType.Corrected, OccurredAt = start.AddMinutes(5), ContainerId = trayId, RecordedBy = personId, CorrectsEventId = ev.Id });
        }
    }

    private static async Task AssertConfirmRollbackRoundTripAsync(HortiplannerDbContext db, Guid partStockId, Guid personId)
    {
        db.SeedStockAdjustments.Add(new SeedStockAdjustment
        {
            Id = Guid.CreateVersion7(),
            SeedStockId = partStockId,
            Kind = SeedStockAdjustmentKind.Confirm,
            Amount = 0.500m,
            Note = "Checked after sowing",
            RecordedBy = personId,
        });
        await db.SaveChangesAsync(Cancellation);

        await db.GetService<IMigrator>().MigrateAsync("20261206212255_AssistantShareBusinessData", Cancellation);
        Assert.Equal(0, await db.Database.SqlQueryRaw<int>("SELECT count(*)::int AS \"Value\" FROM seed_stock_adjustments WHERE kind = 'Confirm'").SingleAsync(Cancellation));
        await db.Database.MigrateAsync(Cancellation);
    }
}
