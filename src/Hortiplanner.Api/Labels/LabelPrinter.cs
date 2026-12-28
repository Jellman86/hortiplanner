using System.Diagnostics;
using System.Globalization;
using System.Text.Json;
using QRCoder;

namespace Hortiplanner.Api.Labels;

/// <summary>
/// Makes PDFs with Typst. Text is handed over as a data file and never placed in the template,
/// so nothing a person types can be run as Typst code.
/// </summary>
internal sealed class LabelPrinter(IConfiguration configuration)
{
    private static readonly SemaphoreSlim Processes = new(Math.Max(1, Environment.ProcessorCount));

    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(30);

    public const int MostCopies = 100;

    /// <summary>The page set-up and fitting that every design imports.</summary>
    private const string Shared = "Shared";

    /// <summary>
    /// Renders one label, or several copies of it as pages of one PDF, in the style chosen for its kind.
    /// As a picture it is a single PNG at the printer's 300 dots an inch, for showing on a screen.
    /// </summary>
    public Task<byte[]> RenderAsync(LabelKind kind, object data, string? qrText, LabelContext context, int copies, CancellationToken cancellationToken, bool asPicture = false, int dotsPerInch = 300) =>
        RenderAsync(
            new LabelJob(kind, data, qrText, context),
            new Output(asPicture ? "png" : "pdf", context.Style.WidthMm, context.Style.HeightMm, asPicture ? dotsPerInch : null),
            asPicture ? 1 : copies,
            cancellationToken);

