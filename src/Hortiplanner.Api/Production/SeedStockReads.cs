using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Production.SeedStockAccounting;

namespace Hortiplanner.Api.Production;

/// <summary>Read shaping for seed stock lists and detail views, keeping costs hidden from staff and bench sessions.</summary>
internal static class SeedStockReads
{
    internal enum PictureSource { Packet, Plant, Species }

    internal sealed record SeedPicture(PictureSource Source, Guid? PhotoId);

    internal sealed record SeedStockResponse(
        Guid Id,
        Guid? PlantId,
        string? PlantName,
        string? BotanicalName,
        string Description,
        Guid? PurchaseId,
        Guid? PurchaseLineId,
        Guid? SupplierId,
        string? SupplierName,
        Guid? LocationId,
        string? LocationName,
        SeedStockUnit Unit,
        decimal InitialAmount,
        decimal RemainingAmount,
        decimal UsedAmount,
        bool RemainingUncertain,
        SeedStockStatus Status,
        int BatchCount,
        bool UnitLocked,
        int? SeedsPerPacket,
        string? PacketSays,
        string? SourceReference,
        DateOnly? SowBy,
        string OriginCountry,
        string? SupplierDocumentRef,
        string? Notes,
        bool FinancialVoided,
        SeedPassportRequirement PassportRequirement,
        bool HasValidPassport,
        decimal? NetCost,
        decimal? Vat,
        CostAnswer? CostAnswer,
        DateOnly? AcquiredOn,
        DateTimeOffset CreatedAt,
        bool IsClosed = false,
        bool BalanceConfirmed = false,
        decimal? PurchaseLineQuantity = null,
        bool OwnSavedSeed = false,
        Guid? ParentBatchId = null,
        string? ParentBatchCode = null,
        bool SetAside = false,
        DateOnly? SupplierPassportAskedOn = null,
        string? SupplierPassportAskedNote = null,
        string? PhytosanitaryCertificateNumber = null,
        DateOnly? PhytosanitaryCertificateDate = null)
    {
        public string? LocationPath => LocationName;

        public SeedPicture? Picture { get; init; }
    }

    internal sealed record SeedStockBatchItem(
        Guid BatchId,
        string TraceabilityCode,
        string PlantName,
        decimal? Used,
        DateTimeOffset? SownAt);

    internal sealed record SeedStockAdjustmentItem(
        Guid Id,
        SeedStockAdjustmentKind Kind,
        decimal? Amount,
        string? Note,
        string RecordedBy,
        DateTimeOffset RecordedAt);

    internal sealed record SeedStockPassportItem(
        Guid Id,
        ReceivedPassportStatus Status,
        DateOnly ReceivedOn,
        string PartA,
        string PartB,
        string? PartC,
        string PartD,
        string? PartE);

    internal sealed record SeedStockDetailResponse(
        SeedStockResponse Item,
        IReadOnlyList<SeedStockBatchItem> Batches,
        IReadOnlyList<SeedStockAdjustmentItem> Adjustments,
        IReadOnlyList<SeedStockPassportItem> Passports,
        IReadOnlyList<RecordCorrections.CertificateChange> CertificateChanges);

    private sealed record CostSummary(decimal? NetCost, decimal? Vat, CostAnswer Answer, DateOnly AcquiredOn);

    private sealed record LookupData(
        Dictionary<Guid, (string Name, string? CommonName, string? BotanicalName)> Plants,
        Dictionary<Guid, string> Suppliers,
        Dictionary<Guid, string> Places,
        ILookup<Guid, StandingSeedUsage> Usages,
        ILookup<Guid, SeedStockAdjustment> Adjustments,
        HashSet<Guid> HeldPassports,
        Dictionary<Guid, LifecycleModels.PurchaseInfo> PurchaseLines,
        Dictionary<Guid, CostSummary> StandaloneCosts,
        Dictionary<Guid, string> ParentBatchCodes);

