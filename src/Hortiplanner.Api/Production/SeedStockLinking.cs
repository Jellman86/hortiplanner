using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Production;

/// <summary>
/// Links an unlinked manual <see cref="SeedStock"/> entry to an existing non-voided <see cref="PurchaseLineKind.Seed"/>
/// purchase line so it inherits the invoice's cost, supplier and retained document without losing any batches already
/// sown from it. If the purchase line already has an untouched placeholder stock record auto-created on invoice upload,
/// that placeholder is cleanly retired in the same transaction.
/// </summary>
internal static class SeedStockLinking
{
    internal sealed record LinkSeedStockPurchaseRequest(Guid PurchaseLineId, bool FillMissingDetails = true);

    internal sealed record LinkSeedStockResult(Guid SeedStockId, Guid PurchaseId, Guid PurchaseLineId, bool ReplacedPlaceholder);

    private sealed record Change(string? Before, string? After);

    public static Task<IResult> LinkPurchaseLineEndpointAsync(
        Guid id,
        LinkSeedStockPurchaseRequest request,
        HttpContext http,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken) =>
        LinkPurchaseLineAsync(id, request, user, db, cancellationToken, AppLanguage.Resolve(http));

    public static async Task<IResult> LinkPurchaseLineAsync(
        Guid id,
        LinkSeedStockPurchaseRequest request,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        CancellationToken cancellationToken,
        string lang = AppLanguage.English)
    {
        if (request.PurchaseLineId == Guid.Empty)
        {
            return TypedResults.BadRequest();
        }

        var line = await db.PurchaseLines.AsNoTracking().FirstOrDefaultAsync(row => row.Id == request.PurchaseLineId, cancellationToken);
        if (line is null)
        {
            return TypedResults.NotFound();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockPurchaseAndStockAsync(id, line, db, cancellationToken);

        var stock = await db.SeedStock.FirstOrDefaultAsync(row => row.Id == id, cancellationToken);
        if (stock is null)
        {
            return TypedResults.NotFound();
        }

        var (purchase, validationError) = await ValidateLinkAsync(stock, line, lang, db, cancellationToken);
        if (validationError is not null)
        {
            return validationError;
        }

        var (retired, refused) = await RetireUnusedPlaceholderAsync(stock.Id, line.Id, db, cancellationToken);
        if (refused is not null)
        {
            return refused;
        }

        var changes = await ApplyLinkAsync(stock, purchase!, line, retired, request.FillMissingDetails, db, cancellationToken);
        db.CatalogueChanges.Add(new CatalogueChange
        {
            Entity = nameof(SeedStock),
            EntityKey = stock.Id.ToString(),
            Action = "Modified",
            ChangedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
            Changes = JsonSerializer.Serialize(changes),
        });

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Ok(new LinkSeedStockResult(stock.Id, purchase!.Id, line.Id, retired is not null));
    }

    private static async Task<(Purchase? Purchase, IResult? Refusal)> ValidateLinkAsync(
        SeedStock stock,
        PurchaseLine line,
        string lang,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (stock.SetAsideAt is not null)
        {
            return (null, TypedResults.Conflict(new SeedStockEndpoints.SeedStockRefused(
                "SeedStockSetAside",
                ServerText.Get(lang, "seedStock.setAsideLink"))));
        }

        if (stock.OwnSavedSeed)
        {
            return (null, TypedResults.Conflict(new SeedStockEndpoints.SeedStockRefused("OwnSavedSeed", ServerText.Get(lang, "seedStock.ownSavedLink"))));
        }

        if (stock.PurchaseLineId is not null && stock.FinancialVoidedAt is null)
        {
            return (null, TypedResults.Conflict(new SeedStockEndpoints.SeedStockRefused("AlreadyLinked")));
        }

        var purchase = await db.Purchases.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == line.PurchaseId && p.VoidedAt == null, cancellationToken);
        if (purchase is null || line.Kind != PurchaseLineKind.Seed || line.NotForNursery)
        {
            return (null, TypedResults.Conflict(new SeedStockEndpoints.SeedStockRefused("PurchaseLineUnavailable")));
        }

        if (await db.Batches.AnyAsync(batch => batch.PurchaseLineId == line.Id, cancellationToken))
        {
            return (null, TypedResults.Conflict(new SeedStockEndpoints.SeedStockRefused("LineHasDirectBatches")));
        }

        return (purchase, null);
    }

