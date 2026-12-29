using System.Globalization;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Settings;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Hortiplanner.Api.Labels;

internal static class LabelEndpoints
{
    public static void MapLabelEndpoints(this IEndpointRouteBuilder app)
    {
        var labels = app.MapGroup("/api/labels");
        labels.MapGet("/containers/{label}", PrintContainerLabelAsync).ProducesPdf();
        labels.MapGet("/plants/{id:guid}", PrintPlantLabelAsync).ProducesPdf();
        labels.MapGet("/bench-cards/{id:guid}", PrintBenchCardAsync).ProducesPdf();
        labels.MapGet("/places/{id:guid}", PrintPlaceLabelAsync).ProducesPdf();
        labels.MapGet("/passports/{id:guid}", PrintPassportAsync)
            .ProducesPdf()
            .Produces<PassportPrintRefused>(StatusCodes.Status409Conflict)
            .RequireFeature(NurseryFeature.Passports);
        labels.MapGet("/sheet-layouts", ListSheetLayouts);
        labels.MapPost("/sheets", PrintSheetAsync).ProducesPdf().Produces(StatusCodes.Status200OK, contentType: "image/png");
        labels.MapPost("/sheets/print", PrintSheetFromFormAsync).ProducesPdf().ExcludeFromDescription();
        labels.MapPost("/preview/{kind}", PreviewAsync)
            .ProducesPdf()
            .Produces(StatusCodes.Status200OK, contentType: "image/png")
            .RequireAuthorization(AccountServices.OwnerPolicy);
    }

    private static RouteHandlerBuilder ProducesPdf(this RouteHandlerBuilder builder) =>
        builder.Produces(StatusCodes.Status200OK, contentType: "application/pdf");

    private static string PlantName(string commonName, string? variety) =>
        variety is null ? commonName : $"{commonName} '{variety}'";

    private static string Money(decimal value) =>
        string.Create(CultureInfo.InvariantCulture, $"£{value:0.00}");

    private static string Care(params string?[] parts) =>
        string.Join(" · ", parts.Where(part => !string.IsNullOrWhiteSpace(part)));

    /// <summary>Opened in the browser, ready to print, rather than downloaded first.</summary>
    private static FileContentHttpResult Pdf(byte[] content) => TypedResults.File(content, "application/pdf");

    private static async Task<IResult> PdfOfAsync(LabelJob? job, LabelPrinter printer, int copies, CancellationToken cancellationToken) =>
        job is null
            ? TypedResults.NotFound()
            : Pdf(await printer.RenderAsync(job.Kind, job.Data, job.QrText, job.Context, copies, cancellationToken));

    private static async Task<IResult> PrintContainerLabelAsync(
        string label,
        HortiplannerDbContext db,
        EventStore store,
        LabelPrinter printer,
        CancellationToken cancellationToken,
        int copies = 1) =>
        await PdfOfAsync(await ContainerLabelAsync(label, db, store, cancellationToken), printer, copies, cancellationToken);

    /// <summary>What goes on a tray's label, or null if there's no such tray.</summary>
    internal static async Task<LabelJob?> ContainerLabelAsync(string label, HortiplannerDbContext db, EventStore store, CancellationToken cancellationToken)
    {
        if (await db.Containers.AsNoTracking().FirstOrDefaultAsync(container => container.LabelCode == label, cancellationToken) is not { } container)
        {
            return null;
        }

        var state = await store.GetContainerStateAsync(container.Id, cancellationToken);
        var batchIds = state.Contents.Select(count => count.BatchId).ToList();

        var lines = await db.Batches
            .Where(batch => batchIds.Contains(batch.Id))
            .Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => new { batch.TraceabilityCode, plant.CommonName, plant.Variety, plant.BotanicalName })
            .ToListAsync(cancellationToken);

        var data = new
        {
            code = container.LabelCode,
            lines = lines.ConvertAll(line => new
            {
                plant = PlantName(line.CommonName, line.Variety),
                botanical = line.BotanicalName ?? string.Empty,
                batch = line.TraceabilityCode,
            }),
        };