    internal static async Task<List<SeedStockResponse>> ShapeAsync(
        List<SeedStock> items,
        HortiplannerDbContext db,
        bool showCosts,
        CancellationToken cancellationToken,
        bool redactInvoiceDetails = false)
    {
        if (items.Count == 0)
        {
            return [];
        }

        var lookups = await LoadLookupsAsync(items, db, showCosts, cancellationToken);
        var ids = items.Select(item => item.Id).ToArray();
        var packets = await db.SeedStockPhotos
            .AsNoTracking()
            .Where(photo => ids.Contains(photo.SeedStockId) && photo.IsMain)
            .Select(photo => new { photo.SeedStockId, photo.Id })
            .ToDictionaryAsync(photo => photo.SeedStockId, photo => photo.Id, cancellationToken);
        var plantIds = lookups.Plants.Keys.ToArray();
        var pictures = await db.Plants.Where(p => plantIds.Contains(p.Id))
            .Select(p => new
            {
                p.Id,
                Own = db.PlantPhotos.Any(photo => photo.PlantId == p.Id),
                Species = !p.HideSpeciesPhoto
                    && (db.Species.Any(s => s.Id == p.SpeciesId && s.PhotoUrl != null)
                        || db.SpeciesPhotos.Any(photo => photo.SpeciesId == p.SpeciesId)),
            }).ToDictionaryAsync(p => p.Id, cancellationToken);
        return items.ConvertAll(item => ShapeItem(item, lookups, showCosts, redactInvoiceDetails) with
        {
            Picture = packets.TryGetValue(item.Id, out var photoId) ? new SeedPicture(PictureSource.Packet, photoId)
                : pictures.GetValueOrDefault(item.PlantId.GetValueOrDefault()) switch
                {
                    { Own: true } => new SeedPicture(PictureSource.Plant, null),
                    { Species: true } => new SeedPicture(PictureSource.Species, null),
                    _ => null,
                },
        });
    }

    internal static async Task<SeedStockDetailResponse?> GetDetailAsync(
        Guid id,
        HortiplannerDbContext db,
        bool showCosts,
        CancellationToken cancellationToken,
        bool redactInvoiceDetails = false)
    {
        var item = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.Id == id, cancellationToken);
        if (item is null)
        {
            return null;
        }

        var shaped = (await ShapeAsync([item], db, showCosts, cancellationToken, redactInvoiceDetails))[0];
        var standingUsage = await LoadStandingUsageAsync(db, [id], cancellationToken);
        var standingBatchIds = standingUsage.Select(row => row.BatchId).Distinct().ToArray();
        var batches = await LoadBatchItemsAsync(standingUsage, db, cancellationToken);
        var adjustments = await LoadAdjustmentItemsAsync(id, db, cancellationToken);
        var passports = await db.Set<ReceivedPassport>().AsNoTracking()
            .Where(passport => passport.SeedStockId == id
                || (passport.BatchId != null && standingBatchIds.Contains(passport.BatchId.Value)))
            .OrderByDescending(passport => passport.ReceivedOn)
            .ThenByDescending(passport => passport.Id)
            .Select(passport => new SeedStockPassportItem(
                passport.Id,
                passport.Status,
                passport.ReceivedOn,
                passport.PartA,
                passport.PartB,
                passport.PartC,
                passport.PartD,
                passport.PartE))
            .ToListAsync(cancellationToken);

