using System.Security.Claims;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Settings;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hortiplanner.Api.Passports;

internal static class ReceivedPassportEndpoints
{
    private static readonly EventType[] ChangesThePlants = [EventType.PottedOn, EventType.PrickedOut, EventType.Split];

    public static void MapReceivedPassportEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/batches/{id:guid}/received-passport-draft", GetDraftAsync).Produces<PassportDraft>().RequireFeature(NurseryFeature.Passports);
        app.MapGet("/api/seed-stock/{id:guid}/received-passport-draft", GetSeedStockDraftAsync).Produces<PassportDraft>().RequireFeature(NurseryFeature.Passports);

        var passports = app.MapGroup("/api/received-passports").RequireFeature(NurseryFeature.Passports);
        passports.MapGet("/", ListAsync).Produces<List<PassportResponse>>();
        passports.MapPost("/", AddAsync).Produces<PassportCreated>(StatusCodes.Status201Created);
        passports.MapPost("/{id:guid}/status", SetStatusAsync);
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    /// <summary>What can be filled in from records already held. People check it against the label.</summary>
    private static async Task<IResult> GetDraftAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var draft = await db.Batches
            .AsNoTracking()
            .Where(batch => batch.Id == id)
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new PassportDraft(
                batch.SupplierId,
                plant.BotanicalName,
                db.Suppliers.Where(supplier => supplier.Id == batch.SupplierId).Select(supplier => supplier.PassportRegistrationNumber).FirstOrDefault(),
                batch.OriginCountry))
            .FirstOrDefaultAsync(cancellationToken);

        return draft is null ? TypedResults.NotFound() : TypedResults.Ok(draft);
    }

    private static async Task<IResult> GetSeedStockDraftAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var item = await db.SeedStock.AsNoTracking().FirstOrDefaultAsync(stock => stock.Id == id, cancellationToken);
        if (item is null)
        {
            return TypedResults.NotFound();
        }

        var botanical = item.PlantId is { } plantId
            ? await db.Plants.AsNoTracking().Where(plant => plant.Id == plantId).Select(plant => plant.BotanicalName).FirstOrDefaultAsync(cancellationToken)
            : null;
        var registration = item.SupplierId is { } supplierId
            ? await db.Suppliers.AsNoTracking().Where(supplier => supplier.Id == supplierId).Select(supplier => supplier.PassportRegistrationNumber).FirstOrDefaultAsync(cancellationToken)
            : null;
        return TypedResults.Ok(new PassportDraft(item.SupplierId, botanical, registration, item.OriginCountry, item.SourceReference));
    }

    private static async Task<IResult> ListAsync(HortiplannerDbContext db, Guid? batchId = null, Guid? seedStockId = null, CancellationToken cancellationToken = default)
    {
        if ((batchId is null) == (seedStockId is null))
        {
            return TypedResults.BadRequest();
        }

        if (seedStockId is { } sid)
        {
            var stockRows = await db.Set<ReceivedPassport>()
                .AsNoTracking()
                .Where(passport => passport.SeedStockId == sid)
                .OrderByDescending(passport => passport.ReceivedOn)
                .ThenByDescending(passport => passport.Id)
                .Join(db.Suppliers, passport => passport.SupplierId, supplier => supplier.Id, (passport, supplier) => new PassportResponse(
                    passport.Id,
                    passport.BatchId,
                    passport.SupplierId,
                    supplier.Name,
                    passport.ReceivedOn,
                    passport.PartA,
                    passport.PartB,
                    passport.PartC,
                    passport.PartD,
                    passport.PartE,
                    passport.Status,
                    false,
                    passport.SeedStockId))
                .ToListAsync(cancellationToken);
            return TypedResults.Ok(stockRows);
        }

        var bid = batchId!.Value;
        var linkedStock = await db.Batches.AsNoTracking().Where(batch => batch.Id == bid).Select(batch => batch.SeedStockId).FirstOrDefaultAsync(cancellationToken);
        var changed = await db.Events
            .Where(e => !db.Events.Any(c => c.CorrectsEventId == e.Id)
                && (ChangesThePlants.Contains(e.Type)
                    || (e.Type == EventType.Corrected && db.Events.Any(o => o.Id == e.CorrectsEventId && ChangesThePlants.Contains(o.Type)))))
            .AnyAsync(e => e.Lines.Any(line => line.BatchId == bid), cancellationToken);

        var rows = await db.Set<ReceivedPassport>()
            .AsNoTracking()
            .Where(passport => passport.BatchId == bid || (linkedStock != null && passport.SeedStockId == linkedStock))
            .OrderByDescending(passport => passport.ReceivedOn)
            .ThenByDescending(passport => passport.Id)
            .Join(db.Suppliers, passport => passport.SupplierId, supplier => supplier.Id, (passport, supplier) => new PassportResponse(
                passport.Id,
                passport.BatchId,
                passport.SupplierId,
                supplier.Name,
                passport.ReceivedOn,
                passport.PartA,
                passport.PartB,
                passport.PartC,
                passport.PartD,
                passport.PartE,
                passport.Status,
                changed,
                passport.SeedStockId))
            .ToListAsync(cancellationToken);
        return TypedResults.Ok(rows);
    }

    private static async Task<IResult> AddAsync(PassportRequest request, ClaimsPrincipal user, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var hasBatch = request.BatchId is { } batchId && batchId != Guid.Empty;
        var hasStock = request.SeedStockId is { } stockId && stockId != Guid.Empty;
        if (hasBatch == hasStock
            || Clean(request.PartA) is not { } partA
            || Clean(request.PartB) is not { } partB
            || Clean(request.PartD)?.ToUpperInvariant() is not { } partD
            || !PassportParts.Botanical(partA)
            || !PassportParts.Country(partD)
            || request.ReceivedOn > DateOnly.FromDateTime(DateTime.UtcNow.AddDays(1)))
        {
            return TypedResults.BadRequest();
        }

        var passport = new ReceivedPassport
        {
            BatchId = hasBatch ? request.BatchId : null,
            SeedStockId = hasStock ? request.SeedStockId : null,
            SupplierId = request.SupplierId,
            ReceivedOn = request.ReceivedOn,
            PartA = partA,
            PartB = partB,
            PartC = Clean(request.PartC),
            PartD = partD,
            PartE = Clean(request.PartE),
            RecordedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
        };

        db.Add(passport);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
            return Created(passport.Id);
        }
        catch (DbUpdateException exception) when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation or PostgresErrorCodes.CheckViolation })
        {
            return TypedResults.BadRequest();
        }
    }

    private static Created<PassportCreated> Created(Guid id) =>
        TypedResults.Created($"/api/received-passports/{id}", new PassportCreated(id));

    private static async Task<IResult> SetStatusAsync(Guid id, StatusRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Set<ReceivedPassport>().FindAsync([id], cancellationToken) is not { } passport)
        {
            return TypedResults.NotFound();
        }

        passport.Status = request.Status;
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    internal sealed record PassportDraft(Guid? SupplierId, string? PartA, string? PartB, string PartD, string? PartC = null);

    internal sealed record PassportRequest(
        Guid? BatchId,
        Guid SupplierId,
        DateOnly ReceivedOn,
        string PartA,
        string PartB,
        string? PartC,
        string PartD,
        string? PartE,
        Guid? SeedStockId = null);

    internal sealed record PassportCreated(Guid Id);

    internal sealed record StatusRequest(ReceivedPassportStatus Status);

    internal sealed record PassportResponse(
        Guid Id,
        Guid? BatchId,
        Guid SupplierId,
        string SupplierName,
        DateOnly ReceivedOn,
        string PartA,
        string PartB,
        string? PartC,
        string PartD,
        string? PartE,
        ReceivedPassportStatus Status,
        bool PlantsChangedSince,
        Guid? SeedStockId = null);
}
