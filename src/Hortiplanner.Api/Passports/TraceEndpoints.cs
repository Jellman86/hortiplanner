using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// Trace-back and trace-forward for one batch, as an inspector or APHA would ask for it: where the plants came from,
/// every passport received with them, what was done to them and where, and who they went to.
/// Work that was undone is left out; corrected work shows as corrected.
/// </summary>
internal static class TraceEndpoints
{
    private const int MostMatches = 30;
    private const string Escape = "\\";

    /// <summary>Work done to a whole container, which applies to every batch in it at the time.</summary>
    private static readonly EventType[] ContainerWork =
        [EventType.Treated, EventType.Examined, EventType.Moved, EventType.Germinated, EventType.Ready, EventType.Note, EventType.StockCounted];

    public static void MapTraceEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/trace", FindAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        app.MapGet("/api/batches/{id:guid}/trace", TraceAsync).RequireAuthorization(AccountServices.OwnerPolicy).Produces<BatchTrace>();
    }

    private static string EscapeLike(string value) =>
        value.Replace(Escape, Escape + Escape, StringComparison.Ordinal)
            .Replace("%", Escape + "%", StringComparison.Ordinal)
            .Replace("_", Escape + "_", StringComparison.Ordinal);

    /// <summary>
    /// Batches by traceability code, a tray they have been in, plant name, a seed lot or reference, a received
    /// passport's code, the supplier (including passport and seed-marketing registrations), or who plants were sent
    /// to, with or without a passport. Newest first.
    /// </summary>
    private static async Task<List<TraceMatch>> FindAsync(HortiplannerDbContext db, TimeProvider clock, string? q = null, CancellationToken cancellationToken = default)
    {
        var text = q?.Trim() ?? "";
        var batches = db.Batches.AsNoTracking();

        if (text.Length > 0)
        {
            var exact = EscapeLike(text);
            var contains = $"%{exact}%";
            var inContainer = db.EventLines
                .Where(line => db.Containers.Any(container => container.Id == line.ContainerId && EF.Functions.ILike(container.LabelCode, exact, Escape)))
                .Select(line => line.BatchId);

            var wentTo = WentTo(db, contains, DateOnly.FromDateTime(clock.GetLocalNow().DateTime));
            var (directFromSource, affectedFromSource) = await AffectedBySupplierQueryAsync(db, contains, cancellationToken);

            var ordered = batches
                .Where(batch => EF.Functions.ILike(batch.TraceabilityCode, exact, Escape)
                    || inContainer.Contains(batch.Id)
                    || db.Plants.Any(plant => plant.Id == batch.PlantId
                        && (EF.Functions.ILike(plant.CommonName, contains, Escape)
                            || EF.Functions.ILike(plant.Variety!, contains, Escape)
                            || EF.Functions.ILike(plant.BotanicalName!, contains, Escape)))
                    || affectedFromSource.Contains(batch.Id)
                    || wentTo.Contains(batch.Id))
                // Keep direct matches ahead of propagated descendants so a deep recall tree never hides the source batch.
                .OrderByDescending(batch => directFromSource.Contains(batch.Id)
                    || EF.Functions.ILike(batch.TraceabilityCode, exact, Escape)
                    || inContainer.Contains(batch.Id)
                    || wentTo.Contains(batch.Id))
                .ThenByDescending(batch => batch.CreatedAt)
                .ThenByDescending(batch => batch.Id);

            return await ProjectMatchesAsync(ordered, db, cancellationToken);
        }

        return await ProjectMatchesAsync(batches.OrderByDescending(batch => batch.CreatedAt).ThenByDescending(batch => batch.Id), db, cancellationToken);
    }

    /// <summary>Batches with plants on a passport, a consignment that has gone, or an invoice, for somebody of this name.</summary>
    private static IQueryable<Guid> WentTo(HortiplannerDbContext db, string contains, DateOnly today) =>
        db.IssuedPassports
            .Where(passport => EF.Functions.ILike(passport.IssuedTo, contains, Escape))
            .Select(passport => passport.BatchId)
            .Union(db.Consignments
                .Where(consignment => consignment.NotSentAt == null && consignment.SentOn <= today && EF.Functions.ILike(consignment.SentTo, contains, Escape))
                .SelectMany(consignment => consignment.Packages)
                .SelectMany(package => package.Lines)
                .Select(line => line.BatchId))
            .Union(db.Invoices
                .Where(invoice => invoice.Kind == InvoiceKind.Invoice && EF.Functions.ILike(invoice.CustomerName, contains, Escape))
                .SelectMany(invoice => invoice.Lines)
                .Where(line => line.BatchId != null)
                .Select(line => line.BatchId!.Value));

    private static async Task<List<TraceMatch>> ProjectMatchesAsync(IQueryable<Batch> ordered, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var raw = await ordered
            .Take(MostMatches)
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
            {
                batch.Id,
                batch.TraceabilityCode,
                plant.CommonName,
                plant.Variety,
                batch.Source,
                StartedAt = db.Events
                    .Where(e => e.Lines.Any(line => line.BatchId == batch.Id) && !db.Events.Any(correction => correction.CorrectsEventId == e.Id))
                    .Min(e => (DateTimeOffset?)(e.CorrectsEventId == null ? e.OccurredAt : db.Events.Where(original => original.Id == e.CorrectsEventId).Select(original => original.OccurredAt).First()))
                    ?? batch.CreatedAt,
            })
            .ToListAsync(cancellationToken);

        var unknownStart = await ProductionEndpoints.BatchesWithUnknownStartDateAsync(raw.ConvertAll(row => row.Id), db, cancellationToken);
        return raw.ConvertAll(row =>
        {
            var unknown = unknownStart.Contains(row.Id);
            return new TraceMatch(row.Id, row.TraceabilityCode, row.CommonName, row.Variety, row.Source, unknown ? null : row.StartedAt, unknown);
        });
    }

    private static async Task<(Guid[] Direct, List<Guid> Affected)> AffectedBySupplierQueryAsync(HortiplannerDbContext db, string contains, CancellationToken cancellationToken)
    {
        var receivedCode = db.Set<ReceivedPassport>()
            .Where(passport => passport.BatchId != null && EF.Functions.ILike(passport.PartC!, contains, Escape))
            .Select(passport => passport.BatchId!.Value);
        var stockReceivedCode = db.Set<ReceivedPassport>()
            .Where(passport => passport.SeedStockId != null && EF.Functions.ILike(passport.PartC!, contains, Escape))
            .Select(passport => passport.SeedStockId!.Value);
        var fromSupplier = db.Suppliers
            .Where(supplier => EF.Functions.ILike(supplier.Name, contains, Escape)
                || EF.Functions.ILike(supplier.PassportRegistrationNumber!, contains, Escape)
                || EF.Functions.ILike(supplier.OtherRegistrations!, contains, Escape))
            .Select(supplier => supplier.Id);
        var receivedFromSupplier = db.Set<ReceivedPassport>()
            .Where(passport => passport.BatchId != null && fromSupplier.Contains(passport.SupplierId))
            .Select(passport => passport.BatchId!.Value);
        var stockFromSupplier = db.Set<ReceivedPassport>()
            .Where(passport => passport.SeedStockId != null && fromSupplier.Contains(passport.SupplierId))
            .Select(passport => passport.SeedStockId!.Value);
        var matchingStock = db.SeedStock
            .Where(stock => EF.Functions.ILike(stock.SourceReference!, contains, Escape)
                || (stock.SupplierId != null && fromSupplier.Contains(stock.SupplierId.Value)))
            .Select(stock => stock.Id);

        var byBatchReference = db.Batches.AsNoTracking()
            .Where(batch => EF.Functions.ILike(batch.SourceReference!, contains, Escape))
            .Select(batch => batch.Id);
        var byBatch = db.Batches.AsNoTracking()
            .Where(batch => receivedCode.Contains(batch.Id)
                || receivedFromSupplier.Contains(batch.Id)
                || (batch.SupplierId != null && fromSupplier.Contains(batch.SupplierId.Value)))
            .Select(batch => batch.Id);
        var byStock = db.Batches.AsNoTracking()
            .Where(batch => batch.SeedStockId != null
                && (stockReceivedCode.Contains(batch.SeedStockId.Value)
                    || stockFromSupplier.Contains(batch.SeedStockId.Value)
                    || matchingStock.Contains(batch.SeedStockId.Value)))
            .Select(batch => batch.Id);
        var sourceRoots = await byBatchReference.Union(byBatch).Union(byStock).ToArrayAsync(cancellationToken);
        var affected = sourceRoots.Length == 0 ? [] : await BatchAncestry.DescendantIds(db, sourceRoots).ToListAsync(cancellationToken);
        return (sourceRoots, affected);
    }

    private static async Task<IResult> TraceAsync(Guid id, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        if (await LoadOriginAsync(id, db, cancellationToken) is not { } origin)
        {
            return TypedResults.NotFound();
        }

        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var paths = await PlacePaths.LoadAsync(db, cancellationToken);
        var (steps, containers) = await LoadWorkAsync(id, db, store, paths, cancellationToken);
        var sales = await LoadSalesAsync(id, db, cancellationToken);

        var totals = new TraceTotals(
            Lost: -steps.Where(step => step.Type == EventType.Lost).Sum(step => step.Quantity ?? 0),
            Sold: -steps.Where(step => step.Type == EventType.Sold).Sum(step => step.Quantity ?? 0),
            Now: containers.Sum(container => container.Now));

        var startSteps = steps.Where(step => step.Type is EventType.Sown or EventType.Received or EventType.CuttingsTaken).ToList();
        var startDateUnknown = startSteps.Count > 0 && startSteps.All(step => ProductionEndpoints.IsStartDateUnknown(step.Details));

        return TypedResults.Ok(origin with
        {
            // When the plants were sown or arrived, which can be before the batch reached the server; null if unknown.
            StartedAt = startDateUnknown ? null : steps.Count > 0 ? steps.Min(step => step.OccurredAt) : origin.StartedAt,
            StartDateUnknown = startDateUnknown,
            ReceivedPassports = await LoadPassportsAsync(id, db, cancellationToken),
            Corrections = await LoadCorrectionsAsync(id, db, cancellationToken),
            IssuedPassports = await LoadIssuedAsync(id, db, cancellationToken),
            Containers = containers,
            Steps = steps,
            Sales = sales,
            Totals = totals,
            Descendants = await LoadDescendantsAsync(id, today, db, store, paths, cancellationToken),
            Deliveries = (await OnwardDeliveries.LoadAsync([id], today, db, cancellationToken)).For([id]),
        });
    }

    /// <summary>Every descendant batch propagated from this one, with current stock, places and recipients for recall tracing.</summary>
    private static async Task<List<TraceDescendant>> LoadDescendantsAsync(
        Guid rootId,
        DateOnly today,
        HortiplannerDbContext db,
        EventStore store,
        Dictionary<Guid, string> paths,
        CancellationToken cancellationToken)
    {
        var descendantIds = (await BatchAncestry.DescendantIds(db, [rootId]).ToListAsync(cancellationToken))
            .Where(batchId => batchId != rootId)
            .Distinct()
            .ToArray();
        if (descendantIds.Length == 0)
        {
            return [];
        }

        var ordered = await LoadOrderedDescendantsAsync(rootId, descendantIds, db, cancellationToken);
        var stock = await store.GetStockForBatchesAsync(descendantIds, cancellationToken);
        var containerIds = stock.Select(row => row.ContainerId).Distinct().ToList();
        var placements = containerIds.Count == 0 ? [] : await store.GetPlacementsAsync(containerIds, cancellationToken);
        var stockByBatch = stock.ToLookup(row => row.BatchId);
        var deliveries = await OnwardDeliveries.LoadAsync(descendantIds, today, db, cancellationToken);

        return ordered.ConvertAll(item =>
        {
            var batchStock = stockByBatch[item.Id].ToList();
            var places = batchStock
                .Select(row => placements.GetValueOrDefault(row.ContainerId)?.LocationId is { } place ? paths.GetValueOrDefault(place) : null)
                .OfType<string>()
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .Order(StringComparer.OrdinalIgnoreCase)
                .ToList();
            return new TraceDescendant(
                item.Id,
                item.Code,
                item.CommonName,
                item.Variety,
                item.ParentCode,
                item.Depth,
                batchStock.Sum(row => row.Quantity),
                batchStock.Any(row => row.NotCounted),
                places,
                RecipientNames(deliveries.For([item.Id])));
        });
    }

    private sealed record OrderedDescendant(Guid Id, string Code, string CommonName, string? Variety, string? ParentCode, int Depth);

    private static async Task<List<OrderedDescendant>> LoadOrderedDescendantsAsync(
        Guid rootId, Guid[] descendantIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var rows = await db.Batches.AsNoTracking()
            .Where(batch => descendantIds.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
            {
                batch.Id,
                EffectiveParentId = batch.ParentBatchId.HasValue
                    ? batch.ParentBatchId
                    : batch.SeedStockId != null
                        ? db.SeedStock.Where(stock => stock.Id == batch.SeedStockId).Select(stock => stock.ParentBatchId).FirstOrDefault()
                        : null,
                batch.TraceabilityCode,
                batch.CreatedAt,
                plant.CommonName,
                plant.Variety,
            })
            .ToListAsync(cancellationToken);

        var parentCodes = await db.Batches.AsNoTracking()
            .Where(batch => batch.Id == rootId || descendantIds.Contains(batch.Id))
            .ToDictionaryAsync(batch => batch.Id, batch => batch.TraceabilityCode, cancellationToken);
        var byParent = rows.ToLookup(row => row.EffectiveParentId);
        var ordered = new List<OrderedDescendant>();
        var seen = new HashSet<Guid> { rootId };
        var frontier = new Queue<(Guid Id, int Depth)>();
        frontier.Enqueue((rootId, 0));
        while (frontier.Count > 0)
        {
            var (current, depth) = frontier.Dequeue();
            foreach (var child in byParent[current].OrderBy(row => row.CreatedAt).ThenBy(row => row.TraceabilityCode, StringComparer.Ordinal))
            {
                if (!seen.Add(child.Id)) continue;
                ordered.Add(new OrderedDescendant(child.Id, child.TraceabilityCode, child.CommonName, child.Variety,
                    child.EffectiveParentId is { } pid ? parentCodes.GetValueOrDefault(pid) : null, depth + 1));
                frontier.Enqueue((child.Id, depth + 1));
            }
        }

        return ordered;
    }

    private static List<string> RecipientNames(List<OnwardDeliveries.OnwardRecipient> deliveries) =>
        [.. deliveries
            .Where(delivery => !delivery.Credited)
            .SelectMany(delivery => delivery.BilledTo is { } billed ? new[] { delivery.Recipient, billed } : [delivery.Recipient])
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Order(StringComparer.OrdinalIgnoreCase)];

    /// <summary>Where the batch came from: its plant, source, supplier and purchase, and the batches either side of it.</summary>
    private static async Task<BatchTrace?> LoadOriginAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var origin = await db.Batches
            .AsNoTracking()
            .Where(batch => batch.Id == id)
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
            {
                Batch = batch,
                Plant = plant,
                Stock = db.SeedStock
                    .Where(stock => stock.Id == batch.SeedStockId)
                    .Select(stock => new { stock.SourceReference, stock.SupplierId, stock.PhytosanitaryCertificateNumber, stock.PhytosanitaryCertificateDate, stock.SupplierPassportAskedOn, stock.SupplierPassportAskedNote })
                    .FirstOrDefault(),
                Purchase = db.PurchaseLines
                    .Where(line => line.Id == batch.PurchaseLineId)
                    .Join(db.Purchases, line => line.PurchaseId, purchase => purchase.Id, (line, purchase) => new TracePurchase(purchase.Id, purchase.PurchasedOn, purchase.Reference))
                    .FirstOrDefault(),
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (origin is null)
        {
            return null;
        }

        var supplier = await LoadSupplierAsync(origin.Batch.SupplierId, origin.Stock?.SupplierId, db, cancellationToken);
        var sourceReference = string.IsNullOrWhiteSpace(origin.Batch.SourceReference)
            ? origin.Stock?.SourceReference
            : origin.Batch.SourceReference;

        var (parentLink, childrenLinks) = await LoadRelatedBatchesAsync(id, origin.Batch, db, cancellationToken);

        return new BatchTrace(
            origin.Batch.Id, origin.Batch.TraceabilityCode,
            new TracePlant(origin.Plant.Id, origin.Plant.CommonName, origin.Plant.Variety, origin.Plant.BotanicalName, origin.Plant.XylellaHost),
            origin.Batch.Source, sourceReference, origin.Batch.MotherPlant, origin.Batch.OriginCountry, origin.Batch.SowBy,
            origin.Batch.MotherPlantId is { } motherId ? new TraceMother(motherId, origin.Batch.MotherPlant ?? string.Empty, origin.Batch.CuttingsRound ?? 0) : null,
            origin.Batch.SownAs, origin.Batch.SownAmount, origin.Batch.PacketShare, origin.Batch.PacketSays,
            origin.Batch.CreatedAt, supplier, origin.Purchase, parentLink, childrenLinks,
            [], [], [], [], [], [], new TraceTotals(0, 0, 0), origin.Batch.Purpose,
            PhytosanitaryCertificateNumber: origin.Batch.PhytosanitaryCertificateNumber ?? origin.Stock?.PhytosanitaryCertificateNumber,
            PhytosanitaryCertificateDate: origin.Batch.PhytosanitaryCertificateDate ?? origin.Stock?.PhytosanitaryCertificateDate,
            SupplierPassportAskedOn: origin.Batch.SupplierPassportAskedOn ?? origin.Stock?.SupplierPassportAskedOn,
            SupplierPassportAskedNote: origin.Batch.SupplierPassportAskedNote ?? origin.Stock?.SupplierPassportAskedNote,
            CertificateChanges: await RecordCorrections.CertificateChangesAsync(id, origin.Batch.SeedStockId, db, cancellationToken));
    }

    private static Task<TraceSupplier?> LoadSupplierAsync(Guid? batchSupplierId, Guid? stockSupplierId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var supplierId = batchSupplierId.HasValue ? batchSupplierId : stockSupplierId;
        return supplierId is { } resolvedId
            ? db.Suppliers
                .AsNoTracking()
                .Where(row => row.Id == resolvedId)
                .Select(row => new TraceSupplier(row.Id, row.Name, row.PassportRegistrationNumber, row.OtherRegistrations))
                .FirstOrDefaultAsync(cancellationToken)
            : Task.FromResult<TraceSupplier?>(null);
    }

    private static async Task<(TraceBatchLink? Parent, List<TraceBatchLink> Children)> LoadRelatedBatchesAsync(
        Guid id, Batch current, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var effectiveParentId = current.ParentBatchId
            ?? (current.SeedStockId is { } sid
                ? await db.SeedStock.AsNoTracking().Where(stock => stock.Id == sid).Select(stock => stock.ParentBatchId).FirstOrDefaultAsync(cancellationToken)
                : null);

        var related = await db.Batches
            .AsNoTracking()
            .Where(batch => batch.Id == effectiveParentId
                || batch.ParentBatchId == id
                || (batch.SeedStockId != null && db.SeedStock.Any(stock => stock.Id == batch.SeedStockId && stock.ParentBatchId == id)))
            .OrderBy(batch => batch.CreatedAt)
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new { Link = new TraceBatchLink(batch.Id, batch.TraceabilityCode, plant.CommonName, plant.Variety), batch.Id })
            .ToListAsync(cancellationToken);

        return (
            related.Find(batch => batch.Id == effectiveParentId)?.Link,
            related.Where(batch => batch.Id != effectiveParentId).Select(batch => batch.Link).ToList());
    }

    /// <summary>Corrections to the batch's details, oldest first, each with what it was before and after.</summary>
    /// <summary>Passports issued for the batch, oldest first, each as it was printed and with who it went to.</summary>
    private static Task<List<TraceIssued>> LoadIssuedAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.IssuedPassports
            .AsNoTracking()
            .Where(passport => passport.BatchId == id)
            .OrderBy(passport => passport.CreatedAt)
            .Select(passport => new TraceIssued(
                passport.Id,
                passport.IssuedOn,
                passport.Quantity,
                passport.IssuedTo,
                db.Containers.Where(container => container.Id == passport.ContainerId).Select(container => container.LabelCode).First(),
                passport.PartA,
                passport.PartB,
                passport.PartC,
                passport.PartD,
                passport.OriginRule,
                passport.VoidedOn,
                passport.VoidReason))
            .ToListAsync(cancellationToken);

    private static async Task<List<TraceCorrection>> LoadCorrectionsAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var key = id.ToString();
        var rows = await db.CatalogueChanges
            .AsNoTracking()
            .Where(change => change.Entity == nameof(Batch) && change.EntityKey == key)
            .OrderBy(change => change.ChangedAt)
            .Select(change => new
            {
                change.ChangedAt,
                ChangedBy = db.Users.Where(user => user.Id == change.ChangedBy).Select(user => user.UserName).FirstOrDefault(),
                change.Changes,
            })
            .ToListAsync(cancellationToken);

        return rows
            .SelectMany(row => JsonSerializer.Deserialize<Dictionary<string, CorrectedValue>>(row.Changes)!
                .Select(field => new TraceCorrection(row.ChangedAt, row.ChangedBy, field.Key, field.Value.Before, field.Value.After)))
            .ToList();
    }

    private static async Task<List<TracePassport>> LoadPassportsAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var stockId = await db.Batches.AsNoTracking().Where(batch => batch.Id == id).Select(batch => batch.SeedStockId).FirstOrDefaultAsync(cancellationToken);
        return await db.Set<ReceivedPassport>()
            .AsNoTracking()
            .Where(passport => passport.BatchId == id || (stockId != null && passport.SeedStockId == stockId))
            .OrderBy(passport => passport.ReceivedOn)
            .Join(db.Suppliers, passport => passport.SupplierId, supplier => supplier.Id, (passport, supplier) => new TracePassport(
                passport.ReceivedOn,
                supplier.Name,
                passport.PartA,
                passport.PartB,
                passport.PartC,
                passport.PartD,
                passport.PartE,
                passport.Status))
            .ToListAsync(cancellationToken);
    }

    /// <summary>Invoices that took plants of this batch, with whether a credit note later cancelled them.</summary>
    private static async Task<List<TraceSale>> LoadSalesAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var rows = await db.InvoiceLines
            .AsNoTracking()
            .Where(line => line.BatchId == id)
            .Join(db.Invoices.Where(invoice => invoice.Kind == InvoiceKind.Invoice), line => line.InvoiceId, invoice => invoice.Id, (line, invoice) => new
            {
                invoice.Id,
                invoice.Number,
                invoice.IssuedOn,
                invoice.CustomerName,
                line.Quantity,
                Cancelled = db.Invoices.Any(credit => credit.CreditsInvoiceId == invoice.Id),
            })
            .ToListAsync(cancellationToken);

        return rows
            .GroupBy(row => row.Id)
            .Select(group => new TraceSale(group.Key, group.First().Number, group.First().IssuedOn, group.First().CustomerName, group.Sum(row => row.Quantity), group.First().Cancelled))
            .OrderBy(sale => sale.Number)
            .ToList();
    }

    /// <summary>
    /// Everything recorded about the batch, oldest first, and the containers it has been in. Work done to a container
    /// counts while the batch was in it: from its first arrival until it last left, or until now if some are still there.
    /// </summary>
    private static async Task<(List<TraceStep> Steps, List<TraceContainer> Containers)> LoadWorkAsync(
        Guid id,
        HortiplannerDbContext db,
        EventStore store,
        Dictionary<Guid, string> paths,
        CancellationToken cancellationToken)
    {
        var lines = await db.EventLines
            .AsNoTracking()
            .Where(line => line.BatchId == id && !db.Events.Any(correction => correction.CorrectsEventId == line.EventId))
            .Select(line => new BatchLine(line.EventId, line.ContainerId, line.QuantityChange))
            .ToListAsync(cancellationToken);

        var containerIds = lines.Select(line => line.ContainerId).Distinct().ToList();
        var lineEventIds = lines.Select(line => line.EventId).Distinct().ToList();
        var events = await LoadEventsAsync(db, lineEventIds, containerIds, cancellationToken);

        // A split names the new container, which may never have held this batch.
        var named = containerIds.Concat(events.Select(e => e.ContainerId).OfType<Guid>()).Distinct().ToList();
        var labels = await db.Containers
            .AsNoTracking()
            .Where(container => named.Contains(container.Id))
            .ToDictionaryAsync(container => container.Id, cancellationToken);
        var rows = await store.GetStockForBatchesAsync([id], cancellationToken);
        var stock = rows.ToDictionary(row => row.ContainerId, row => row.Quantity);
        var notCounted = rows.Where(row => row.NotCounted).Select(row => row.ContainerId).ToHashSet();
        var placements = await store.GetPlacementsAsync(containerIds, cancellationToken);

        var times = events.ToDictionary(e => e.Id, e => e.At);
        var windows = lines
            .GroupBy(line => line.ContainerId)
            .ToDictionary(
                group => group.Key,
                group => (From: group.Min(line => times[line.EventId]), Until: stock.ContainsKey(group.Key) ? (DateTimeOffset?)null : group.Max(line => times[line.EventId])));

        var steps = events
            .Where(e => lineEventIds.Contains(e.Id) || Applies(e, id, windows))
            .Select(e => StepOf(e, lines, labels, paths))
            .ToList();

        var containers = containerIds
            .Select(containerId => new TraceContainer(
                labels[containerId].LabelCode,
                labels[containerId].Kind,
                stock.GetValueOrDefault(containerId),
                placements.GetValueOrDefault(containerId)?.LocationId is { } place ? paths.GetValueOrDefault(place) : null,
                notCounted.Contains(containerId)))
            .OrderBy(container => container.LabelCode, StringComparer.Ordinal)
            .ToList();

        return (steps, containers);
    }

    /// <summary>Standing events with a line for the batch, and work done to the containers it has been in.</summary>
    private static async Task<List<StandingEvent>> LoadEventsAsync(HortiplannerDbContext db, List<Guid> lineEventIds, List<Guid> containerIds, CancellationToken cancellationToken)
    {
        var standing = db.Events.AsNoTracking().Where(e => !db.Events.Any(correction => correction.CorrectsEventId == e.Id));
        var ofBatch = standing.Where(e => lineEventIds.Contains(e.Id));
        var onItsContainers = standing
            .Where(e => e.ContainerId != null && containerIds.Contains(e.ContainerId.Value) && !e.Lines.Any())
            .Where(e => ContainerWork.Contains(e.Type) || (e.Type == EventType.Corrected && e.LocationId != null));

        var rows = await ofBatch
            .Union(onItsContainers)
            .Select(e => new
            {
                e.Id,
                e.Type,
                e.OccurredAt,
                e.RecordedAt,
                e.ContainerId,
                e.LocationId,
                e.Payload,
                RecordedBy = db.Users.Where(user => user.Id == e.RecordedBy).Select(user => user.UserName).FirstOrDefault(),
                OriginalType = db.Events.Where(original => original.Id == e.CorrectsEventId).Select(original => (EventType?)original.Type).FirstOrDefault(),
                OriginalAt = db.Events.Where(original => original.Id == e.CorrectsEventId).Select(original => (DateTimeOffset?)original.OccurredAt).FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        // A correction that replaced work stands where the original stood, as the original kind of work.
        return rows
            .Select(row => new StandingEvent(
                row.Id,
                row.OriginalType is { } originalType ? originalType : row.Type,
                row.OriginalAt is { } originalAt ? originalAt : row.OccurredAt,
                row.ContainerId,
                row.LocationId,
                row.Payload,
                row.RecordedBy,
                row.RecordedAt,
                Corrected: row.OriginalType is not null))
            .OrderBy(e => e.At)
            .ThenBy(e => e.RecordedAt)
            .ToList();
    }

    private static bool Applies(StandingEvent work, Guid batchId, Dictionary<Guid, (DateTimeOffset From, DateTimeOffset? Until)> windows)
    {
        if (work.ContainerId is not { } containerId || !windows.TryGetValue(containerId, out var window) || work.At < window.From || work.At > window.Until)
        {
            return false;
        }

        // A stock count is of one batch.
        return work.Type != EventType.StockCounted || EventStore.CountOf(work.Payload)?.BatchId == batchId;
    }

    private static TraceStep StepOf(StandingEvent work, List<BatchLine> lines, Dictionary<Guid, Container> containers, Dictionary<Guid, string> paths)
    {
        var own = lines.Where(line => line.EventId == work.Id).ToList();
        var into = own.Where(line => line.QuantityChange > 0).ToList();
        var outOf = own.Where(line => line.QuantityChange < 0
            || (line.QuantityChange == 0
                && work.Type is EventType.PrickedOut or EventType.PottedOn
                && line.ContainerId != work.ContainerId)).ToList();

        // Moving plants into a new container shows how many went in; anything else shows the change.
        var moved = into.Count > 0 && outOf.Count > 0;
        int? quantity = own.Count == 0 ? null : moved ? into.Sum(line => line.QuantityChange) : own.Sum(line => line.QuantityChange);
        var where = work.ContainerId ?? own.FirstOrDefault()?.ContainerId;

        return new TraceStep(
            work.Id,
            work.Type,
            work.At,
            where is { } containerId ? containers[containerId].LabelCode : null,
            moved ? containers[outOf[0].ContainerId].LabelCode : null,
            quantity,
            work.LocationId is { } place ? paths.GetValueOrDefault(place) : null,
            work.RecordedBy,
            JsonSerializer.Deserialize<JsonElement>(work.Payload),
            work.Corrected);
    }

    private sealed record BatchLine(Guid EventId, Guid ContainerId, int QuantityChange);

    private sealed record StandingEvent(Guid Id, EventType Type, DateTimeOffset At, Guid? ContainerId, Guid? LocationId, string Payload, string? RecordedBy, DateTimeOffset RecordedAt, bool Corrected);

    internal sealed record TraceMatch(Guid BatchId, string TraceabilityCode, string CommonName, string? Variety, BatchSource Source, DateTimeOffset? StartedAt, bool StartDateUnknown = false);

    internal sealed record TracePlant(Guid Id, string CommonName, string? Variety, string? BotanicalName, bool? XylellaHost);

    internal sealed record TraceSupplier(Guid Id, string Name, string? PassportRegistrationNumber, string? OtherRegistrations = null);

    internal sealed record TracePurchase(Guid Id, DateOnly PurchasedOn, string? Reference);

    internal sealed record TraceBatchLink(Guid Id, string TraceabilityCode, string CommonName, string? Variety);

    internal sealed record TraceDescendant(
        Guid Id,
        string TraceabilityCode,
        string CommonName,
        string? Variety,
        string? ParentCode,
        int Depth,
        int Now,
        bool NotCounted,
        IReadOnlyList<string> Places,
        IReadOnlyList<string> Recipients);

    internal sealed record TracePassport(DateOnly ReceivedOn, string SupplierName, string PartA, string PartB, string? PartC, string PartD, string? PartE, ReceivedPassportStatus Status);

    /// <param name="NotCounted">Seed sown here that nobody has counted yet: Now is 0 because the number isn't known.</param>
    internal sealed record TraceContainer(string LabelCode, ContainerKind Kind, int Now, string? Place, bool NotCounted = false);

    /// <param name="LabelCode">The container the work happened in, or the plants went into.</param>
    /// <param name="FromLabelCode">For plants moved into a new container, the one they came from.</param>
    /// <param name="Quantity">Plants added (positive) or taken away (negative), or for a move how many moved.</param>
    internal sealed record TraceStep(
        Guid EventId,
        EventType Type,
        DateTimeOffset OccurredAt,
        string? LabelCode,
        string? FromLabelCode,
        int? Quantity,
        string? Place,
        string? RecordedBy,
        JsonElement Details,
        bool Corrected);

    internal sealed record TraceSale(Guid InvoiceId, int Number, DateOnly IssuedOn, string CustomerName, int Quantity, bool Cancelled);

    internal sealed record TraceTotals(int Lost, int Sold, int Now);

    /// <param name="Round">Which batch of cuttings from the mother this is: 1 for the first.</param>
    internal sealed record TraceMother(Guid Id, string Name, int Round);

    internal sealed record TraceIssued(Guid Id, DateOnly IssuedOn, int Quantity, string IssuedTo, string LabelCode, string PartA, string PartB, string PartC, string PartD, string OriginRule, DateOnly? VoidedOn = null, string? VoidReason = null);

    private sealed record CorrectedValue(string? Before, string? After);

    /// <param name="Field">What was corrected, such as "Country of origin". "Started" values are moments in ISO 8601.</param>
    internal sealed record TraceCorrection(DateTimeOffset ChangedAt, string? ChangedBy, string Field, string? Before, string? After);

    /// <param name="CertificateChanges">Phytosanitary certificates replaced or taken off, for the batch or the packet it was sown from.</param>
    /// <param name="Deliveries">Everyone sent plants of this batch, one line for each delivery, with or without a passport.</param>
    internal sealed record BatchTrace(
        Guid Id,
        string TraceabilityCode,
        TracePlant Plant,
        BatchSource Source,
        string? SourceReference,
        string? MotherPlant,
        string OriginCountry,
        DateOnly? SowBy,
        TraceMother? Mother,
        SownMeasure? SownAs,
        decimal? SownAmount,
        PacketShare? PacketShare,
        string? PacketSays,
        DateTimeOffset? StartedAt,
        TraceSupplier? Supplier,
        TracePurchase? Purchase,
        TraceBatchLink? Parent,
        IReadOnlyList<TraceBatchLink> Children,
        IReadOnlyList<TracePassport> ReceivedPassports,
        IReadOnlyList<TraceCorrection> Corrections,
        IReadOnlyList<TraceIssued> IssuedPassports,
        IReadOnlyList<TraceContainer> Containers,
        IReadOnlyList<TraceStep> Steps,
        IReadOnlyList<TraceSale> Sales,
        TraceTotals Totals,
        BatchPurpose Purpose = BatchPurpose.ForSale,
        IReadOnlyList<TraceDescendant>? Descendants = null,
        string? PhytosanitaryCertificateNumber = null,
        DateOnly? PhytosanitaryCertificateDate = null,
        DateOnly? SupplierPassportAskedOn = null,
        string? SupplierPassportAskedNote = null,
        bool StartDateUnknown = false,
        IReadOnlyList<OnwardDeliveries.OnwardRecipient>? Deliveries = null,
        IReadOnlyList<RecordCorrections.CertificateChange>? CertificateChanges = null);
}
