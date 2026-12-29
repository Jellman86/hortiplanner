using System.Security.Claims;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Settings;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Production;

/// <summary>Physical supplies are independent of seed provenance, purchase costs and potting allowances.</summary>
internal static class InputEndpoints
{
    internal sealed record PotDelivery(Guid PotSizeId, int? Quantity, bool FromEmpty = false);
    internal sealed record SupplyRequest(string Name, string Unit, decimal? Quantity);
    internal sealed record SupplyCount(decimal? Quantity, bool? Archived = null);
    internal sealed record SupplyResponse(Guid Id, string Name, string Unit, decimal? Quantity, bool Estimated, bool NeedsCount, bool Archived, SupplySource? Source);
    internal sealed record SupplySource(Guid Id, string SupplierName, DateOnly PurchasedOn, string? Reference);
    internal sealed record RecordInput(Guid RequestId, Guid? ConsumableId, Guid? PotSizeId, decimal? Quantity, bool Estimated = true);
    internal sealed record InputProblem(string Message);
    internal sealed record Balance(decimal? Quantity, bool Estimated, bool NeedsCount);

    public static void MapInputEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/consumables", ListAsync);
        var owner = app.MapGroup("/api/consumables").RequireAuthorization(AccountServices.OwnerPolicy);
        owner.MapPost("/", AddAsync).Produces(204).Produces<InputProblem>(409);
        owner.MapPut("/{id:guid}", CountAsync).Produces(204).Produces<InputProblem>(409);
        owner.MapPost("/from-purchase/{lineId:guid}", ImportAsync).RequireFeature(NurseryFeature.Purchases)
            .Produces(204).Produces<InputProblem>(409);
        var deliveries = app.MapGroup("/api/pot-sizes/from-purchase/{lineId:guid}")
            .RequireAuthorization(AccountServices.OwnerPolicy).RequireFeature(NurseryFeature.Purchases);
        deliveries.MapPost("/", ReceivePotsAsync).Produces(204).Produces<InputProblem>(409);
        deliveries.MapDelete("/", RemoveDeliveryAsync).Produces(204);
        app.MapPost("/api/batches/{batchId:guid}/inputs", UseAsync).Produces(204).Produces<InputProblem>(409);
        app.MapPost("/api/inputs/{id:guid}/undo", UndoAsync).Produces(204);
    }

    private static bool Valid(decimal? amount) =>
        amount is null || (amount is >= 0 and < 1_000_000_000 && decimal.Round(amount.Value, 3) == amount);

    // Recounts start a new balance. A late undo can never add stock back on top of a newer physical count.
    internal static async Task<Dictionary<(Guid Item, Guid Count), Balance>> BalancesAsync(
        bool pots, HortiplannerDbContext db, CancellationToken token)
    {
        var uses = db.InputUses.AsNoTracking().Where(u => u.UndoneAt == null);
        var current = pots
            ? uses.Where(u => db.PotSizes.Any(p => p.Id == u.PotSizeId && p.CountId == u.CountId))
            : uses.Where(u => db.Consumables.Any(c => c.Id == u.ConsumableId && c.CountId == u.CountId));
        var totals = await current.GroupBy(u => new { Item = u.PotSizeId.HasValue ? u.PotSizeId.Value : u.ConsumableId!.Value, u.CountId })
            .Select(g => new { g.Key.Item, g.Key.CountId, Used = g.Sum(u => u.Quantity), Estimated = g.Any(u => u.Estimated), Unknown = g.Any(u => u.Quantity == null) })
            .ToListAsync(token);
        return totals.ToDictionary(t => (t.Item, t.CountId), t => new Balance(t.Used, t.Estimated, t.Unknown));
    }

    internal static Balance Remaining(decimal? counted, Balance? used)
    {
        var left = counted - (used?.Quantity ?? 0);
        var check = left is null or < 0 || used?.NeedsCount == true;
        return new Balance(check ? null : left, !check && used?.Estimated == true, check);
    }

    private static async Task<List<SupplyResponse>> ListAsync(ClaimsPrincipal user, HortiplannerDbContext db,
        CancellationToken token, bool includeArchived = false)
    {
        var owner = AccountServices.IsOwner(user);
        return await SuppliesAsync(owner && includeArchived, owner && await db.IsOnAsync(NurseryFeature.Purchases, token), db, token);
    }

    internal static async Task<List<SupplyResponse>> SuppliesAsync(bool archived, bool buying, HortiplannerDbContext db, CancellationToken token)
    {
        var rows = await db.Consumables.AsNoTracking().Where(c => archived || !c.Archived).OrderBy(c => c.Name).ToListAsync(token);
        var lineIds = rows.Where(c => c.PurchaseLineId.HasValue).Select(c => c.PurchaseLineId!.Value).ToArray();
        Dictionary<Guid, SupplySource> sources = buying && lineIds.Length > 0
            ? await (from line in db.PurchaseLines
                     join purchase in db.Purchases on line.PurchaseId equals purchase.Id
                     join supplier in db.Suppliers on purchase.SupplierId equals supplier.Id
                     where lineIds.Contains(line.Id) && purchase.VoidedAt == null
                     select new { line.Id, Source = new SupplySource(purchase.Id, supplier.Name, purchase.PurchasedOn, purchase.Reference) })
                .ToDictionaryAsync(l => l.Id, l => l.Source, token)
            : [];
        var used = await BalancesAsync(false, db, token);
        return rows.ConvertAll(c =>
        {
            var left = Remaining(c.Quantity, used.GetValueOrDefault((c.Id, c.CountId)));
            return new SupplyResponse(c.Id, c.Name, c.Unit, left.Quantity, left.Estimated, left.NeedsCount, c.Archived, sources.GetValueOrDefault(c.PurchaseLineId ?? Guid.Empty));
        });
    }

    private static Task<IResult> AddAsync(SupplyRequest request, HttpContext http, HortiplannerDbContext db, CancellationToken token) =>
        CreateAsync(request, null, AppLanguage.Resolve(http), db, token);

    private static async Task<IResult> ImportAsync(Guid lineId, SupplyRequest request, HttpContext http, HortiplannerDbContext db, CancellationToken token)
    {
        var lang = AppLanguage.Resolve(http);
        await using var tx = await db.Database.BeginTransactionAsync(token);
        var line = await LockSundriesAsync(lineId, db, token);
        if (line is null) return TypedResults.NotFound();
        if (line.StockPotSizeId != null)
        {
            return TypedResults.Conflict(new InputProblem(ServerText.Get(lang, "inputs.alreadyLinkedPotSizes")));
        }

        if (await db.Consumables.AnyAsync(c => c.PurchaseLineId == lineId, token))
        {
            return TypedResults.Conflict(new InputProblem(ServerText.Get(lang, "inputs.alreadyAddedConsumables")));
        }

        var result = await CreateAsync(request, lineId, lang, db, token);
        await tx.CommitAsync(token);
        return result;
    }

    private static async Task<PurchaseLine?> LockSundriesAsync(Guid lineId, HortiplannerDbContext db, CancellationToken token)
    {
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM purchases WHERE id = (SELECT purchase_id FROM purchase_lines WHERE id = {lineId}) FOR UPDATE", token);
        return await db.PurchaseLines.SingleOrDefaultAsync(l => l.Id == lineId && !l.NotForNursery && l.Kind == PurchaseLineKind.Sundries
            && db.Purchases.Any(p => p.Id == l.PurchaseId && p.VoidedAt == null), token);
    }

    // A delivery belongs to one physical count. Later recounts include those pots already.
    private static async Task<IResult> ReceivePotsAsync(Guid lineId, PotDelivery request, HttpContext http, HortiplannerDbContext db, CancellationToken token)
    {
        var lang = AppLanguage.Resolve(http);
        if (request.Quantity is <= 0 || (request.FromEmpty && request.Quantity is null)) return TypedResults.BadRequest();
        await using var tx = await db.Database.BeginTransactionAsync(token);
        var line = await LockSundriesAsync(lineId, db, token);
        if (line is null) return TypedResults.NotFound();
        if (line.StockPotSizeId != null || await db.Consumables.AnyAsync(c => c.PurchaseLineId == lineId, token))
        {
            return TypedResults.Conflict(new InputProblem(ServerText.Get(lang, "inputs.alreadyInStock")));
        }

        var size = await db.PotSizes.FromSql($"SELECT * FROM pot_sizes WHERE id = {request.PotSizeId} FOR UPDATE")
            .SingleOrDefaultAsync(token);
        if (size is null || size.ArchivedAt != null) return TypedResults.NotFound();
        if (request.FromEmpty)
        {
            if (size.QuantityInStock != null || await db.PurchaseLines.AnyAsync(l => l.StockPotSizeId == size.Id && l.PotCountId == size.CountId, token))
            {
                return TypedResults.Conflict(new InputProblem(ServerText.Get(lang, "inputs.stockCountChanged")));
            }

            size.CountId = Guid.CreateVersion7();
            size.QuantityInStock = 0;
        }

        if (request.Quantity is { } amount)
        {
            var received = await db.PurchaseLines.Where(l => l.StockPotSizeId == size.Id && l.PotCountId == size.CountId)
                .SumAsync(l => (long?)l.PotsReceived, token);
            if ((size.QuantityInStock ?? 0) + (received ?? 0) + amount > int.MaxValue)
            {
                return TypedResults.Conflict(new InputProblem(ServerText.Get(lang, "inputs.potCountTooHigh")));
            }
            line.PotCountId = size.CountId;
            line.PotsReceived = amount;
        }

        line.StockPotSizeId = size.Id;
        await db.SaveChangesAsync(token);
        await tx.CommitAsync(token);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> RemoveDeliveryAsync(Guid lineId, HortiplannerDbContext db, CancellationToken token)
    {
        await using var tx = await db.Database.BeginTransactionAsync(token);
        var line = await LockSundriesAsync(lineId, db, token);
        if (line is null) return TypedResults.NotFound();
        line.StockPotSizeId = null;
        line.PotCountId = null;
        line.PotsReceived = null;
        await db.SaveChangesAsync(token);
        await tx.CommitAsync(token);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> CreateAsync(SupplyRequest request, Guid? lineId, string lang, HortiplannerDbContext db, CancellationToken token)
    {
        if (request.Name?.Trim() is not { Length: > 0 and <= 200 } name || request.Unit?.Trim() is not { Length: > 0 and <= 30 } unit || !Valid(request.Quantity))
        {
            return TypedResults.BadRequest();
        }

        db.Consumables.Add(new Consumable { Name = name, Unit = unit, Quantity = request.Quantity, PurchaseLineId = lineId });
        return await SaveAsync(lang, db, token);
    }

    private static async Task<IResult> CountAsync(Guid id, SupplyCount request, HttpContext http, HortiplannerDbContext db, CancellationToken token)
    {
        if (!Valid(request.Quantity)) return TypedResults.BadRequest();
        await using var tx = await db.Database.BeginTransactionAsync(token);
        var row = await db.Consumables.FromSql($"SELECT * FROM consumables WHERE id = {id} FOR UPDATE").SingleOrDefaultAsync(token);
        if (row is null) return TypedResults.NotFound();
        if (request.Archived is { } archived)
        {
            row.Archived = archived;
        }
        else
        {
            row.CountId = Guid.CreateVersion7();
            row.Quantity = request.Quantity;
        }

        var result = await SaveAsync(AppLanguage.Resolve(http), db, token);
        await tx.CommitAsync(token);
        return result;
    }

    private static async Task<IResult> SaveAsync(string lang, HortiplannerDbContext db, CancellationToken token)
    {
        try
        {
            await db.SaveChangesAsync(token);
            return TypedResults.NoContent();
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return TypedResults.Conflict(new InputProblem(ServerText.Get(lang, "inputs.nameInUse")));
        }
    }

    private static async Task<IResult> UseAsync(Guid batchId, RecordInput request, HttpContext http, ClaimsPrincipal user, HortiplannerDbContext db,
        EventStore store, TimeProvider clock, CancellationToken token)
    {
        var lang = AppLanguage.Resolve(http);
        var amount = request.Quantity;
        if (request.RequestId == Guid.Empty || (request.PotSizeId is null) == (request.ConsumableId is null)
            || !Valid(amount) || amount == 0 || (request.PotSizeId != null && amount % 1 is > 0))
        {
            return TypedResults.BadRequest();
        }

        var actor = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await using var tx = await db.Database.BeginTransactionAsync(token);
        await store.LockRequestAsync(request.RequestId, token);
        if (await db.InputUses.FindAsync([request.RequestId], token) is { } saved)
        {
            return saved.BatchId == batchId && saved.RecordedBy == actor && saved.ConsumableId == request.ConsumableId
                && saved.PotSizeId == request.PotSizeId && saved.Quantity == amount && saved.Estimated == (amount != null && request.Estimated)
                ? TypedResults.NoContent() : TypedResults.Conflict(new InputProblem(ServerText.Get(lang, "inputs.requestConflict")));
        }

        // An undo of the batch start must see this use, or finish before we check for a live batch.
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM batches WHERE id = {batchId} FOR SHARE", token);
        if (!await db.EventLines.AnyAsync(l => l.BatchId == batchId && !db.Events.Any(e => e.CorrectsEventId == l.EventId), token))
        {
            return TypedResults.NotFound();
        }

        var supply = request.ConsumableId is { } cid
            ? await db.Consumables.FromSql($"SELECT * FROM consumables WHERE id = {cid} FOR SHARE").SingleOrDefaultAsync(token) : null;
        var pot = request.PotSizeId is { } pid
            ? await db.PotSizes.FromSql($"SELECT * FROM pot_sizes WHERE id = {pid} FOR SHARE").SingleOrDefaultAsync(token) : null;
        if (supply is not { Archived: false } && pot is not { ArchivedAt: null }) return TypedResults.NotFound();

        db.InputUses.Add(new InputUse
        {
            Id = request.RequestId,
            RecordedBy = actor,
            BatchId = batchId,
            UsedAt = clock.GetUtcNow(),
            ConsumableId = supply?.Id,
            PotSizeId = pot?.Id,
            Name = supply?.Name ?? pot!.Name,
            Unit = supply?.Unit ?? "pots",
            CountId = supply?.CountId ?? pot!.CountId,
            Quantity = amount,
            Estimated = amount != null && request.Estimated,
        });
        await db.SaveChangesAsync(token);
        await tx.CommitAsync(token);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> UndoAsync(Guid id, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken token)
    {
        await using var tx = await db.Database.BeginTransactionAsync(token);
        var use = await db.InputUses.FromSql($"SELECT * FROM input_uses WHERE id = {id} FOR UPDATE").SingleOrDefaultAsync(token);
        if (use is null) return TypedResults.NotFound();
        var actor = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (actor != use.RecordedBy && !AccountServices.IsOwner(user)) return TypedResults.Forbid();
        if (use.UndoneAt is null)
        {
            use.UndoneAt = clock.GetUtcNow();
            use.UndoneBy = actor;
            await db.SaveChangesAsync(token);
            await tx.CommitAsync(token);
        }

        return TypedResults.NoContent();
    }
}