    /// <summary>Renders a calibration and alignment ruler label at the printer's native DPI.</summary>
    public async Task<byte[]> RenderAlignmentGridAsync(int widthMm, int heightMm, int dotsPerInch, object gridInfo, CancellationToken cancellationToken)
    {
        var directory = Directory.CreateTempSubdirectory("hortiplanner-align-");
        try
        {
            var template = Path.Join(directory.FullName, "align.typ");
            await File.WriteAllTextAsync(template, await ReadTemplateAsync("AlignmentGrid", cancellationToken), cancellationToken);
            await File.WriteAllTextAsync(Path.Join(directory.FullName, "data.json"), JsonSerializer.Serialize(gridInfo), cancellationToken);

            var file = Path.Join(directory.FullName, "align.png");
            await RunTypstAsync(new Output("png", widthMm, heightMm, dotsPerInch), directory.FullName, template, file, cancellationToken);
            return await File.ReadAllBytesAsync(file, cancellationToken);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    /// <summary>Renders one stepped darkness-sweep calibration label with a rub-test bar and QR code.</summary>
    public async Task<byte[]> RenderDarknessSweepAsync(int widthMm, int heightMm, int dotsPerInch, object info, string qrText, CancellationToken cancellationToken)
    {
        var directory = Directory.CreateTempSubdirectory("hortiplanner-darkness-");
        try
        {
            var template = Path.Join(directory.FullName, "darkness.typ");
            await File.WriteAllTextAsync(template, await ReadTemplateAsync("DarknessSweep", cancellationToken), cancellationToken);
            await File.WriteAllTextAsync(Path.Join(directory.FullName, "data.json"), JsonSerializer.Serialize(info), cancellationToken);
            await File.WriteAllTextAsync(Path.Join(directory.FullName, "qr.svg"), Qr(qrText).Svg, cancellationToken);

            var file = Path.Join(directory.FullName, "darkness.png");
            await RunTypstAsync(new Output("png", widthMm, heightMm, dotsPerInch), directory.FullName, template, file, cancellationToken);
            return await File.ReadAllBytesAsync(file, cancellationToken);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    /// <summary>
    /// Labels laid out on A4 sticker sheets for an ordinary printer: each is drawn by its own design at the size of
    /// one sticker, then placed on the sheet's grid, starting at any sticker so part-used sheets can be finished.
    /// </summary>
    /// <param name="asPicture">The first sheet as a picture, to check on screen before printing.</param>
    public async Task<byte[]> RenderSheetAsync(IReadOnlyList<LabelJob> jobs, LabelSheet sheet, int startAt, bool outlines, CancellationToken cancellationToken, bool asPicture = false)
    {
        var directory = Directory.CreateTempSubdirectory("hortiplanner-sheet-");

        try
        {
            var files = await RenderSheetLabelsAsync(jobs, new Output("svg", sheet.WidthMm, sheet.HeightMm, null), directory.FullName, cancellationToken);
            var pages = LabelSheets.Lay(sheet, jobs.Count, startAt)
                .Select(page => page.Select(cell => new { x = cell.X, y = cell.Y, w = sheet.WidthMm, h = sheet.HeightMm, file = files[cell.Index] }))
                .ToList();

            var template = Path.Join(directory.FullName, "sheet.typ");
            await File.WriteAllTextAsync(template, await ReadTemplateAsync("Sheet", cancellationToken), cancellationToken);
            await File.WriteAllTextAsync(Path.Join(directory.FullName, "sheet.json"), JsonSerializer.Serialize(new { pages, outlines }), cancellationToken);

            var output = Path.Join(directory.FullName, asPicture ? "sheet.png" : "sheet.pdf");
            var page = asPicture
                ? new Output("png", LabelSheets.PageWidthMm, LabelSheets.PageHeightMm, 72, Pages: "1")
                : new Output("pdf", LabelSheets.PageWidthMm, LabelSheets.PageHeightMm, null);
            await RunTypstAsync(page, directory.FullName, template, output, cancellationToken);
            return await File.ReadAllBytesAsync(output, cancellationToken);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private async Task<string[]> RenderSheetLabelsAsync(
        IReadOnlyList<LabelJob> jobs,
        Output size,
        string sheetDirectory,
        CancellationToken cancellationToken)
    {
        var files = new string[jobs.Count];
        // Identical labels share one render, including when they fill several sheets.
        var uniqueGroups = Enumerable.Range(0, jobs.Count)
            .GroupBy(index => JsonSerializer.Serialize(jobs[index]), StringComparer.Ordinal)
            .Select((group, uniqueIndex) => (UniqueIndex: uniqueIndex, Job: jobs[group.First()], Slots: group.ToList()))
            .ToList();

        foreach (var batch in uniqueGroups
            .Where(entry => SupportsBatchSvg(entry.Job.Kind))
            .GroupBy(entry => (entry.Job.Kind, ContextKey: JsonSerializer.Serialize(entry.Job.Context))))
        {
            var items = batch.ToList();
            var rendered = await RenderBatchSvgsAsync(items[0].Job.Kind, items[0].Job.Context, items.ConvertAll(entry => entry.Job), size, cancellationToken);
            for (var i = 0; i < items.Count; i++)
            {
                var fileName = $"unique-{items[i].UniqueIndex}.svg";
                await File.WriteAllBytesAsync(Path.Join(sheetDirectory, fileName), rendered[i], cancellationToken);
                foreach (var slot in items[i].Slots)
                {
                    files[slot] = fileName;
                }
            }
        }

        var singleGroups = uniqueGroups.Where(entry => !SupportsBatchSvg(entry.Job.Kind)).ToList();
        if (singleGroups.Count > 0)
        {
            await Parallel.ForEachAsync(
                singleGroups,
                new ParallelOptions { MaxDegreeOfParallelism = 4, CancellationToken = cancellationToken },
                async (entry, token) =>
                {
                    var label = await RenderAsync(entry.Job, size, 1, token);
                    var fileName = $"unique-{entry.UniqueIndex}.svg";
                    await File.WriteAllBytesAsync(Path.Join(sheetDirectory, fileName), label, token);
                    foreach (var slot in entry.Slots)
                    {
                        files[slot] = fileName;
                    }
                });
        }

        return files;
    }

    private static bool SupportsBatchSvg(LabelKind kind) =>
        kind is LabelKind.ContainerLabel or LabelKind.PlaceLabel or LabelKind.PlantLabel;

    /// <summary>Renders all unique labels of one kind in a single Typst invocation, one SVG page per label.</summary>
    private async Task<byte[][]> RenderBatchSvgsAsync(
        LabelKind kind,
        LabelContext context,
        List<LabelJob> jobs,
        Output output,
        CancellationToken cancellationToken)
    {
        var directory = Directory.CreateTempSubdirectory("hortiplanner-labels-");

        try
        {
            var template = Path.Join(directory.FullName, "label.typ");
            var logo = await WriteLogoAsync(directory.FullName, context, cancellationToken);
            var items = await WriteBatchItemsAsync(directory.FullName, jobs, cancellationToken);
            var payload = BuildBatchPayload(items, context, logo);

            await File.WriteAllTextAsync(template, await ReadTemplateAsync(kind.ToString(), cancellationToken), cancellationToken);
            await File.WriteAllTextAsync(Path.Join(directory.FullName, $"{Shared}.typ"), await ReadTemplateAsync(Shared, cancellationToken), cancellationToken);
            await File.WriteAllTextAsync(Path.Join(directory.FullName, "data.json"), JsonSerializer.Serialize(payload), cancellationToken);

            await RunTypstAsync(output, directory.FullName, template, Path.Join(directory.FullName, "label-{p}.svg"), cancellationToken);

            var result = new byte[jobs.Count][];
            for (var index = 0; index < jobs.Count; index++)
            {
                result[index] = await File.ReadAllBytesAsync(Path.Join(directory.FullName, $"label-{index + 1}.svg"), cancellationToken);
            }

            return result;
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private static async Task<List<object>> WriteBatchItemsAsync(string directory, List<LabelJob> jobs, CancellationToken cancellationToken)
    {
        var items = new List<object>(jobs.Count);
        for (var index = 0; index < jobs.Count; index++)
        {
            var qrFile = string.Empty;
            var qrModules = 0;
            if (jobs[index].QrText is { } qrText)
            {
                var qr = Qr(qrText);
                qrFile = $"qr-{index}.svg";
                qrModules = qr.Modules;
                await File.WriteAllTextAsync(Path.Join(directory, qrFile), qr.Svg, cancellationToken);
            }

            items.Add(new { item = jobs[index].Data, qrFile, qrModules });
        }

        return items;
    }

    private static object BuildBatchPayload(List<object> items, LabelContext context, string logo) => new
    {
        items,
        copies = 1,
        nursery = context.NurseryName ?? string.Empty,
        logo,
        qrModules = 0,
        style = new
        {
            layout = context.Style.Layout.ToString(),
            showLogo = context.Style.ShowLogo && logo.Length > 0,
            showNurseryName = context.Style.ShowNurseryName && !string.IsNullOrWhiteSpace(context.NurseryName),
            showBotanical = context.Style.ShowBotanical,
            showPrice = context.Style.ShowPrice,
            showCare = context.Style.ShowCare,
            safeLeft = context.Style.UnprintableLeftMm,
            safeRight = context.Style.UnprintableRightMm,
            safeTop = context.Style.UnprintableTopMm,
            safeBottom = context.Style.UnprintableBottomMm,
            fieldOrder = context.Style.FieldOrder,
        },
    };

    private async Task<byte[]> RenderAsync(LabelJob job, Output output, int copies, CancellationToken cancellationToken)
    {
        var (kind, data, qrText, context) = job;
        var directory = Directory.CreateTempSubdirectory("hortiplanner-label-");

        try
        {
            var template = Path.Join(directory.FullName, "label.typ");
            var asPicture = !output.IsPdf;
            var logo = await WriteLogoAsync(directory.FullName, context, cancellationToken);
            var style = context.Style;
            (string Svg, int Modules)? qr = qrText is null ? null : Qr(qrText);

            var everything = new
            {
                item = data,
                copies = asPicture ? 1 : Math.Clamp(copies, 1, MostCopies),
                nursery = context.NurseryName ?? string.Empty,
                logo,
                qrModules = qr?.Modules ?? 0,
                style = new
                {
                    layout = style.Layout.ToString(),
                    showLogo = style.ShowLogo && logo.Length > 0,
                    showNurseryName = style.ShowNurseryName && !string.IsNullOrWhiteSpace(context.NurseryName),
                    showBotanical = style.ShowBotanical,
                    showPrice = style.ShowPrice,
                    showCare = style.ShowCare,
                    safeLeft = style.UnprintableLeftMm,
                    safeRight = style.UnprintableRightMm,
                    safeTop = style.UnprintableTopMm,
                    safeBottom = style.UnprintableBottomMm,
                    fieldOrder = kind is LabelKind.PlantPassport or LabelKind.PackagePassport ? null : style.FieldOrder,
                },
            };

            await File.WriteAllTextAsync(template, await ReadTemplateAsync(kind.ToString(), cancellationToken), cancellationToken);
            await File.WriteAllTextAsync(Path.Join(directory.FullName, $"{Shared}.typ"), await ReadTemplateAsync(Shared, cancellationToken), cancellationToken);
            await File.WriteAllTextAsync(Path.Join(directory.FullName, "data.json"), JsonSerializer.Serialize(everything), cancellationToken);

            if (qr is not null)
            {
                await File.WriteAllTextAsync(Path.Join(directory.FullName, "qr.svg"), qr.Value.Svg, cancellationToken);
            }

            var file = await RenderLabelAsync(kind, output, directory.FullName, template, cancellationToken);
            return await File.ReadAllBytesAsync(file, cancellationToken);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private async Task<string> RenderLabelAsync(LabelKind kind, Output output, string root, string template, CancellationToken cancellationToken)
    {
        if (kind == LabelKind.PackagePassport && string.Equals(output.Format, "png", StringComparison.Ordinal))
        {
            // A direct job can carry one bitmap. Render at most two pages to detect overflow
            // at the actual label size before sending anything to the printer.
            await RunTypstAsync(output with { Pages = "1-2" }, root, template, Path.Join(root, "label-{p}.png"), cancellationToken);
            if (File.Exists(Path.Join(root, "label-2.png")))
            {
                throw new MultiPagePassportException();
            }

            return Path.Join(root, "label-1.png");
        }

        var file = Path.Join(root, $"label.{output.Format}");
        await RunTypstAsync(output, root, template, file, cancellationToken);
        return file;
    }

    /// <summary>
    /// The QR code as a picture, and how many squares wide it is with its white border. The design
    /// uses the count to make every square a whole number of printer dots, which keeps edges crisp.
    /// </summary>
    internal static (string Svg, int Modules) Qr(string text)
    {
        using var generator = new QRCodeGenerator();
        using var code = generator.CreateQrCode(text, QRCodeGenerator.ECCLevel.Q);
        using var svg = new SvgQRCode(code);
        return (svg.GetGraphic(8), code.ModuleMatrix.Count);
    }

    private static async Task<string> ReadTemplateAsync(string name, CancellationToken cancellationToken)
    {
        await using var stream = typeof(LabelPrinter).Assembly.GetManifestResourceStream($"{name}.typ")
            ?? throw new InvalidOperationException($"The {name} template is missing.");
        using var reader = new StreamReader(stream);
        return await reader.ReadToEndAsync(cancellationToken);
    }

    /// <summary>Puts the logo beside the template under a fixed name, so its file name can't come from anyone.</summary>
    private static async Task<string> WriteLogoAsync(string directory, LabelContext context, CancellationToken cancellationToken)
    {
        var name = context.LogoContentType switch
        {
            "image/png" => "logo.png",
            "image/jpeg" => "logo.jpg",
            _ => null,
        };

        if (name is null || context.Logo is not { Length: > 0 } logo)
        {
            return string.Empty;
        }

        await File.WriteAllBytesAsync(Path.Join(directory, name), logo, cancellationToken);
        return name;
    }

    private async Task RunTypstAsync(Output size, string root, string template, string output, CancellationToken cancellationToken)
    {
        await Processes.WaitAsync(cancellationToken);
        try
        {
            await CompileAsync(size, root, template, output, cancellationToken);
        }
        finally
        {
            Processes.Release();
        }
    }

    private async Task CompileAsync(Output size, string root, string template, string output, CancellationToken cancellationToken)
    {
        var width = size.WidthMm.ToString(CultureInfo.InvariantCulture);
        var height = size.HeightMm.ToString(CultureInfo.InvariantCulture);
        var dpi = (size.PixelsPerInch ?? 300).ToString(CultureInfo.InvariantCulture);

        var start = new ProcessStartInfo(configuration["Typst:Path"] ?? "typst")
        {
            RedirectStandardError = true,
            RedirectStandardOutput = true,
            UseShellExecute = false,
        };

        string[] arguments =
        [
            "compile",
            "--root", root,
            "--ignore-system-fonts",
            "--input", $"width={width}",
            "--input", $"height={height}",
            "--input", $"dpi={dpi}",
            .. size.IsPdf ? Array.Empty<string>() : ["--format", size.Format],
            .. size.PixelsPerInch is { } ppi ? ["--ppi", ppi.ToString(CultureInfo.InvariantCulture)] : Array.Empty<string>(),
            .. size.Pages is { } pages ? ["--pages", pages] : Array.Empty<string>(),
            template,
            output,
        ];

        foreach (var argument in arguments)
        {
            start.ArgumentList.Add(argument);
        }

        using var process = Process.Start(start) ?? throw new InvalidOperationException("Typst did not start.");
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(Timeout);

        var errors = process.StandardError.ReadToEndAsync(timeout.Token);
        var messages = process.StandardOutput.ReadToEndAsync(timeout.Token);

        try
        {
            await process.WaitForExitAsync(timeout.Token);
            await Task.WhenAll(errors, messages);
        }
        catch (OperationCanceledException)
        {
            process.Kill(entireProcessTree: true);
            throw;
        }

        if (process.ExitCode != 0)
        {
            var detail = await errors;
            if (detail.Contains("label stock is too small for this passport", StringComparison.Ordinal))
            {
                throw new LabelStockTooSmallException();
            }
            throw new InvalidOperationException($"Typst could not make the label: {detail}");
        }
    }

    /// <summary>What Typst makes: a PDF, a PNG at so many pixels an inch, or an SVG; and at what size.</summary>
    private sealed record Output(string Format, decimal WidthMm, decimal HeightMm, int? PixelsPerInch, string? Pages = null)
    {
        public bool IsPdf => string.Equals(Format, "pdf", StringComparison.Ordinal);
    }
}