    private static async Task LockPurchaseAndStockAsync(Guid stockId, PurchaseLine line, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        // Lock purchases before seed_stock (matching PurchaseCorrections) and lock all involved seed_stock IDs in sorted order.
        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM purchases WHERE id = {0} FOR UPDATE", [line.PurchaseId], cancellationToken);

        var placeholderId = await db.SeedStock.AsNoTracking()
            .Where(row => row.PurchaseLineId == line.Id && row.Id != stockId)
            .Select(row => (Guid?)row.Id)
            .FirstOrDefaultAsync(cancellationToken);
        var lockIds = placeholderId is { } existingId ? new[] { stockId, existingId } : [stockId];
        await SeedStockAccounting.LockStockAsync(db, lockIds, cancellationToken);
    }

    private static async Task<((Guid Id, string Description)? Retired, IResult? Refused)> RetireUnusedPlaceholderAsync(
        Guid targetStockId,
        Guid lineId,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var existing = await db.SeedStock.FirstOrDefaultAsync(row => row.PurchaseLineId == lineId, cancellationToken);
        if (existing is null || existing.Id == targetStockId)
        {
            return (null, null);
        }

        // Only retire a verified untouched auto-created placeholder (no manual request fingerprint, no user-set location/notes,
        // no audit edits, and no photos, sowings, adjustments, manual costs or passports).
        var isMaintained = existing.RequestFingerprint is not null
            || existing.LocationId is not null
            || existing.Notes is not null
            || await db.CatalogueChanges.AnyAsync(
                c => c.Entity == nameof(SeedStock) && c.EntityKey == existing.Id.ToString() && c.Action != nameof(EntityState.Added),
                cancellationToken);
        var hasUsage = isMaintained
            || await db.SeedStockPhotos.AnyAsync(photo => photo.SeedStockId == existing.Id, cancellationToken)
            || await db.Batches.AnyAsync(b => b.SeedStockId == existing.Id, cancellationToken)
            || await db.SeedStockAdjustments.AnyAsync(a => a.SeedStockId == existing.Id, cancellationToken)
            || await db.SeedStockCosts.AnyAsync(c => c.SeedStockId == existing.Id, cancellationToken)
            || await db.Set<ReceivedPassport>().AnyAsync(p => p.SeedStockId == existing.Id, cancellationToken);

        if (hasUsage)
        {
            return (null, TypedResults.Conflict(new SeedStockEndpoints.SeedStockRefused("LineAlreadyUsed")));
        }

        var retired = (existing.Id, existing.Description);
        db.SeedStock.Remove(existing);
        // Flush removal before setting PurchaseLineId on the target row so the unique index is never violated.
        await db.SaveChangesAsync(cancellationToken);
        return (retired, null);
    }

    private static async Task<Dictionary<string, Change>> ApplyLinkAsync(
        SeedStock stock,
        Purchase purchase,
        PurchaseLine line,
        (Guid Id, string Description)? retiredPlaceholder,
        bool fillMissingDetails,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var label = string.IsNullOrWhiteSpace(purchase.Reference)
            ? $"{line.Description} ({line.Id})"
            : $"{purchase.Reference}: {line.Description} ({line.Id})";
        var changes = new Dictionary<string, Change>(StringComparer.Ordinal)
        {
            ["Purchase line"] = new(null, label),
        };

        if (retiredPlaceholder is { } retired)
        {
            changes["Merged unused placeholder"] = new($"{retired.Description} ({retired.Id})", stock.Id.ToString());
        }

        stock.PurchaseLineId = line.Id;
        stock.FinancialVoidedAt = null;

        if (!fillMissingDetails)
        {
            return changes;
        }

        if (stock.SupplierId is null)
        {
            var supplierName = await db.Suppliers.AsNoTracking()
                .Where(s => s.Id == purchase.SupplierId)
                .Select(s => s.Name)
                .FirstOrDefaultAsync(cancellationToken);
            stock.SupplierId = purchase.SupplierId;
            changes["Supplier"] = new(null, supplierName);
        }

        if (string.IsNullOrWhiteSpace(stock.SupplierDocumentRef) && !string.IsNullOrWhiteSpace(purchase.Reference))
        {
            stock.SupplierDocumentRef = purchase.Reference;
            changes["Supplier reference"] = new(null, purchase.Reference);
        }

        return changes;
    }
}
