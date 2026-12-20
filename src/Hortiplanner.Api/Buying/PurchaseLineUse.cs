using System.Security.Claims;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Microsoft.EntityFrameworkCore;
using static Hortiplanner.Api.Buying.PurchaseEndpoints;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Marking an invoice line as not for the nursery, such as things bought for the family garden, rather than voiding the
/// whole invoice. The line stays on the invoice so the record matches the paper; it never becomes stock, and whether it
/// counts in the money figures is a nursery setting. A line that batches or sown seed came from is nursery stock, so it
/// can't be marked. Seed from a marked line is set aside, and unmarking the line brings it back as it was.
/// </summary>
internal static class PurchaseLineUse
{
    internal const string LineInUse = "LineInUse";

    internal sealed record LineUseRequest(bool NotForNursery);

    public static async Task<IResult> SetAsync(
        Guid id,
        Guid lineId,
        LineUseRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        // Purchase first, then its seed stock, matching the lock order used when a purchase is changed or voided.
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM purchases WHERE id = {id} FOR UPDATE", cancellationToken);
        var purchase = await db.Purchases.Include(item => item.Lines).SingleOrDefaultAsync(item => item.Id == id, cancellationToken);
        var line = purchase?.Lines.FirstOrDefault(item => item.Id == lineId);
        if (purchase is not { VoidedAt: null } || line is null)
        {
            return TypedResults.NotFound();
        }

        if (line.NotForNursery == request.NotForNursery)
        {
            return TypedResults.NoContent();
        }

        var stock = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(row => row.PurchaseLineId == lineId, cancellationToken);
        if (stock is not null)
        {
            await SeedStockAccounting.LockStockAsync(db, [stock.Id], cancellationToken);
            stock = await db.SeedStock.SingleAsync(row => row.Id == stock.Id, cancellationToken);
        }

        if (request.NotForNursery)
        {
            if (await InUseAsync(lineId, stock?.Id, db, cancellationToken) is { } refused)
            {
                return TypedResults.Conflict(refused);
            }

            line.NotForNursery = true;
            if (stock is not null)
            {
                stock.SetAsideAt ??= DateTimeOffset.UtcNow;
            }
        }
        else
        {
            line.NotForNursery = false;
            if (stock is not null)
            {
                stock.SetAsideAt = null;
            }
            else if (line.Kind == PurchaseLineKind.Seed
                && !await db.Batches.AnyAsync(batch => batch.PurchaseLineId == lineId, cancellationToken))
            {
                // Its seed was never put in stock, so it goes in now, as it would have on a new invoice.
                var matcher = await PlantMatcher.LoadAsync(db, cancellationToken);
                db.SeedStock.Add(SeedStockAccounting.FromPurchaseLine(purchase, line, matcher, Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!)));
            }
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>Why a line is nursery stock that can't be marked as not for the nursery, or null if it can be.</summary>
    internal static async Task<PurchaseRefused?> InUseAsync(Guid lineId, Guid? stockId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.PurchaseLines.AnyAsync(line => line.Id == lineId && line.StockPotSizeId != null, cancellationToken))
        {
            return new PurchaseRefused(LineInUse, "Remove the pot link before setting this item aside.");
        }

        if (await db.Consumables.AnyAsync(c => c.PurchaseLineId == lineId, cancellationToken))
        {
            return new PurchaseRefused(LineInUse, "This item is linked to Consumables, so it counts as nursery stock.");
        }

        if (await db.Batches.AnyAsync(batch => batch.PurchaseLineId == lineId, cancellationToken))
        {
            return new PurchaseRefused(LineInUse, "A batch was started from this item, so it is nursery stock and can't be marked as not for the nursery.");
        }

        if (stockId is { } seedStockId && await db.Batches.AnyAsync(batch => batch.SeedStockId == seedStockId, cancellationToken))
        {
            return new PurchaseRefused(LineInUse, "Seed from this item has been sown, so it is nursery stock and can't be marked as not for the nursery.");
        }

        return null;
    }
}
