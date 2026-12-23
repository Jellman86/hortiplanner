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
            new LabelContext(style, "Croft View Nursery", null, null),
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
}
