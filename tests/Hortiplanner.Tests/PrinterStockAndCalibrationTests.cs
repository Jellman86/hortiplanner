using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using Hortiplanner.Api.Labels;
using Hortiplanner.Api.Printing;
using Microsoft.Extensions.Configuration;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

public sealed class PrinterStockAndCalibrationTests(PostgresFixture database)
{
    private static readonly string[] PlantLabelsOnly = ["PlantLabel"];
    private static readonly string[] RoutedLabels = ["PlantLabel", "ContainerLabel", "PlantPassport"];

    private sealed class PretendPrinter : IDisposable
    {
        private readonly TcpListener listener = new(IPAddress.Loopback, 0);

        public PretendPrinter() => listener.Start();

        public int Port => ((IPEndPoint)listener.LocalEndpoint).Port;

        public async Task<byte[]> ReceiveAsync()
        {
            using var client = await listener.AcceptTcpClientAsync(Cancellation);
            await using var stream = client.GetStream();
            using var received = new MemoryStream();
            await stream.CopyToAsync(received, Cancellation);
            return received.ToArray();
        }

        public void Dispose() => listener.Dispose();
    }

    private static Task<TwoPersonNursery> NurseryAsync(PostgresFixture database) =>
        TwoPersonNursery.CreateAsync(database, settings: [("Printing:AllowLocal", "true")]);

    private static object BluepointStickIn(string name = "Bluepoint 98 x 25 mm stick-in") => new
    {
        name,
        form = "StickIn",
        widthMm = 98,
        heightMm = 25,
        mediaType = "Gap",
        gapMm = 3.0m,
        printMethod = "ThermalTransfer",
        coreMm = 76,
        ribbonNote = "110 mm x 300 m full resin (CSO)",
        unprintableRightMm = 25,
        darkness = 20,
        speedIps = 3,
    };

    [Fact]
    public async Task Label_stocks_support_crud_validation_and_safe_printer_unlink_on_delete()
    {
        await using var nursery = await NurseryAsync(database);
        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/label-stocks", BluepointStickIn())).GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.Forbidden, await PostStatusAsync(nursery.Staff, "/api/label-stocks", BluepointStickIn("Other")));
        Assert.Equal(HttpStatusCode.Conflict, await PostStatusAsync(nursery.Owner, "/api/label-stocks", BluepointStickIn()));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/label-stocks", new { name = "Bad", form = "StickIn", widthMm = 30, heightMm = 20, unprintableLeftMm = 10, unprintableRightMm = 10 }));

        var item = Assert.Single((await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/label-stocks"), Cancellation)).EnumerateArray());
        Assert.Equal(25, item.GetProperty("unprintableRightMm").GetInt32());
        Assert.Equal("StickIn", item.GetProperty("form").GetString());

        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new { name = "Zebra ZT230", address = "127.0.0.1", port = 9100, language = "Zpl", dotsPerInch = 203, labels = PlantLabelsOnly })).GetProperty("id").GetGuid();
        using var loadResp = await nursery.Owner.PatchAsJsonAsync(Route($"/api/printers/{printerId}/loaded-stock"), new { stockId, applyStockSettings = true }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, loadResp.StatusCode);

        var loaded = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/printers"), Cancellation)).EnumerateArray());
        Assert.Equal((stockId, 20, 3, 3m), (loaded.GetProperty("loadedStockId").GetGuid(), loaded.GetProperty("darkness").GetInt32(), loaded.GetProperty("speedIps").GetInt32(), loaded.GetProperty("gapMm").GetDecimal()));

        using var routeResp = await nursery.Owner.PatchAsJsonAsync(Route($"/api/printers/{printerId}/labels"), new { labels = RoutedLabels }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, routeResp.StatusCode);

        using var del = await nursery.Owner.DeleteAsync(Route($"/api/label-stocks/{stockId}"), Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, del.StatusCode);

        var afterDelete = Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/printers"), Cancellation)).EnumerateArray());
        Assert.Equal(JsonValueKind.Null, afterDelete.GetProperty("loadedStockId").ValueKind);
        Assert.Equal(3, afterDelete.GetProperty("labels").GetArrayLength());
    }

