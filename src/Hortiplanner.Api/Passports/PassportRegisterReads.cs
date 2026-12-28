using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Passports.PassportRegisterEndpoints;

namespace Hortiplanner.Api.Passports;

/// <summary>The reads behind the plant health register, kept apart so each stays short.</summary>
internal static class PassportRegisterReads
{
    /// <summary>Names of people, plants and suppliers, looked up once for the whole register.</summary>
    internal sealed record Names(
        Dictionary<Guid, string> People,
        Dictionary<Guid, string> Plants,
        Dictionary<Guid, (string Name, string? Registration)> Suppliers);

    internal static async Task<Names> NamesAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var people = await db.Users.AsNoTracking().ToDictionaryAsync(person => person.Id, person => person.UserName ?? "Someone", cancellationToken);
        var plants = await db.Plants.AsNoTracking()
            .Select(plant => new { plant.Id, plant.CommonName, plant.Variety })
            .ToDictionaryAsync(plant => plant.Id, plant => plant.Variety == null ? plant.CommonName : $"{plant.CommonName} '{plant.Variety}'", cancellationToken);
        var suppliers = await db.Suppliers.AsNoTracking()
            .Select(supplier => new { supplier.Id, supplier.Name, supplier.PassportRegistrationNumber })
            .ToDictionaryAsync(supplier => supplier.Id, supplier => (supplier.Name, supplier.PassportRegistrationNumber), cancellationToken);
        return new Names(people, plants, suppliers);
    }

    private static string Person(Names names, Guid id) => names.People.GetValueOrDefault(id, "Someone");

    private static (DateTimeOffset From, DateTimeOffset Before) Bounds(DateOnly from, DateOnly to, TimeProvider clock)
    {
        DateTimeOffset StartOf(DateOnly day)
        {
            var local = day.ToDateTime(TimeOnly.MinValue);
            return new DateTimeOffset(local, clock.LocalTimeZone.GetUtcOffset(local)).ToUniversalTime();
        }

        return (StartOf(from), StartOf(to.AddDays(1)));
    }

    private sealed record BatchFacts(string Code, Guid PlantId, Guid? SupplierId);

    private static Task<Dictionary<Guid, BatchFacts>> BatchesAsync(HortiplannerDbContext db, IReadOnlyCollection<Guid> ids, CancellationToken cancellationToken) =>
        db.Batches.AsNoTracking()
            .Where(batch => ids.Contains(batch.Id))
            .Select(batch => new { batch.Id, batch.TraceabilityCode, batch.PlantId, batch.SupplierId })
            .ToDictionaryAsync(batch => batch.Id, batch => new BatchFacts(batch.TraceabilityCode, batch.PlantId, batch.SupplierId), cancellationToken);

    internal static async Task<List<RegisterIssued>> IssuedAsync(HortiplannerDbContext db, Names names, DateOnly from, DateOnly to, TimeProvider clock, CancellationToken cancellationToken)
    {
        var issued = await db.IssuedPassports.AsNoTracking()
            .Where(passport => passport.IssuedOn >= from && passport.IssuedOn <= to)
            .OrderByDescending(passport => passport.IssuedOn)
            .ThenByDescending(passport => passport.Id)
            .ToListAsync(cancellationToken);
        var batchIds = issued.Select(passport => passport.BatchId).Distinct().ToList();
        var batches = await BatchesAsync(db, batchIds, cancellationToken);
        var trays = await TrayCodesAsync(db, issued.Select(passport => passport.ContainerId).Distinct().ToList(), cancellationToken);
        var packages = await PackagesAsync(db, issued.Select(passport => passport.PackageId).OfType<Guid>().Distinct().ToList(), cancellationToken);
        var sentOnChanges = await RecordCorrections.SentOnChangesAsync([.. packages.Values.Select(package => package.ConsignmentId).Distinct()], db, cancellationToken);
        var examinationIds = issued.Select(passport => passport.ExaminationEventId).Distinct().ToList();
        var examinations = await db.Events.AsNoTracking()
            .Where(e => examinationIds.Contains(e.Id))
            .Select(e => new { e.Id, e.OccurredAt, e.RecordedBy, e.Payload })
            .ToDictionaryAsync(e => e.Id, cancellationToken);
        var batchStock = await db.Batches.AsNoTracking()
            .Where(batch => batchIds.Contains(batch.Id) && batch.SeedStockId != null)
            .ToDictionaryAsync(batch => batch.Id, batch => batch.SeedStockId!.Value, cancellationToken);
        var stockIds = batchStock.Values.Distinct().ToList();
        var receivedRows = await db.Set<ReceivedPassport>().AsNoTracking()
            .Where(passport => passport.PartC != null
                && ((passport.BatchId != null && batchIds.Contains(passport.BatchId.Value))
                    || (passport.SeedStockId != null && stockIds.Contains(passport.SeedStockId.Value))))
            .Select(passport => new { passport.BatchId, passport.SeedStockId, passport.PartC })
            .ToListAsync(cancellationToken);
        var receivedByBatch = receivedRows.Where(row => row.BatchId != null).ToLookup(row => row.BatchId!.Value, row => row.PartC!);
        var receivedByStock = receivedRows.Where(row => row.SeedStockId != null).ToLookup(row => row.SeedStockId!.Value, row => row.PartC!);

        return issued.ConvertAll(passport =>
        {
            var batch = batches[passport.BatchId];
            var examination = examinations.GetValueOrDefault(passport.ExaminationEventId);
            var package = passport.PackageId is { } packageId ? packages.GetValueOrDefault(packageId) : default;
            var stockCodes = batchStock.TryGetValue(passport.BatchId, out var stockId) ? receivedByStock[stockId] : [];
            var codes = receivedByBatch[passport.BatchId].Concat(stockCodes).Distinct(StringComparer.Ordinal).ToList();
            return new RegisterIssued(
                passport.Id, passport.IssuedOn, package == default ? passport.IssuedOn : package.SentOn, passport.IssuedTo, passport.Quantity,
                passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.OriginRule, passport.ActiveGrowthConfirmed,
                passport.BatchId, batch.Code, names.Plants.GetValueOrDefault(batch.PlantId, "Unknown plant"), trays.GetValueOrDefault(passport.ContainerId),
                package == default ? null : package.Consignment, package == default ? null : package.Package,
                examination?.OccurredAt, examination is null ? null : Person(names, examination.RecordedBy),
                examination is null ? null : ExaminationDetails(examination.Payload).Findings,
                Person(names, passport.IssuedBy),
                batch.SupplierId is { } supplierId && names.Suppliers.TryGetValue(supplierId, out var supplier) ? supplier.Name : null,
                codes.Count == 0 ? null : string.Join("; ", codes),
                passport.VoidedOn,
                passport.VoidReason,
                passport.VoidedBy is { } voidedBy ? Person(names, voidedBy) : null,
                package == default ? [] : [.. sentOnChanges[package.ConsignmentId]]);
        });
    }

    internal static async Task<List<RegisterPhytosanitaryCertificate>> PhytosanitaryCertificatesAsync(
        HortiplannerDbContext db, Names names, DateOnly from, DateOnly to, CancellationToken cancellationToken)
    {
        var batchRows = await db.Batches.AsNoTracking()
            .Where(batch => batch.PhytosanitaryCertificateNumber != null
                && batch.PhytosanitaryCertificateDate >= from && batch.PhytosanitaryCertificateDate <= to)
            .Select(batch => new { batch.Id, batch.TraceabilityCode, batch.PlantId, batch.SupplierId, batch.OriginCountry, batch.PhytosanitaryCertificateNumber, batch.PhytosanitaryCertificateDate })
            .ToListAsync(cancellationToken);
        var stockRows = await db.SeedStock.AsNoTracking()
            .Where(item => item.PhytosanitaryCertificateNumber != null
                && item.PhytosanitaryCertificateDate >= from && item.PhytosanitaryCertificateDate <= to)
            .Select(item => new { item.PlantId, item.Description, item.SourceReference, item.SupplierId, item.OriginCountry, item.PhytosanitaryCertificateNumber, item.PhytosanitaryCertificateDate })
            .ToListAsync(cancellationToken);

        return [.. batchRows.Select(row => new RegisterPhytosanitaryCertificate(
                row.PhytosanitaryCertificateDate!.Value,
                row.PhytosanitaryCertificateNumber!,
                row.SupplierId is { } sid && names.Suppliers.TryGetValue(sid, out var s) ? s.Name : null,
                row.Id,
                row.TraceabilityCode,
                names.Plants.GetValueOrDefault(row.PlantId, "Unknown plant"),
                row.OriginCountry))
            .Concat(stockRows.Select(row => new RegisterPhytosanitaryCertificate(
                row.PhytosanitaryCertificateDate!.Value,
                row.PhytosanitaryCertificateNumber!,
                row.SupplierId is { } sid && names.Suppliers.TryGetValue(sid, out var s) ? s.Name : null,
                null,
                string.IsNullOrWhiteSpace(row.SourceReference) ? "Seed store" : $"Seed store ({row.SourceReference})",
                row.PlantId is { } pid ? names.Plants.GetValueOrDefault(pid, row.Description) : row.Description,
                row.OriginCountry)))
            .OrderByDescending(item => item.CertificateDate)
            .ThenBy(item => item.CertificateNumber, StringComparer.Ordinal)];
    }

    /// <summary>Phytosanitary certificates replaced or taken off, oldest first, when either the change or the certificate falls in these days.</summary>
    internal static async Task<List<RegisterCertificateChange>> CertificateChangesAsync(
        HortiplannerDbContext db, Names names, DateOnly from, DateOnly to, TimeProvider clock, CancellationToken cancellationToken)
    {
        var (start, before) = Bounds(from, to, clock);
        var rows = await db.RecordCorrections.AsNoTracking()
            .Where(change => change.ConsignmentId == null
                && ((change.CorrectedAt >= start && change.CorrectedAt < before) || (change.PreviousDate >= from && change.PreviousDate <= to)))
            .OrderBy(change => change.CorrectedAt)
            .ThenBy(change => change.Id)
            .Select(change => new
            {
                Change = change,
                Batch = db.Batches.Where(batch => batch.Id == change.BatchId).Select(batch => new { batch.TraceabilityCode, batch.PlantId, batch.SupplierId }).FirstOrDefault(),
                Stock = db.SeedStock.Where(stock => stock.Id == change.SeedStockId).Select(stock => new { stock.PlantId, stock.Description, stock.SourceReference, stock.SupplierId }).FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        return rows.ConvertAll(row => new RegisterCertificateChange(
            row.Change.PreviousNumber!, row.Change.PreviousDate, row.Change.NewNumber, row.Change.NewDate, row.Change.Reason, row.Change.CorrectedAt, Person(names, row.Change.CorrectedBy),
            row.Change.BatchId,
            row.Batch?.TraceabilityCode ?? (string.IsNullOrWhiteSpace(row.Stock?.SourceReference) ? "Seed store" : $"Seed store ({row.Stock.SourceReference})"),
            (row.Batch?.PlantId ?? row.Stock?.PlantId) is { } plantId ? names.Plants.GetValueOrDefault(plantId, "Unknown plant") : row.Stock?.Description ?? "Unknown plant",
            (row.Batch?.SupplierId ?? row.Stock?.SupplierId) is { } supplierId && names.Suppliers.TryGetValue(supplierId, out var supplier) ? supplier.Name : null));
    }

    internal static async Task<List<RegisterReceived>> ReceivedAsync(HortiplannerDbContext db, Names names, DateOnly from, DateOnly to, CancellationToken cancellationToken)
    {
        var received = await db.Set<ReceivedPassport>().AsNoTracking()
            .Where(passport => passport.ReceivedOn >= from && passport.ReceivedOn <= to)
            .OrderByDescending(passport => passport.ReceivedOn)
            .ThenByDescending(passport => passport.Id)
            .ToListAsync(cancellationToken);
        var batches = await BatchesAsync(db, received.Select(passport => passport.BatchId).OfType<Guid>().Distinct().ToList(), cancellationToken);
        var stockIds = received.Select(passport => passport.SeedStockId).OfType<Guid>().Distinct().ToList();
        var stock = stockIds.Count == 0
            ? []
            : await db.SeedStock.AsNoTracking()
                .Where(item => stockIds.Contains(item.Id))
                .ToDictionaryAsync(item => item.Id, item => new { item.PlantId, item.Description, item.SourceReference }, cancellationToken);

        return received.ConvertAll(passport =>
        {
            var supplier = names.Suppliers.GetValueOrDefault(passport.SupplierId, ("Unknown supplier", null));
            if (passport.BatchId is { } batchId && batches.TryGetValue(batchId, out var batch))
            {
                return new RegisterReceived(
                    passport.Id, passport.ReceivedOn, supplier.Name, supplier.Registration,
                    batchId, batch.Code, names.Plants.GetValueOrDefault(batch.PlantId, "Unknown plant"),
                    passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.PartE, passport.Status, Person(names, passport.RecordedBy));
            }

            var item = passport.SeedStockId is { } sid ? stock.GetValueOrDefault(sid) : null;
            var plantName = item?.PlantId is { } pid
                ? names.Plants.GetValueOrDefault(pid, item.Description)
                : item?.Description ?? passport.PartA;
            var label = string.IsNullOrWhiteSpace(item?.SourceReference) ? "Seed store" : $"Seed store ({item.SourceReference})";
            return new RegisterReceived(
                passport.Id, passport.ReceivedOn, supplier.Name, supplier.Registration,
                null, label, plantName,
                passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.PartE, passport.Status, Person(names, passport.RecordedBy));
        });
    }

    internal static async Task<List<RegisterExamination>> ExaminationsAsync(HortiplannerDbContext db, Names names, DateOnly from, DateOnly to, TimeProvider clock, CancellationToken cancellationToken, bool withoutNames = false)
    {
        var (start, before) = Bounds(from, to, clock);
        var examinations = await db.Events.AsNoTracking()
            .Where(e => e.Type == EventType.Examined && e.OccurredAt >= start && e.OccurredAt < before && !db.Events.Any(correction => correction.CorrectsEventId == e.Id))
            .OrderByDescending(e => e.OccurredAt)
            .ThenByDescending(e => e.Id)
            .Select(e => new { e.Id, e.OccurredAt, e.ContainerId, e.RecordedBy, e.Payload })
            .ToListAsync(cancellationToken);
        var trayIds = examinations.Select(e => e.ContainerId).OfType<Guid>().Distinct().ToList();
        var trays = await TrayCodesAsync(db, trayIds, cancellationToken);
        var contents = await ContentsAsync(db, trayIds, cancellationToken);
        var snapshots = examinations.ToDictionary(e => e.Id, e => PlantHealth.BatchesExamined(e.Payload));
        var batchIds = snapshots.Values.OfType<IEnumerable<Guid>>().SelectMany(ids => ids).Distinct().ToArray();
        var codes = await db.Batches.AsNoTracking().Where(batch => batchIds.Contains(batch.Id))
            .ToDictionaryAsync(batch => batch.Id, batch => batch.TraceabilityCode, cancellationToken);

        return examinations.ConvertAll(e =>
        {
            var (findings, forPassport, kind) = ExaminationDetails(e.Payload, withoutNames);
            var present = snapshots[e.Id] is { } ids
                ? ids.Where(codes.ContainsKey).Select(id => codes[id]).Order(StringComparer.Ordinal).ToList()
                : e.ContainerId is { } trayId ? InTrayAt(contents[trayId], e.OccurredAt) : [];
            return new RegisterExamination(e.Id, e.OccurredAt, e.ContainerId is { } id ? trays.GetValueOrDefault(id) : null, present, Person(names, e.RecordedBy), findings, forPassport, kind);
        });
    }

    private sealed record Movement(Guid BatchId, string BatchCode, int Change, DateTimeOffset At);

    /// <summary>
    /// Every standing movement of plants in and out of each tray, with the adjustments its counts absorbed, to know which
    /// batches were in it at a time.
    /// </summary>
    private static async Task<ILookup<Guid, Movement>> ContentsAsync(HortiplannerDbContext db, List<Guid> trayIds, CancellationToken cancellationToken)
    {
        var rows = await db.EventLines.AsNoTracking()
            .Where(line => trayIds.Contains(line.ContainerId) && !db.Events.Any(correction => correction.CorrectsEventId == line.EventId))
            .Join(db.Events, line => line.EventId, e => e.Id, (line, e) => new { line.ContainerId, line.BatchId, line.QuantityChange, At = line.EffectiveAt ?? e.OccurredAt })
            .Join(db.Batches, row => row.BatchId, batch => batch.Id, (row, batch) => new { row.ContainerId, row.BatchId, batch.TraceabilityCode, row.QuantityChange, row.At })
            .ToListAsync(cancellationToken);
        // A count's adjustments keep its number true when earlier work arrives after it; they take effect at the count.
        var adjustments = await db.CountAdjustments.AsNoTracking()
            .Where(adjustment => trayIds.Contains(adjustment.ContainerId)
                && !db.Events.Any(c => c.CorrectsEventId == adjustment.EventId || c.CorrectsEventId == adjustment.CountEventId))
            .Join(db.Events, adjustment => adjustment.CountEventId, count => count.Id, (adjustment, count) => new { adjustment.ContainerId, adjustment.BatchId, adjustment.QuantityChange, At = count.OccurredAt })
            .Join(db.Batches, row => row.BatchId, batch => batch.Id, (row, batch) => new { row.ContainerId, row.BatchId, batch.TraceabilityCode, row.QuantityChange, row.At })
            .ToListAsync(cancellationToken);

        return rows.Concat(adjustments).ToLookup(row => row.ContainerId, row => new Movement(row.BatchId, row.TraceabilityCode, row.QuantityChange, row.At));
    }

    private static List<string> InTrayAt(IEnumerable<Movement> movements, DateTimeOffset at) =>
        [.. movements
            .Where(movement => movement.At <= at)
            .GroupBy(movement => (movement.BatchId, movement.BatchCode))
            .Where(batch => batch.Sum(movement => movement.Change) > 0)
            .Select(batch => batch.Key.BatchCode)
            .Order(StringComparer.Ordinal)];

    private static Task<Dictionary<Guid, string>> TrayCodesAsync(HortiplannerDbContext db, List<Guid> ids, CancellationToken cancellationToken) =>
        db.Containers.AsNoTracking()
            .Where(container => ids.Contains(container.Id))
            .ToDictionaryAsync(container => container.Id, container => container.LabelCode, cancellationToken);

    private static async Task<Dictionary<Guid, (Guid ConsignmentId, int Consignment, int Package, DateOnly SentOn)>> PackagesAsync(HortiplannerDbContext db, List<Guid> ids, CancellationToken cancellationToken) =>
        (await db.Set<ConsignmentPackage>().AsNoTracking()
            .Where(package => ids.Contains(package.Id))
            .Join(db.Consignments, package => package.ConsignmentId, consignment => consignment.Id, (package, consignment) => new { package.Id, package.ConsignmentId, Consignment = consignment.Number, Package = package.Number, consignment.SentOn })
            .ToListAsync(cancellationToken))
        .ToDictionary(row => row.Id, row => (row.ConsignmentId, row.Consignment, row.Package, row.SentOn));
}