        var context = await LabelSettings.LoadAsync(db, LabelKind.ContainerLabel, cancellationToken);
        return new LabelJob(LabelKind.ContainerLabel, data, container.LabelCode, context);
    }

    /// <summary>A label for a bench or bed, so moving a tray can be "scan the tray, scan the bench".</summary>
    private static async Task<IResult> PrintPlaceLabelAsync(Guid id, HortiplannerDbContext db, LabelPrinter printer, CancellationToken cancellationToken, int copies = 1) =>
        await PdfOfAsync(await PlaceLabelAsync(id, db, cancellationToken), printer, copies, cancellationToken);

    internal static async Task<LabelJob?> PlaceLabelAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Locations.AsNoTracking().FirstOrDefaultAsync(place => place.Id == id, cancellationToken) is not { } place)
        {
            return null;
        }

        var paths = await PlacePaths.LoadAsync(db, cancellationToken);
        var data = new { code = place.LabelCode, name = place.Name, path = paths.GetValueOrDefault(place.Id) ?? place.Name };
        var context = await LabelSettings.LoadAsync(db, LabelKind.PlaceLabel, cancellationToken);

        return new LabelJob(LabelKind.PlaceLabel, data, place.LabelCode, context);
    }

    private const int MostOnSheets = 300;

    private static List<SheetLayout> ListSheetLayouts() =>
        [.. LabelSheets.All.Select(sheet => new SheetLayout(sheet.Id, sheet.Name(AppLanguage.Current), sheet.PerSheet, sheet.WidthMm, sheet.HeightMm))];

    /// <summary>
    /// Tray, place or plant labels on A4 sticker sheets, for an ordinary printer. Each label is its usual design,
    /// drawn to fit one sticker.
    /// </summary>
    private static async Task<IResult> PrintSheetAsync(SheetRequest request, HortiplannerDbContext db, EventStore store, LabelPrinter printer, CancellationToken cancellationToken)
    {
        var copies = Math.Clamp(request.Copies, 1, 10);

        if (LabelSheets.Find(request.Sheet) is not { } sheet
            || request.Targets.Count == 0
            || request.Targets.Count * copies > MostOnSheets
            || request.Kind is not (LabelKind.ContainerLabel or LabelKind.PlaceLabel or LabelKind.PlantLabel))
        {
            return TypedResults.BadRequest();
        }

        var jobs = await LoadSheetJobsAsync(request, copies, db, store, cancellationToken);
        if (jobs is null)
        {
            return TypedResults.NotFound();
        }

        // Only the first sheet is shown, so only its labels are drawn.
        if (request.Picture)
        {
            jobs = [.. jobs.Take(LabelSheets.Lay(sheet, jobs.Count, request.StartAt)[0].Count)];
        }

        var made = await printer.RenderSheetAsync(jobs, sheet, request.StartAt, request.Outlines, cancellationToken, request.Picture);
        return request.Picture ? TypedResults.File(made, "image/png") : Pdf(made);
    }

    private static async Task<List<LabelJob>?> LoadSheetJobsAsync(
        SheetRequest request,
        int copies,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var context = await LabelSettings.LoadAsync(db, request.Kind, cancellationToken);
        var byTarget = request.Kind switch
        {
            LabelKind.ContainerLabel => await LoadContainerSheetJobsAsync(request.Targets, context, db, store, cancellationToken),
            LabelKind.PlaceLabel => await LoadPlaceSheetJobsAsync(request.Targets, context, db, cancellationToken),
            LabelKind.PlantLabel => await LoadPlantSheetJobsAsync(request.Targets, request.PotSizeId, context, db, cancellationToken),
            _ => null,
        };

        if (byTarget is null)
        {
            return null;
        }

        var jobs = new List<LabelJob>(request.Targets.Count * copies);
        foreach (var target in request.Targets)
        {
            if (!byTarget.TryGetValue(target, out var job))
            {
                return null;
            }

            for (var copy = 0; copy < copies; copy++)
            {
                jobs.Add(job);
            }
        }

        return jobs;
    }

    private static async Task<Dictionary<string, LabelJob>?> LoadContainerSheetJobsAsync(
        IReadOnlyList<string> targets,
        LabelContext context,
        HortiplannerDbContext db,
        EventStore store,
        CancellationToken cancellationToken)
    {
        var uniqueCodes = targets.Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
        var containers = await db.Containers.AsNoTracking()
            .Where(container => uniqueCodes.Contains(container.LabelCode))
            .Select(container => new { container.Id, container.LabelCode })
            .ToListAsync(cancellationToken);

        var containersByCode = containers.ToDictionary(container => container.LabelCode, StringComparer.OrdinalIgnoreCase);
        if (uniqueCodes.Any(code => !containersByCode.ContainsKey(code)))
        {
            return null;
        }

        var containerIds = containers.Select(container => container.Id).ToArray();
        var stock = await store.GetStockForContainersAsync(containerIds, cancellationToken);
        var batchesByContainer = stock.ToLookup(row => row.ContainerId, row => row.BatchId);
        var batchIds = stock.Select(row => row.BatchId).Distinct().ToArray();

        var batchInfo = batchIds.Length == 0
            ? []
            : await db.Batches.AsNoTracking()
                .Where(batch => batchIds.Contains(batch.Id))
                .Join(db.Plants.AsNoTracking(), batch => batch.PlantId, plant => plant.Id, (batch, plant) => new
                {
                    batch.Id,
                    batch.TraceabilityCode,
                    plant.CommonName,
                    plant.Variety,
                    plant.BotanicalName,
                })
                .ToDictionaryAsync(row => row.Id, cancellationToken);

        var result = new Dictionary<string, LabelJob>(StringComparer.OrdinalIgnoreCase);
        foreach (var code in uniqueCodes)
        {
            var container = containersByCode[code];
            var lines = batchesByContainer[container.Id]
                .Distinct()
                .Where(batchInfo.ContainsKey)
                .Select(id => batchInfo[id])
                .Select(line => new
                {
                    plant = PlantName(line.CommonName, line.Variety),
                    botanical = line.BotanicalName ?? string.Empty,
                    batch = line.TraceabilityCode,
                })
                .ToList();

            var data = new { code = container.LabelCode, lines };
            result[code] = new LabelJob(LabelKind.ContainerLabel, data, container.LabelCode, context);
        }

        return result;
    }

    private static async Task<Dictionary<string, LabelJob>?> LoadPlaceSheetJobsAsync(
        IReadOnlyList<string> targets,
        LabelContext context,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var parsed = new Dictionary<string, Guid>(StringComparer.Ordinal);
        foreach (var target in targets)
        {
            if (parsed.ContainsKey(target))
            {
                continue;
            }

            if (!Guid.TryParse(target, out var id))
            {
                return null;
            }

            parsed[target] = id;
        }

        var ids = parsed.Values.Distinct().ToArray();
        var places = await db.Locations.AsNoTracking()
            .Where(place => ids.Contains(place.Id))
            .Select(place => new { place.Id, place.Name, place.LabelCode })
            .ToDictionaryAsync(place => place.Id, cancellationToken);

        if (ids.Any(id => !places.ContainsKey(id)))
        {
            return null;
        }

        var paths = await PlacePaths.LoadAsync(db, cancellationToken);
        var result = new Dictionary<string, LabelJob>(StringComparer.Ordinal);
        foreach (var (target, id) in parsed)
        {
            var place = places[id];
            var data = new { code = place.LabelCode, name = place.Name, path = paths.GetValueOrDefault(place.Id) ?? place.Name };
            result[target] = new LabelJob(LabelKind.PlaceLabel, data, place.LabelCode, context);
        }

        return result;
    }

    private static async Task<Dictionary<string, LabelJob>?> LoadPlantSheetJobsAsync(
        IReadOnlyList<string> targets,
        Guid? potSizeId,
        LabelContext context,
        HortiplannerDbContext db,
        CancellationToken cancellationToken)
    {
        var parsed = new Dictionary<string, Guid>(StringComparer.Ordinal);
        foreach (var target in targets)
        {
            if (parsed.ContainsKey(target))
            {
                continue;
            }

            if (!Guid.TryParse(target, out var id))
            {
                return null;
            }

            parsed[target] = id;
        }

        var ids = parsed.Values.Distinct().ToArray();
        var plants = await db.Plants.AsNoTracking()
            .Include(plant => plant.Prices)
            .Where(plant => ids.Contains(plant.Id))
            .ToDictionaryAsync(plant => plant.Id, cancellationToken);

        if (ids.Any(id => !plants.ContainsKey(id)))
        {
            return null;
        }

        var result = new Dictionary<string, LabelJob>(StringComparer.Ordinal);
        foreach (var (target, id) in parsed)
        {
            var plant = plants[id];
            var price = plant.Prices.FirstOrDefault(entry => entry.PotSizeId == potSizeId);
            var data = new
            {
                plant = PlantName(plant.CommonName, plant.Variety),
                botanical = plant.BotanicalName ?? string.Empty,
                price = price is null ? string.Empty : Money(price.Price),
                care = Care(plant.Position, plant.Watering, plant.Hardiness),
            };
            result[target] = new LabelJob(LabelKind.PlantLabel, data, null, context);
        }

        return result;
    }

    /// <summary>
    /// The same sheets sent as an ordinary form into a new tab. A PDF fetched and opened as a blob shows blank in
    /// an iPhone's home-screen app, whose new tab can't see it; a form's reply opens anywhere.
    /// </summary>
    private static async Task<IResult> PrintSheetFromFormAsync(
        HttpRequest http,
        IOptions<JsonOptions> json,
        HortiplannerDbContext db,
        EventStore store,
        LabelPrinter printer,
        CancellationToken cancellationToken)
    {
        if (!http.HasFormContentType)
        {
            return TypedResults.BadRequest();
        }

        var form = await http.ReadFormAsync(cancellationToken);
        SheetRequest? request;

        try
        {
            request = JsonSerializer.Deserialize<SheetRequest>(form["request"].ToString(), json.Value.SerializerOptions);
        }
        catch (JsonException)
        {
            return TypedResults.BadRequest();
        }

        return request is { Targets: not null }
            ? await PrintSheetAsync(request with { Picture = false }, db, store, printer, cancellationToken)
            : TypedResults.BadRequest();
    }

    private static async Task<IResult> PrintPassportAsync(Guid id, HortiplannerDbContext db, LabelPrinter printer, CancellationToken cancellationToken, int copies = 1)
    {
        var resolved = await ResolvePassportLabelAsync(id, db, cancellationToken);
        return resolved.RefusedProblem is not null
            ? TypedResults.Conflict(new PassportPrintRefused(resolved.RefusedProblem, resolved.RefusedMessage!))
            : await PdfOfAsync(resolved.Job, printer, copies, cancellationToken);
    }

    private static string LongDay(DateOnly day) => AppLanguage.FormatLongDate(day, AppLanguage.Current);

    /// <summary>
    /// A passport exactly as it was issued, by its own id or by its package's: the parts are kept with it, never
    /// worked out again. Passports marked not used are never printed and never mixed into a replacement.
    /// </summary>
    internal static async Task<PassportLabelResolution> ResolvePassportLabelAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.IssuedPassports.AsNoTracking().FirstOrDefaultAsync(passport => passport.Id == id, cancellationToken) is { } passport)
        {
            if (passport.VoidedAt is not null)
            {
                var when = LongDay(passport.VoidedOn ?? DateOnly.FromDateTime(passport.VoidedAt.Value.UtcDateTime));
                return new(null, "PassportNotUsed", ServerText.Say("labels.passportNotUsed", ("day", when)));
            }

            var data = new { partA = passport.PartA, partB = passport.PartB, partC = passport.PartC, partD = passport.PartD };
            return new(new LabelJob(LabelKind.PlantPassport, data, null, await LabelSettings.LoadAsync(db, LabelKind.PlantPassport, cancellationToken)), null, null);
        }

        var packageRows = await db.IssuedPassports.AsNoTracking().Where(line => line.PackageId == id).ToListAsync(cancellationToken);
        var activeRows = packageRows.Where(line => line.VoidedAt is null).ToList();
        if (Passports.ConsignmentEndpoints.Combined(activeRows) is not { } package)
        {
            if (packageRows.Count > 0)
            {
                var latestVoid = packageRows.OrderByDescending(line => line.VoidedAt).First();
                var when = LongDay(latestVoid.VoidedOn ?? DateOnly.FromDateTime(latestVoid.VoidedAt!.Value.UtcDateTime));
                return new(null, "PassportNotUsed", ServerText.Say("labels.packagePassportNotUsed", ("day", when)));
            }

            return new(null, null, null);
        }

        // A package's one passport, on its own page with each batch's parts together.
        var where = await db.Consignments
            .SelectMany(consignment => consignment.Packages.Where(item => item.Id == id).Select(item => new { Consignment = consignment.Number, Package = item.Number }))
            .FirstAsync(cancellationToken);
        var packageData = new
        {
            partB = package.PartB,
            lines = package.Lines.Select(line => new { partA = line.PartA, partC = line.PartC, partD = line.PartD }),
            package = $"Consignment {where.Consignment}, package {where.Package}",
        };

        return new(new LabelJob(LabelKind.PackagePassport, packageData, null, await LabelSettings.LoadAsync(db, LabelKind.PackagePassport, cancellationToken)), null, null);
    }

    internal static async Task<LabelJob?> PassportLabelAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        (await ResolvePassportLabelAsync(id, db, cancellationToken)).Job;

    internal sealed record PassportLabelResolution(LabelJob? Job, string? RefusedProblem, string? RefusedMessage);

    internal sealed record PassportPrintRefused(string Problem, string Message);

    private static async Task<IResult> PrintPlantLabelAsync(
        Guid id,
        Guid? potSizeId,
        HortiplannerDbContext db,
        LabelPrinter printer,
        CancellationToken cancellationToken,
        int copies = 1) =>
        await PdfOfAsync(await PlantLabelAsync(id, potSizeId, db, cancellationToken), printer, copies, cancellationToken);

    internal static async Task<LabelJob?> PlantLabelAsync(Guid id, Guid? potSizeId, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Plants.AsNoTracking().Include(plant => plant.Prices).FirstOrDefaultAsync(plant => plant.Id == id, cancellationToken) is not { } plant)
        {
            return null;
        }

        var price = plant.Prices.FirstOrDefault(entry => entry.PotSizeId == potSizeId);

        var data = new
        {
            plant = PlantName(plant.CommonName, plant.Variety),
            botanical = plant.BotanicalName ?? string.Empty,
            price = price is null ? string.Empty : Money(price.Price),
            care = Care(plant.Position, plant.Watering, plant.Hardiness),
        };

        var context = await LabelSettings.LoadAsync(db, LabelKind.PlantLabel, cancellationToken);
        return new LabelJob(LabelKind.PlantLabel, data, null, context);
    }

    private static async Task<IResult> PrintBenchCardAsync(
        Guid id,
        HortiplannerDbContext db,
        LabelPrinter printer,
        CancellationToken cancellationToken,
        int copies = 1) =>
        await PdfOfAsync(await BenchCardAsync(id, db, cancellationToken), printer, copies, cancellationToken);

    internal static async Task<LabelJob?> BenchCardAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Plants.AsNoTracking().Include(plant => plant.Prices).FirstOrDefaultAsync(plant => plant.Id == id, cancellationToken) is not { } plant)
        {
            return null;
        }

        var potSizeNames = await db.PotSizes.AsNoTracking().ToDictionaryAsync(size => size.Id, size => size.Name, cancellationToken);

        var data = new
        {
            plant = PlantName(plant.CommonName, plant.Variety),
            botanical = plant.BotanicalName ?? string.Empty,
            position = plant.Position ?? string.Empty,
            watering = plant.Watering ?? string.Empty,
            hardiness = plant.Hardiness ?? string.Empty,
            prices = plant.Prices.Select(price => new { size = potSizeNames[price.PotSizeId], price = Money(price.Price) }).ToList(),
        };

        var context = await LabelSettings.LoadAsync(db, LabelKind.BenchCard, cancellationToken);
        return new LabelJob(LabelKind.BenchCard, data, null, context);
    }

    /// <summary>
    /// A sample label in a style not yet saved, so the owner sees a change before keeping it. It comes
    /// as a PDF to print as a test, or as a picture, which every phone can show inside the page.
    /// </summary>
    private static async Task<IResult> PreviewAsync(
        LabelKind kind,
        LabelStyle style,
        HortiplannerDbContext db,
        LabelPrinter printer,
        CancellationToken cancellationToken,
        bool picture = false)
    {
        if (!style.IsSensible)
        {
            return TypedResults.BadRequest();
        }

        var saved = await LabelSettings.LoadAsync(db, kind, cancellationToken);
        var job = Sample(kind, saved with { Style = style });
        var content = await printer.RenderAsync(kind, job.Data, job.QrText, job.Context, copies: 1, cancellationToken, asPicture: picture);
        return picture ? TypedResults.File(content, "image/png") : Pdf(content);
    }

    internal sealed record SheetLayout(string Id, string Name, int PerSheet, decimal WidthMm, decimal HeightMm);

    /// <param name="Targets">Tray label codes, or place or plant ids, depending on Kind.</param>
    /// <param name="StartAt">The first sticker to use on the first sheet, counting across then down from 1.</param>
    /// <param name="Outlines">Faint outlines around each label, for plain paper to cut out.</param>
    /// <param name="Picture">The first sheet as a PNG, to check on screen, rather than the PDF to print.</param>
    internal sealed record SheetRequest(
        LabelKind Kind,
        IReadOnlyList<string> Targets,
        string Sheet,
        int StartAt = 1,
        int Copies = 1,
        bool Outlines = false,
        Guid? PotSizeId = null,
        bool Picture = false);

    /// <summary>A made-up label of the given kind, for previews and a printer's test print.</summary>
    internal static LabelJob Sample(LabelKind kind, LabelContext context)
    {
        object sample = kind switch
        {
            LabelKind.PlantLabel => new { plant = "Lavender 'Hidcote'", botanical = "Lavandula angustifolia", price = Money(4.5m), care = "Full sun · Well-drained soil · RHS H5" },
            LabelKind.BenchCard => new
            {
                plant = "Lavender 'Hidcote'",
                botanical = "Lavandula angustifolia",
                position = "Full sun",
                watering = "Well-drained soil",
                hardiness = "RHS H5",
                prices = new[] { new { size = "9cm", price = Money(4.5m) }, new { size = "2L", price = Money(9.95m) } },
            },
            LabelKind.PlaceLabel => new { code = "P0001", name = "Bench 1", path = "Greenhouse 2, Bench 1" },
            LabelKind.PlantPassport => new { partA = "Lavandula angustifolia", partB = "123456", partC = "B000001", partD = "GB" },
            LabelKind.PackagePassport => new
            {
                partB = "123456",
                lines = new[]
                {
                    new { partA = "Lavandula angustifolia", partC = "B000001", partD = "GB" },
                    new { partA = "Rosmarinus officinalis", partC = "B000002", partD = "GB" },
                },
                package = "Consignment 1, package 1",
            },
            _ => new { code = "C000001", lines = new[] { new { plant = "Lavender 'Hidcote'", botanical = "Lavandula angustifolia", batch = "B000001" } } },
        };

        var qr = kind is LabelKind.ContainerLabel or LabelKind.PlaceLabel ? "PREVIEW" : null;
        return new LabelJob(kind, sample, qr, context);
    }
}
