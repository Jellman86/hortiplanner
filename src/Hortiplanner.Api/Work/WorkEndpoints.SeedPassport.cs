using Hortiplanner.Api.Data;
using Hortiplanner.Api.Passports;

namespace Hortiplanner.Api.Work;

internal static partial class WorkEndpoints
{
    private static ReceivedPassport? SeedPassport(StartBatchRequest request, Guid batchId, Guid userId, TimeProvider clock)
    {
        if (request.Source is not (BatchSource.SeedLot or BatchSource.BoughtIn) || request.SupplierId is not { } supplier || request.SeedPassport is not { } details)
        {
            return null;
        }

        var partA = Clean(details.PartA);
        var partB = Clean(details.PartB);
        var partC = Clean(details.PartC);
        var partD = Clean(details.PartD)?.ToUpperInvariant();
        var partE = Clean(details.PartE);
        var partCMissing = request.Source == BatchSource.SeedLot && partC is null;
        if (partA is null || partB is not { Length: <= LongestShortText } || partCMissing || partC?.Length > LongestShortText || partD is null
            || partA.Length > LongestShortText || partE?.Length > LongestShortText
            || !PassportParts.Botanical(partA) || !PassportParts.Country(partD)
            || details.ReceivedOn < new DateOnly(1900, 1, 1)
            || details.ReceivedOn > DateOnly.FromDateTime(clock.GetLocalNow().DateTime)
            || details.ReceivedOn > DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(request.OccurredAt, clock.LocalTimeZone).DateTime))
        {
            return null;
        }

        return new ReceivedPassport
        {
            BatchId = request.Source == BatchSource.SeedLot && request.SeedStockId is not null ? null : batchId,
            SeedStockId = request.Source == BatchSource.SeedLot ? request.SeedStockId : null,
            SupplierId = supplier,
            ReceivedOn = details.ReceivedOn,
            PartA = partA,
            PartB = partB,
            PartC = partC,
            PartD = partD,
            PartE = partE,
            RecordedBy = userId,
        };
    }

    internal sealed record SeedPassportDetails(DateOnly ReceivedOn, string PartA, string PartB, string? PartC, string PartD, string? PartE = null);
}
