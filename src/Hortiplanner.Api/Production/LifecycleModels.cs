using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;

namespace Hortiplanner.Api.Production;

/// <summary>DTOs for the provenance-first plant lifecycle pipeline and single-crop timeline.</summary>
internal static class LifecycleModels
{
    internal enum LifecycleStage
    {
        SeedStore,
        Sown,
        Germinated,
        Growing,
        Ready,
        Sold,
        Finished,
    }

    internal enum LifecycleTimelineKind
    {
        ProvenanceGap,
        Purchase,
        SeedStock,
        SeedAdjustment,
        WorkEvent,
        Input,
        BatchCost,
        Sale,
        PassportIssued,
        PassportReceived,
    }

    internal enum LifecycleSegment
    {
        Office,
        Growing,
    }

    internal sealed record LifecycleBranchChip(Guid ContainerId, string LabelCode, int Quantity, string? PotSizeName, string? LocationName);

    internal sealed record TimelineMapShape(Guid LocationId, LocationKind Kind, bool Highlighted, IReadOnlyList<double[]> Points);

    internal sealed record TimelineLocationMedia(
        Guid LocationId,
        string LocationName,
        string LocationPath,
        LocationKind Kind,
        Guid? PhotoId,
        bool PhotoFromParent,
        bool OnPicture,
        IReadOnlyList<TimelineMapShape> MapShapes,
        string? PhotoSourceName = null);

    internal sealed record LifecycleSummary(
        string Kind,
        Guid Id,
        string Title,
        string? Variety,
        string? BotanicalName,
        Guid? PlantId,
        bool HasPhoto,
        LifecycleStage Stage,
        BatchSource? Source,
        Guid? SupplierId,
        string? SupplierName,
        Guid? PurchaseId,
        string? PurchaseReference,
        DateOnly? PurchasedOn,
        string? SourceReference,
        string? OriginCountry,
        DateOnly? SowBy,
        bool HasPurchaseLink,
        bool HasProvenanceGap,
        string? ProvenanceGapReason,
        bool PassportReady,
        bool ProvenanceComplete,
        bool IsFinished,
        decimal? SeedInitialAmount,
        decimal? SeedRemainingAmount,
        string? SeedUnit,
        int? SeedsPerPacket,
        int BatchCount,
        int ContainerCount,
        int GrowingNow,
        int GerminatedTotal,
        int LostTotal,
        int SoldTotal,
        bool NotCounted,
        decimal? TotalCost,
        decimal? UnitCost,
        IReadOnlyList<string> TraceabilityCodes,
        IReadOnlyList<string> ContainerLabels,
        DateTimeOffset? StartedAt,
        DateTimeOffset LatestActivityAt,
        bool SeedRemainingUncertain = false,
        bool NeedsSeedPassport = false,
        string? SeedStatus = null,
        BatchPurpose? Purpose = null,
        bool OwnSavedSeed = false,
        Guid? ParentBatchId = null,
        string? ParentBatchCode = null,
        IReadOnlyList<LifecyclePlace>? Places = null,
        bool OnPlantHealthHold = false,
        bool StartDateUnknown = false);

    /// <summary>A place where some of a crop's trays are now, with its photo and map position when it has them.</summary>
    internal sealed record LifecyclePlace(Guid LocationId, string Name, string Path, int Trays, TimelineLocationMedia? Media);

    internal sealed record LifecycleContainer(
        Guid ContainerId,
        string LabelCode,
        ContainerKind Kind,
        Guid BatchId,
        string TraceabilityCode,
        int Quantity,
        bool NotCounted,
        ProductionStage? Stage,
        Guid? LocationId,
        string? LocationName,
        Guid? PotSizeId,
        string? PotSizeName,
        bool Rough = false,
        BatchPurpose Purpose = BatchPurpose.ForSale);

