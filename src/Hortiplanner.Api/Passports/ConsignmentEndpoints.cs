using System.Data;
using System.Diagnostics.CodeAnalysis;
using System.Globalization;
using System.Security.Claims;
using System.Text.Json;
using System.Text.Json.Serialization;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Settings;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// Consignments: sales and movements of plants in packages. Hortiplanner says whether they need a plant passport, and
/// issues one for each package covering every batch in it, after the plants have been examined. Recording a
/// consignment doesn't take plants from the trays; an invoice line taking them from a tray does that.
/// </summary>
internal static class ConsignmentEndpoints
{
    private const int LongestText = 200;
    private const int MostLines = 100;

    /// <summary>A consignment can be made ready up to a fortnight before it goes.</summary>
    private const int MostDaysAhead = 14;

    public static void MapConsignmentEndpoints(this IEndpointRouteBuilder app)
    {
        var consignments = app.MapGroup("/api/consignments").RequireAuthorization(AccountServices.OwnerPolicy).RequireFeature(NurseryFeature.Passports);
        consignments.MapGet("/", ListAsync);
        consignments.MapGet("/invoiced", InvoicedAsync);
        consignments.MapGet("/{id:guid}", GetAsync).Produces<ConsignmentDetails>();
        consignments.MapPost("/", AddAsync).Produces<ConsignmentAdded>(StatusCodes.Status201Created);
        consignments.MapPut("/{id:guid}/sent-on", ChangeSentOnAsync).Produces<PassportRefused>(StatusCodes.Status409Conflict);
        consignments.MapPost("/{id:guid}/late-passport-action", RecordLateActionAsync).Produces<PassportRefused>(StatusCodes.Status409Conflict);
        consignments.MapPost("/{id:guid}/not-sent", MarkNotSentAsync).Produces<PassportRefused>(StatusCodes.Status409Conflict);
        consignments.MapDelete("/{id:guid}", RemoveAsync).Produces<PassportRefused>(StatusCodes.Status409Conflict);
        consignments.MapGet("/{id:guid}/packages/{packageId:guid}/passport-draft", PreviewAsync).Produces<PackagePassportDraft>();
        consignments.MapPost("/{id:guid}/packages/{packageId:guid}/passport", IssueAsync).Produces<PassportRefused>(StatusCodes.Status409Conflict);
        consignments.MapPost("/{id:guid}/packages/{packageId:guid}/passport/not-used", MarkPackageNotUsedAsync).Produces<PassportRefused>(StatusCodes.Status409Conflict);
    }

    /// <summary>Whether plants going this way need a UK plant passport, and why, in words.</summary>
    internal static (bool Needed, string Why) PassportNeeded(ConsignmentKind kind, bool overTenMiles = false) => kind switch
    {
        ConsignmentKind.TradeSale => (true, ServerText.Say("consignments.tradeSale")),
        ConsignmentKind.DistanceSale => (true, ServerText.Say("consignments.distanceSale")),
        ConsignmentKind.OwnSite when overTenMiles => (true, ServerText.Say("consignments.overTenMiles")),
        ConsignmentKind.OwnSite => (false, ServerText.Say("consignments.withinTenMiles")),
        _ => (false, ServerText.Say("consignments.inPerson")),
    };

    /// <summary>The message shown when a consignment's sent date is already in the past and a passport can no longer be made.</summary>
    internal static string LatePassportMessage(DateOnly sentOn, DateOnly today)
    {
        var lang = AppLanguage.Current;
        var day = sentOn.Year == today.Year ? AppLanguage.FormatDayAndMonth(sentOn, lang) : AppLanguage.FormatLongDate(sentOn, lang);
        return ServerText.Say("consignments.tooLate", ("day", day));
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static async Task<List<ConsignmentSummary>> ListAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var rows = await db.Consignments
            .AsNoTracking()
            .OrderByDescending(consignment => consignment.Number)
            .Select(consignment => new
            {
                consignment.Id,
                consignment.Number,
                consignment.Kind,
                consignment.OverTenMiles,
                consignment.SentTo,
                consignment.SentOn,
                consignment.LatePassportActionDate,
                consignment.NotSentAt,
                Packages = consignment.Packages.Count,
                Passported = consignment.Packages.Count(package => db.IssuedPassports.Any(passport => passport.PackageId == package.Id && passport.VoidedAt == null)),
            })
            .ToListAsync(cancellationToken);

        return rows.ConvertAll(row => new ConsignmentSummary(row.Id, row.Number, row.Kind, row.SentTo, row.SentOn, row.Packages, PassportNeeded(row.Kind, row.OverTenMiles).Needed, row.Passported, row.OverTenMiles, row.LatePassportActionDate, row.NotSentAt));
    }

    private static async Task<IResult> GetAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        await DescribeAsync(id, db, cancellationToken) is { } details ? TypedResults.Ok(details) : TypedResults.NotFound();