        return new SeedStockDetailResponse(shaped, batches, adjustments, passports, await RecordCorrections.CertificateChangesAsync(null, id, db, cancellationToken));
    }

    private static async Task<LookupData> LoadLookupsAsync(
        List<SeedStock> items,
        HortiplannerDbContext db,
        bool showCosts,
        CancellationToken cancellationToken)
    {
        var stockIds = items.Select(item => item.Id).ToArray();
        var plantIds = items.Select(item => item.PlantId).OfType<Guid>().Distinct().ToArray();
        var supplierIds = items.Select(item => item.SupplierId).OfType<Guid>().Distinct().ToArray();
        var lineIds = items.Select(item => item.PurchaseLineId).OfType<Guid>().Distinct().ToArray();
        var parentBatchIds = items.Select(item => item.ParentBatchId).OfType<Guid>().Distinct().ToArray();

        var plants = plantIds.Length == 0
            ? []
            : await db.Plants.AsNoTracking()
                .Where(plant => plantIds.Contains(plant.Id))
                .ToDictionaryAsync(
                    plant => plant.Id,
                    plant => (FormatPlantName(plant.CommonName, plant.Variety), (string?)plant.CommonName, plant.BotanicalName),
                    cancellationToken);

        var suppliers = supplierIds.Length == 0
            ? []
            : await db.Suppliers.AsNoTracking()
                .Where(supplier => supplierIds.Contains(supplier.Id))
                .ToDictionaryAsync(supplier => supplier.Id, supplier => supplier.Name, cancellationToken);

        var places = await PlacePaths.LoadAsync(db, cancellationToken);
        var usageRows = await LoadStandingUsageAsync(db, stockIds, cancellationToken);
        var usages = usageRows.ToLookup(row => row.SeedStockId);
        var adjustments = (await db.SeedStockAdjustments.AsNoTracking()
            .Where(adjustment => stockIds.Contains(adjustment.SeedStockId))
            .ToListAsync(cancellationToken)).ToLookup(adjustment => adjustment.SeedStockId);

        var heldPassports = await LoadHeldPassportStocksAsync(stockIds, usageRows, db, cancellationToken);

        var purchaseLines = await LifecycleEndpoints.LoadPurchaseLinesAsync(lineIds, db, cancellationToken);

        var standaloneCosts = !showCosts
            ? []
            : await StandingCosts(db.SeedStockCosts.AsNoTracking())
                .Where(cost => stockIds.Contains(cost.SeedStockId) && cost.Answer != CostAnswer.Removed)
                .ToDictionaryAsync(
                    cost => cost.SeedStockId,
                    cost => new CostSummary(cost.NetCost, cost.Vat, cost.Answer, cost.AcquiredOn),
                    cancellationToken);

        var parentBatchCodes = parentBatchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(batch => parentBatchIds.Contains(batch.Id))
                .ToDictionaryAsync(batch => batch.Id, batch => batch.TraceabilityCode, cancellationToken);

        return new LookupData(plants, suppliers, places, usages, adjustments, heldPassports, purchaseLines, standaloneCosts, parentBatchCodes);
    }

    private static async Task<HashSet<Guid>> LoadHeldPassportStocksAsync(
        Guid[] stockIds,
        List<StandingSeedUsage> usageRows,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var standingBatchIds = usageRows.Select(row => row.BatchId).Distinct().ToArray();
        var heldBatchPassports = standingBatchIds.Length == 0
            ? []
            : (await db.Set<ReceivedPassport>().AsNoTracking()
                .Where(passport => passport.BatchId != null
                    && standingBatchIds.Contains(passport.BatchId.Value)
                    && passport.Status != ReceivedPassportStatus.NoLongerValid)
                .Select(passport => passport.BatchId!.Value)
                .Distinct()
                .ToListAsync(cancellationToken)).ToHashSet();

        var heldPassports = (await db.Set<ReceivedPassport>().AsNoTracking()
            .Where(passport => passport.SeedStockId != null
                && stockIds.Contains(passport.SeedStockId.Value)
                && passport.Status != ReceivedPassportStatus.NoLongerValid)
            .Select(passport => passport.SeedStockId!.Value)
            .Distinct()
            .ToListAsync(cancellationToken)).ToHashSet();

        if (heldBatchPassports.Count > 0)
        {
            foreach (var usage in usageRows.Where(row => heldBatchPassports.Contains(row.BatchId)))
            {
                heldPassports.Add(usage.SeedStockId);
            }
        }

        return heldPassports;
    }

    private static SeedStockResponse ShapeItem(SeedStock item, LookupData lookups, bool showCosts, bool redactInvoiceDetails)
    {
        var balance = Compute(item, lookups.Usages[item.Id].ToList(), lookups.Adjustments[item.Id].ToList());
        (string? plantName, string? commonName, string? botanicalName) = item.PlantId is { } plantId && lookups.Plants.TryGetValue(plantId, out var plantInfo)
            ? plantInfo
            : default;
        var requirement = item.OwnSavedSeed
            ? SeedPassportRequirement.NotRequired
            : SeedPassportRules.Evaluate(botanicalName, commonName, item.Description, item.Notes);
        var line = item.PurchaseLineId is { } lineId ? lookups.PurchaseLines.GetValueOrDefault(lineId) : null;
        var cost = showCosts ? ResolveCost(item, line, lookups.StandaloneCosts) : null;
        var sourceReference = redactInvoiceDetails
            ? LifecycleEndpoints.RedactSourceReference(item.SourceReference, line, item.SupplierDocumentRef, showCosts: false)
            : item.SourceReference;
        var purchaseLineQuantity = showCosts && !redactInvoiceDetails && line is { IsVoided: false, Quantity: { } qty } && item.FinancialVoidedAt is null
            ? (decimal?)qty
            : null;

        return new SeedStockResponse(
            item.Id, item.PlantId, plantName, botanicalName, item.Description,
            redactInvoiceDetails ? null : line?.PurchaseId, redactInvoiceDetails ? null : item.PurchaseLineId,
            item.SupplierId, item.SupplierId is { } supplierId ? lookups.Suppliers.GetValueOrDefault(supplierId) : null,
            item.LocationId, item.LocationId is { } locationId ? lookups.Places.GetValueOrDefault(locationId) : null,
            item.Unit, item.InitialAmount, balance.RemainingAmount, balance.UsedAmount, balance.RemainingUncertain,
            balance.Status, balance.BatchCount, balance.UnitLocked, item.SeedsPerPacket, item.PacketSays,
            sourceReference, item.SowBy, item.OriginCountry,
            redactInvoiceDetails ? null : item.SupplierDocumentRef, item.Notes, item.FinancialVoidedAt != null,
            requirement, lookups.HeldPassports.Contains(item.Id) || !string.IsNullOrWhiteSpace(item.PhytosanitaryCertificateNumber),
            cost?.NetCost, cost?.Vat, cost?.Answer, redactInvoiceDetails ? null : cost?.AcquiredOn,
            item.CreatedAt, balance.IsClosed, balance.BalanceConfirmed, purchaseLineQuantity,
            item.OwnSavedSeed, item.ParentBatchId,
            item.ParentBatchId is { } parentBatchId ? lookups.ParentBatchCodes.GetValueOrDefault(parentBatchId) : null,
            item.SetAsideAt != null,
            item.SupplierPassportAskedOn, item.SupplierPassportAskedNote,
            item.PhytosanitaryCertificateNumber, item.PhytosanitaryCertificateDate);
    }

    private static CostSummary? ResolveCost(SeedStock item, LifecycleModels.PurchaseInfo? line, Dictionary<Guid, CostSummary> standaloneCosts)
    {
        if (line is { IsVoided: false } && item.FinancialVoidedAt is null)
        {
            return new CostSummary(line.NetCost, line.Vat, CostAnswer.Amount, line.PurchasedOn);
        }

        return standaloneCosts.GetValueOrDefault(item.Id);
    }

    private static async Task<List<SeedStockBatchItem>> LoadBatchItemsAsync(
        List<StandingSeedUsage> usage,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (usage.Count == 0)
        {
            return [];
        }

        var batchIds = usage.Select(row => row.BatchId).ToArray();
        var usedByBatch = usage.ToDictionary(row => row.BatchId, row => row.Used);

        var rows = await db.Batches.AsNoTracking()
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
            {
                batch.Id,
                batch.TraceabilityCode,
                plant.CommonName,
                plant.Variety,
                SownAt = db.EventLines
                    .Where(line => line.BatchId == batch.Id)
                    .Join(db.Events, line => line.EventId, e => e.Id, (line, e) => (DateTimeOffset?)e.OccurredAt)
                    .Min(),
            })
            .OrderByDescending(row => row.SownAt)
            .ThenBy(row => row.TraceabilityCode)
            .ToListAsync(cancellationToken);

        return rows.ConvertAll(row => new SeedStockBatchItem(
            row.Id,
            row.TraceabilityCode,
            FormatPlantName(row.CommonName, row.Variety),
            usedByBatch.GetValueOrDefault(row.Id),
            row.SownAt));
    }

    private static async Task<List<SeedStockAdjustmentItem>> LoadAdjustmentItemsAsync(
        Guid stockId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var rows = await db.SeedStockAdjustments.AsNoTracking()
            .Where(adjustment => adjustment.SeedStockId == stockId)
            .OrderByDescending(adjustment => adjustment.RecordedAt)
            .ThenByDescending(adjustment => adjustment.Id)
            .Select(adjustment => new
            {
                adjustment.Id,
                adjustment.Kind,
                adjustment.Amount,
                adjustment.Note,
                adjustment.RecordedAt,
                User = db.Users.Where(user => user.Id == adjustment.RecordedBy).Select(user => user.UserName).FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        return rows.ConvertAll(row => new SeedStockAdjustmentItem(
            row.Id,
            row.Kind,
            row.Amount,
            row.Note,
            row.User ?? "Someone",
            row.RecordedAt));
    }

    private static string FormatPlantName(string commonName, string? variety) =>
        string.IsNullOrWhiteSpace(variety) ? commonName : $"{commonName} '{variety}'";
}
