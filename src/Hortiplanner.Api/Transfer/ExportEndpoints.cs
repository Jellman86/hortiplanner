using System.Data;
using System.IO.Compression;
using System.Text;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Costs;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Production;
using Hortiplanner.Api.Work;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Transfer;

/// <summary>
/// Everything the nursery has recorded, in one download: a spreadsheet file for each kind of record, so the
/// records can be kept, checked or taken elsewhere. Photos stay in the backups. Owner only, as it names customers.
/// </summary>
internal static class ExportEndpoints
{
    public static void MapExportEndpoints(this IEndpointRouteBuilder app) =>
        app.MapGet("/api/export", ExportAsync).RequireAuthorization(AccountServices.OwnerPolicy).Produces(StatusCodes.Status200OK, contentType: "application/zip");

    private sealed record Sheet(string Name, IReadOnlyList<string> Header, IEnumerable<object?[]> Rows);

    /// <summary>Names to put in place of ids, loaded once for every sheet.</summary>
    private sealed record Names(
        Dictionary<Guid, (string CommonName, string? Variety)> Plants,
        Dictionary<Guid, string> Suppliers,
        Dictionary<Guid, string> Batches,
        Dictionary<Guid, string> Containers,
        Dictionary<Guid, string> Mothers,
        Dictionary<Guid, string?> People,
        Dictionary<Guid, string> PotSizes,
        Dictionary<Guid, string> Places)
    {
        public static async Task<Names> LoadAsync(HortiplannerDbContext db, CancellationToken cancellationToken) => new(
            await db.Plants.AsNoTracking().ToDictionaryAsync(plant => plant.Id, plant => (plant.CommonName, plant.Variety), cancellationToken),
            await db.Suppliers.AsNoTracking().ToDictionaryAsync(supplier => supplier.Id, supplier => supplier.Name, cancellationToken),
            await db.Batches.AsNoTracking().ToDictionaryAsync(batch => batch.Id, batch => batch.TraceabilityCode, cancellationToken),
            await db.Containers.AsNoTracking().ToDictionaryAsync(container => container.Id, container => container.LabelCode, cancellationToken),
            await db.MotherPlants.AsNoTracking().ToDictionaryAsync(mother => mother.Id, mother => mother.Name, cancellationToken),
            await db.Users.AsNoTracking().ToDictionaryAsync(user => user.Id, user => user.UserName, cancellationToken),
            await db.PotSizes.AsNoTracking().ToDictionaryAsync(size => size.Id, size => size.Name, cancellationToken),
            await PlacePaths.LoadAsync(db, cancellationToken));

        public string? Supplier(Guid? id) => id is { } key ? Suppliers.GetValueOrDefault(key) : null;

        public string? Batch(Guid? id) => id is { } key ? Batches.GetValueOrDefault(key) : null;
    }

    private static async Task<IResult> ExportAsync(HortiplannerDbContext db, EventStore store, TimeProvider clock, CancellationToken cancellationToken)
    {
        await using var snapshot = await db.Database.BeginTransactionAsync(IsolationLevel.RepeatableRead, cancellationToken);
        var names = await Names.LoadAsync(db, cancellationToken);
        Sheet[] sheets =
        [
            await PlantsAsync(db, cancellationToken),
            await SuppliersAsync(db, cancellationToken),
            await CustomersAsync(db, cancellationToken),
            await PlacesAsync(db, names.Places, cancellationToken),
            await BatchesAsync(db, names, cancellationToken),
            await BatchCostsAsync(db, names, cancellationToken),
            await PotSizeCostsAsync(db, names, cancellationToken),
            await SuppliesAsync(db, cancellationToken),
            await InputsAsync(db, names, cancellationToken),
            await TraysAsync(db, store, cancellationToken),
            await WorkAsync(db, names, cancellationToken),
            await TreatmentsAsync(db, clock, cancellationToken),
            await AdjustmentsAsync(db, cancellationToken),
            await LegacyCountsAsync(db, cancellationToken),
            await PurchasesAsync(db, names, cancellationToken),
            await SeedStockAsync(db, names, cancellationToken),
            await SeedStockChangesAsync(db, names, cancellationToken),
            await SeedStockCostsAsync(db, names, cancellationToken),
            await InvoicesAsync(db, names, cancellationToken),
            await TillAsync(db, cancellationToken),
            await PassportsIssuedAsync(db, names, cancellationToken),
            await PassportsReceivedAsync(db, names, cancellationToken),
            await ConsignmentsAsync(db, names, cancellationToken),
            await RecordCorrectionsAsync(db, names, clock, cancellationToken),
            await JobsAsync(db, cancellationToken),
            await MothersAsync(db, names, cancellationToken),
        ];

        using var zipped = new MemoryStream();

        using (var archive = new ZipArchive(zipped, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var sheet in sheets)
            {
                var entry = archive.CreateEntry($"{sheet.Name}.csv", CompressionLevel.Optimal);
                await using var stream = await entry.OpenAsync(cancellationToken);
                // A byte-order mark, so Excel reads names with accents properly.
                var bytes = Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(Csv.Write(sheet.Header, sheet.Rows))).ToArray();
                await stream.WriteAsync(bytes, cancellationToken);
            }
        }

