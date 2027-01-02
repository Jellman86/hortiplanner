using System.Globalization;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Labels;
using Hortiplanner.Api.Operations;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Printing;

/// <summary>
/// The nursery's network label printers, hardware calibration settings, loaded roll tracking,
/// diagnostics and direct ZPL/TSPL printing. Printing as a PDF always remains available too.
/// </summary>
internal static partial class PrinterEndpoints
{
    private const int LongestName = 100;
    private static readonly int[] Resolutions = [203, 300, 600];
    private static readonly int[] Rotations = [0, 90, 180, 270];

    /// <summary>Enough in a row to see whether labels drift, without using up a roll by mistake.</summary>
    private const int MostTestCopies = 20;

    /// <summary>How long someone pressing Print waits to hear how the printer is. Most answer in a few hundredths of a second.</summary>
    private static readonly TimeSpan AfterPrintTimeLimit = TimeSpan.FromMilliseconds(700);

    private static readonly LabelKind[] Printable = [LabelKind.ContainerLabel, LabelKind.PlantLabel, LabelKind.BenchCard, LabelKind.PlaceLabel, LabelKind.PlantPassport, LabelKind.PackagePassport];

    public static void MapPrinterEndpoints(this IEndpointRouteBuilder app)
    {
        var printers = app.MapGroup("/api/printers");
        printers.MapGet("/", ListAsync);
        printers.MapPost("/", AddAsync).Produces<PrinterAdded>(StatusCodes.Status201Created).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPut("/{id:guid}", ChangeAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPatch("/{id:guid}/loaded-stock", SetLoadedStockAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPatch("/{id:guid}/darkness", SetDarknessAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPatch("/{id:guid}/labels", SetLabelsAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapDelete("/{id:guid}", RemoveAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPost("/ping", PingAddressAsync).Produces<PrinterPingResponse>().Produces<PrintProblem>(StatusCodes.Status502BadGateway).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPost("/identify", IdentifyAddressAsync).Produces<PrinterStatusResponse>().Produces<PrintProblem>(StatusCodes.Status502BadGateway).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPost("/{id:guid}/ping", PingSavedAsync).Produces<PrinterPingResponse>().Produces<PrintProblem>(StatusCodes.Status502BadGateway).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapGet("/{id:guid}/status", StatusAsync).Produces<PrinterStatusResponse>().Produces<PrintProblem>(StatusCodes.Status502BadGateway).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPost("/{id:guid}/calibrate", CalibrateAsync).Produces<PrintProblem>(StatusCodes.Status502BadGateway).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPost("/{id:guid}/action", ActionAsync).Produces<PrinterActionResponse>().Produces<PrintProblem>(StatusCodes.Status502BadGateway).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPost("/{id:guid}/test", TestAsync).Produces<PrintProblem>(StatusCodes.Status502BadGateway).RequireAuthorization(AccountServices.OwnerPolicy);
        printers.MapPost("/{id:guid}/print", PrintAsync).Produces<PrintSent>().Produces<PrintProblem>(StatusCodes.Status502BadGateway).Produces<PrintProblem>(StatusCodes.Status422UnprocessableEntity);
    }

    [GeneratedRegex(@"^[A-Za-z0-9][A-Za-z0-9.\-:]{0,252}$", RegexOptions.None, matchTimeoutMilliseconds: TextPattern.TimeLimit)]
    private static partial Regex AddressPattern();

    private static async Task<List<PrinterDetails>> ListAsync(HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var stocks = await db.LabelStocks.AsNoTracking().ToDictionaryAsync(stock => stock.Id, LabelStockEndpoints.ToDetails, cancellationToken);
        var rows = await db.Printers.AsNoTracking().OrderBy(printer => printer.Name).ToListAsync(cancellationToken);
        return rows.ConvertAll(printer => new PrinterDetails(
            printer.Id,
            printer.Name,
            printer.Address,
            printer.Port,
            printer.Language,
            printer.DotsPerInch,
            [.. printer.Labels.Select(Enum.Parse<LabelKind>)],
            printer.LoadedStockId,
            printer.LoadedStockId is { } stockId ? stocks.GetValueOrDefault(stockId) : null,
            printer.PrintMethod,
            printer.MediaType,
            printer.GapMm,
            printer.Darkness,
            printer.SpeedIps,
            printer.OffsetXMm,
            printer.OffsetYMm,
            printer.Rotation,
            printer.MaxWidthMm,
            printer.AfterPrinting));
    }

    private static bool IsSensible(PrinterRequest request, IConfiguration configuration) =>
        IsBasicProfileSensible(request, configuration) && IsCalibrationSensible(request);

    private static bool IsBasicProfileSensible(PrinterRequest request, IConfiguration configuration)
    {
        if (string.IsNullOrWhiteSpace(request.Name) || request.Name.Trim().Length > LongestName)
        {
            return false;
        }

        return IsAddressPortSensible(request.Address, request.Port, configuration)
            && Resolutions.Contains(request.DotsPerInch)
            && Enum.IsDefined(request.Language)
            && request.Labels is not null
            && request.Labels.All(Printable.Contains);
    }

    private static bool IsCalibrationSensible(PrinterRequest request)
    {
        if ((request.PrintMethod is not null && !Enum.IsDefined(request.PrintMethod.Value))
            || (request.MediaType is not null && !Enum.IsDefined(request.MediaType.Value))
            || (request.AfterPrinting is not null && !Enum.IsDefined(request.AfterPrinting.Value)))
        {
            return false;
        }

        var maxOffsetY = PrinterCommands.MaxVerticalOffsetMm(request.Language, request.DotsPerInch);
        return (request.GapMm is null or (>= 0m and <= 25m))
            && IsDarknessAndSpeedSensible(request.Language, request.Darkness, request.SpeedIps)
            && request.OffsetXMm is >= -25m and <= 25m
            && Math.Abs(request.OffsetYMm) <= maxOffsetY
            && Rotations.Contains(request.Rotation)
            && request.MaxWidthMm is >= 20 and <= 300;
    }

    private static bool IsDarknessAndSpeedSensible(PrinterLanguage language, int? darkness, int? speedIps) =>
        (darkness is null || (darkness >= 0 && darkness <= PrinterDarkness.Max(language)))
        && (speedIps is null or (>= 1 and <= 12));

    private static bool IsAddressPortSensible(string? address, int port, IConfiguration configuration) =>
        !string.IsNullOrWhiteSpace(address)
        && AddressPattern().IsMatch(address.Trim())
        && (PrinterConnection.IsPrinterPort(port) || configuration.GetValue<bool>("Printing:AllowLocal") && port is > 0 and <= 65535);

    private static void Apply(PrinterRequest request, Printer printer)
    {
        printer.Name = request.Name.Trim();
        printer.Address = request.Address.Trim();
        printer.Port = request.Port;
        printer.Language = request.Language;
        printer.DotsPerInch = request.DotsPerInch;
        printer.Labels = [.. request.Labels.Distinct().Select(kind => kind.ToString())];
        printer.LoadedStockId = request.LoadedStockId;
        printer.PrintMethod = request.PrintMethod;
        printer.MediaType = request.MediaType;
        printer.GapMm = request.GapMm;
        printer.Darkness = request.Darkness;
        printer.SpeedIps = request.SpeedIps;
        printer.OffsetXMm = request.OffsetXMm;
        printer.OffsetYMm = request.OffsetYMm;
        printer.Rotation = request.Rotation;
        printer.MaxWidthMm = request.MaxWidthMm;
        printer.AfterPrinting = request.AfterPrinting;
    }

    private static async Task<IResult> AddAsync(PrinterRequest request, HortiplannerDbContext db, IConfiguration configuration, CancellationToken cancellationToken)
    {
        if (!IsSensible(request, configuration) || !await StockExistsAsync(request.LoadedStockId, db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        var printer = new Printer { Name = string.Empty, Address = string.Empty };
        Apply(request, printer);
        db.Printers.Add(printer);
        return await SaveAsync(db, TypedResults.Created("/api/printers", new PrinterAdded(printer.Id)), cancellationToken);
    }

    private static async Task<IResult> ChangeAsync(Guid id, PrinterRequest request, HortiplannerDbContext db, IConfiguration configuration, CancellationToken cancellationToken)
    {
        if (await db.Printers.FindAsync([id], cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        if (!IsSensible(request, configuration) || !await StockExistsAsync(request.LoadedStockId, db, cancellationToken))
        {
            return TypedResults.BadRequest();
        }

        Apply(request, printer);
        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    private static async Task<IResult> SetLoadedStockAsync(Guid id, LoadedStockRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Printers.FindAsync([id], cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        LabelStock? stock = null;
        if (request.StockId is { } stockId)
        {
            stock = await db.LabelStocks.AsNoTracking().FirstOrDefaultAsync(row => row.Id == stockId, cancellationToken);
            if (stock is null)
            {
                return TypedResults.BadRequest();
            }
        }

        printer.LoadedStockId = request.StockId;
        if (stock is not null && request.ApplyStockSettings)
        {
            printer.MediaType = stock.MediaType;
            printer.GapMm = stock.GapMm;
            printer.PrintMethod = stock.PrintMethod;
            if (stock.Darkness is not null)
            {
                printer.Darkness = PrinterDarkness.FromRoll(printer.Language, stock.Darkness);
            }
            if (stock.SpeedIps is not null)
            {
                printer.SpeedIps = stock.SpeedIps;
            }
        }

        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    /// <summary>
    /// Sets how dark and how fast this printer prints, and keeps both on the loaded roll when asked, so loading that
    /// roll again brings them back rather than undoing the tuning.
    /// </summary>
    private static async Task<IResult> SetDarknessAsync(Guid id, PrinterDarknessRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Printers.FindAsync([id], cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        if (!IsDarknessAndSpeedSensible(printer.Language, request.Darkness, request.SpeedIps))
        {
            return TypedResults.BadRequest();
        }

        printer.Darkness = request.Darkness;
        printer.SpeedIps = request.SpeedIps;

        if (request.SaveToRoll && printer.LoadedStockId is { } stockId
            && await db.LabelStocks.FindAsync([stockId], cancellationToken) is { } stock)
        {
            // Changing only the speed on a TSPL printer mustn't round the darkness a Zebra uses with the same roll.
            if (PrinterDarkness.FromRoll(printer.Language, stock.Darkness) != request.Darkness)
            {
                stock.Darkness = PrinterDarkness.ToRoll(printer.Language, request.Darkness);
            }

            stock.SpeedIps = request.SpeedIps;
        }

        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    private static async Task<IResult> SetLabelsAsync(Guid id, PrinterLabelsRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Printers.FindAsync([id], cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        if (request.Labels is null || !request.Labels.All(Printable.Contains))
        {
            return TypedResults.BadRequest();
        }

        printer.Labels = [.. request.Labels.Distinct().Select(kind => kind.ToString())];
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> RemoveAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Printers.FindAsync([id], cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        db.Printers.Remove(printer);
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> PingAddressAsync(PingAddressRequest request, IConfiguration configuration, PrinterConnection connection, CancellationToken cancellationToken)
    {
        if (!IsAddressPortSensible(request.Address, request.Port, configuration))
        {
            return TypedResults.BadRequest();
        }

        return ToPingResult(await connection.PingAsync(request.Address.Trim(), request.Port, cancellationToken));
    }

    private static async Task<IResult> PingSavedAsync(Guid id, HortiplannerDbContext db, PrinterConnection connection, CancellationToken cancellationToken)
    {
        if (await db.Printers.AsNoTracking().FirstOrDefaultAsync(printer => printer.Id == id, cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        return ToPingResult(await connection.PingAsync(printer.Address, printer.Port, cancellationToken));
    }

    private static async Task<IResult> IdentifyAddressAsync(IdentifyAddressRequest request, IConfiguration configuration, PrinterConnection connection, CancellationToken cancellationToken)
    {
        if (!IsAddressPortSensible(request.Address, request.Port, configuration) || !Enum.IsDefined(request.Language))
        {
            return TypedResults.BadRequest();
        }

        return await QueryStatusResultAsync(request.Address.Trim(), request.Port, request.Language, stateOnly: false, connection, cancellationToken);
    }

    /// <param name="stateOnly">Leaves out the model and firmware, for a page that asks again every few seconds.</param>
    private static async Task<IResult> StatusAsync(Guid id, HortiplannerDbContext db, PrinterConnection connection, CancellationToken cancellationToken, bool stateOnly = false)
    {
        if (await db.Printers.AsNoTracking().FirstOrDefaultAsync(printer => printer.Id == id, cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        return await QueryStatusResultAsync(printer.Address, printer.Port, printer.Language, stateOnly, connection, cancellationToken);
    }

    private static async Task<IResult> QueryStatusResultAsync(string address, int port, PrinterLanguage language, bool stateOnly, PrinterConnection connection, CancellationToken cancellationToken)
    {
        var query = await connection.QueryAsync(address, port, PrinterCommands.Status(language, stateOnly), cancellationToken);
        if (query.Outcome != PrintOutcome.Sent)
        {
            return query.Outcome switch
            {
                PrintOutcome.NotFound => Problem("not-found"),
                PrintOutcome.NotAllowed => Problem("not-allowed"),
                _ => Problem("unreachable"),
            };
        }

        var (identity, liveStatus) = ParseStatus(language, query.Response);
        return TypedResults.Ok(new PrinterStatusResponse(
            Online: true,
            LatencyMs: query.LatencyMs,
            ResolvedAddress: query.ResolvedAddress,
            TwoWaySupported: identity is not null || liveStatus is not null,
            Identity: identity,
            LiveStatus: liveStatus));
    }

    private static (PrinterIdentity? Identity, PrinterLiveStatus? Status) ParseStatus(PrinterLanguage language, string response) =>
        language == PrinterLanguage.Tspl ? TsplStatusParser.Parse(response) : ZplStatusParser.Parse(response);

    private static async Task<IResult> ActionAsync(
        Guid id,
        PrinterActionRequest request,
        HortiplannerDbContext db,
        LabelPrinter renderer,
        PrinterConnection connection,
        CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(request.Action))
        {
            return TypedResults.BadRequest();
        }

        if (await db.Printers.AsNoTracking().FirstOrDefaultAsync(printer => printer.Id == id, cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        var stock = await LoadStockAsync(printer.LoadedStockId, db, cancellationToken);
        var options = EffectiveOptions(printer, stock);

        if (request.Action == PrinterAction.DarknessSweep)
        {
            return await SendDarknessSweepAsync(printer, stock, options, db, renderer, connection, cancellationToken);
        }

        var command = PrinterCommands.ControlAction(printer.Language, request.Action, printer.DotsPerInch, options);
        if (command is null)
        {
            return TypedResults.BadRequest();
        }

        var outcome = await connection.SendAsync(printer.Address, printer.Port, command, cancellationToken);
        return outcome == PrintOutcome.Sent
            ? TypedResults.Ok(new PrinterActionResponse(request.Action, null))
            : ToSendResult(outcome);
    }

    private static async Task<IResult> SendDarknessSweepAsync(
        Printer printer,
        LabelStock? stock,
        PrinterJobOptions options,
        HortiplannerDbContext db,
        LabelPrinter renderer,
        PrinterConnection connection,
        CancellationToken cancellationToken)
    {
        var fallbackKind = printer.Labels.Length > 0 ? Enum.Parse<LabelKind>(printer.Labels[0]) : LabelKind.PlantLabel;
        var style = (await LabelSettings.LoadAsync(db, fallbackKind, cancellationToken)).Style;
        var widthMm = stock?.WidthMm ?? style.WidthMm;
        var heightMm = stock?.HeightMm ?? style.HeightMm;
        var safeLeft = stock?.UnprintableLeftMm ?? style.UnprintableLeftMm;
        var safeRight = stock?.UnprintableRightMm ?? style.UnprintableRightMm;
        var safeTop = stock?.UnprintableTopMm ?? style.UnprintableTopMm;
        var safeBottom = stock?.UnprintableBottomMm ?? style.UnprintableBottomMm;
        var levels = PrinterCommands.DarknessSweepLevels(printer.Language, options.Darkness);

        using var stream = new MemoryStream();
        foreach (var level in levels)
        {
            var info = new
            {
                heading = string.Create(CultureInfo.InvariantCulture, $"DARKNESS {level}"),
                sample = string.Create(CultureInfo.InvariantCulture, $"Lavender 'Hidcote' · £4.50 · {printer.DotsPerInch} dpi"),
                safeLeft,
                safeRight,
                safeTop,
                safeBottom,
            };
            var picture = await renderer.RenderDarknessSweepAsync(
                widthMm,
                heightMm,
                printer.DotsPerInch,
                info,
                string.Create(CultureInfo.InvariantCulture, $"HP-TEST-D{level}"),
                cancellationToken);
            var stepOptions = options with { Darkness = level };
            var bytes = PrinterCommands.For(printer.Language, LabelBitmap.FromPng(picture), copies: 1, printer.DotsPerInch, stepOptions);
            stream.Write(bytes);
        }

        var outcome = await connection.SendAsync(printer.Address, printer.Port, stream.ToArray(), cancellationToken);
        return outcome == PrintOutcome.Sent
            ? TypedResults.Ok(new PrinterActionResponse(PrinterAction.DarknessSweep, levels))
            : ToSendResult(outcome);
    }

    private static IResult ToPingResult(PrinterPingResult ping) => ping.Outcome switch
    {
        PrintOutcome.Sent => TypedResults.Ok(new PrinterPingResponse(ping.LatencyMs ?? 0, ping.ResolvedAddress ?? string.Empty)),
        PrintOutcome.NotFound => Problem("not-found"),
        PrintOutcome.NotAllowed => Problem("not-allowed"),
        _ => Problem("unreachable"),
    };

    private static async Task<IResult> CalibrateAsync(Guid id, HortiplannerDbContext db, PrinterConnection connection, CancellationToken cancellationToken)
    {
        if (await db.Printers.AsNoTracking().FirstOrDefaultAsync(printer => printer.Id == id, cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        var stock = await LoadStockAsync(printer.LoadedStockId, db, cancellationToken);
        var commands = PrinterCommands.Calibrate(printer.Language, EffectiveOptions(printer, stock));
        return ToSendResult(await connection.SendAsync(printer.Address, printer.Port, commands, cancellationToken));
    }

    /// <summary>Prints either a sample label of the requested/first kind, or a calibration alignment ruler.</summary>
    private static async Task<IResult> TestAsync(
        Guid id,
        HortiplannerDbContext db,
        LabelPrinter renderer,
        PrinterConnection connection,
        CancellationToken cancellationToken,
        TestPrintRequest? request = null)
    {
        if (await db.Printers.AsNoTracking().FirstOrDefaultAsync(printer => printer.Id == id, cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        var stock = await LoadStockAsync(printer.LoadedStockId, db, cancellationToken);
        var copies = Math.Clamp(request?.Copies ?? 1, 1, MostTestCopies);
        if (request?.AlignmentGrid == true)
        {
            return await SendAlignmentGridAsync(printer, stock, copies, db, renderer, connection, cancellationToken);
        }

        var kind = request?.Kind is { } chosen && Printable.Contains(chosen)
            ? chosen
            : printer.Labels.Length > 0 ? Enum.Parse<LabelKind>(printer.Labels[0]) : LabelKind.PlantLabel;
        var context = await LabelSettings.LoadAsync(db, kind, cancellationToken);
        if (request?.UseLoadedStock == true && stock is not null)
        {
            context = context with
            {
                Style = context.Style with
                {
                    WidthMm = stock.WidthMm,
                    HeightMm = stock.HeightMm,
                    UnprintableLeftMm = kind == LabelKind.PackagePassport ? 0 : stock.UnprintableLeftMm,
                    UnprintableRightMm = kind == LabelKind.PackagePassport ? 0 : stock.UnprintableRightMm,
                    UnprintableTopMm = kind == LabelKind.PackagePassport ? 0 : stock.UnprintableTopMm,
                    UnprintableBottomMm = kind == LabelKind.PackagePassport ? 0 : stock.UnprintableBottomMm,
                },
            };
        }

        var job = LabelEndpoints.Sample(kind, context);
        return await SendAsync(printer, stock, job, copies, renderer, connection, cancellationToken);
    }

    private static async Task<IResult> SendAlignmentGridAsync(
        Printer printer,
        LabelStock? stock,
        int copies,
        HortiplannerDbContext db,
        LabelPrinter renderer,
        PrinterConnection connection,
        CancellationToken cancellationToken)
    {
        var fallbackKind = printer.Labels.Length > 0 ? Enum.Parse<LabelKind>(printer.Labels[0]) : LabelKind.PlantLabel;
        var style = (await LabelSettings.LoadAsync(db, fallbackKind, cancellationToken)).Style;
        var widthMm = stock?.WidthMm ?? style.WidthMm;
        var heightMm = stock?.HeightMm ?? style.HeightMm;
        var options = EffectiveOptions(printer, stock);

        var gridInfo = new
        {
            heading = printer.Name,
            dimensions = stock is not null
                ? $"{widthMm} x {heightMm} mm · {stock.Name}"
                : $"{widthMm} x {heightMm} mm",
            settings = string.Create(
                CultureInfo.InvariantCulture,
                $"{printer.DotsPerInch} dpi · D:{options.Darkness?.ToString(CultureInfo.InvariantCulture) ?? "def"} · S:{options.SpeedIps?.ToString(CultureInfo.InvariantCulture) ?? "def"} · X:{options.OffsetXMm:0.#} Y:{options.OffsetYMm:0.#}mm"),
            safeLeft = stock?.UnprintableLeftMm ?? style.UnprintableLeftMm,
            safeRight = stock?.UnprintableRightMm ?? style.UnprintableRightMm,
            safeTop = stock?.UnprintableTopMm ?? style.UnprintableTopMm,
            safeBottom = stock?.UnprintableBottomMm ?? style.UnprintableBottomMm,
        };

        var picture = await renderer.RenderAlignmentGridAsync(widthMm, heightMm, printer.DotsPerInch, gridInfo, cancellationToken);
        var commands = PrinterCommands.For(printer.Language, LabelBitmap.FromPng(picture), copies, printer.DotsPerInch, options);
        return ToSendResult(await connection.SendAsync(printer.Address, printer.Port, commands, cancellationToken));
    }

    private static async Task<IResult> PrintAsync(
        Guid id,
        PrintRequest request,
        HortiplannerDbContext db,
        EventStore store,
        LabelPrinter renderer,
        PrinterConnection connection,
        CancellationToken cancellationToken)
    {
        if (await db.Printers.AsNoTracking().FirstOrDefaultAsync(printer => printer.Id == id, cancellationToken) is not { } printer)
        {
            return TypedResults.NotFound();
        }

        if (request.Kind is LabelKind.PlantPassport or LabelKind.PackagePassport)
        {
            if (!Guid.TryParse(request.Target, out var passportId))
            {
                return TypedResults.NotFound();
            }

            var resolved = await LabelEndpoints.ResolvePassportLabelAsync(passportId, db, cancellationToken);
            if (resolved.RefusedProblem is not null)
            {
                return TypedResults.Conflict(new PrintProblem(resolved.RefusedProblem, resolved.RefusedMessage));
            }

            if (resolved.Job is null)
            {
                return TypedResults.NotFound();
            }

            var passportStock = await LoadStockAsync(printer.LoadedStockId, db, cancellationToken);
            return await PrintAndReportAsync(printer, passportStock, resolved.Job, request.Copies, renderer, connection, cancellationToken);
        }

        var job = request.Kind switch
        {
            LabelKind.ContainerLabel => await LabelEndpoints.ContainerLabelAsync(request.Target, db, store, cancellationToken),
            LabelKind.PlaceLabel when Guid.TryParse(request.Target, out var place) => await LabelEndpoints.PlaceLabelAsync(place, db, cancellationToken),
            LabelKind.PlantLabel when Guid.TryParse(request.Target, out var plant) => await LabelEndpoints.PlantLabelAsync(plant, request.PotSizeId, db, cancellationToken),
            LabelKind.BenchCard when Guid.TryParse(request.Target, out var card) => await LabelEndpoints.BenchCardAsync(card, db, cancellationToken),
            _ => null,
        };

        if (job is null)
        {
            return TypedResults.NotFound();
        }

        var stock = await LoadStockAsync(printer.LoadedStockId, db, cancellationToken);
        return await PrintAndReportAsync(printer, stock, job, request.Copies, renderer, connection, cancellationToken);
    }

    /// <summary>
    /// Prints, then asks the printer whether anything is stopping the labels coming out, as whoever pressed Print may be
    /// nowhere near it. A printer that doesn't answer has still been sent its labels.
    /// </summary>
    private static async Task<IResult> PrintAndReportAsync(Printer printer, LabelStock? stock, LabelJob job, int copies, LabelPrinter renderer, PrinterConnection connection, CancellationToken cancellationToken)
    {
        var sent = await SendAsync(printer, stock, job, Math.Clamp(copies, 1, LabelPrinter.MostCopies), renderer, connection, cancellationToken);
        if (sent is not NoContent)
        {
            return sent;
        }

        var query = await connection.QueryAsync(printer.Address, printer.Port, PrinterCommands.Status(printer.Language, stateOnly: true), cancellationToken, AfterPrintTimeLimit);
        return TypedResults.Ok(new PrintSent(ParseStatus(printer.Language, query.Response).Status?.Attention));
    }

    private static async Task<IResult> SendAsync(Printer printer, LabelStock? stock, LabelJob job, int copies, LabelPrinter renderer, PrinterConnection connection, CancellationToken cancellationToken)
    {
        var context = WithLoadedStockSafeMargins(job.Kind, job.Context, stock, printer.Rotation);
        byte[] picture;
        try
        {
            picture = await renderer.RenderAsync(job.Kind, job.Data, job.QrText, context, copies: 1, cancellationToken, asPicture: true, dotsPerInch: printer.DotsPerInch);
        }
        catch (MultiPagePassportException)
        {
            return TypedResults.UnprocessableEntity(new PrintProblem("MultiPagePassport"));
        }

        var commands = PrinterCommands.For(printer.Language, LabelBitmap.FromPng(picture), copies, printer.DotsPerInch, EffectiveOptions(printer, stock));
        return ToSendResult(await connection.SendAsync(printer.Address, printer.Port, commands, cancellationToken));
    }

    /// <summary>
    /// If the loaded roll matches the label size and defines an unprintable soil-tip dead zone while the label style
    /// left safe margins at 0, inherit the loaded roll's safe margins so ink never prints onto the pointed tip.
    /// </summary>
    private static LabelContext WithLoadedStockSafeMargins(LabelKind kind, LabelContext context, LabelStock? stock, int rotation)
    {
        if (stock is null || kind == LabelKind.PackagePassport)
        {
            return context;
        }

        var style = context.Style;
        var styleHasMargins = style.UnprintableLeftMm > 0 || style.UnprintableRightMm > 0 || style.UnprintableTopMm > 0 || style.UnprintableBottomMm > 0;
        var stockHasMargins = stock.UnprintableLeftMm > 0 || stock.UnprintableRightMm > 0 || stock.UnprintableTopMm > 0 || stock.UnprintableBottomMm > 0;
        if (styleHasMargins || !stockHasMargins)
        {
            return context;
        }

        var sameSize = Math.Abs(stock.WidthMm - style.WidthMm) <= 3 && Math.Abs(stock.HeightMm - style.HeightMm) <= 3;
        var rotatedSize = rotation is 90 or 270 && Math.Abs(stock.WidthMm - style.HeightMm) <= 3 && Math.Abs(stock.HeightMm - style.WidthMm) <= 3;
        if (!sameSize && !rotatedSize)
        {
            return context;
        }

        var updated = style with
        {
            UnprintableLeftMm = stock.UnprintableLeftMm,
            UnprintableRightMm = stock.UnprintableRightMm,
            UnprintableTopMm = stock.UnprintableTopMm,
            UnprintableBottomMm = stock.UnprintableBottomMm,
        };
        return updated.IsSensible ? context with { Style = updated } : context;
    }

    private static PrinterJobOptions EffectiveOptions(Printer printer, LabelStock? stock) => new(
        printer.PrintMethod,
        printer.MediaType,
        printer.GapMm,
        printer.Darkness ?? PrinterDarkness.FromRoll(printer.Language, stock?.Darkness),
        printer.SpeedIps ?? stock?.SpeedIps,
        printer.OffsetXMm,
        printer.OffsetYMm,
        printer.Rotation,
        printer.AfterPrinting);

    private static Task<bool> StockExistsAsync(Guid? stockId, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        stockId is { } id
            ? db.LabelStocks.AsNoTracking().AnyAsync(stock => stock.Id == id, cancellationToken)
            : Task.FromResult(true);

    private static Task<LabelStock?> LoadStockAsync(Guid? stockId, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        stockId is { } id
            ? db.LabelStocks.AsNoTracking().FirstOrDefaultAsync(stock => stock.Id == id, cancellationToken)
            : Task.FromResult<LabelStock?>(null);

    private static async Task<IResult> SaveAsync(HortiplannerDbContext db, IResult success, CancellationToken cancellationToken)
    {
        try
        {
            await db.SaveChangesAsync(cancellationToken);
            return success;
        }
        catch (DbUpdateException)
        {
            return TypedResults.Conflict();
        }
    }

    private static IResult ToSendResult(PrintOutcome outcome) => outcome switch
    {
        PrintOutcome.Sent => TypedResults.NoContent(),
        PrintOutcome.NotFound => Problem("not-found"),
        PrintOutcome.NotAllowed => Problem("not-allowed"),
        _ => Problem("unreachable"),
    };

    private static JsonHttpResult<PrintProblem> Problem(string problem) =>
        TypedResults.Json(new PrintProblem(problem), statusCode: StatusCodes.Status502BadGateway);

    internal sealed record PrinterDetails(
        Guid Id,
        string Name,
        string Address,
        int Port,
        PrinterLanguage Language,
        int DotsPerInch,
        IReadOnlyList<LabelKind> Labels,
        Guid? LoadedStockId = null,
        LabelStockEndpoints.LabelStockDetails? LoadedStock = null,
        PrinterPrintMethod? PrintMethod = null,
        PrinterMediaType? MediaType = null,
        decimal? GapMm = null,
        int? Darkness = null,
        int? SpeedIps = null,
        decimal OffsetXMm = 0m,
        decimal OffsetYMm = 0m,
        int Rotation = 0,
        int MaxWidthMm = 104,
        PrinterAfterPrinting? AfterPrinting = null);

    internal sealed record PrinterRequest(
        string Name,
        string Address,
        int Port,
        PrinterLanguage Language,
        int DotsPerInch,
        IReadOnlyList<LabelKind> Labels,
        Guid? LoadedStockId = null,
        PrinterPrintMethod? PrintMethod = null,
        PrinterMediaType? MediaType = null,
        decimal? GapMm = null,
        int? Darkness = null,
        int? SpeedIps = null,
        decimal OffsetXMm = 0m,
        decimal OffsetYMm = 0m,
        int Rotation = 0,
        int MaxWidthMm = 104,
        PrinterAfterPrinting? AfterPrinting = null);

    internal sealed record LoadedStockRequest(Guid? StockId, bool ApplyStockSettings = true);

    /// <param name="Darkness">Null leaves the printer's own setting.</param>
    /// <param name="SpeedIps">Null leaves the printer's own setting.</param>
    /// <param name="SaveToRoll">Also keeps both on the loaded roll, for the next time it's loaded.</param>
    internal sealed record PrinterDarknessRequest(int? Darkness, int? SpeedIps, bool SaveToRoll = false);

    internal sealed record PrinterLabelsRequest(IReadOnlyList<LabelKind> Labels);

    internal sealed record PingAddressRequest(string Address, int Port);

    internal sealed record IdentifyAddressRequest(string Address, int Port, PrinterLanguage Language = PrinterLanguage.Zpl);

    internal sealed record PrinterPingResponse(int LatencyMs, string ResolvedAddress);

    internal sealed record PrinterStatusResponse(
        bool Online,
        int LatencyMs,
        string ResolvedAddress,
        bool TwoWaySupported,
        PrinterIdentity? Identity,
        PrinterLiveStatus? LiveStatus);

    internal sealed record PrinterActionRequest(PrinterAction Action);

    internal sealed record PrinterActionResponse(PrinterAction Action, int[]? Levels);

    internal sealed record TestPrintRequest(
        LabelKind? Kind = null,
        bool AlignmentGrid = false,
        bool UseLoadedStock = false,
        int Copies = 1);

    internal sealed record PrinterAdded(Guid Id);

    /// <summary>A label to print: a tray's code, or a place's, plant's or bench card's id, and for a plant label the pot size priced.</summary>
    internal sealed record PrintRequest(LabelKind Kind, string Target, Guid? PotSizeId, int Copies = 1);

    /// <param name="Attention">What has to be put right before the labels come out, or null if nothing is in the way or the printer didn't say.</param>
    internal sealed record PrintSent(PrinterAttention? Attention);

    /// <summary>Why it didn't print: not-found, not-allowed, unreachable, or PassportNotUsed.</summary>
    internal sealed record PrintProblem(
        string Problem,
        [property: System.Text.Json.Serialization.JsonIgnore(Condition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull)] string? Message = null);
}
