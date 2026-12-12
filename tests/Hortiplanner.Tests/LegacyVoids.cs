using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Hortiplanner.Tests;

/// <summary>
/// Purchases voided before voiding was refused while batches or sown seed came from them. Those records still exist, so
/// how costs and seed stock treat them is still tested.
/// </summary>
internal static class LegacyVoids
{
    public static async Task VoidAsync(TwoPersonNursery nursery, Guid purchaseId)
    {
        await using var scope = nursery.App.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var now = DateTimeOffset.UtcNow;
        await db.Purchases.Where(purchase => purchase.Id == purchaseId)
            .ExecuteUpdateAsync(set => set.SetProperty(purchase => purchase.VoidedAt, now), TestContext.Current.CancellationToken);
        var lineIds = db.PurchaseLines.Where(line => line.PurchaseId == purchaseId).Select(line => line.Id);
        await db.SeedStock.Where(stock => stock.PurchaseLineId != null && lineIds.Contains(stock.PurchaseLineId.Value))
            .ExecuteUpdateAsync(set => set.SetProperty(stock => stock.FinancialVoidedAt, now), TestContext.Current.CancellationToken);
    }
}