    [Fact]
    public async Task Ping_checks_tcp_without_sending_bytes_and_calibrate_sends_native_commands()
    {
        using var zplPrinter = new PretendPrinter();
        using var tsplPrinter = new PretendPrinter();
        await using var nursery = await NurseryAsync(database);

        var pingReceive = zplPrinter.ReceiveAsync();
        using var adHocPing = await nursery.Owner.PostAsJsonAsync(Route("/api/printers/ping"), new { address = "127.0.0.1", port = zplPrinter.Port }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, adHocPing.StatusCode);
        Assert.Empty(await pingReceive);
        Assert.True(Json(await adHocPing.Content.ReadAsStringAsync(Cancellation)).GetProperty("latencyMs").GetInt32() >= 0);

        var zplId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new { name = "Zebra ZT230", address = "127.0.0.1", port = zplPrinter.Port, language = "Zpl", dotsPerInch = 203, labels = PlantLabelsOnly, printMethod = "ThermalTransfer", mediaType = "Gap" })).GetProperty("id").GetGuid();
        var tsplId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new { name = "TSC TE310", address = "127.0.0.1", port = tsplPrinter.Port, language = "Tspl", dotsPerInch = 300, labels = PlantLabelsOnly, mediaType = "BlackMark" })).GetProperty("id").GetGuid();

        var zplCalReceive = zplPrinter.ReceiveAsync();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/printers/{zplId}/calibrate"));
        Assert.Equal("^XA^MTT^MNY^XZ\r\n~JC\r\n", Encoding.ASCII.GetString(await zplCalReceive));

        var tsplCalReceive = tsplPrinter.ReceiveAsync();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/printers/{tsplId}/calibrate"));
        Assert.Equal("BLINEDETECT\r\n", Encoding.ASCII.GetString(await tsplCalReceive));
    }

    [Fact]
    public async Task Alignment_grid_and_hardware_profile_emit_zpl_darkness_speed_offsets_and_rotation()
    {
        using var zt230 = new PretendPrinter();
        await using var nursery = await NurseryAsync(database);
        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/label-stocks", BluepointStickIn())).GetProperty("id").GetGuid();

        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new
        {
            name = "Zebra ZT230",
            address = "127.0.0.1",
            port = zt230.Port,
            language = "Zpl",
            dotsPerInch = 203,
            labels = PlantLabelsOnly,
            loadedStockId = stockId,
            printMethod = "ThermalTransfer",
            mediaType = "BlackMark",
            gapMm = 3m,
            darkness = 22,
            speedIps = 3,
            offsetXMm = 1.5m,
            offsetYMm = -1.0m,
            rotation = 90,
        })).GetProperty("id").GetGuid();

        var received = zt230.ReceiveAsync();
        using var testResp = await nursery.Owner.PostAsJsonAsync(Route($"/api/printers/{printerId}/test"), new { alignmentGrid = true }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, testResp.StatusCode);

        var job = Encoding.ASCII.GetString(await received);
        Assert.StartsWith("~SD22\n^XA^PW", job, StringComparison.Ordinal);
        // Rotated 90 degrees: 25 mm (~200 dots) becomes width, 98 mm (~783 dots) becomes height.
        Assert.Contains("^PW200^LL783", job, StringComparison.Ordinal);
        // Positive OffsetXMm moves right (negative ZPL ^LS); negative OffsetYMm moves up (negative ZPL ^LT).
        Assert.Contains("^MTT^MNM^PR3^LS-12^LT-8", job, StringComparison.Ordinal);
        Assert.EndsWith("^PQ1^XZ", job, StringComparison.Ordinal);

        // Reject Y offset beyond ZPL ^LT ±120 dot limit (±15 mm at 203 dpi) and TSPL darkness > 15.
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/printers", new { name = "Too far Y", address = "127.0.0.1", port = 9100, language = "Zpl", dotsPerInch = 203, labels = PlantLabelsOnly, offsetYMm = 20m }));
        Assert.Equal(HttpStatusCode.BadRequest, await PostStatusAsync(nursery.Owner, "/api/printers", new { name = "Too dark TSPL", address = "127.0.0.1", port = 9100, language = "Tspl", dotsPerInch = 300, labels = PlantLabelsOnly, darkness = 20 }));
    }

    [Fact]
    public async Task Stick_in_safe_margins_custom_field_order_and_203_dpi_render_cleanly()
    {
        var renderer = new LabelPrinter(new ConfigurationBuilder().AddEnvironmentVariables().Build());
        var style = LabelStyle.DefaultFor(LabelKind.PlantLabel) with
        {
            WidthMm = 98,
            HeightMm = 25,
            UnprintableRightMm = 25,
            FieldOrder = ["price", "plant", "botanical", "care", "nursery"],
            ShowPrice = true,
            ShowBotanical = true,
        };

        var png = await renderer.RenderAsync(
            LabelKind.PlantLabel,
            new { plant = "Lavender Hidcote", botanical = "Lavandula angustifolia", care = "Full sun", price = "£4.50" },
            null,
            new LabelContext(style, "Example Nursery", null, null),
            copies: 1,
            Cancellation,
            asPicture: true,
            dotsPerInch: 203);

        var bitmap = LabelBitmap.FromPng(png);
        Assert.InRange(bitmap.Width, 780, 786);
        Assert.InRange(bitmap.Height, 198, 202);

        // Verify the rightmost 23 mm (soil tip safe zone inside the 25 mm unprintable right margin) stays completely blank.
        var tipStartX = (int)(75m * 203m / 25.4m);
        for (var y = 0; y < bitmap.Height; y++)
        {
            for (var x = tipStartX; x < bitmap.Width; x++)
            {
                var bit = bitmap.Dots[y * bitmap.BytesPerRow + x / 8] & (0x80 >> (x % 8));
                Assert.Equal(0, bit);
            }
        }
    }

    [Fact]
    public async Task Test_print_with_use_loaded_stock_fits_sample_to_loaded_stick_in_roll()
    {
        await using var nursery = await NurseryAsync(database);
        using var received = new PretendPrinter();
        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/label-stocks", BluepointStickIn())).GetProperty("id").GetGuid();
        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new
        {
            name = "Test Bench Zebra ZT230",
            address = "127.0.0.1",
            port = received.Port,
            language = "Zpl",
            dotsPerInch = 203,
            labels = PlantLabelsOnly,
            loadedStockId = stockId,
            printMethod = "ThermalTransfer",
            mediaType = "Gap",
            gapMm = 3.0m,
            darkness = 20,
            speedIps = 3,
        })).GetProperty("id").GetGuid();

        var listening = received.ReceiveAsync();
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(
            nursery.Owner,
            $"/api/printers/{printerId}/test",
            new { kind = "ContainerLabel", alignmentGrid = false, useLoadedStock = true }));

        var zpl = Encoding.ASCII.GetString(await listening);
        Assert.Contains("^PW783", zpl, StringComparison.Ordinal);
        Assert.Contains("^LL200", zpl, StringComparison.Ordinal);
    }

    private static async Task<JsonElement> OnlyAsync(TwoPersonNursery nursery, string path) =>
        Assert.Single((await nursery.Owner.GetFromJsonAsync<JsonElement>(Route(path), Cancellation)).EnumerateArray());

    private static async Task<HttpStatusCode> PatchStatusAsync(HttpClient client, string path, object body)
    {
        using var response = await client.PatchAsJsonAsync(Route(path), body, Cancellation);
        return response.StatusCode;
    }

    private static (int Darkness, int Speed) DarknessAndSpeed(JsonElement row) =>
        (row.GetProperty("darkness").GetInt32(), row.GetProperty("speedIps").GetInt32());

    [Fact]
    public async Task Tuned_darkness_saved_to_the_roll_survives_loading_that_roll_again()
    {
        await using var nursery = await NurseryAsync(database);
        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/label-stocks", BluepointStickIn())).GetProperty("id").GetGuid();
        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new { name = "Zebra ZT230", address = "127.0.0.1", port = 9100, language = "Zpl", dotsPerInch = 203, labels = PlantLabelsOnly, loadedStockId = stockId, darkness = 20, speedIps = 3 })).GetProperty("id").GetGuid();
        var darkness = $"/api/printers/{printerId}/darkness";
        var loadedStock = $"/api/printers/{printerId}/loaded-stock";

        // On the printer alone, loading the roll again puts back what the roll says.
        Assert.Equal(HttpStatusCode.NoContent, await PatchStatusAsync(nursery.Owner, darkness, new { darkness = 26, speedIps = 5 }));
        Assert.Equal((26, 5), DarknessAndSpeed(await OnlyAsync(nursery, "/api/printers")));
        Assert.Equal((20, 3), DarknessAndSpeed(await OnlyAsync(nursery, "/api/label-stocks")));
        Assert.Equal(HttpStatusCode.NoContent, await PatchStatusAsync(nursery.Owner, loadedStock, new { stockId }));
        Assert.Equal((20, 3), DarknessAndSpeed(await OnlyAsync(nursery, "/api/printers")));

        // Kept on the roll, both come back with it, and nothing else about the roll changes.
        Assert.Equal(HttpStatusCode.NoContent, await PatchStatusAsync(nursery.Owner, darkness, new { darkness = 24, speedIps = 2, saveToRoll = true }));
        var roll = await OnlyAsync(nursery, "/api/label-stocks");
        Assert.Equal((24, 2), DarknessAndSpeed(roll));
        Assert.Equal(25, roll.GetProperty("unprintableRightMm").GetInt32());
        Assert.Equal(HttpStatusCode.NoContent, await PatchStatusAsync(nursery.Owner, loadedStock, new { stockId = (Guid?)null }));
        Assert.Equal(HttpStatusCode.NoContent, await PatchStatusAsync(nursery.Owner, loadedStock, new { stockId }));
        Assert.Equal((24, 2), DarknessAndSpeed(await OnlyAsync(nursery, "/api/printers")));

        // Out of range, not the owner, and no such printer.
        Assert.Equal(HttpStatusCode.BadRequest, await PatchStatusAsync(nursery.Owner, darkness, new { darkness = 31, speedIps = 3 }));
        Assert.Equal(HttpStatusCode.BadRequest, await PatchStatusAsync(nursery.Owner, darkness, new { darkness = 20, speedIps = 13 }));
        Assert.Equal(HttpStatusCode.Forbidden, await PatchStatusAsync(nursery.Staff, darkness, new { darkness = 20, speedIps = 3 }));
        Assert.Equal(HttpStatusCode.NotFound, await PatchStatusAsync(nursery.Owner, $"/api/printers/{Guid.NewGuid()}/darkness", new { darkness = 20, speedIps = 3 }));
    }

    [Fact]
    public async Task Changing_only_the_speed_on_a_tspl_printer_keeps_the_rolls_own_darkness()
    {
        await using var nursery = await NurseryAsync(database);
        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/label-stocks", BluepointStickIn())).GetProperty("id").GetGuid();
        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new { name = "TSC TE310", address = "127.0.0.1", port = 9100, language = "Tspl", dotsPerInch = 300, labels = PlantLabelsOnly })).GetProperty("id").GetGuid();

        // The roll's darkness is out of 30, and this printer's is out of 15.
        Assert.Equal(HttpStatusCode.NoContent, await PatchStatusAsync(nursery.Owner, $"/api/printers/{printerId}/loaded-stock", new { stockId }));
        Assert.Equal((10, 3), DarknessAndSpeed(await OnlyAsync(nursery, "/api/printers")));

        Assert.Equal(HttpStatusCode.NoContent, await PatchStatusAsync(nursery.Owner, $"/api/printers/{printerId}/darkness", new { darkness = 10, speedIps = 4, saveToRoll = true }));
        Assert.Equal((20, 4), DarknessAndSpeed(await OnlyAsync(nursery, "/api/label-stocks")));

        Assert.Equal(HttpStatusCode.BadRequest, await PatchStatusAsync(nursery.Owner, $"/api/printers/{printerId}/darkness", new { darkness = 16, speedIps = 4 }));
        Assert.Equal(HttpStatusCode.NoContent, await PatchStatusAsync(nursery.Owner, $"/api/printers/{printerId}/darkness", new { darkness = 12, speedIps = 4, saveToRoll = true }));
        Assert.Equal((24, 4), DarknessAndSpeed(await OnlyAsync(nursery, "/api/label-stocks")));
    }

    [Fact]
    public void Zpl_status_parser_reads_host_identity_and_status_flags()
    {
        const string ready =
            "\u0002ZT230-203dpi ZPL,V72.20.21Z,8,2104KB\u0003\r\n" +
            "\u0002014,0,0,0200,000,0,0,0,000,0,0,0\u0003\r\n" +
            "\u0002001,0,0,0,1,2,4,0,00000000,1,000\u0003\r\n" +
            "\u00021234,0\u0003\r\n";

        var (identity, status) = ZplStatusParser.Parse(ready);
        Assert.NotNull(identity);
        Assert.Equal("ZT230-203dpi ZPL", identity.Model);
        Assert.Equal("V72.20.21Z", identity.Firmware);
        Assert.Equal(203, identity.DotsPerInch);
        Assert.Equal("2104KB", identity.Memory);

        Assert.NotNull(status);
        Assert.False(status.PaperOut);
        Assert.False(status.Paused);
        Assert.False(status.HeadOpen);
        Assert.False(status.RibbonOut);
        Assert.True(status.ThermalTransferMode);
        Assert.Equal(0, status.FormatsInBuffer);
        Assert.Equal(200, status.LabelLengthDots);

        const string faults =
            "\u0002014,1,1,0200,003,1,0,0,000,0,1,0\u0003\r\n" +
            "\u0002001,0,1,1,1,2,4,0,00000000,1,000\u0003\r\n" +
            "\u00021234,0\u0003\r\n";
        var (noId, faultStatus) = ZplStatusParser.Parse(faults);
        Assert.Null(noId);
        Assert.NotNull(faultStatus);
        Assert.True(faultStatus.PaperOut);
        Assert.True(faultStatus.Paused);
        Assert.True(faultStatus.HeadOpen);
        Assert.True(faultStatus.RibbonOut);
        Assert.True(faultStatus.BufferFull);
        Assert.True(faultStatus.HeadTooHot);
        Assert.Equal(3, faultStatus.FormatsInBuffer);

        Assert.Equal((null, null), ZplStatusParser.Parse(string.Empty));
    }

    [Fact]
    public void Control_actions_and_darkness_sweep_levels_match_printer_language()
    {
        var opts = new PrinterJobOptions(PrinterPrintMethod.ThermalTransfer, PrinterMediaType.Gap, 3m, Darkness: 20, SpeedIps: 3, OffsetXMm: 0m, OffsetYMm: 0m);
        Assert.Equal("~PS\r\n", Encoding.ASCII.GetString(PrinterCommands.ControlAction(PrinterLanguage.Zpl, PrinterAction.Resume, 203, opts)!));
        Assert.Equal("~JA\r\n", Encoding.ASCII.GetString(PrinterCommands.ControlAction(PrinterLanguage.Zpl, PrinterAction.CancelQueue, 203, opts)!));
        Assert.Equal("~WC\r\n", Encoding.ASCII.GetString(PrinterCommands.ControlAction(PrinterLanguage.Zpl, PrinterAction.PrintConfig, 203, opts)!));
        Assert.Equal("SELFTEST\r\n", Encoding.ASCII.GetString(PrinterCommands.ControlAction(PrinterLanguage.Tspl, PrinterAction.PrintConfig, 300, opts)!));
        Assert.Null(PrinterCommands.ControlAction(PrinterLanguage.Tspl, PrinterAction.SaveDefaults, 300, opts));

        var saved = Encoding.ASCII.GetString(PrinterCommands.ControlAction(PrinterLanguage.Zpl, PrinterAction.SaveDefaults, 203, opts)!);
        Assert.Contains("~SD20\n", saved, StringComparison.Ordinal);
        Assert.Contains("^MTT^MNY^PR3^LS0^LT0^JUS^XZ", saved, StringComparison.Ordinal);

        Assert.Equal([16, 18, 20, 22, 24], PrinterCommands.DarknessSweepLevels(PrinterLanguage.Zpl, 20));
        Assert.Equal([0, 2, 4, 6, 8], PrinterCommands.DarknessSweepLevels(PrinterLanguage.Zpl, 1));
        Assert.Equal([6, 8, 10, 12, 14], PrinterCommands.DarknessSweepLevels(PrinterLanguage.Tspl, 10));
    }

    [Theory]
    [InlineData(nameof(PrinterAction.FeedLabel), "~PH\r\n", "\u001b!F")]
    [InlineData(nameof(PrinterAction.Pause), "~PP\r\n", "\u001b!P")]
    [InlineData(nameof(PrinterAction.Resume), "~PS\r\n", "\u001b!O")]
    [InlineData(nameof(PrinterAction.CancelQueue), "~JA\r\n", "\u001b!.")]
    [InlineData(nameof(PrinterAction.Restart), "~JR\r\n", "\u001b!R")]
    public void Everyday_controls_work_in_both_languages(string action, string zpl, string tspl)
    {
        string Sent(PrinterLanguage language) =>
            Encoding.ASCII.GetString(PrinterCommands.ControlAction(language, Enum.Parse<PrinterAction>(action), 203, PrinterJobOptions.Default)!);
        Assert.Equal((zpl, tspl), (Sent(PrinterLanguage.Zpl), Sent(PrinterLanguage.Tspl)));
    }

    [Fact]
    public async Task After_printing_is_sent_with_each_label_only_when_it_has_been_chosen()
    {
        var renderer = new LabelPrinter(new ConfigurationBuilder().AddEnvironmentVariables().Build());
        var picture = LabelBitmap.FromPng(await renderer.RenderDarknessSweepAsync(
            51, 25, 203, new { heading = "DARKNESS 10", sample = "Lavender", safeLeft = 0, safeRight = 0, safeTop = 0, safeBottom = 0 }, "HP-TEST", Cancellation));
        string Job(PrinterLanguage language, PrinterAfterPrinting? afterPrinting) =>
            Encoding.ASCII.GetString(PrinterCommands.For(language, picture, copies: 1, 203, new PrinterJobOptions(AfterPrinting: afterPrinting)));

        Assert.Contains("^MMR", Job(PrinterLanguage.Zpl, PrinterAfterPrinting.DontPullBack), StringComparison.Ordinal);
        Assert.Contains("^MMT", Job(PrinterLanguage.Zpl, PrinterAfterPrinting.StopAtTearBar), StringComparison.Ordinal);
        Assert.DoesNotContain("^MM", Job(PrinterLanguage.Zpl, null), StringComparison.Ordinal);
        Assert.Contains("SET TEAR OFF\r\n", Job(PrinterLanguage.Tspl, PrinterAfterPrinting.DontPullBack), StringComparison.Ordinal);
        Assert.Contains("SET TEAR ON\r\n", Job(PrinterLanguage.Tspl, PrinterAfterPrinting.StopAtTearBar), StringComparison.Ordinal);
        Assert.DoesNotContain("SET TEAR", Job(PrinterLanguage.Tspl, null), StringComparison.Ordinal);
    }

    [Fact]
    public void A_brother_that_copies_a_zebra_says_its_resolution_with_a_decimal_point()
    {
        // As a Brother TJ-4020TN answers with its print head open.
        const string reply =
            "\u0002TJ-4020TN,B2.12.S70,8.0,80766KB\u0003\r\n" +
            "\u0002030,0,0,0812,000,0,0,0,000,0,0,0\u0003\r\n" +
            "\u0002000,0,1,0,0,2,0,0,00000000,1,000\u0003\r\n" +
            "\u00021234,0\u0003\r\n";

        var (identity, status) = ZplStatusParser.Parse(reply);
        Assert.Equal(("TJ-4020TN", (int?)203), (identity!.Model, identity.DotsPerInch));
        Assert.Equal(PrinterAttention.HeadOpen, status!.Attention);
    }

    [Theory]
    [InlineData("\0", null)]
    [InlineData("\u0001", PrinterAttentionName.HeadOpen)]
    [InlineData("\u0002", PrinterAttentionName.Jammed)]
    [InlineData("\u0003", PrinterAttentionName.HeadOpen)]
    [InlineData("\u0004", PrinterAttentionName.OutOfLabels)]
    [InlineData("\u0008", PrinterAttentionName.OutOfRibbon)]
    [InlineData("\u0010", PrinterAttentionName.Paused)]
    [InlineData("\u0020", null)]
    public void Tspl_status_byte_says_what_needs_putting_right(string reply, string? expected)
    {
        var (nobody, alone) = TsplStatusParser.Parse(reply);
        Assert.Null(nobody);
        Assert.Equal(expected, alone!.Attention?.ToString());

        // The same byte ahead of the printer's model, as a Brother TJ-4020TN answers.
        var (identity, status) = TsplStatusParser.Parse(reply + "\u0002TJ-4020TN,2.12.S70,203\u0003\r\n");
        Assert.Equal(new PrinterIdentity("TJ-4020TN", "2.12.S70", 203, string.Empty), identity);
        Assert.Equal(expected, status!.Attention?.ToString());
    }

    [Fact]
    public void A_tspl_printer_that_answers_only_part_of_the_question_is_still_understood()
    {
        Assert.Equal((null, null), TsplStatusParser.Parse(string.Empty));
        Assert.True(TsplStatusParser.Parse("\u0020").Status!.Printing);
        Assert.True(TsplStatusParser.Parse("\u0080").Status!.OtherFault);

        var (identity, status) = TsplStatusParser.Parse("\u0002TE310,A1.0,300\u0003");
        Assert.Equal(300, identity!.DotsPerInch);
        Assert.Null(status);
    }

    private static class PrinterAttentionName
    {
        public const string HeadOpen = nameof(PrinterAttention.HeadOpen);
        public const string Jammed = nameof(PrinterAttention.Jammed);
        public const string OutOfLabels = nameof(PrinterAttention.OutOfLabels);
        public const string OutOfRibbon = nameof(PrinterAttention.OutOfRibbon);
        public const string Paused = nameof(PrinterAttention.Paused);
    }

    private static async Task<string> AnswerOnceAsync(TcpListener listener, string? reply)
    {
        using var client = await listener.AcceptTcpClientAsync(Cancellation);
        await using var stream = client.GetStream();
        if (reply is not null)
        {
            var buf = new byte[1024];
            var n = await stream.ReadAsync(buf, Cancellation);
            await stream.WriteAsync(Encoding.Latin1.GetBytes(reply), Cancellation);
            await stream.FlushAsync(Cancellation);
            return Encoding.ASCII.GetString(buf, 0, n);
        }

        using var received = new MemoryStream();
        await stream.CopyToAsync(received, Cancellation);
        return Encoding.ASCII.GetString(received.ToArray());
    }

    [Fact]
    public async Task Printer_status_and_identify_parse_zebra_two_way_replies()
    {
        await using var nursery = await NurseryAsync(database);
        using var zebra = new TcpListener(IPAddress.Loopback, 0);
        zebra.Start();
        var port = ((IPEndPoint)zebra.LocalEndpoint).Port;

        const string fakeZebraReply =
            "\u0002ZT230-203dpi ZPL,V72.20.21Z,8,2104KB\u0003\r\n" +
            "\u0002014,0,1,0200,002,0,0,0,000,0,0,0\u0003\r\n" +
            "\u0002001,0,0,0,1,2,4,0,00000000,1,000\u0003\r\n" +
            "\u00021234,0\u0003\r\n";

        var identifyTask = AnswerOnceAsync(zebra, fakeZebraReply);
        var identified = Json(await PostForTextAsync(nursery.Owner, "/api/printers/identify", new { address = "127.0.0.1", port, language = "Zpl" }));
        Assert.Contains("~HI", await identifyTask, StringComparison.Ordinal);
        Assert.True(identified.GetProperty("twoWaySupported").GetBoolean());
        Assert.Equal("ZT230-203dpi ZPL", identified.GetProperty("identity").GetProperty("model").GetString());
        Assert.Equal(203, identified.GetProperty("identity").GetProperty("dotsPerInch").GetInt32());
        Assert.True(identified.GetProperty("liveStatus").GetProperty("paused").GetBoolean());

        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new
        {
            name = "Zebra ZT230 Status",
            address = "127.0.0.1",
            port,
            language = "Zpl",
            dotsPerInch = 203,
            labels = PlantLabelsOnly,
        })).GetProperty("id").GetGuid();

        Assert.Equal(HttpStatusCode.Forbidden, (await nursery.Staff.GetAsync($"/api/printers/{printerId}/status", Cancellation)).StatusCode);

        var statusTask = AnswerOnceAsync(zebra, fakeZebraReply);
        var statusJson = Json(await nursery.Owner.GetStringAsync($"/api/printers/{printerId}/status", Cancellation));
        await statusTask;
        Assert.Equal(2, statusJson.GetProperty("liveStatus").GetProperty("formatsInBuffer").GetInt32());
    }

    [Fact]
    public async Task Printer_control_actions_and_darkness_sweep_send_expected_zpl()
    {
        await using var nursery = await NurseryAsync(database);
        using var zebra = new TcpListener(IPAddress.Loopback, 0);
        zebra.Start();
        var port = ((IPEndPoint)zebra.LocalEndpoint).Port;

        var stockId = Json(await PostForTextAsync(nursery.Owner, "/api/label-stocks", BluepointStickIn())).GetProperty("id").GetGuid();
        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new
        {
            name = "Zebra ZT230 Actions",
            address = "127.0.0.1",
            port,
            language = "Zpl",
            dotsPerInch = 203,
            labels = PlantLabelsOnly,
            loadedStockId = stockId,
            printMethod = "ThermalTransfer",
            mediaType = "Gap",
            gapMm = 3.0m,
            darkness = 20,
            speedIps = 3,
        })).GetProperty("id").GetGuid();

        var resumeTask = AnswerOnceAsync(zebra, null);
        Assert.Equal(HttpStatusCode.OK, await PostStatusAsync(nursery.Owner, $"/api/printers/{printerId}/action", new { action = "Resume" }));
        Assert.Equal("~PS\r\n", await resumeTask);

        var sweepTask = AnswerOnceAsync(zebra, null);
        var sweepResponse = await PostForTextAsync(nursery.Owner, $"/api/printers/{printerId}/action", new { action = "DarknessSweep" });
        var sweepZpl = await sweepTask;
        var levels = Json(sweepResponse).GetProperty("levels").EnumerateArray().Select(e => e.GetInt32()).ToArray();
        Assert.Equal([16, 18, 20, 22, 24], levels);
        foreach (var level in levels)
        {
            Assert.Contains($"~SD{level:00}\n", sweepZpl, StringComparison.Ordinal);
        }

        Assert.Contains("^PW783", sweepZpl, StringComparison.Ordinal);
        Assert.Contains("^LL200", sweepZpl, StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_tspl_printer_reports_its_state_and_prints_several_tests_in_a_row()
    {
        await using var nursery = await NurseryAsync(database);
        using var tsc = new TcpListener(IPAddress.Loopback, 0);
        tsc.Start();
        var port = ((IPEndPoint)tsc.LocalEndpoint).Port;
        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new { name = "Brother TJ-4020TN", address = "127.0.0.1", port, language = "Tspl", dotsPerInch = 203, labels = PlantLabelsOnly, afterPrinting = "DontPullBack" })).GetProperty("id").GetGuid();
        Assert.Equal("DontPullBack", (await OnlyAsync(nursery, "/api/printers")).GetProperty("afterPrinting").GetString());

        var asked = AnswerOnceAsync(tsc, "\u0080\u0002TJ-4020TN,2.12.S70,203\u0003\r\n");
        var full = Json(await nursery.Owner.GetStringAsync($"/api/printers/{printerId}/status", Cancellation));
        Assert.StartsWith("\u001b!?OUT ", await asked, StringComparison.Ordinal);
        Assert.Equal("TJ-4020TN", full.GetProperty("identity").GetProperty("model").GetString());
        Assert.True(full.GetProperty("liveStatus").GetProperty("otherFault").GetBoolean());

        asked = AnswerOnceAsync(tsc, "\u0001");
        var quick = Json(await nursery.Owner.GetStringAsync($"/api/printers/{printerId}/status?stateOnly=true", Cancellation));
        Assert.Equal("\u001b!?", await asked);
        Assert.True(quick.GetProperty("liveStatus").GetProperty("headOpen").GetBoolean());

        foreach (var (copies, printed) in new[] { (10, 10), (500, 20) })
        {
            var ruler = AnswerOnceAsync(tsc, null);
            Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(nursery.Owner, $"/api/printers/{printerId}/test", new { alignmentGrid = true, copies }));
            var job = await ruler;
            Assert.Contains("SET TEAR OFF\r\n", job, StringComparison.Ordinal);
            Assert.EndsWith($"PRINT 1,{printed}\r\n", job, StringComparison.Ordinal);
        }
    }

    [Theory]
    [InlineData("\u0001", "HeadOpen")]
    [InlineData("\0", null)]
    [InlineData(null, null)]
    public async Task Printing_says_when_the_printer_cannot_get_the_label_out(string? answer, string? attention)
    {
        await using var nursery = await NurseryAsync(database);
        using var tsc = new TcpListener(IPAddress.Loopback, 0);
        tsc.Start();
        var port = ((IPEndPoint)tsc.LocalEndpoint).Port;
        var printerId = Json(await PostForTextAsync(nursery.Owner, "/api/printers", new { name = "Shed", address = "127.0.0.1", port, language = "Tspl", dotsPerInch = 203, labels = PlantLabelsOnly })).GetProperty("id").GetGuid();
        var plant = Json(await PostForTextAsync(nursery.Staff, "/api/plants", new { commonName = "Lavender", variety = "Hidcote", xylellaHost = false, protectedVariety = false, prices = Array.Empty<object>() })).GetProperty("id").GetGuid();

        async Task<string> PrintThenAnswerAsync()
        {
            var job = await AnswerOnceAsync(tsc, null);
            if (answer is not null)
            {
                await AnswerOnceAsync(tsc, answer);
            }

            return job;
        }

        var printed = PrintThenAnswerAsync();
        var sent = Json(await PostForTextAsync(nursery.Staff, $"/api/printers/{printerId}/print", new { kind = "PlantLabel", target = plant }));
        Assert.EndsWith("PRINT 1,1\r\n", await printed, StringComparison.Ordinal);
        Assert.Equal(attention, sent.GetProperty("attention").GetString());
    }
}
