using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Hortiplanner.Api.Settings;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Buying;

/// <summary>Money out. For the owner.</summary>
internal static class PurchaseEndpoints
{
    internal const int MaxReceiptBytes = 10 * 1024 * 1024;

    public static void MapPurchaseEndpoints(this IEndpointRouteBuilder app)
    {
        var purchases = app.MapGroup("/api/purchases").RequireAuthorization(AccountServices.OwnerPolicy).RequireFeature(NurseryFeature.Purchases);
        purchases.MapGet("/", ListAsync);
        purchases.MapGet("/{id:guid}", GetAsync).Produces<PurchaseResponse>();
        purchases.MapPost("/", AddAsync).Produces<PurchaseCreated>(StatusCodes.Status201Created);
        purchases.MapPost("/{id:guid}/paid", SetPaidAsync);
        purchases.MapPost("/{id:guid}/void", VoidAsync).Produces<PurchaseRefused>(StatusCodes.Status409Conflict);
        purchases.MapPost("/{id:guid}/lines/{lineId:guid}/not-for-nursery", PurchaseLineUse.SetAsync)
            .Produces<PurchaseRefused>(StatusCodes.Status409Conflict);
        purchases.MapPost("/{id:guid}/correct", PurchaseCorrections.CorrectAsync)
            .Produces<PurchaseCreated>(StatusCodes.Status201Created)
            .Produces<PurchaseCreated>()
            .Produces<PurchaseRefused>(StatusCodes.Status409Conflict);
        purchases.MapPost("/{id:guid}/receipts", AddReceiptAsync).Produces<PurchaseCreated>(StatusCodes.Status201Created);
        purchases.MapDelete("/{purchaseId:guid}/receipts/{receiptId:guid}", DeleteReceiptAsync);
        purchases.MapGet("/receipts/{id:guid}", GetReceiptAsync);
        purchases.MapPost("/receipts/{id:guid}/read", InvoiceReadEndpoint.ReadReceiptAsync)
            .Produces<InvoiceDraft>()
            .Produces<InvoiceReadEndpoint.ReadRefused>(StatusCodes.Status409Conflict);
        purchases.MapPost("/read-invoice", InvoiceReadEndpoint.ReadAsync)
            .Produces<InvoiceDraft>()
            .Produces<InvoiceReadEndpoint.ReadRefused>(StatusCodes.Status409Conflict);
        purchases.MapPost("/parse-seed-lines", ParseSeedLinesAsync).Produces<IReadOnlyList<ParsedSeedLine>>();
    }

    internal const int LongestVoidReason = 500;

    internal static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static bool IsMoney(decimal value) => value >= 0 && value == decimal.Round(value, 2);

    internal static bool IsValid(LineRequest line) =>
        Clean(line.Description) is not null
        && IsMoney(line.NetCost)
        && IsMoney(line.Vat)
        && Enum.IsDefined(line.Kind)
        && line.Quantity is null or > 0;

    internal static DateOnly LatestAllowedDate => DateOnly.FromDateTime(DateTime.UtcNow.AddDays(1));

    internal static async Task<List<PurchaseResponse>> ListAsync(HortiplannerDbContext db, bool includeVoided = false, Guid? supplierId = null, CancellationToken cancellationToken = default)
    {
        var purchases = await db.Purchases
            .AsNoTracking()
            .Include(purchase => purchase.Lines)
            .Where(purchase => (includeVoided || purchase.VoidedAt == null) && (supplierId == null || purchase.SupplierId == supplierId))
            .OrderByDescending(purchase => purchase.PurchasedOn)
            .ThenByDescending(purchase => purchase.Id)
            .ToListAsync(cancellationToken);

        return await ShapeAsync(purchases, db, cancellationToken);
    }

    internal static async Task<PurchaseResponse?> GetPurchaseAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var purchase = await db.Purchases
            .AsNoTracking()
            .Include(item => item.Lines)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        if (purchase is null)
        {
            return null;
        }