        var today = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        return TypedResults.File(zipped.ToArray(), "application/zip", $"hortiplanner-records-{today:yyyy-MM-dd}.zip");
    }

    private static async Task<Sheet> SuppliesAsync(HortiplannerDbContext db, CancellationToken token)
    {
        var supplies = await InputEndpoints.SuppliesAsync(true, true, db, token);
        var pots = await CatalogueEndpoints.ListPotSizesAsync(db, true, token);
        return new("supplies", ["Id", "Item", "Unit", "Remaining", "Estimate", "Needs count", "Archived", "Supplier", "Purchase date", "Reference"],
            supplies.Select(c =>
            {
                var source = c.Source;
                return new object?[] { c.Id, c.Name, c.Unit, c.Quantity, c.Estimated, c.NeedsCount, c.Archived, source?.SupplierName, source?.PurchasedOn, source?.Reference };
            }).Concat(pots.Select(p => new object?[] { p.Id, p.Name, "pots", p.QuantityInStock, p.Estimated, p.QuantityInStock == null, p.Archived, null, null, null })));
    }

    private static async Task<Sheet> InputsAsync(HortiplannerDbContext db, Names names, CancellationToken token) =>
        new("batch-inputs", ["Batch", "Item id", "Item", "Unit", "Quantity", "Estimate", "Recorded", "By", "Undone", "Undone by"],
            (await db.InputUses.AsNoTracking().OrderBy(u => u.UsedAt).ToListAsync(token))
                .Select(u => new object?[] { names.Batch(u.BatchId), u.ConsumableId.HasValue ? u.ConsumableId : u.PotSizeId, u.Name, u.Unit, u.Quantity, u.Estimated, u.UsedAt,
                    names.People.GetValueOrDefault(u.RecordedBy), u.UndoneAt, names.People.GetValueOrDefault(u.UndoneBy ?? Guid.Empty) }));

    private static async Task<Sheet> PlantsAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        new("plants", ["Common name", "Variety", "Botanical name", "Category", "Position", "Watering", "Hardiness", "Xylella host", "Protected variety", "VAT rate", "No longer used"],
            (await db.Plants.AsNoTracking().OrderBy(plant => plant.CommonName).ThenBy(plant => plant.Variety).ToListAsync(cancellationToken))
                .Select(plant => new object?[] { plant.CommonName, plant.Variety, plant.BotanicalName, plant.Category, plant.Position, plant.Watering, plant.Hardiness, plant.XylellaHost, plant.ProtectedVariety, VatRateWord(plant.VatBand), plant.ArchivedAt != null }));

    /// <summary>Every pot size allowance ever set, with both figures for one plant.</summary>
    private static async Task<Sheet> PotSizeCostsAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var rows = await db.PotSizeCosts.AsNoTracking().OrderBy(row => row.SetAt).ThenBy(row => row.Id).ToListAsync(cancellationToken);

        return new("pot-size-costs", ["Pot size", "Amount typed", "Includes VAT", "VAT rate (%)", "With VAT", "Before VAT", "From", "Set by", "Set"],
            rows.Select(row =>
            {
                var each = row.CostEach is null ? null : Costs.PotAllowances.Each(row);
                return new object?[]
                {
                    names.PotSizes[row.PotSizeId],
                    row.CostEach is null ? "Taken away" : row.CostEach,
                    row.CostEach is null ? null : row.IncludesVat,
                    row.VatRate,
                    each is null ? null : Math.Round(each.WithVat, 4, MidpointRounding.AwayFromZero),
                    each is null ? null : Math.Round(each.BeforeVat, 4, MidpointRounding.AwayFromZero),
                    row.From,
                    names.People.GetValueOrDefault(row.SetBy),
                    row.SetAt,
                };
            }));
    }

    /// <summary>Who said what VAT was in a cost, or that it was assumed. Nothing for a cost with no amount.</summary>
    private static string? VatSaidBy(BatchCost cost, Names names)
    {
        if (cost.Answer != CostAnswer.Amount)
        {
            return null;
        }

        return cost.VatSaid ? names.People.GetValueOrDefault(cost.RecordedBy) : "Assumed";
    }

    /// <summary>The word the plant import reads back.</summary>
    private static string VatRateWord(VatBand band) => band switch
    {
        VatBand.Reduced => "Reduced",
        VatBand.Zero => "Zero",
        _ => "Standard",
    };

    /// <summary>Every cost said for a batch, replaced ones too, with who said it and when.</summary>
    private static async Task<Sheet> BatchCostsAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var costs = await db.BatchCosts.AsNoTracking().OrderBy(cost => cost.RecordedAt).ThenBy(cost => cost.Id).ToListAsync(cancellationToken);
        var replaced = costs.Where(cost => cost.ReplacesId is not null).Select(cost => cost.ReplacesId!.Value).ToHashSet();

        return new("batch-costs", ["Batch", "Kind", "Answer", "Amount typed", "Typed amount includes VAT", "VAT rate (%)", "VAT said by", "With VAT", "Before VAT", "VAT", "Note", "Added by", "Added", "Replaced"],
            costs.Select(cost => new object?[]
            {
                names.Batch(cost.BatchId),
                cost.Kind == CostKind.Material ? "Seed or plants" : "Something else",
                cost.Answer switch
                {
                    CostAnswer.Amount => "Amount",
                    CostAnswer.Free => "Nothing",
                    CostAnswer.NotKnown => "Not known",
                    _ => "Removed",
                },
                cost.AmountPaid,
                cost.IncludesVat,
                cost.VatRate,
                VatSaidBy(cost, names),
                cost.NetCost + cost.Vat,
                cost.NetCost,
                cost.Vat,
                cost.Note,
                names.People.GetValueOrDefault(cost.RecordedBy),
                cost.RecordedAt,
                replaced.Contains(cost.Id),
            }));
    }

    private static async Task<Sheet> SuppliersAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        new("suppliers", ["Name", "Contact", "Phone", "Email", "Address", "Account reference", "Supplies", "Lead time (days)", "Passport registration", "Other registrations", "Notes", "No longer used"],
            (await db.Suppliers.AsNoTracking().OrderBy(supplier => supplier.Name).ToListAsync(cancellationToken))
                .Select(s => new object?[] { s.Name, s.ContactName, s.Phone, s.Email, s.Address, s.AccountReference, s.Supplies, s.TypicalLeadTimeDays, s.PassportRegistrationNumber, s.OtherRegistrations, s.Notes, s.ArchivedAt != null }));

    private static async Task<Sheet> CustomersAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        new("customers", ["Name", "Address", "Email", "Phone", "VAT number", "No longer used"],
            (await db.Customers.AsNoTracking().OrderBy(customer => customer.Name).ToListAsync(cancellationToken))
                .Select(c => new object?[] { c.Name, c.Address, c.Email, c.Phone, c.VatNumber, c.ArchivedAt != null }));

    private static async Task<Sheet> PlacesAsync(HortiplannerDbContext db, Dictionary<Guid, string> paths, CancellationToken cancellationToken) =>
        new("places", ["Place", "Kind", "Label", "No longer used"],
            (await db.Locations.AsNoTracking().ToListAsync(cancellationToken))
                .OrderBy(place => paths.GetValueOrDefault(place.Id, place.Name), StringComparer.OrdinalIgnoreCase)
                .Select(place => new object?[] { paths.GetValueOrDefault(place.Id, place.Name), place.Kind, place.LabelCode, place.ArchivedAt != null }));

    private static async Task<Sheet> BatchesAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var batches = await db.Batches.AsNoTracking().OrderBy(batch => batch.TraceabilityCode).ToListAsync(cancellationToken);
        var stockIds = batches.Select(batch => batch.SeedStockId).OfType<Guid>().Distinct().ToArray();
        var stockNames = stockIds.Length == 0
            ? []
            : await db.SeedStock.AsNoTracking()
                .Where(stock => stockIds.Contains(stock.Id))
                .ToDictionaryAsync(stock => stock.Id, stock => stock.Description, cancellationToken);
        var stockCosts = await SeedStockCostShares.LoadAsync(stockIds, db, cancellationToken);

        return new("batches",
            ["Batch", "Plant", "Variety", "How it started", "Lot or reference", "Supplier", "Country of origin", "Grown from batch", "Mother plant", "Cuttings round", "Seed sown as", "Seed amount", "Packet share", "Packet says", "Sow by", "Recorded", "Seed stock id", "Seed stock", "Seed amount used", "Purpose", "Seed cost with VAT", "Seed cost before VAT"],
            batches.Select(batch =>
            {
                var share = stockCosts.GetValueOrDefault(batch.Id)?.Cost;
                return new object?[]
                {
                    batch.TraceabilityCode,
                    names.Plants[batch.PlantId].CommonName,
                    names.Plants[batch.PlantId].Variety,
                    batch.Source,
                    batch.SourceReference,
                    names.Supplier(batch.SupplierId),
                    batch.OriginCountry,
                    names.Batch(batch.ParentBatchId),
                    batch.MotherPlantId is { } mother ? names.Mothers.GetValueOrDefault(mother) : batch.MotherPlant,
                    batch.CuttingsRound,
                    batch.SownAs,
                    batch.SownAmount,
                    batch.PacketShare,
                    batch.PacketSays,
                    batch.SowBy,
                    batch.CreatedAt,
                    batch.SeedStockId,
                    batch.SeedStockId is { } stockId ? stockNames.GetValueOrDefault(stockId) : null,
                    batch.SeedStockUsed,
                    batch.Purpose,
                    share is null ? null : RoundMoney(share.WithVat),
                    share is null ? null : RoundMoney(share.BeforeVat),
                };
            }));
    }

    private static async Task<Sheet> TraysAsync(HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken) =>
        new("trays-now", ["Tray or pot", "Batch", "Plant", "Variety", "How many", "Not counted yet", "Stage", "Since", "Place", "Pot size"],
            (await ProductionEndpoints.ListAsync(db, store, cancellationToken))
                .OrderBy(row => row.LabelCode, StringComparer.Ordinal)
                .Select(row => new object?[] { row.LabelCode, row.TraceabilityCode, row.CommonName, row.Variety, row.NotCounted ? null : row.Quantity, row.NotCounted, row.Stage, row.StageSince, row.LocationName, row.PotSizeName }));

    /// <summary>Every piece of work, one row for each tray and batch it touched, oldest first. Undone work is marked, not left out.</summary>
    private static async Task<Sheet> WorkAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var undone = (await db.Events.Where(e => e.CorrectsEventId != null).Select(e => e.CorrectsEventId!.Value).ToListAsync(cancellationToken)).ToHashSet();
        var events = await db.Events.AsNoTracking().Include(e => e.Lines).OrderBy(e => e.OccurredAt).ThenBy(e => e.RecordedAt).ToListAsync(cancellationToken);

        return new("work", ["When", "Recorded", "What", "Tray or pot", "Batch", "Change in plants", "Place", "By", "Details", "Undone or corrected", "Corrects", "Work id", "Line effective time"],
            events.SelectMany(e =>
            {
                object?[] Row(Guid? container, Guid? batch, int? change, DateTimeOffset? effectiveAt) =>
                [
                    e.OccurredAt, e.RecordedAt, e.Type,
                    container is { } c ? names.Containers.GetValueOrDefault(c) : null,
                    names.Batch(batch),
                    change,
                    e.LocationId is { } place ? names.Places.GetValueOrDefault(place) : null,
                    names.People.GetValueOrDefault(e.RecordedBy),
                    string.Equals(e.Payload, "{}", StringComparison.Ordinal) ? null : e.Payload,
                    undone.Contains(e.Id),
                    e.CorrectsEventId,
                    e.Id,
                    effectiveAt,
                ];

                return e.Lines.Count == 0
                    ? [Row(e.ContainerId, null, null, null)]
                    : e.Lines.Select(line => Row(line.ContainerId, line.BatchId, line.QuantityChange, line.EffectiveAt ?? e.OccurredAt));
            }));
    }

    private static async Task<Sheet> TreatmentsAsync(HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken) =>
        new("treatments", ["Date and time", "Tray", "Crop", "Product", "MAPP number", "Dose", "Area treated", "Recorded by", "Inspector", "Date instructed", "Inspector instruction"],
            (await TreatmentEndpoints.LoadRowsAsync(db, from: null, to: null, clock, cancellationToken))
                .Select(row => new object?[]
                {
                    TimeZoneInfo.ConvertTime(row.TreatedAt, clock.LocalTimeZone).ToString("yyyy-MM-dd HH:mm", System.Globalization.CultureInfo.InvariantCulture),
                    row.TrayCode, row.Crop, row.Product, row.MappNumber, row.Dose, row.Area, row.RecordedBy,
                    row.InspectorWho, row.InspectorInstructedOn, row.InspectorNote,
                }));

    private static async Task<Sheet> AdjustmentsAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        new("count-adjustments", ["Work id", "Count work id", "Container id", "Batch id", "Change in plants"],
            (await db.CountAdjustments.AsNoTracking().ToListAsync(cancellationToken))
                .Select(adjustment => new object?[] { adjustment.EventId, adjustment.CountEventId, adjustment.ContainerId, adjustment.BatchId, adjustment.QuantityChange }));

    private static async Task<Sheet> LegacyCountsAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        new("legacy-counts", ["Count work id", "Container id", "Batch id", "Counted"],
            (await db.Set<LegacyCount>().AsNoTracking().ToListAsync(cancellationToken))
                .Select(count => new object?[] { count.EventId, count.ContainerId, count.BatchId, count.Counted }));

    private static async Task<Sheet> PurchasesAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken) =>
        new("purchases", ["Bought", "Supplier", "Reference", "Item", "Quantity", "Cost before VAT", "VAT", "Paid", "Cancelled", "Notes", "Not for the nursery", "Why cancelled", "Pot size id", "Pot size", "Pots received"],
            (await db.Purchases.AsNoTracking().Include(purchase => purchase.Lines).OrderBy(purchase => purchase.PurchasedOn).ToListAsync(cancellationToken))
                .SelectMany(purchase => purchase.Lines.OrderBy(line => line.Position).ThenBy(line => line.Id).Select(line => new object?[]
                {
                    purchase.PurchasedOn, names.Supplier(purchase.SupplierId), purchase.Reference, line.Description, line.Quantity, line.NetCost, line.Vat, purchase.PaidOn, purchase.VoidedAt != null, purchase.Notes, line.NotForNursery, purchase.VoidReason,
                    line.StockPotSizeId, line.StockPotSizeId is { } pot ? names.PotSizes.GetValueOrDefault(pot) : null, line.PotsReceived,
                })));

    private static async Task<Sheet> InvoicesAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var invoices = await db.Invoices.AsNoTracking().Include(invoice => invoice.Lines).OrderBy(invoice => invoice.Number).ToListAsync(cancellationToken);
        var numbers = invoices.ToDictionary(invoice => invoice.Id, invoice => invoice.Number);

        return new("invoices", ["Number", "Kind", "Issued", "Due", "Paid", "Customer", "Item", "Quantity", "Price each", "VAT rate", "Batch", "Notes", "Cancels invoice"],
            invoices.SelectMany(invoice => invoice.Lines.OrderBy(line => line.Position).Select(line => new object?[]
            {
                invoice.Number, invoice.Kind, invoice.IssuedOn, invoice.DueOn, invoice.PaidOn, invoice.CustomerName, line.Description, line.Quantity, line.UnitPrice, line.VatRate, names.Batch(line.BatchId), invoice.Notes,
                invoice.CreditsInvoiceId is { } credited && numbers.TryGetValue(credited, out var creditedNumber) ? creditedNumber : null,
            })));
    }

    private static async Task<Sheet> TillAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        new("till-takings", ["Day", "Amount", "Notes", "Cancelled"],
            (await db.TillTakings.AsNoTracking().OrderBy(taking => taking.TakenOn).ToListAsync(cancellationToken))
                .Select(taking => new object?[] { taking.TakenOn, taking.Amount, taking.Notes, taking.VoidedAt != null }));

    private static async Task<Sheet> PassportsIssuedAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var passports = await db.IssuedPassports.AsNoTracking().OrderBy(passport => passport.IssuedOn).ThenBy(passport => passport.CreatedAt).ToListAsync(cancellationToken);
        var packageIds = passports.Select(passport => passport.PackageId).OfType<Guid>().Distinct().ToArray();
        Dictionary<Guid, DateOnly> sentOnByPackage = packageIds.Length == 0
            ? []
            : await db.Set<ConsignmentPackage>().AsNoTracking()
                .Where(package => packageIds.Contains(package.Id))
                .Join(db.Consignments, package => package.ConsignmentId, consignment => consignment.Id, (package, consignment) => new { package.Id, consignment.SentOn })
                .ToDictionaryAsync(row => row.Id, row => row.SentOn, cancellationToken);
        return new("passports-issued", ["Issued", "Sent on", "To", "Plants", "A", "B", "C", "D", "Rule for D", "Tray or pot", "By", "Not used on", "Not used reason", "Marked not used by"],
            passports.Select(passport => new object?[]
            {
                passport.IssuedOn,
                passport.PackageId is { } pkgId && sentOnByPackage.TryGetValue(pkgId, out var sentOn) ? sentOn : passport.IssuedOn,
                passport.IssuedTo, passport.Quantity, passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.OriginRule,
                names.Containers.GetValueOrDefault(passport.ContainerId), names.People.GetValueOrDefault(passport.IssuedBy),
                passport.VoidedOn, passport.VoidReason,
                passport.VoidedBy is { } voidedBy ? names.People.GetValueOrDefault(voidedBy) : null,
            }));
    }

    private static async Task<Sheet> PassportsReceivedAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var stockNames = await db.SeedStock.AsNoTracking()
            .ToDictionaryAsync(item => item.Id, item => string.IsNullOrWhiteSpace(item.SourceReference) ? item.Description : $"{item.Description} ({item.SourceReference})", cancellationToken);
        return new("passports-received", ["Received", "From", "Batch", "Seed stock", "A", "B", "C", "D", "E", "Status"],
            (await db.Set<ReceivedPassport>().AsNoTracking().OrderBy(passport => passport.ReceivedOn).ToListAsync(cancellationToken))
                .Select(passport => new object?[]
                {
                    passport.ReceivedOn,
                    names.Supplier(passport.SupplierId),
                    names.Batch(passport.BatchId),
                    passport.SeedStockId is { } stockId ? stockNames.GetValueOrDefault(stockId) : null,
                    passport.PartA, passport.PartB, passport.PartC, passport.PartD, passport.PartE, passport.Status,
                }));
    }

    private static async Task<Sheet> ConsignmentsAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var consignments = await db.Consignments.AsNoTracking().Include(c => c.Packages).ThenInclude(package => package.Lines).OrderBy(c => c.Number).ToListAsync(cancellationToken);

        return new("consignments", ["Number", "How", "Over 10 miles", "To", "Sent", "Not sent on", "Not sent reason", "Package", "Tray or pot", "Batch", "Plants", "Notes"],
            consignments.SelectMany(c => c.Packages.OrderBy(package => package.Number).SelectMany(package => package.Lines.Select(line => new object?[]
            {
                c.Number, c.Kind, c.Kind == ConsignmentKind.OwnSite ? c.OverTenMiles : null, c.SentTo, c.SentOn, c.NotSentAt, c.NotSentReason, package.Number, names.Containers.GetValueOrDefault(line.ContainerId), names.Batch(line.BatchId), line.Quantity, c.Notes,
            }))));
    }

    /// <summary>Earlier dates sent and phytosanitary certificates, with what they were changed to and why.</summary>
    private static async Task<Sheet> RecordCorrectionsAsync(HortiplannerDbContext db, Names names, TimeProvider clock, CancellationToken cancellationToken)
    {
        var changes = await db.RecordCorrections.AsNoTracking()
            .OrderBy(change => change.CorrectedAt)
            .ThenBy(change => change.Id)
            .Select(change => new
            {
                Change = change,
                Consignment = db.Consignments.Where(consignment => consignment.Id == change.ConsignmentId).Select(consignment => (int?)consignment.Number).FirstOrDefault(),
                Packet = db.SeedStock.Where(stock => stock.Id == change.SeedStockId).Select(stock => stock.Description).FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);
        return new("plant-health-record-changes", ["Changed at", "Changed by", "What changed", "Consignment", "Batch", "Seed stock", "Number before", "Date before", "Number after", "Date after", "Reason"],
            changes.Select(row => new object?[]
            {
                TimeZoneInfo.ConvertTime(row.Change.CorrectedAt, clock.LocalTimeZone), names.People.GetValueOrDefault(row.Change.CorrectedBy),
                row.Change.ConsignmentId is null ? "Phytosanitary certificate" : "Date sent",
                row.Consignment, names.Batch(row.Change.BatchId), row.Packet,
                row.Change.PreviousNumber, row.Change.PreviousDate, row.Change.NewNumber, row.Change.NewDate, row.Change.Reason,
            }));
    }

    private static async Task<Sheet> JobsAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var lastDone = await db.JobsDone.GroupBy(done => done.JobId).Select(group => new { group.Key, Last = group.Max(done => done.DoneOn) }).ToDictionaryAsync(row => row.Key, row => row.Last, cancellationToken);

        return new("jobs", ["Job", "Every (days)", "Next due", "Last done", "Notes", "Stopped"],
            (await db.Jobs.AsNoTracking().OrderBy(job => job.Title).ToListAsync(cancellationToken))
                .Select(job => new object?[] { job.Title, job.EveryDays, job.NextDue, lastDone.TryGetValue(job.Id, out var last) ? last : null, job.Notes, job.ArchivedAt != null }));
    }

    private static async Task<Sheet> SeedStockAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var items = await db.SeedStock.AsNoTracking().OrderBy(item => item.CreatedAt).ThenBy(item => item.Id).ToListAsync(cancellationToken);
        var ids = items.Select(item => item.Id).ToArray();
        var usages = (await SeedStockAccounting.LoadStandingUsageAsync(db, ids, cancellationToken)).ToLookup(row => row.SeedStockId);
        var adjustments = (await db.SeedStockAdjustments.AsNoTracking()
            .Where(adjustment => ids.Contains(adjustment.SeedStockId))
            .ToListAsync(cancellationToken)).ToLookup(adjustment => adjustment.SeedStockId);
        var lineIds = items.Where(item => item.FinancialVoidedAt == null && item.PurchaseLineId != null)
            .Select(item => item.PurchaseLineId!.Value).Distinct().ToArray();
        var purchaseLines = lineIds.Length == 0
            ? []
            : await db.PurchaseLines.AsNoTracking()
                .Where(line => lineIds.Contains(line.Id))
                .Join(db.Purchases.Where(purchase => purchase.VoidedAt == null), line => line.PurchaseId, purchase => purchase.Id, (line, _) => new { line.Id, line.NetCost, line.Vat })
                .ToDictionaryAsync(row => row.Id, row => (row.NetCost, row.Vat), cancellationToken);
        var standaloneCosts = await SeedStockAccounting.StandingCosts(db.SeedStockCosts.AsNoTracking())
            .Where(cost => ids.Contains(cost.SeedStockId) && cost.Answer != CostAnswer.Removed)
            .ToDictionaryAsync(cost => cost.SeedStockId, cancellationToken);

        return new("seed-stock",
            ["Description", "Plant", "Supplier", "Place", "Unit", "Initial amount", "Seeds per packet", "Packet says", "Lot or reference", "Sow by", "Origin", "Supplier document", "Notes", "Seed stock id", "Amount used", "Amount left", "Amount uncertain", "Status", "Cost source", "Cost with VAT", "Cost before VAT", "VAT", "Own-saved seed", "Saved from batch", "Purchase voided", "Set aside"],
            items.Select(item => SeedStockRow(item, names, usages, adjustments, purchaseLines, standaloneCosts)));
    }

    private static object?[] SeedStockRow(
        SeedStock item,
        Names names,
        ILookup<Guid, SeedStockAccounting.StandingSeedUsage> usages,
        ILookup<Guid, SeedStockAdjustment> adjustments,
        Dictionary<Guid, (decimal NetCost, decimal Vat)> purchaseLines,
        Dictionary<Guid, SeedStockCost> standaloneCosts)
    {
        var balance = SeedStockAccounting.Compute(item, usages[item.Id].ToList(), adjustments[item.Id].ToList());
        var (costSource, withVat, beforeVat, vat) = ResolveSeedCost(item, purchaseLines, standaloneCosts);
        return
        [
            item.Description,
            item.PlantId is { } plantId && names.Plants.TryGetValue(plantId, out var plant) ? plant.CommonName : null,
            names.Supplier(item.SupplierId),
            item.LocationId is { } locationId ? names.Places.GetValueOrDefault(locationId) : null,
            item.Unit,
            item.InitialAmount,
            item.SeedsPerPacket,
            item.PacketSays,
            item.SourceReference,
            item.SowBy,
            item.OriginCountry,
            item.SupplierDocumentRef,
            item.Notes,
            item.Id,
            RoundAmount(balance.UsedAmount),
            RoundAmount(balance.RemainingAmount),
            balance.RemainingUncertain,
            balance.Status,
            costSource,
            withVat is null ? null : RoundMoney(withVat.Value),
            beforeVat is null ? null : RoundMoney(beforeVat.Value),
            vat is null ? null : RoundMoney(vat.Value),
            item.OwnSavedSeed,
            names.Batch(item.ParentBatchId),
            item.FinancialVoidedAt != null,
            item.SetAsideAt != null,
        ];
    }

    private static (string? Source, decimal? WithVat, decimal? BeforeVat, decimal? Vat) ResolveSeedCost(
        SeedStock item,
        Dictionary<Guid, (decimal NetCost, decimal Vat)> purchaseLines,
        Dictionary<Guid, SeedStockCost> standaloneCosts)
    {
        if (item.FinancialVoidedAt is null && item.PurchaseLineId is { } lineId && purchaseLines.TryGetValue(lineId, out var line))
        {
            return ("Purchase", line.NetCost + line.Vat, line.NetCost, line.Vat);
        }

        if (standaloneCosts.TryGetValue(item.Id, out var cost))
        {
            return cost.Answer switch
            {
                CostAnswer.Amount when cost.NetCost is { } net && cost.Vat is { } vat => ("Amount", net + vat, net, vat),
                CostAnswer.Free => ("Nothing", 0m, 0m, 0m),
                CostAnswer.NotKnown => ("Not known", null, null, null),
                _ => (null, null, null, null),
            };
        }

        return item.OwnSavedSeed ? ("Own-saved seed", 0m, 0m, 0m) : (null, null, null, null);
    }

    /// <summary>Every physical adjustment, confirmation, finish or discard recorded against seed stock.</summary>
    private static async Task<Sheet> SeedStockChangesAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var descriptions = await db.SeedStock.AsNoTracking().ToDictionaryAsync(item => item.Id, item => item.Description, cancellationToken);
        var rows = await db.SeedStockAdjustments.AsNoTracking().OrderBy(row => row.RecordedAt).ThenBy(row => row.Id).ToListAsync(cancellationToken);

        return new("seed-stock-changes", ["Seed stock id", "Description", "Kind", "Amount", "Note", "Recorded by", "Recorded"],
            rows.Select(row => new object?[]
            {
                row.SeedStockId,
                descriptions.GetValueOrDefault(row.SeedStockId),
                row.Kind,
                row.Amount is { } amount ? RoundAmount(amount) : null,
                row.Note,
                names.People.GetValueOrDefault(row.RecordedBy),
                row.RecordedAt,
            }));
    }

    /// <summary>Every standalone cost recorded for seed stock, replaced ones too, with who said it and when.</summary>
    private static async Task<Sheet> SeedStockCostsAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var descriptions = await db.SeedStock.AsNoTracking().ToDictionaryAsync(item => item.Id, item => item.Description, cancellationToken);
        var costs = await db.SeedStockCosts.AsNoTracking().OrderBy(cost => cost.RecordedAt).ThenBy(cost => cost.Id).ToListAsync(cancellationToken);
        var replaced = costs.Where(cost => cost.ReplacesId is not null).Select(cost => cost.ReplacesId!.Value).ToHashSet();

        return new("seed-stock-costs", ["Seed stock id", "Description", "Answer", "Amount typed", "Typed amount includes VAT", "VAT rate (%)", "With VAT", "Before VAT", "VAT", "Acquired", "Note", "Added by", "Added", "Replaced"],
            costs.Select(cost => new object?[]
            {
                cost.SeedStockId,
                descriptions.GetValueOrDefault(cost.SeedStockId),
                cost.Answer switch
                {
                    CostAnswer.Amount => "Amount",
                    CostAnswer.Free => "Nothing",
                    CostAnswer.NotKnown => "Not known",
                    _ => "Removed",
                },
                cost.AmountPaid,
                cost.IncludesVat,
                cost.VatRate,
                cost.NetCost is { } net && cost.Vat is { } vat ? RoundMoney(net + vat) : null,
                cost.NetCost is { } before ? RoundMoney(before) : null,
                cost.Vat is { } tax ? RoundMoney(tax) : null,
                cost.AcquiredOn,
                cost.Note,
                names.People.GetValueOrDefault(cost.RecordedBy),
                cost.RecordedAt,
                replaced.Contains(cost.Id),
            }));
    }

    private static decimal RoundMoney(decimal value) => Math.Round(value, 2, MidpointRounding.AwayFromZero) + 0.00m;

    private static decimal RoundAmount(decimal value) => Math.Round(value, 3, MidpointRounding.AwayFromZero) + 0.000m;

    private static async Task<Sheet> MothersAsync(HortiplannerDbContext db, Names names, CancellationToken cancellationToken)
    {
        var taken = await db.Batches.Where(batch => batch.MotherPlantId != null).GroupBy(batch => batch.MotherPlantId!.Value).Select(group => new { group.Key, Count = group.Count() }).ToDictionaryAsync(row => row.Key, row => row.Count, cancellationToken);

        return new("mother-plants", ["Name", "Plant", "Cuttings batches taken", "Notes", "No longer used"],
            (await db.MotherPlants.AsNoTracking().OrderBy(mother => mother.Name).ToListAsync(cancellationToken))
                .Select(mother => new object?[] { mother.Name, names.Plants[mother.PlantId].CommonName, taken.GetValueOrDefault(mother.Id), mother.Notes, mother.ArchivedAt != null }));
    }
}