    internal sealed record LifecycleBatch(
        Guid BatchId,
        string TraceabilityCode,
        Guid PlantId,
        string PlantName,
        BatchSource Source,
        DateTimeOffset? StartedAt,
        decimal? SeedStockUsed,
        string OriginCountry,
        string? SourceReference,
        DateOnly? SowBy,
        Guid? SupplierId,
        string? SupplierName,
        bool HasPurchaseLink,
        int GrowingNow,
        int LostTotal,
        int SoldTotal,
        SownMeasure? SownAs = null,
        decimal? SownAmount = null,
        PacketShare? PacketShare = null,
        string? PacketSays = null,
        int? SownQuantity = null,
        BatchPurpose Purpose = BatchPurpose.ForSale,
        bool StartDateUnknown = false);

    internal sealed record LifecycleTimelineItem(
        string Id,
        LifecycleTimelineKind Kind,
        LifecycleSegment Segment,
        DateTimeOffset OccurredAt,
        string StageLabel,
        string Headline,
        string? Delta,
        string? Detail,
        string? Actor,
        Guid? BatchId,
        string? TraceabilityCode,
        IReadOnlyList<Guid> BatchIds,
        Guid? ContainerId,
        string? ContainerLabel,
        Guid? EventId,
        EventType? EventType,
        int? Quantity,
        decimal? CostAmount,
        string? EditKind,
        string? ActionNeeded,
        IReadOnlyList<LifecycleBranchChip> Branches,
        string? StockBalanceAfter = null,
        string? PacketProgress = null,
        bool IsUnmeasuredSowing = false,
        string? HealthOutcome = null,
        bool CanUndo = false,
        Guid? PurchaseId = null,
        Guid? ReceiptId = null,
        TimelineLocationMedia? LocationMedia = null,
        SeedStockAdjustmentKind? AdjustmentKind = null,
        Guid? InputUseId = null);

    internal sealed record LifecycleDetail(
        LifecycleSummary Summary,
        Guid? FocusedBatchId,
        SeedStockReads.SeedStockResponse? SeedStock,
        IReadOnlyList<LifecycleBatch> Batches,
        IReadOnlyList<LifecycleContainer> Containers,
        IReadOnlyList<LifecycleTimelineItem> Timeline);

    internal sealed record OverviewData(
        List<SeedStockReads.SeedStockResponse> SeedStocks,
        List<Batch> Batches,
        Dictionary<Guid, PlantInfo> Plants,
        Dictionary<Guid, string> Suppliers,
        Dictionary<Guid, PurchaseInfo> PurchaseLines,
        Dictionary<Guid, List<ContainerStock>> StockByBatch,
        Dictionary<Guid, string> ContainerLabels,
        Dictionary<Guid, ProductionEndpoints.StageReached> StagesByContainer,
        Dictionary<Guid, BatchEventSummary> EventsByBatch,
        BatchCostings.Costings? Costings,
        bool VatRegistered,
        bool HasRegistrationNumber,
        HashSet<Guid> HeldContainerIds,
        HashSet<Guid> HeldBatchIds,
        HashSet<Guid> ActiveBatchIds,
        HashSet<Guid> AnsweredBatchIds,
        HashSet<Guid> AnsweredSeedStockIds,
        HashSet<Guid> HeldBatchPassportIds,
        Dictionary<Guid, DateTimeOffset> LatestSeedAdjustmentAt,
        bool PlacesMapEnabled = false,
        Dictionary<Guid, Guid>? LocationByContainer = null,
        LifecycleTimelineBuilder.LocationMediaResolver? PlaceMedia = null,
        bool PassportsOn = true);

    internal sealed record PlantInfo(Guid Id, string CommonName, string? Variety, string? BotanicalName, bool HasPhoto, bool IsArchived);

    internal sealed record PurchaseInfo(Guid LineId, Guid PurchaseId, DateOnly PurchasedOn, string? Reference, decimal NetCost, decimal Vat, bool IsVoided, IReadOnlyList<string> AllReferences, Guid? FirstReceiptId = null, int? Quantity = null);

    internal sealed record BatchEventSummary(int Germinated, int Lost, int Sold, DateTimeOffset? FirstAt, DateTimeOffset? LatestAt, int SownQuantity = 0, bool StartDateUnknown = false);
}
