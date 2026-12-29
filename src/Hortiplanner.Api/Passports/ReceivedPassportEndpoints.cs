using System.Security.Claims;
using System.Text.Json.Serialization;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Settings;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Npgsql;

namespace Hortiplanner.Api.Passports;

internal static class ReceivedPassportEndpoints
{
    private static readonly EventType[] ChangesThePlants = [EventType.PottedOn, EventType.PrickedOut];

    public static void MapReceivedPassportEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/batches/{id:guid}/received-passport-draft", GetDraftAsync).Produces<PassportDraft>().RequireFeature(NurseryFeature.Passports);
        app.MapGet("/api/seed-stock/{id:guid}/received-passport-draft", GetSeedStockDraftAsync).Produces<PassportDraft>().RequireFeature(NurseryFeature.Passports);
        app.MapPost("/api/batches/{id:guid}/missing-passport", RecordBatchMissingPassportAsync).RequireAuthorization(AccountServices.OwnerPolicy).RequireFeature(NurseryFeature.Passports).Produces(StatusCodes.Status204NoContent).Produces<ConsignmentEndpoints.PassportRefused>(StatusCodes.Status409Conflict);
        app.MapPost("/api/seed-stock/{id:guid}/missing-passport", RecordSeedMissingPassportAsync).RequireAuthorization(AccountServices.OwnerPolicy).RequireFeature(NurseryFeature.Passports).Produces(StatusCodes.Status204NoContent).Produces<ConsignmentEndpoints.PassportRefused>(StatusCodes.Status409Conflict);

        var passports = app.MapGroup("/api/received-passports").RequireFeature(NurseryFeature.Passports);
        passports.MapGet("/", ListAsync).Produces<List<PassportResponse>>();
        passports.MapPost("/", AddAsync)
            .Produces<PassportCreated>(StatusCodes.Status201Created)
            .Produces<ReceivedPassportRefused>(StatusCodes.Status400BadRequest);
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

