using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// Which bought seed still needs its received plant passport recorded. Where we stand, the alerts, Missing details, the
/// inspection report and Ask Hortiplanner all ask here, so they always agree.
/// </summary>
internal static class MissingSeedPassports
{
    /// <summary>Regulated seed with no passport or certificate, while any of it is left or plants sown from it are growing.</summary>
    /// <param name="stillGrowing">Packets with plants growing now, from <see cref="StillGrowing"/>.</param>
    internal static bool Applies(SeedStockReads.SeedStockResponse packet, IReadOnlySet<Guid> stillGrowing) =>
        !packet.OwnSavedSeed
        && packet.PassportRequirement == SeedPassportRequirement.Required
        && !packet.HasValidPassport
        && (packet.Status is SeedStockAccounting.SeedStockStatus.Held or SeedStockAccounting.SeedStockStatus.PartlySown || stillGrowing.Contains(packet.Id));

    /// <summary>The packets these growing batches were sown from. Plants for personal use don't count.</summary>
    internal static HashSet<Guid> StillGrowing(IEnumerable<Batch> growing) =>
        growing.Where(batch => batch.Purpose != BatchPurpose.PersonalUse).Select(batch => batch.SeedStockId).OfType<Guid>().ToHashSet();

    internal static async Task<HashSet<Guid>> StillGrowingAsync(IEnumerable<ContainerStock> growing, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var batchIds = growing.Select(row => row.BatchId).Distinct().ToArray();
        return batchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(batch => batchIds.Contains(batch.Id) && batch.SeedStockId != null && batch.Purpose != BatchPurpose.PersonalUse)
                .Select(batch => batch.SeedStockId!.Value)
                .ToHashSetAsync(cancellationToken);
    }
}