    private static async Task<ConsignmentDetails?> DescribeAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Consignments.AsNoTracking().Include(item => item.Packages).ThenInclude(package => package.Lines).FirstOrDefaultAsync(item => item.Id == id, cancellationToken) is not { } consignment)
        {
            return null;
        }

        var batchIds = consignment.Packages.SelectMany(package => package.Lines).Select(line => line.BatchId).Distinct().ToList();
        var containerIds = consignment.Packages.SelectMany(package => package.Lines).Select(line => line.ContainerId).Distinct().ToList();
        var packageIds = consignment.Packages.Select(package => package.Id).ToList();

        var batches = await db.Batches
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new BatchMeta(batch.Id, batch.TraceabilityCode, plant.CommonName, plant.Variety))
            .ToDictionaryAsync(batch => batch.Id, cancellationToken);
        var labels = await db.Containers.Where(container => containerIds.Contains(container.Id)).ToDictionaryAsync(container => container.Id, container => container.LabelCode, cancellationToken);
        var passports = await db.IssuedPassports.AsNoTracking().Where(passport => passport.PackageId != null && packageIds.Contains(passport.PackageId.Value)).ToListAsync(cancellationToken);
        var invoiceLineIds = consignment.Packages.SelectMany(package => package.Lines).Select(line => line.InvoiceLineId).OfType<Guid>().ToList();
        var invoices = await InvoiceInfoAsync(invoiceLineIds, db, cancellationToken);
        var (needed, why) = PassportNeeded(consignment.Kind, consignment.OverTenMiles);
        var recipientWarning = RecipientWarningFor(consignment, consignment.Packages.SelectMany(package => package.Lines), invoices);
        var propagating = await PropagatingLinesAsync(consignment, db, cancellationToken);
        var lateRecordedBy = consignment.LatePassportRecordedBy is { } recordedBy
            ? await db.Users.AsNoTracking().Where(person => person.Id == recordedBy).Select(person => person.UserName).FirstOrDefaultAsync(cancellationToken)
            : null;
        var notSentBy = consignment.NotSentBy is { } markedNotSentBy
            ? await db.Users.AsNoTracking().Where(person => person.Id == markedNotSentBy).Select(person => person.UserName).FirstOrDefaultAsync(cancellationToken)
            : null;
        return new ConsignmentDetails(
            consignment.Id,
            consignment.Number,
            consignment.Kind,
            consignment.SentTo,
            consignment.SentOn,
            consignment.Notes,
            needed,
            why,
            [.. consignment.Packages.OrderBy(package => package.Number).Select(package => BuildPackageDetails(consignment, package, batches, labels, passports, invoices, propagating))],
            consignment.OverTenMiles,
            recipientWarning,
            consignment.LatePassportActionDate,
            consignment.LatePassportActionNote,
            lateRecordedBy,
            consignment.LatePassportRecordedAt,
            consignment.NotSentAt,
            notSentBy,
            consignment.NotSentReason,
            await RecordCorrections.SentOnChangesAsync(id, db, cancellationToken));
    }

    private sealed record BatchMeta(Guid Id, string TraceabilityCode, string CommonName, string? Variety);

    private static async Task<HashSet<(Guid BatchId, Guid ContainerId)>> PropagatingLinesAsync(Consignment consignment, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var propagating = new HashSet<(Guid BatchId, Guid ContainerId)>();
        foreach (var line in consignment.Packages.SelectMany(package => package.Lines))
        {
            var batch = await db.Batches.AsNoTracking().SingleAsync(batch => batch.Id == line.BatchId, cancellationToken);
            if (await PassportEndpoints.PropagatingAsync(batch, line.ContainerId, db, cancellationToken))
            {
                propagating.Add((line.BatchId, line.ContainerId));
            }
        }

        return propagating;
    }

    private static PackageDetails BuildPackageDetails(
        Consignment consignment,
        ConsignmentPackage package,
        Dictionary<Guid, BatchMeta> batches,
        Dictionary<Guid, string> labels,
        List<IssuedPassport> passports,
        Dictionary<Guid, InvoicedLineMeta> invoices,
        HashSet<(Guid BatchId, Guid ContainerId)> propagating) =>
        new(
            package.Id,
            package.Number,
            [.. package.Lines.Select(line =>
            {
                var invoice = line.InvoiceLineId is { } invoiceLine ? invoices.GetValueOrDefault(invoiceLine) : null;
                var billedOther = invoice is not null && IsDifferentRecipient(consignment, invoice) ? invoice.CustomerName : null;
                var batch = batches[line.BatchId];
                return new PackageLineDetails(
                    line.BatchId,
                    batch.TraceabilityCode,
                    batch.Variety is { } variety ? $"{batch.CommonName} '{variety}'" : batch.CommonName,
                    labels[line.ContainerId],
                    line.Quantity,
                    invoice?.Number,
                    propagating.Contains((line.BatchId, line.ContainerId)),
                    billedOther);
            })],
            Combined(passports.Where(passport => passport.PackageId == package.Id && passport.VoidedAt == null).ToList()),
            VoidedPassportsFor(passports.Where(passport => passport.PackageId == package.Id && passport.VoidedAt != null).ToList()));

    private static List<VoidedPackagePassport> VoidedPassportsFor(List<IssuedPassport> voided) =>
        [.. voided
            .GroupBy(passport => (passport.VoidedAt!.Value, passport.VoidedOn, passport.VoidReason, passport.IssuedOn))
            .OrderByDescending(group => group.Key.Value)
            .Select(group => new VoidedPackagePassport(group.Key.IssuedOn, group.Key.VoidedOn, group.Key.VoidReason))];

    /// <summary>
    /// One passport for a whole package: part B once, then a line for each batch with its own botanical name (A),
    /// code (C) and origin (D), so each code and origin stays with its plant. The same batch from two trays is one
    /// line. Null until it's issued.
    /// </summary>
    internal static PackagePassport? Combined(List<IssuedPassport> passports)
    {
        var active = passports.Where(passport => passport.VoidedAt is null).ToList();
        return active.Count == 0
            ? null
            : new PackagePassport(
                active[0].PartB,
                [.. active
                    .GroupBy(passport => (passport.PartA, passport.PartC, passport.PartD, passport.OriginRule))
                    .Select(group => new PackagePassportLine(group.Key.PartA, group.Key.PartC, group.Key.PartD, group.Key.OriginRule, group.Sum(passport => passport.Quantity)))
                    .OrderBy(line => line.PartC, StringComparer.Ordinal)],
                active.Min(passport => passport.IssuedOn));
    }

    private static async Task<IResult> AddAsync(ConsignmentRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.Id ?? Guid.CreateVersion7(), cancellationToken);
        // Sent again after a reply was lost: the consignment made the first time.
        if (request.Id is { } given && await db.Consignments.AsNoTracking().FirstOrDefaultAsync(item => item.Id == given, cancellationToken) is { } already)
        {
            return already.CreatedBy == Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!)
                && string.Equals(already.RequestFingerprint, RequestFingerprint.For(request), StringComparison.Ordinal)
                ? TypedResults.Ok(new ConsignmentAdded(already.Id, already.Number)) : TypedResults.Conflict(new PassportRefused("IdInUse"));
        }

        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var sentTo = request.CustomerId is { } customerId
            ? await db.Customers.Where(customer => customer.Id == customerId).Select(customer => customer.Name).FirstOrDefaultAsync(cancellationToken)
            : Clean(request.SentTo);
        var lines = request.Packages.SelectMany(package => package.Lines).ToList();

        if (!IsValid(request, sentTo, lines, today))
        {
            return TypedResults.BadRequest();
        }

        await db.Database.ExecuteSqlRawAsync("LOCK TABLE consignments IN EXCLUSIVE MODE", cancellationToken);
        await LockInvoiceLinesAsync(lines.Select(line => line.InvoiceLineId).OfType<Guid>(), db, cancellationToken);
        if (await ResolveInvoicedAsync(request.Packages, db, cancellationToken) is not { } packages)
        {
            return TypedResults.BadRequest();
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync(packages.SelectMany(package => package).Select(line => line.ContainerId), cancellationToken);

        if (!await InTraysAsync(packages.SelectMany(package => package).Where(line => line.InvoiceLineId is null).Select(line => (line.ContainerId, line.BatchId, line.Quantity)), store, cancellationToken))
        {
            return TypedResults.Conflict(new PassportRefused("TooMany"));
        }

        if (await HasHeldLineUnderLockAsync(packages, db, cancellationToken))
        {
            return TypedResults.Conflict(new PassportRefused("PlantHealthHold"));
        }

        if (!await InvoicedLeftAsync([.. packages.SelectMany(package => package).Where(line => line.InvoiceLineId is not null)], db, cancellationToken))
        {
            return TypedResults.Conflict(new PassportRefused("TooMany"));
        }

        var number = (await db.Consignments.MaxAsync(item => (int?)item.Number, cancellationToken) ?? 0) + 1;
        var consignment = NewConsignment(request, number, sentTo, today, user);
        AddPackages(consignment, packages);

        db.Consignments.Add(consignment);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/consignments/{consignment.Id}", new ConsignmentAdded(consignment.Id, number));
    }

    private static Consignment NewConsignment(ConsignmentRequest request, int number, string sentTo, DateOnly today, ClaimsPrincipal user) => new()
    {
        Id = request.Id ?? Guid.CreateVersion7(),
        RequestFingerprint = RequestFingerprint.For(request),
        Number = number,
        Kind = request.Kind,
        OverTenMiles = request.Kind == ConsignmentKind.OwnSite && request.OverTenMiles,
        SentTo = sentTo,
        CustomerId = request.CustomerId,
        SentOn = request.SentOn ?? today,
        Notes = Clean(request.Notes),
        CreatedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
    };

    /// <summary>Plants on invoices that can still go in a consignment: on an invoice not cancelled, from a tray.</summary>
    private static IQueryable<InvoiceLine> Consignable(HortiplannerDbContext db) =>
        db.InvoiceLines.Where(line => line.BatchId != null
            && line.ContainerId != null
            && db.Invoices.Any(invoice => invoice.Id == line.InvoiceId
                && invoice.Kind == InvoiceKind.Invoice
                && !db.Invoices.Any(credit => credit.CreditsInvoiceId == invoice.Id)));

    /// <summary>
    /// Plants already invoiced and so gone from their trays, with how many of each line aren't in a consignment yet:
    /// a consignment, and its passports, can still be made for them.
    /// </summary>
    private static async Task<List<InvoicedPlants>> InvoicedAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var lines = await Consignable(db)
            .Join(db.Invoices, line => line.InvoiceId, invoice => invoice.Id, (line, invoice) => new { Line = line, invoice.Number, invoice.CustomerId, invoice.CustomerName, invoice.IssuedOn })
            .Join(db.Batches, row => row.Line.BatchId, batch => batch.Id, (row, batch) => new { row.Line, row.Number, row.CustomerId, row.CustomerName, row.IssuedOn, batch.TraceabilityCode, batch.PlantId })
            .Join(db.Plants, row => row.PlantId, plant => plant.Id, (row, plant) => new { row.Line, row.Number, row.CustomerId, row.CustomerName, row.IssuedOn, row.TraceabilityCode, plant.CommonName, plant.Variety })
            .Join(db.Containers, row => row.Line.ContainerId, container => container.Id, (row, container) => new { row, container.LabelCode })
            .Select(item => new
            {
                item.row,
                item.LabelCode,
                Sent = db.Set<PackageLine>()
                    .Where(sent => sent.InvoiceLineId == item.row.Line.Id
                        && db.Set<ConsignmentPackage>().Any(pkg => pkg.Id == sent.PackageId && db.Consignments.Any(c => c.Id == pkg.ConsignmentId && c.NotSentAt == null)))
                    .Sum(sent => (int?)sent.Quantity) ?? 0,
            })
            .ToListAsync(cancellationToken);

        return [.. lines
            .Where(item => item.row.Line.Quantity > item.Sent)
            .OrderByDescending(item => item.row.Number)
            .Select(item => new InvoicedPlants(
                item.row.Line.Id,
                item.row.Number,
                item.row.CustomerId,
                item.row.CustomerName,
                item.row.IssuedOn,
                item.row.Line.BatchId!.Value,
                item.row.Line.ContainerId!.Value,
                item.LabelCode,
                item.row.TraceabilityCode,
                item.row.Variety is { } variety ? $"{item.row.CommonName} '{variety}'" : item.row.CommonName,
                item.row.Line.Quantity - item.Sent))];
    }

    /// <summary>
    /// The packages with each invoiced line's tray and batch taken from its invoice line, not from what was sent;
    /// null if one isn't on an invoice that can go.
    /// </summary>
    private static async Task<List<List<ConsignmentLineRequest>>?> ResolveInvoicedAsync(IReadOnlyList<PackageRequest> packages, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var ids = packages.SelectMany(package => package.Lines).Select(line => line.InvoiceLineId).OfType<Guid>().Distinct().ToList();
        var invoiced = await Consignable(db).Where(line => ids.Contains(line.Id)).ToDictionaryAsync(line => line.Id, cancellationToken);

        if (invoiced.Count != ids.Count)
        {
            return null;
        }

        return [.. packages.Select(package => package.Lines
            .Select(line => line.InvoiceLineId is { } id ? line with { ContainerId = invoiced[id].ContainerId!.Value, BatchId = invoiced[id].BatchId!.Value } : line)
            .ToList())];
    }

    private static async Task LockInvoiceLinesAsync(IEnumerable<Guid> lineIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var ids = lineIds.Distinct().ToArray();
        if (ids.Length == 0)
        {
            return;
        }

        var invoiceIds = await db.InvoiceLines.Where(line => ids.Contains(line.Id)).Select(line => line.InvoiceId).Distinct().ToArrayAsync(cancellationToken);
        if (invoiceIds.Length > 0)
        {
            await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM invoices WHERE id = ANY({0}) ORDER BY id FOR UPDATE", [invoiceIds], cancellationToken);
        }
    }

    private static async Task<bool> HasHeldLineUnderLockAsync(List<List<ConsignmentLineRequest>> packages, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var holds = await PlantHealth.HoldsAsync(db, cancellationToken);
        if (holds.Count == 0)
        {
            return false;
        }

        foreach (var group in packages.SelectMany(package => package).GroupBy(line => line.ContainerId))
        {
            if (await PlantHealth.CoversAsync(holds, group.Key, group.Select(line => line.BatchId), db, cancellationToken))
            {
                return true;
            }
        }

        return false;
    }

    private static async Task<Dictionary<Guid, InvoicedLineMeta>> InvoiceInfoAsync(IEnumerable<Guid> invoiceLineIds, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var ids = invoiceLineIds.Distinct().ToArray();
        if (ids.Length == 0)
        {
            return [];
        }

        return await db.InvoiceLines
            .Where(line => ids.Contains(line.Id))
            .Join(db.Invoices, line => line.InvoiceId, invoice => invoice.Id, (line, invoice) => new { line.Id, Meta = new InvoicedLineMeta(invoice.Number, invoice.CustomerId, invoice.CustomerName) })
            .ToDictionaryAsync(row => row.Id, row => row.Meta, cancellationToken);
    }

    private static bool IsDifferentRecipient(Consignment consignment, InvoicedLineMeta invoice) =>
        consignment.CustomerId is { } customerId
            ? invoice.CustomerId != customerId
            : !string.Equals(invoice.CustomerName.Trim(), consignment.SentTo.Trim(), StringComparison.OrdinalIgnoreCase);

    private static string? RecipientWarningFor(Consignment consignment, IEnumerable<PackageLine> lines, Dictionary<Guid, InvoicedLineMeta> invoices)
    {
        var mismatched = lines
            .Select(line => line.InvoiceLineId is { } id ? invoices.GetValueOrDefault(id) : null)
            .OfType<InvoicedLineMeta>()
            .Where(invoice => IsDifferentRecipient(consignment, invoice))
            .DistinctBy(invoice => invoice.Number)
            .OrderBy(invoice => invoice.Number)
            .ToList();

        if (mismatched.Count == 0)
        {
            return null;
        }

        var customers = string.Join(", ", mismatched.Select(invoice => invoice.CustomerName).Distinct(StringComparer.OrdinalIgnoreCase));
        var numbers = string.Join(", ", mismatched.Select(invoice => invoice.Number.ToString("D4", CultureInfo.InvariantCulture)));

        return ServerText.SayCount("consignments.otherRecipient", mismatched.Count, ("invoices", numbers), ("customers", customers), ("recipient", consignment.SentTo));
    }

    /// <summary>Whether every line not from an invoice is plants that are in that tray now.</summary>
    private static async Task<bool> InTraysAsync(IEnumerable<(Guid ContainerId, Guid BatchId, int Quantity)> lines, EventStore store, CancellationToken cancellationToken)
    {
        foreach (var container in lines.GroupBy(line => line.ContainerId))
        {
            var contents = (await store.GetContainerStateAsync(container.Key, cancellationToken)).Contents;

            if (container.GroupBy(line => line.BatchId).Any(batch => (contents.FirstOrDefault(item => item.BatchId == batch.Key)?.Quantity ?? 0) < batch.Sum(line => (long)line.Quantity)))
            {
                return false;
            }
        }

        return true;
    }

    /// <summary>Whether each invoice line has that many left that aren't in a consignment already. Checked under the lock.</summary>
    private static async Task<bool> InvoicedLeftAsync(List<ConsignmentLineRequest> lines, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        foreach (var line in lines.GroupBy(line => line.InvoiceLineId!.Value))
        {
            var invoiced = await db.InvoiceLines.Where(item => item.Id == line.Key).Select(item => item.Quantity).FirstAsync(cancellationToken);
            var sent = await db.Set<PackageLine>()
                .Where(item => item.InvoiceLineId == line.Key
                    && db.Set<ConsignmentPackage>().Any(pkg => pkg.Id == item.PackageId && db.Consignments.Any(c => c.Id == pkg.ConsignmentId && c.NotSentAt == null)))
                .SumAsync(item => (int?)item.Quantity, cancellationToken) ?? 0;

            if (line.Sum(item => (long)item.Quantity) > invoiced - sent)
            {
                return false;
            }
        }

        return true;
    }

    private static bool IsValid(ConsignmentRequest request, [NotNullWhen(true)] string? sentTo, List<ConsignmentLineRequest> lines, DateOnly today) =>
        sentTo is { Length: <= LongestText }
        && request.Packages.Count > 0
        && request.Packages.All(package => package.Lines.Count > 0)
        && lines.Count <= MostLines
        && lines.All(line => line.Quantity > 0)
        && (request.SentOn ?? today) <= today.AddDays(MostDaysAhead)
        && (request.Notes?.Length ?? 0) <= LongestText * 5;

    private static void AddPackages(Consignment consignment, List<List<ConsignmentLineRequest>> packages)
    {
        foreach (var (package, index) in packages.Select((package, index) => (package, index)))
        {
            var made = new ConsignmentPackage { Number = index + 1 };

            foreach (var line in package)
            {
                made.Lines.Add(new PackageLine { BatchId = line.BatchId, ContainerId = line.ContainerId, Quantity = line.Quantity, InvoiceLineId = line.InvoiceLineId });
            }

            consignment.Packages.Add(made);
        }
    }

    /// <summary>
    /// A consignment recorded by mistake, taken away while none of its passports has been issued. Once one has, it
    /// stays: an issued passport is kept for three years with the consignment it went with.
    /// </summary>
    private static async Task<IResult> RemoveAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockConsignmentAsync(id, db, cancellationToken);
        if (await db.Consignments.Include(item => item.Packages).ThenInclude(package => package.Lines).FirstOrDefaultAsync(item => item.Id == id, cancellationToken) is not { } consignment)
        {
            return TypedResults.NotFound();
        }

        var packages = consignment.Packages.Select(package => package.Id).ToList();

        if (await db.IssuedPassports.AnyAsync(passport => passport.PackageId != null && packages.Contains(passport.PackageId.Value), cancellationToken))
        {
            return TypedResults.Conflict(new PassportRefused("Issued"));
        }

        db.RemoveRange(consignment.Packages.SelectMany(package => package.Lines));
        db.RemoveRange(consignment.Packages);
        db.Consignments.Remove(consignment);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>
    /// Corrects the date sent, keeping the earlier one. While a passport stands, it can only move to a day the passport
    /// could have gone with: from the day the last one was issued, up to today.
    /// </summary>
    private static async Task<IResult> ChangeSentOnAsync(Guid id, ChangeSentOnRequest request, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var reason = Clean(request.Reason);
        if (request.SentOn > today.AddDays(MostDaysAhead) || request.SentOn < today.AddYears(-10) || reason?.Length > RecordCorrections.LongestReason)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockConsignmentAsync(id, db, cancellationToken);
        if (await db.Consignments.Include(item => item.Packages).FirstOrDefaultAsync(item => item.Id == id, cancellationToken) is not { } consignment)
        {
            return TypedResults.NotFound();
        }

        if (consignment.NotSentAt is not null)
        {
            return TypedResults.Conflict(new PassportRefused("NotSent"));
        }

        if (consignment.SentOn == request.SentOn)
        {
            return TypedResults.NoContent();
        }

        var packageIds = consignment.Packages.Select(package => package.Id).ToList();
        var lastIssuedOn = await db.IssuedPassports
            .Where(passport => passport.PackageId != null && packageIds.Contains(passport.PackageId.Value) && passport.VoidedAt == null)
            .MaxAsync(passport => (DateOnly?)passport.IssuedOn, cancellationToken);
        if (lastIssuedOn is { } issuedOn && (request.SentOn < issuedOn || request.SentOn > today))
        {
            return TypedResults.Conflict(new PassportRefused("Issued"));
        }

        db.RecordCorrections.Add(new RecordCorrection
        {
            ConsignmentId = id,
            PreviousDate = consignment.SentOn,
            NewDate = request.SentOn,
            Reason = reason,
            CorrectedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
            CorrectedAt = clock.GetUtcNow(),
        });
        consignment.SentOn = request.SentOn;

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>Records that the plants never left the nursery, without deleting any not-used passport records.</summary>
    private static async Task<IResult> MarkNotSentAsync(Guid id, NotSentRequest? request, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var reason = Clean(request?.Reason);
        if (reason is { Length: > 500 })
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockConsignmentAsync(id, db, cancellationToken);
        if (await db.Consignments.Include(item => item.Packages).FirstOrDefaultAsync(item => item.Id == id, cancellationToken) is not { } consignment)
        {
            return TypedResults.NotFound();
        }

        if (consignment.NotSentAt is not null)
        {
            return TypedResults.Conflict(new PassportRefused("AlreadyNotSent"));
        }

        // Plants that never went didn't use their passports, so both are put right together and the register says why.
        var packageIds = consignment.Packages.Select(package => package.Id).ToList();
        var standing = await db.IssuedPassports
            .Where(passport => passport.PackageId != null && packageIds.Contains(passport.PackageId.Value) && passport.VoidedAt == null)
            .ToListAsync(cancellationToken);
        if (standing.Count > 0)
        {
            if (reason is null)
            {
                return TypedResults.Conflict(new PassportRefused("ReasonNeeded"));
            }

            PassportEndpoints.MarkNotUsed(standing, DateOnly.FromDateTime(clock.GetLocalNow().DateTime), reason, user, clock);
        }

        consignment.NotSentAt = clock.GetUtcNow();
        consignment.NotSentBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        consignment.NotSentReason = reason;
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    /// <summary>Records what the owner did after a consignment went without a plant passport, moving it to past gaps.</summary>
    private static async Task<IResult> RecordLateActionAsync(Guid id, LatePassportActionRequest request, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var note = Clean(request.Note);
        if (note is null || note.Length > LongestText * 5 || request.ActionDate > today)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockConsignmentAsync(id, db, cancellationToken);
        if (await db.Consignments.Include(item => item.Packages).FirstOrDefaultAsync(item => item.Id == id, cancellationToken) is not { } consignment)
        {
            return TypedResults.NotFound();
        }

        if (consignment.NotSentAt is not null)
        {
            return TypedResults.Conflict(new PassportRefused("NotSent"));
        }

        var packageIds = consignment.Packages.Select(package => package.Id).ToList();
        var passportedCount = await db.IssuedPassports.Where(passport => passport.PackageId != null && packageIds.Contains(passport.PackageId.Value) && passport.VoidedAt == null).Select(passport => passport.PackageId).Distinct().CountAsync(cancellationToken);
        if (!PassportNeeded(consignment.Kind, consignment.OverTenMiles).Needed || consignment.SentOn >= today || passportedCount >= packageIds.Count)
        {
            return TypedResults.Conflict(new PassportRefused("NotLate"));
        }

        consignment.LatePassportActionDate = request.ActionDate;
        consignment.LatePassportActionNote = note;
        consignment.LatePassportRecordedAt = clock.GetUtcNow();
        consignment.LatePassportRecordedBy = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> PreviewAsync(Guid id, Guid packageId, bool? activeGrowthConfirmed, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        await using var snapshot = await db.Database.BeginTransactionAsync(IsolationLevel.RepeatableRead, cancellationToken);
        var consignment = await LoadAsync(id, db, cancellationToken);
        if (consignment?.Packages.FirstOrDefault(package => package.Id == packageId) is not { } package)
        {
            return TypedResults.NotFound();
        }

        if (consignment.NotSentAt is not null)
        {
            return TypedResults.Ok(new PackagePassportDraft(null, null, [ServerText.Say("consignments.neverSent")]));
        }

        if (await db.IssuedPassports.AnyAsync(passport => passport.PackageId == packageId && passport.VoidedAt == null, cancellationToken))
        {
            return TypedResults.Ok(new PackagePassportDraft(null, null, [ServerText.Say("consignments.alreadyHasPassport")]));
        }

        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        if (consignment.SentOn < today)
        {
            return TypedResults.Ok(new PackagePassportDraft(null, null, [LatePassportMessage(consignment.SentOn, today)]));
        }

        var fromTrays = consignment.Packages.SelectMany(item => item.Lines).Where(line => line.InvoiceLineId is null).ToList();
        var (covered, blocking) = await CheckStockCoversPackagesAsync(consignment, fromTrays, db, store, cancellationToken);
        if (!covered)
        {
            var reason = blocking.Count switch
            {
                1 => ServerText.Say("consignments.heldByOne", ("number", blocking[0])),
                > 1 => ServerText.Say("consignments.heldBySeveral", ("numbers", string.Join(", ", blocking))),
                _ => ServerText.Say("consignments.tooFewPlants"),
            };
            return TypedResults.Ok(new PackagePassportDraft(null, null, [reason]));
        }

        var (drafts, refused) = await DraftAllAsync(package, activeGrowthConfirmed ?? false, db, store, clock, cancellationToken);
        var problems = drafts.SelectMany(item => item.Draft.Problems).Distinct(StringComparer.Ordinal).ToList();
        if (refused is not null && problems.Count == 0)
        {
            problems.Add(string.Equals(refused, "InvoiceCancelled", StringComparison.Ordinal) ? ServerText.Say("consignments.invoiceCancelled") : ServerText.Say("consignments.batchDetailsMissing"));
        }
        if (problems.Count > 0)
        {
            var settings = await db.GetNurserySettingsAsync(cancellationToken);
            var needsNurseryDetails = PassportEndpoints.PartB(settings.RegistrationNumber) is null
                || !await PassportEndpoints.IsAuthorisedToIssueAsync(settings, db, cancellationToken);
            return TypedResults.Ok(new PackagePassportDraft(null, null, problems, NeedsNurseryDetails: needsNurseryDetails));
        }

        var passport = DraftPassport(drafts, clock);
        var first = drafts[0].Draft;
        var invoices = await InvoiceInfoAsync(package.Lines.Select(line => line.InvoiceLineId).OfType<Guid>(), db, cancellationToken);
        var recipientWarning = RecipientWarningFor(consignment, package.Lines, invoices);
        var missingReceived = drafts.Any(item => item.Draft.MissingReceivedPassportNeedsConfirmation);
        var pfaWarning = drafts.Select(item => item.Draft.PestFreeAreaWarning).FirstOrDefault(w => w is not null);
        return TypedResults.Ok(new PackagePassportDraft(
            passport, RequestFingerprint.For(passport), [], first.AuthorisationNeedsConfirmation, first.AuthorisationWarning, recipientWarning,
            missingReceived, missingReceived ? PassportEndpoints.MissingReceivedPassportWarningText : null, pfaWarning));
    }

    private static PackagePassport DraftPassport(List<(PackageLine Line, PassportEndpoints.IssueDraft Draft)> drafts, TimeProvider clock) =>
        new(
            drafts[0].Draft.PartB!,
            [.. drafts
                .GroupBy(item => (item.Draft.PartA, item.Draft.PartC, item.Draft.PartD, item.Draft.OriginRule))
                .Select(group => new PackagePassportLine(group.Key.PartA!, group.Key.PartC, group.Key.PartD!, group.Key.OriginRule, group.Sum(item => item.Line.Quantity)))
                .OrderBy(line => line.PartC, StringComparer.Ordinal)
                .ThenBy(line => line.PartA, StringComparer.Ordinal)
                .ThenBy(line => line.PartD, StringComparer.Ordinal)
                .ThenBy(line => line.Rule, StringComparer.Ordinal)],
            DateOnly.FromDateTime(clock.GetLocalNow().DateTime));

    /// <summary>
    /// Everything that changes a consignment or its passports takes this first, then its packages, invoices and trays,
    /// so each change sees the one before it and none can wait on each other.
    /// </summary>
    internal static Task LockConsignmentAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Database.ExecuteSqlRawAsync("SELECT 1 FROM consignments WHERE id = {0} FOR UPDATE", [id], cancellationToken);

    private static Task<Consignment?> LoadAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        db.Consignments.AsNoTracking().Include(item => item.Packages).ThenInclude(package => package.Lines)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

    /// <summary>
    /// The passport for one package, after its plants are examined: a passport line for each batch in it, all
    /// belonging to the package. Issued once; asking again finds the one issued.
    /// </summary>
    private static async Task<IResult> IssueAsync(Guid id, Guid packageId, PackagePassportRequest request, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        if (!request.Examined)
        {
            return TypedResults.Conflict(new PassportRefused("NotExamined"));
        }

        if ((request.Findings?.Length ?? 0) > LongestText)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockConsignmentAsync(id, db, cancellationToken);
        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM consignment_packages WHERE id = {0} FOR UPDATE", [packageId], cancellationToken);

        var consignment = await LoadAsync(id, db, cancellationToken);

        if (consignment?.Packages.FirstOrDefault(package => package.Id == packageId) is not { } package)
        {
            return TypedResults.NotFound();
        }

        if (consignment.NotSentAt is not null)
        {
            return TypedResults.Conflict(new PassportRefused("NotSent"));
        }

        var issued = await db.IssuedPassports.Where(passport => passport.PackageId == packageId && passport.VoidedAt == null).ToListAsync(cancellationToken);
        if (issued.Count > 0)
        {
            return issued.All(passport => passport.IssuedBy == Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!)
                && string.Equals(passport.RequestFingerprint, RequestFingerprint.For(request), StringComparison.Ordinal))
                ? TypedResults.Ok() : TypedResults.Conflict(new PassportRefused("IdInUse"));
        }

        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        if (consignment.SentOn < today)
        {
            return TypedResults.Conflict(new PassportRefused("SentInPast"));
        }
        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (await IssuePackageUnderLockAsync(consignment, package, request, userId, today, db, store, clock, cancellationToken) is { } refused)
        {
            return TypedResults.Conflict(new PassportRefused(refused));
        }

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.Created($"/api/consignments/{id}", new { packageId });
    }

    private static async Task<string?> IssuePackageUnderLockAsync(
        Consignment consignment,
        ConsignmentPackage package,
        PackagePassportRequest request,
        Guid userId,
        DateOnly today,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        await LockInvoicesAsync(package, db, cancellationToken);
        await PlantHealth.LockAsync(db, cancellationToken);
        var fromTrays = consignment.Packages.SelectMany(item => item.Lines).Where(line => line.InvoiceLineId is null).ToList();
        await store.LockAsync(fromTrays.Concat(package.Lines).Select(line => line.ContainerId), cancellationToken);

        var (covered, _) = await CheckStockCoversPackagesAsync(consignment, fromTrays, db, store, cancellationToken);
        if (!covered)
        {
            return "TooMany";
        }

        await store.LockPlacesAsync(cancellationToken);
        var (drafts, refused) = await DraftAllAsync(package, request.ActiveGrowthConfirmed, db, store, clock, cancellationToken);
        if ((refused ?? AuthorisationRefusal(request, drafts) ?? MissingReceivedRefusal(request, drafts) ?? PreviewChanged(request, drafts, clock)) is { } problem)
        {
            return problem;
        }

        if (await ExamineAsync(package, request, userId, store, clock, cancellationToken) is not { } examinations)
        {
            return "CannotIssue";
        }

        db.IssuedPassports.AddRange(drafts.Select(item => PassportLine(item.Line, item.Draft, consignment, package.Id, today, examinations[item.Line.Id], userId, request)));
        return null;
    }

    private static string? AuthorisationRefusal(PackagePassportRequest request, List<(PackageLine Line, PassportEndpoints.IssueDraft Draft)> drafts) =>
        drafts.Any(item => item.Draft.AuthorisationNeedsConfirmation) && !request.AuthorisationConfirmed
            ? "AuthorisationUnconfirmed" : null;

    private static string? MissingReceivedRefusal(PackagePassportRequest request, List<(PackageLine Line, PassportEndpoints.IssueDraft Draft)> drafts) =>
        drafts.Any(item => item.Draft.MissingReceivedPassportNeedsConfirmation) && !request.MissingReceivedPassportConfirmed
            ? "MissingReceivedPassportUnconfirmed" : null;

    private static async Task<IResult> MarkPackageNotUsedAsync(
        Guid id, Guid packageId, PassportEndpoints.VoidPassportRequest request, ClaimsPrincipal user, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        var reason = Clean(request.Reason);
        var date = request.Date ?? today;
        if (reason is null || reason.Length > 500 || date > today)
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await LockConsignmentAsync(id, db, cancellationToken);
        var consignment = await db.Consignments.AsNoTracking().FirstOrDefaultAsync(item => item.Id == id && item.Packages.Any(package => package.Id == packageId), cancellationToken);
        if (consignment is null)
        {
            return TypedResults.NotFound();
        }

        var active = await db.IssuedPassports.Where(p => p.PackageId == packageId && p.VoidedAt == null).ToListAsync(cancellationToken);
        if (active.Count == 0)
        {
            return TypedResults.Conflict(new PassportRefused("NoActivePassport"));
        }

        if (PassportEndpoints.NotUsedRefusal(active, date, consignment, today) is { } refused)
        {
            return refused;
        }

        PassportEndpoints.MarkNotUsed(active, date, reason, user, clock);
        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static string? PreviewChanged(PackagePassportRequest request, List<(PackageLine Line, PassportEndpoints.IssueDraft Draft)> drafts, TimeProvider clock) =>
        request.PreviewFingerprint is { } shown && !string.Equals(shown, RequestFingerprint.For(DraftPassport(drafts, clock)), StringComparison.Ordinal)
            ? "PassportPreviewChanged" : null;

    private static IssuedPassport PassportLine(PackageLine line, PassportEndpoints.IssueDraft draft, Consignment consignment, Guid packageId, DateOnly today, Guid examinationId, Guid userId, PackagePassportRequest request) => new()
    {
        RequestFingerprint = RequestFingerprint.For(request),
        ActiveGrowthConfirmed = request.ActiveGrowthConfirmed,
        MissingReceivedPassportConfirmed = request.MissingReceivedPassportConfirmed,
        BatchId = line.BatchId,
        ContainerId = line.ContainerId,
        Quantity = line.Quantity,
        PartA = draft.PartA!,
        PartB = draft.PartB!,
        PartC = draft.PartC,
        PartD = draft.PartD,
        OriginRule = draft.OriginRule,
        CustomerId = consignment.CustomerId,
        PackageId = packageId,
        IssuedTo = consignment.SentTo,
        IssuedOn = today,
        ExaminationEventId = examinationId,
        IssuedBy = userId,
    };

    private static async Task LockInvoicesAsync(ConsignmentPackage package, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var lineIds = package.Lines.Select(line => line.InvoiceLineId).OfType<Guid>().ToList();
        var invoiceIds = await db.InvoiceLines.Where(line => lineIds.Contains(line.Id)).Select(line => line.InvoiceId).Distinct().ToArrayAsync(cancellationToken);
        await db.Database.ExecuteSqlRawAsync("SELECT 1 FROM invoices WHERE id = ANY({0}) ORDER BY id FOR UPDATE", [invoiceIds], cancellationToken);
    }

    /// <summary>Stock must cover this consignment's allocation and any active packages already issued elsewhere from the same stock.</summary>
    private static async Task<(bool Covered, List<int> BlockingConsignments)> CheckStockCoversPackagesAsync(
        Consignment consignment, List<PackageLine> fromTrays, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        if (fromTrays.Count == 0)
        {
            return (true, []);
        }

        var trays = fromTrays.Select(line => line.ContainerId).Distinct().ToArray();
        var keys = fromTrays.Select(line => (line.ContainerId, line.BatchId)).ToHashSet();
        var ownPackages = consignment.Packages.Select(package => package.Id).ToArray();
        var issuedElsewhere = await db.Set<PackageLine>().AsNoTracking()
            .Where(line => line.InvoiceLineId == null && trays.Contains(line.ContainerId) && !ownPackages.Contains(line.PackageId)
                && db.IssuedPassports.Any(passport => passport.PackageId == line.PackageId && passport.VoidedAt == null))
            .Join(db.Set<ConsignmentPackage>(), line => line.PackageId, package => package.Id, (line, package) => new { Line = line, package.ConsignmentId })
            .Join(db.Consignments, row => row.ConsignmentId, other => other.Id, (row, other) => new { row.Line, ConsignmentNumber = other.Number })
            .ToListAsync(cancellationToken);

        var overlapping = issuedElsewhere.Where(row => keys.Contains((row.Line.ContainerId, row.Line.BatchId))).ToList();
        var covered = await InTraysAsync(fromTrays.Concat(overlapping.Select(row => row.Line))
            .Select(line => (line.ContainerId, line.BatchId, line.Quantity)), store, cancellationToken);
        if (covered)
        {
            return (true, []);
        }

        var blocking = overlapping.Select(row => row.ConsignmentNumber).Distinct().Order().ToList();
        return (false, blocking);
    }

    /// <summary>Each line's passport as it would be issued now, or why the package can't have one.</summary>
    private static async Task<(List<(PackageLine Line, PassportEndpoints.IssueDraft Draft)> Drafts, string? Refused)> DraftAllAsync(
        ConsignmentPackage package,
        bool activeGrowthConfirmed,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var drafts = new List<(PackageLine Line, PassportEndpoints.IssueDraft Draft)>();

        var invoiceIds = package.Lines.Where(line => line.InvoiceLineId != null).Select(line => line.InvoiceLineId!.Value).Distinct().ToList();
        if (await Consignable(db).CountAsync(line => invoiceIds.Contains(line.Id), cancellationToken) != invoiceIds.Count)
        {
            return ([], "InvoiceCancelled");
        }
        foreach (var line in package.Lines)
        {
            var sold = line.InvoiceLineId is not null;
            var draft = await PassportEndpoints.MakeDraftAsync(line.BatchId, line.ContainerId, db, store, clock, cancellationToken, sold, activeGrowthConfirmed, forOwner: true);

            if (draft is null)
            {
                return ([], "CannotIssue");
            }

            drafts.Add((line, draft));
        }

        return (drafts, drafts.Any(item => item.Draft.Problems.Count > 0) ? "CannotIssue" : null);
    }

    /// <summary>
    /// The examination before the issue, recorded once on each tray in the package, and which examination each line
    /// rests on: every line from a tray rests on that tray's examination.
    /// </summary>
    private static async Task<Dictionary<Guid, Guid>?> ExamineAsync(ConsignmentPackage package, PackagePassportRequest request, Guid userId, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        var examinations = new Dictionary<Guid, Guid>();

        // One examination for each tray, however many of its batches are in the package.
        foreach (var tray in package.Lines.GroupBy(line => line.ContainerId))
        {
            var examined = new Event
            {
                Id = Guid.CreateVersion7(),
                Type = EventType.Examined,
                OccurredAt = clock.GetUtcNow(),
                RecordedBy = userId,
                ContainerId = tray.Key,
                Payload = JsonSerializer.Serialize(new { findings = Clean(request.Findings) ?? "No pests or diseases seen", forPassport = true }),
            };

            if (await store.AppendAsync(examined, cancellationToken) != AppendResult.Stored)
            {
                return null;
            }

            foreach (var line in tray)
            {
                examinations[line.Id] = examined.Id;
            }
        }

        return examinations;
    }

    /// <param name="InvoiceLineId">Plants already invoiced: their tray and batch come from the invoice line.</param>
    internal sealed record ConsignmentLineRequest(Guid ContainerId, Guid BatchId, int Quantity, Guid? InvoiceLineId = null);

    internal sealed record InvoicedPlants(
        Guid InvoiceLineId,
        int InvoiceNumber,
        Guid CustomerId,
        string CustomerName,
        DateOnly IssuedOn,
        Guid BatchId,
        Guid ContainerId,
        string LabelCode,
        string TraceabilityCode,
        string PlantName,
        int Left);

    internal sealed record PackageRequest(IReadOnlyList<ConsignmentLineRequest> Lines);

    /// <param name="SentTo">Who or where it went, when it isn't one of the owner's customers.</param>
    /// <param name="SentOn">The day it went, if not today.</param>
    /// <param name="Id">Made by the device, so sending it again after a lost reply finds the same consignment.</param>
    internal sealed record ConsignmentRequest(ConsignmentKind Kind, string? SentTo, Guid? CustomerId, DateOnly? SentOn, string? Notes, IReadOnlyList<PackageRequest> Packages, Guid? Id = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool OverTenMiles = false);

    internal sealed record ConsignmentAdded(Guid Id, int Number);

    internal sealed record ChangeSentOnRequest(DateOnly SentOn, string? Reason = null);

    internal sealed record NotSentRequest(string? Reason = null);

    internal sealed record LatePassportActionRequest(DateOnly ActionDate, string Note);

    internal sealed record PackagePassportRequest(bool Examined, string? Findings, bool ActiveGrowthConfirmed = false,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? PreviewFingerprint = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool AuthorisationConfirmed = false,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] bool MissingReceivedPassportConfirmed = false);

    private sealed record InvoicedLineMeta(int Number, Guid CustomerId, string CustomerName);

    internal sealed record PackagePassportDraft(PackagePassport? Passport, string? Fingerprint, IReadOnlyList<string> Problems,
        bool AuthorisationNeedsConfirmation = false, string? AuthorisationWarning = null, string? RecipientWarning = null,
        bool MissingReceivedPassportNeedsConfirmation = false, string? MissingReceivedPassportWarning = null, string? PestFreeAreaWarning = null, bool NeedsNurseryDetails = false);

    internal sealed record VoidedPackagePassport(DateOnly IssuedOn, DateOnly? VoidedOn, string? VoidReason);

    internal sealed record PassportRefused(string Problem);

    internal sealed record ConsignmentSummary(Guid Id, int Number, ConsignmentKind Kind, string SentTo, DateOnly SentOn, int Packages, bool PassportNeeded, int PackagesPassported, bool OverTenMiles = false, DateOnly? LatePassportActionDate = null, DateTimeOffset? NotSentAt = null);

    /// <param name="InvoiceNumber">The invoice the plants were sold on, when they'd left the tray before going.</param>
    /// <param name="InvoicedCustomerName">The billed customer name when it differs from the consignment recipient.</param>
    internal sealed record PackageLineDetails(Guid BatchId, string TraceabilityCode, string PlantName, string LabelCode, int Quantity, int? InvoiceNumber = null, bool PropagatingMaterial = false, string? InvoicedCustomerName = null);

    /// <param name="Rules">How each batch's country of origin was worked out.</param>
    internal sealed record PackagePassportLine(string PartA, string PartC, string PartD, string Rule, int Quantity);

    internal sealed record PackagePassport(string PartB, IReadOnlyList<PackagePassportLine> Lines, DateOnly IssuedOn);

    internal sealed record PackageDetails(Guid Id, int Number, IReadOnlyList<PackageLineDetails> Lines, PackagePassport? Passport, IReadOnlyList<VoidedPackagePassport>? VoidedPassports = null);

    internal sealed record ConsignmentDetails(
        Guid Id,
        int Number,
        ConsignmentKind Kind,
        string SentTo,
        DateOnly SentOn,
        string? Notes,
        bool PassportNeeded,
        string Why,
        IReadOnlyList<PackageDetails> Packages,
        bool OverTenMiles = false,
        string? RecipientWarning = null,
        DateOnly? LatePassportActionDate = null,
        string? LatePassportActionNote = null,
        string? LatePassportRecordedBy = null,
        DateTimeOffset? LatePassportRecordedAt = null,
        DateTimeOffset? NotSentAt = null,
        string? NotSentBy = null,
        string? NotSentReason = null,
        IReadOnlyList<RecordCorrections.DateChange>? SentOnChanges = null);
}