    private static async Task<IResult> AddAsync(PassportRequest request, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        if (!request.CopiedFromLabelConfirmed)
        {
            return TypedResults.BadRequest(new ReceivedPassportRefused(
                "CopiedFromLabelRequired",
                ServerText.Say("receivedPassports.confirmCopied")));
        }

        var hasBatch = request.BatchId is { } batchId && batchId != Guid.Empty;
        var hasStock = request.SeedStockId is { } stockId && stockId != Guid.Empty;
        if (hasBatch == hasStock
            || Clean(request.PartA) is not { } partA
            || Clean(request.PartB) is not { } partB
            || Clean(request.PartD)?.ToUpperInvariant() is not { } partD
            || !PassportParts.Botanical(partA)
            || !PassportParts.Country(partD)
            || request.ReceivedOn > DateOnly.FromDateTime(clock.GetLocalNow().DateTime).AddDays(1))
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
            CopiedFromLabelConfirmed = request.CopiedFromLabelConfirmed,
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

    private static async Task<IResult> RecordBatchMissingPassportAsync(
        Guid id, MissingPassportRequest request, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM batches WHERE id = {id} FOR UPDATE", cancellationToken);
        if (await db.Batches.FirstOrDefaultAsync(item => item.Id == id, cancellationToken) is not { } batch)
        {
            return TypedResults.NotFound();
        }

        var saving = MissingPassport(
            request, clock, UserId(user),
            new Certificate(batch.PhytosanitaryCertificateNumber, batch.PhytosanitaryCertificateDate, batchId: id),
            (on, note) => (batch.SupplierPassportAskedOn, batch.SupplierPassportAskedNote) = (on, note),
            (number, date, by, at) => (batch.PhytosanitaryCertificateNumber, batch.PhytosanitaryCertificateDate, batch.PhytosanitaryCertificateRecordedBy, batch.PhytosanitaryCertificateRecordedAt) = (number, date, by, at));
        return await SaveMissingPassportAsync(saving, db, transaction, cancellationToken);
    }

    private static async Task<IResult> RecordSeedMissingPassportAsync(
        Guid id, MissingPassportRequest request, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM seed_stock WHERE id = {id} FOR UPDATE", cancellationToken);
        if (await db.SeedStock.FirstOrDefaultAsync(item => item.Id == id, cancellationToken) is not { } stock)
        {
            return TypedResults.NotFound();
        }

        var saving = MissingPassport(
            request, clock, UserId(user),
            new Certificate(stock.PhytosanitaryCertificateNumber, stock.PhytosanitaryCertificateDate, seedStockId: id),
            (on, note) => (stock.SupplierPassportAskedOn, stock.SupplierPassportAskedNote) = (on, note),
            (number, date, by, at) => (stock.PhytosanitaryCertificateNumber, stock.PhytosanitaryCertificateDate, stock.PhytosanitaryCertificateRecordedBy, stock.PhytosanitaryCertificateRecordedAt) = (number, date, by, at));
        return await SaveMissingPassportAsync(saving, db, transaction, cancellationToken);
    }

    private static Guid UserId(ClaimsPrincipal user) => Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static async Task<IResult> SaveMissingPassportAsync(
        (IResult? Refused, RecordCorrection? Correction) saving, HortiplannerDbContext db, IDbContextTransaction transaction, CancellationToken cancellationToken)
    {
        if (saving.Refused is { } refused)
        {
            return refused;
        }

        if (saving.Correction is { } correction)
        {
            db.RecordCorrections.Add(correction);
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static (IResult? Refused, RecordCorrection? Correction) MissingPassport(
        MissingPassportRequest request, TimeProvider clock, Guid userId, Certificate held,
        Action<DateOnly, string?> setAsked, Action<string?, DateOnly?, Guid?, DateTimeOffset?> setCertificate)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var note = Clean(request.Note);
        if (note?.Length > RecordCorrections.LongestReason)
        {
            return (TypedResults.BadRequest(), null);
        }

        switch (request.Action)
        {
            case "AskedSupplier" when (request.AskedOn ?? today) <= today:
                setAsked(request.AskedOn ?? today, note);
                return (null, null);

            case "PhytosanitaryCertificate" when Clean(request.CertificateNumber) is { Length: <= 100 } number && request.CertificateDate is { } date && date <= today:
                if (held.Is(number, date))
                {
                    return (null, null);
                }

                if (held.Number is not null && note is null)
                {
                    return (TypedResults.Conflict(new ConsignmentEndpoints.PassportRefused("ReasonNeeded")), null);
                }

                setCertificate(number, date, userId, clock.GetUtcNow());
                return (null, held.Number is null ? null : held.Corrected(number, date, note!, userId, clock));

            case "RemovePhytosanitaryCertificate":
                if (held.Number is null || note is null)
                {
                    return (TypedResults.Conflict(new ConsignmentEndpoints.PassportRefused(held.Number is null ? "NoCertificate" : "ReasonNeeded")), null);
                }

                setCertificate(null, null, null, null);
                return (null, held.Corrected(null, null, note, userId, clock));

            default:
                return (TypedResults.BadRequest(), null);
        }
    }

    /// <summary>The phytosanitary certificate a batch or seed packet has now.</summary>
    private sealed class Certificate(string? number, DateOnly? date, Guid? batchId = null, Guid? seedStockId = null)
    {
        public string? Number => number;

        public bool Is(string otherNumber, DateOnly otherDate) => string.Equals(number, otherNumber, StringComparison.Ordinal) && date == otherDate;

        public RecordCorrection Corrected(string? newNumber, DateOnly? newDate, string reason, Guid userId, TimeProvider clock) => new()
        {
            BatchId = batchId,
            SeedStockId = seedStockId,
            PreviousNumber = number,
            PreviousDate = date,
            NewNumber = newNumber,
            NewDate = newDate,
            Reason = reason,
            CorrectedBy = userId,
            CorrectedAt = clock.GetUtcNow(),
        };
    }

    /// <param name="Action">AskedSupplier, PhytosanitaryCertificate or RemovePhytosanitaryCertificate.</param>
    /// <param name="Note">What was said to the supplier, or why a certificate is being replaced or taken off.</param>
    internal sealed record MissingPassportRequest(
        string Action,
        DateOnly? AskedOn = null,
        string? Note = null,
        string? CertificateNumber = null,
        DateOnly? CertificateDate = null);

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
        Guid? SeedStockId = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool CopiedFromLabelConfirmed = false);

    internal sealed record PassportCreated(Guid Id);

    internal sealed record ReceivedPassportRefused(string Problem, string Message);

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