        var shaped = await ShapeAsync([purchase], db, cancellationToken);
        return shaped[0];
    }

    private static async Task<IResult> GetAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        await GetPurchaseAsync(id, db, cancellationToken) is { } purchase
            ? TypedResults.Ok(purchase)
            : TypedResults.NotFound();

    private static async Task<List<PurchaseResponse>> ShapeAsync(List<Purchase> purchases, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (purchases.Count == 0)
        {
            return [];
        }

        var supplierIds = purchases.Select(purchase => purchase.SupplierId).Distinct().ToArray();
        var purchaseIds = purchases.Select(purchase => purchase.Id).ToArray();
        var lineIds = purchases.SelectMany(purchase => purchase.Lines).Select(line => line.Id).ToArray();

        var supplierNames = await db.Suppliers
            .AsNoTracking()
            .Where(supplier => supplierIds.Contains(supplier.Id))
            .ToDictionaryAsync(supplier => supplier.Id, supplier => supplier.Name, cancellationToken);

        var supplierLogos = (await db.SupplierLogos
            .AsNoTracking()
            .Where(logo => supplierIds.Contains(logo.SupplierId))
            .Select(logo => logo.SupplierId)
            .ToListAsync(cancellationToken)).ToHashSet();

        var receiptRows = await db.PurchaseReceipts
            .AsNoTracking()
            .Where(receipt => purchaseIds.Contains(receipt.PurchaseId) && receipt.RemovedAt == null)
            .OrderBy(receipt => receipt.Id)
            .Select(receipt => new { receipt.Id, receipt.PurchaseId, receipt.ContentType })
            .ToListAsync(cancellationToken);

        var receipts = receiptRows.ToLookup(receipt => receipt.PurchaseId, receipt => new ReceiptSummary(receipt.Id, receipt.ContentType));

        var batchCounts = await db.Batches.AsNoTracking()
            .Where(batch => batch.PurchaseLineId != null && lineIds.Contains(batch.PurchaseLineId.Value))
            .GroupBy(batch => batch.PurchaseLineId!.Value)
            .ToDictionaryAsync(group => group.Key, group => group.Count(), cancellationToken);

        var voiderIds = purchases.Select(purchase => purchase.VoidedBy).OfType<Guid>().Distinct().ToArray();
        var voiderNames = voiderIds.Length == 0
            ? []
            : await db.Users.AsNoTracking()
                .Where(person => voiderIds.Contains(person.Id))
                .ToDictionaryAsync(person => person.Id, person => person.UserName ?? string.Empty, cancellationToken);

        var correctedIds = (await db.Purchases.AsNoTracking()
            .Where(purchase => purchase.ReplacesPurchaseId != null && purchaseIds.Contains(purchase.ReplacesPurchaseId.Value))
            .Select(purchase => purchase.ReplacesPurchaseId!.Value)
            .ToListAsync(cancellationToken)).ToHashSet();

        var (potNames, supplies) = await SupplyLinksAsync(purchases, lineIds, db, cancellationToken);
        var stockByLine = await db.SeedStock.AsNoTracking()
                .Where(stock => stock.PurchaseLineId != null && lineIds.Contains(stock.PurchaseLineId.Value))
                .ToDictionaryAsync(stock => stock.PurchaseLineId!.Value, stock => stock.Id, cancellationToken);

        return purchases.ConvertAll(purchase => ShapePurchase(purchase, supplierNames, supplierLogos, receipts, batchCounts, stockByLine, supplies, potNames) with
        {
            VoidedAt = purchase.VoidedAt,
            VoidedByName = purchase.VoidedBy is { } voider ? voiderNames.GetValueOrDefault(voider) : null,
            VoidReason = purchase.VoidReason,
            Corrected = correctedIds.Contains(purchase.Id),
        });
    }

    private static async Task<(Dictionary<Guid, string> PotNames, HashSet<Guid> Supplies)> SupplyLinksAsync(
        List<Purchase> purchases, Guid[] lineIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var potIds = purchases.SelectMany(p => p.Lines).Select(l => l.StockPotSizeId).OfType<Guid>().Distinct().ToArray();
        Dictionary<Guid, string> potNames = potIds.Length == 0 ? [] : await db.PotSizes.Where(p => potIds.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id, p => p.Name, cancellationToken);
        var supplies = await db.Consumables.Where(c => c.PurchaseLineId != null && lineIds.Contains(c.PurchaseLineId.Value))
            .Select(c => c.PurchaseLineId!.Value).ToHashSetAsync(cancellationToken);
        return (potNames, supplies);
    }

    private static PurchaseResponse ShapePurchase(
        Purchase purchase,
        Dictionary<Guid, string> supplierNames,
        HashSet<Guid> supplierLogos,
        ILookup<Guid, ReceiptSummary> receipts,
        Dictionary<Guid, int> batchCounts,
        Dictionary<Guid, Guid> stockByLine, HashSet<Guid> supplies, Dictionary<Guid, string> potNames)
    {
        var purchaseReceipts = receipts[purchase.Id].ToList();
        return new PurchaseResponse(
            purchase.Id,
            purchase.SupplierId,
            supplierNames[purchase.SupplierId],
            purchase.PurchasedOn,
            purchase.Reference,
            purchase.Notes,
            purchase.PaidOn,
            purchase.VoidedAt is not null,
            purchase.Lines.Sum(line => line.NetCost),
            purchase.Lines.Sum(line => line.Vat),
            purchase.Lines.OrderBy(line => line.Id).Select(line => new LineResponse(
                line.Id,
                line.Description,
                line.Quantity,
                line.NetCost,
                line.Vat,
                batchCounts.GetValueOrDefault(line.Id),
                line.Kind != PurchaseLineKind.Sundries,
                line.Kind,
                stockByLine.TryGetValue(line.Id, out var stockId) ? stockId : null,
                line.NotForNursery, supplies.Contains(line.Id), line.StockPotSizeId, line.PotsReceived,
                line.StockPotSizeId is { } potId ? potNames.GetValueOrDefault(potId) : null)).ToList(),
            purchaseReceipts.ConvertAll(receipt => receipt.Id),
            supplierLogos.Contains(purchase.SupplierId),
            purchaseReceipts);
    }

    private static async Task<IResult> AddAsync(PurchaseRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var id = request.Id ?? Guid.CreateVersion7();
        await store.LockRequestAsync(id, cancellationToken);
        var person = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (await db.Purchases.AsNoTracking().FirstOrDefaultAsync(purchase => purchase.Id == id, cancellationToken) is { } stored)
        {
            return stored.RecordedBy == person && string.Equals(stored.RequestFingerprint, RequestFingerprint.For(request), StringComparison.Ordinal)
                ? TypedResults.Ok(new PurchaseCreated(stored.Id)) : TypedResults.Conflict();
        }
        if (id == Guid.Empty || request.Lines.Count == 0 || !request.Lines.All(IsValid) || request.PurchasedOn > LatestAllowedDate)
        {
            return TypedResults.BadRequest();
        }

        if (!await ExplicitPlantsActiveAsync(request.Lines.Select(line => line.PlantId), db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        var purchase = new Purchase
        {
            Id = id,
            RequestFingerprint = RequestFingerprint.For(request),
            SupplierId = request.SupplierId,
            PurchasedOn = request.PurchasedOn,
            Reference = Clean(request.Reference),
            Notes = Clean(request.Notes),
            RecordedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
        };

        var seedPairs = AddRequestLines(purchase, request.Lines);
        db.Purchases.Add(purchase);

        if (seedPairs.Count > 0)
        {
            await AddSeedStockLinesAsync(purchase, seedPairs, person, db, cancellationToken);
        }

        try
        {
            await db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return TypedResults.Created($"/api/purchases/{purchase.Id}", new PurchaseCreated(purchase.Id));
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            return TypedResults.BadRequest();
        }
    }

    private static List<(PurchaseLine Line, LineRequest Request)> AddRequestLines(Purchase purchase, IReadOnlyList<LineRequest> lines)
    {
        var seedPairs = new List<(PurchaseLine Line, LineRequest Request)>();
        foreach (var line in lines)
        {
            var createdLine = new PurchaseLine { Description = line.Description.Trim(), Quantity = line.Quantity, NetCost = line.NetCost, Vat = line.Vat, Kind = line.ResolvedKind(), NotForNursery = line.NotForNursery };
            purchase.Lines.Add(createdLine);
            if (createdLine.Kind == PurchaseLineKind.Seed && !createdLine.NotForNursery)
            {
                seedPairs.Add((createdLine, line));
            }
        }

        return seedPairs;
    }

    private static async Task AddSeedStockLinesAsync(
        Purchase purchase,
        List<(PurchaseLine Line, LineRequest Request)> seedPairs,
        Guid person,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var matcher = await PlantMatcher.LoadAsync(db, cancellationToken);
        foreach (var (seedLine, seedRequest) in seedPairs)
        {
            db.SeedStock.Add(SeedStockAccounting.FromPurchaseLine(
                purchase,
                seedLine,
                matcher,
                person,
                seedRequest.PlantId,
                seedRequest.SeedStockDescription));
        }
    }

    private static async Task<IResult> SetPaidAsync(Guid id, PaidRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (request.PaidOn > LatestAllowedDate)
        {
            return TypedResults.BadRequest();
        }

        // Locked before it's read, so a purchase being changed meanwhile is paid in its corrected form, not the voided one.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlInterpolatedAsync($"SELECT 1 FROM purchases WHERE id = {id} FOR UPDATE", cancellationToken);

        if (await db.Purchases.FindAsync([id], cancellationToken) is not { VoidedAt: null } purchase)
        {
            return TypedResults.NotFound();
        }

        purchase.PaidOn = request.PaidOn;
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>
    /// Voids an invoice entered by mistake, such as one entered twice, giving a reason. It is refused while anything from
    /// it is still nursery stock: a batch started from it, sown seed, or seed still in stock with no other copy of the
    /// invoice to stand for it. A purchase that is only partly for the nursery is marked line by line instead, and a
    /// wrong one is changed.
    /// </summary>
    private static async Task<IResult> VoidAsync(Guid id, VoidRequest request, ClaimsPrincipal user, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var reason = Clean(request.Reason);
        if (reason is null || reason.Length > LongestVoidReason)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlInterpolatedAsync($"SELECT 1 FROM purchases WHERE id = {id} FOR UPDATE", cancellationToken);

        if (await db.Purchases.Include(p => p.Lines).FirstOrDefaultAsync(p => p.Id == id, cancellationToken) is not { } purchase)
        {
            return TypedResults.NotFound();
        }

        if (purchase.VoidedAt is not null)
        {
            return TypedResults.NoContent();
        }

        var ids = purchase.Lines.Select(l => l.Id).ToArray();
        var supplies = await db.Consumables.FromSql($"SELECT * FROM consumables WHERE purchase_line_id = ANY({ids}) FOR UPDATE").ToListAsync(cancellationToken);
        if (supplies.Any(c => !c.Archived))
        {
            return TypedResults.Conflict(new PurchaseRefused("LineInUse", "This purchase includes supplies in stock. Stop using them in Consumables before voiding it."));
        }

        // Serialise voids from this supplier so two copies cannot both turn each other into the last live copy.
        await db.Database.ExecuteSqlAsync(
            $"SELECT pg_advisory_xact_lock(hashtextextended('purchase-void:' || {purchase.SupplierId.ToString()}, 0))", cancellationToken);

        var (linkedStock, openStock, refused) = await CheckVoidAsync(purchase, db, cancellationToken);
        if (refused is not null)
        {
            return TypedResults.Conflict(refused);
        }

        var now = DateTimeOffset.UtcNow;
        // A restored item must never lead to a cancelled invoice.
        foreach (var supply in supplies)
        {
            supply.PurchaseLineId = null;
        }
        purchase.VoidedAt = now;
        purchase.VoidedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        purchase.VoidReason = reason;
        foreach (var stock in linkedStock)
        {
            stock.FinancialVoidedAt ??= now;
        }

        // The other copy of the invoice stands for this seed, so these copies are set aside rather than left in stock twice.
        foreach (var stock in openStock)
        {
            stock.SetAsideAt ??= now;
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>The seed stock bought on a purchase, locked, which of it is still open, and why voiding is refused, if it is.</summary>
    private static async Task<(List<SeedStock> Linked, List<SeedStock> Open, PurchaseRefused? Refused)> CheckVoidAsync(
        Purchase purchase,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (purchase.Lines.Any(l => l.StockPotSizeId != null))
        {
            return ([], [], new PurchaseRefused("LineInUse", "Remove the pot links on this purchase before voiding it."));
        }

        var lineIds = purchase.Lines.Select(line => line.Id).ToArray();
        if (await db.Batches.AnyAsync(batch => batch.PurchaseLineId != null && lineIds.Contains(batch.PurchaseLineId.Value), cancellationToken))
        {
            return ([], [], new PurchaseRefused("BatchesStarted", "A batch was started from this invoice, so it can't be voided. Change the invoice if it's wrong, or mark the items that aren't for the nursery."));
        }

        var stockIds = await db.SeedStock.AsNoTracking()
            .Where(stock => stock.PurchaseLineId != null && lineIds.Contains(stock.PurchaseLineId.Value))
            .Select(stock => stock.Id)
            .ToArrayAsync(cancellationToken);
        if (stockIds.Length == 0)
        {
            return ([], [], null);
        }

        await SeedStockAccounting.LockStockAsync(db, stockIds, cancellationToken);
        var linked = await db.SeedStock.Where(stock => stockIds.Contains(stock.Id)).ToListAsync(cancellationToken);
        if (await db.Batches.AnyAsync(batch => batch.SeedStockId != null && stockIds.Contains(batch.SeedStockId.Value), cancellationToken))
        {
            return (linked, [], new PurchaseRefused("SeedInUse", "Seed from this invoice has been sown, so it can't be voided. Change the invoice if it's wrong, or mark the items that aren't for the nursery."));
        }

        var closedIds = (await db.SeedStockAdjustments.AsNoTracking()
            .Where(adjustment => stockIds.Contains(adjustment.SeedStockId)
                && (adjustment.Kind == SeedStockAdjustmentKind.Discard || adjustment.Kind == SeedStockAdjustmentKind.Finish))
            .Select(adjustment => adjustment.SeedStockId)
            .ToListAsync(cancellationToken)).ToHashSet();
        var open = linked.Where(stock => stock.SetAsideAt is null && !closedIds.Contains(stock.Id)).ToList();

        return open.Count > 0 && !await HasLiveCopiesAsync(purchase, open, db, cancellationToken)
            ? (linked, open, new PurchaseRefused("SeedHeld", "Seed from this invoice is still in the seed store, and there is no matching stock on another copy of the invoice. Mark the items that aren't for the nursery instead, or change the invoice if it's wrong."))
            : (linked, open, null);
    }

    private static async Task<bool> HasLiveCopiesAsync(Purchase purchase, List<SeedStock> open, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (Clean(purchase.Reference) is not { } reference)
        {
            return false;
        }

        var candidates = await (
            from other in db.Purchases.AsNoTracking()
            where other.Id != purchase.Id && other.VoidedAt == null && other.SupplierId == purchase.SupplierId && other.Reference != null
            join line in db.PurchaseLines.AsNoTracking().Where(line => !line.NotForNursery) on other.Id equals line.PurchaseId
            join stock in db.SeedStock.AsNoTracking().Where(stock => stock.SetAsideAt == null) on (Guid?)line.Id equals stock.PurchaseLineId
            select new { Reference = other.Reference!, Stock = stock }
        ).ToListAsync(cancellationToken);

        static (Guid? Plant, string? Description) SeedKey(SeedStock stock) =>
            (stock.PlantId, stock.PlantId is null ? stock.Description.Trim().ToUpperInvariant() : null);

        var matchingStock = candidates
            .Where(candidate => string.Equals(candidate.Reference.Trim(), reference, StringComparison.OrdinalIgnoreCase))
            .ToLookup(candidate => SeedKey(candidate.Stock));
        return open.GroupBy(SeedKey).All(group => matchingStock[group.Key].Count() >= group.Count());
    }

    private static async Task<IResult> ParseSeedLinesAsync(ParseSeedLinesRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (request.Descriptions.Count > 200)
        {
            return TypedResults.BadRequest();
        }

        var matcher = await PlantMatcher.LoadAsync(db, cancellationToken);
        var results = request.Descriptions.Select(description =>
        {
            var raw = description ?? string.Empty;
            var parsed = SeedLineParser.Parse(raw);
            var suggestion = SeedPlantSuggester.Suggest(raw, parsed);
            var match = matcher.Match(
                parsed.PlantQuery,
                parsed.InlinePassport?.BotanicalName ?? parsed.BotanicalHint,
                suggestion.CommonName,
                suggestion.Variety);
            return new ParsedSeedLine(
                parsed,
                match.SuggestedPlantId,
                match.Candidates,
                suggestion.CommonName,
                suggestion.Variety,
                suggestion.Category,
                suggestion.VatBand);
        }).ToList();

        return TypedResults.Ok<IReadOnlyList<ParsedSeedLine>>(results);
    }

    internal readonly record struct SaveReceiptOutcome(int StatusCode, Guid? ReceiptId, string? DetectedContentType, int SizeBytes);

    internal static async Task<SaveReceiptOutcome> SaveReceiptBytesAsync(
        Guid purchaseId,
        byte[] content,
        Guid uploadedBy,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        if (content.Length > MaxReceiptBytes)
        {
            return new SaveReceiptOutcome(StatusCodes.Status413PayloadTooLarge, null, null, 0);
        }

        if (content.Length == 0 || InvoiceText.DetectContentType(content) is not { } contentType)
        {
            return new SaveReceiptOutcome(StatusCodes.Status415UnsupportedMediaType, null, null, 0);
        }

        if (!await db.Purchases.AnyAsync(purchase => purchase.Id == purchaseId && purchase.VoidedAt == null, cancellationToken))
        {
            return new SaveReceiptOutcome(StatusCodes.Status404NotFound, null, null, 0);
        }

        // Checked again while holding the purchase, so a receipt can't land on one changed meanwhile.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var live = await db.Database
            .SqlQuery<Guid>($"SELECT id AS \"Value\" FROM purchases WHERE id = {purchaseId} AND voided_at IS NULL FOR SHARE")
            .ToListAsync(cancellationToken);

        if (live.Count == 0)
        {
            return new SaveReceiptOutcome(StatusCodes.Status404NotFound, null, null, 0);
        }

        var receipt = new PurchaseReceipt
        {
            PurchaseId = purchaseId,
            ContentType = contentType,
            Content = content,
            UploadedBy = uploadedBy,
        };

        db.PurchaseReceipts.Add(receipt);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return new SaveReceiptOutcome(StatusCodes.Status201Created, receipt.Id, contentType, content.Length);
    }

    private static async Task<IResult> AddReceiptAsync(Guid id, HttpRequest request, ClaimsPrincipal user, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!await db.Purchases.AnyAsync(purchase => purchase.Id == id && purchase.VoidedAt == null, cancellationToken))
        {
            return TypedResults.NotFound();
        }

        using var body = new MemoryStream();
        var buffer = new byte[81920];
        int read;

        while ((read = await request.Body.ReadAsync(buffer, cancellationToken)) > 0)
        {
            body.Write(buffer, 0, read);

            if (body.Length > MaxReceiptBytes)
            {
                return TypedResults.StatusCode(StatusCodes.Status413PayloadTooLarge);
            }
        }

        var uploadedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var outcome = await SaveReceiptBytesAsync(id, body.ToArray(), uploadedBy, db, cancellationToken);
        return outcome.StatusCode switch
        {
            StatusCodes.Status201Created => TypedResults.Created($"/api/purchases/receipts/{outcome.ReceiptId}", new PurchaseCreated(outcome.ReceiptId!.Value)),
            StatusCodes.Status404NotFound => TypedResults.NotFound(),
            var status => TypedResults.StatusCode(status),
        };
    }

    private static async Task<IResult> DeleteReceiptAsync(Guid purchaseId, Guid receiptId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        var live = await db.Database
            .SqlQuery<Guid>($"SELECT id AS \"Value\" FROM purchases WHERE id = {purchaseId} AND voided_at IS NULL FOR UPDATE")
            .ToListAsync(cancellationToken);

        if (live.Count == 0)
        {
            return TypedResults.NotFound();
        }

        var receipt = await db.PurchaseReceipts
            .FirstOrDefaultAsync(r => r.Id == receiptId && r.PurchaseId == purchaseId && r.RemovedAt == null, cancellationToken);

        if (receipt is null)
        {
            return TypedResults.NotFound();
        }

        receipt.RemovedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> GetReceiptAsync(Guid id, HttpContext context, HortiplannerDbContext db, bool? download = null, CancellationToken cancellationToken = default)
    {
        if (await db.PurchaseReceipts.AsNoTracking().FirstOrDefaultAsync(receipt => receipt.Id == id && receipt.RemovedAt == null, cancellationToken) is not { } receipt)
        {
            return TypedResults.NotFound();
        }

        context.Response.Headers.XContentTypeOptions = "nosniff";
        if (download == true)
        {
            var extension = receipt.ContentType switch
            {
                "application/pdf" => "pdf",
                "image/png" => "png",
                "image/webp" => "webp",
                _ => "jpg",
            };
            return TypedResults.File(receipt.Content, receipt.ContentType, $"invoice-{receipt.Id:N}.{extension}");
        }

        return TypedResults.File(receipt.Content, receipt.ContentType);
    }

    /// <summary>
    /// A line bought. <see cref="Kind"/> says what it was; an older app sends only <see cref="IsPlants"/>, where false means
    /// sundries.
    /// </summary>
    internal static async Task<bool> ExplicitPlantsActiveAsync(
        IEnumerable<Guid?> plantIds,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var ids = plantIds.OfType<Guid>().Distinct().ToArray();
        if (ids.Length == 0)
        {
            return true;
        }

        var activeCount = await db.Plants.AsNoTracking()
            .CountAsync(plant => ids.Contains(plant.Id) && plant.ArchivedAt == null, cancellationToken);
        return activeCount == ids.Length;
    }

    internal sealed record LineRequest(
        string Description,
        int? Quantity,
        decimal NetCost,
        decimal Vat,
        bool? IsPlants = null,
        PurchaseLineKind Kind = PurchaseLineKind.Plants,
        Guid? PlantId = null,
        string? SeedStockDescription = null,
        bool NotForNursery = false)
    {
        public PurchaseLineKind ResolvedKind() => IsPlants == false && Kind == PurchaseLineKind.Plants ? PurchaseLineKind.Sundries : Kind;
    }

    internal sealed record PurchaseRequest(Guid SupplierId, DateOnly PurchasedOn, string? Reference, string? Notes, IReadOnlyList<LineRequest> Lines, Guid? Id = null);

    internal sealed record PurchaseCreated(Guid Id);

    internal sealed record CorrectionLine(
        string Description,
        int? Quantity,
        decimal NetCost,
        decimal Vat,
        bool? IsPlants = null,
        Guid? ReplacesLineId = null,
        PurchaseLineKind Kind = PurchaseLineKind.Plants,
        Guid? PlantId = null,
        string? SeedStockDescription = null,
        bool NotForNursery = false)
    {
        public LineRequest AsLine() => new(Description, Quantity, NetCost, Vat, IsPlants, Kind, PlantId, SeedStockDescription, NotForNursery);
    }

    /// <summary>The purchase as it should have been, each line saying which of the old lines it corrects, if any.</summary>
    internal sealed record CorrectionRequest(Guid SupplierId, DateOnly PurchasedOn, string? Reference, string? Notes, IReadOnlyList<CorrectionLine> Lines, Guid? Id = null);

    /// <summary>
    /// Why a change was refused: IdInUse, BatchLineRemoved, BatchLineNotPlants, BatchLocksHeader, SeedStockLineRemoved,
    /// SeedStockLineNotSeed, SeedStockLocksHeader, SeedStockBelowUsed or LineInUse; or why voiding was refused:
    /// BatchesStarted, SeedInUse or SeedHeld.
    /// </summary>
    internal sealed record PurchaseRefused(string Reason, string? Message = null);

    internal sealed record PaidRequest(DateOnly? PaidOn);

    /// <summary>Why the invoice is being voided, such as "Entered twice". Required.</summary>
    internal sealed record VoidRequest(string? Reason);

    /// <summary>A line as bought. <see cref="IsPlants"/> is kept for older apps: true for seed or plants.</summary>
    internal sealed record LineResponse(Guid Id, string Description, int? Quantity, decimal NetCost, decimal Vat, int BatchCount, bool IsPlants, PurchaseLineKind Kind, Guid? SeedStockId = null, bool NotForNursery = false, bool InConsumables = false, Guid? StockPotSizeId = null, int? PotsReceived = null, string? StockPotSizeName = null);

    internal sealed record ParseSeedLinesRequest(IReadOnlyList<string> Descriptions);

    internal sealed record ParsedSeedLine(
        SeedLineParser.DraftSeedDetails SeedDetails,
        Guid? SuggestedPlantId,
        IReadOnlyList<PlantMatcher.MatchedPlant> PlantMatches,
        string? SuggestedCommonName = null,
        string? SuggestedVariety = null,
        string? SuggestedCategory = null,
        VatBand? SuggestedVatBand = null);

    internal sealed record ReceiptSummary(Guid Id, string ContentType);

    internal sealed record PurchaseResponse(
        Guid Id,
        Guid SupplierId,
        string SupplierName,
        DateOnly PurchasedOn,
        string? Reference,
        string? Notes,
        DateOnly? PaidOn,
        bool Voided,
        decimal NetTotal,
        decimal VatTotal,
        IReadOnlyList<LineResponse> Lines,
        IReadOnlyList<Guid> ReceiptIds,
        bool SupplierHasLogo = false,
        IReadOnlyList<ReceiptSummary>? Receipts = null)
    {
        public DateTimeOffset? VoidedAt { get; init; }

        /// <summary>Who voided it, when known.</summary>
        public string? VoidedByName { get; init; }

        public string? VoidReason { get; init; }

        /// <summary>Whether it was voided because it was changed, so a corrected purchase stands in its place.</summary>
        public bool Corrected { get; init; }
    }
}
