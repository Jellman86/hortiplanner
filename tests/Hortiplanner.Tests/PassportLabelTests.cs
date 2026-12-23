using System.Globalization;
using System.Text;
using Hortiplanner.Api.Labels;
using Hortiplanner.Api.Printing;
using Microsoft.Extensions.Configuration;
using UglyToad.PdfPig;
using Xunit;

namespace Hortiplanner.Tests;

public sealed class PassportLabelTests
{
    private static LabelPrinter Printer() => new(new ConfigurationBuilder().AddEnvironmentVariables().Build());

    private static string Text(byte[] pdf)
    {
        using var document = PdfDocument.Open(pdf);
        return string.Join(" ", document.GetPages().SelectMany(page => page.GetWords()).Select(word => word.Text));
    }

    [Theory]
    [InlineData(203)]
    [InlineData(300)]
    [InlineData(600)]
    public async Task One_package_label_keeps_every_row_within_Zebra_graphic_field_limits(int dpi)
    {
        var png = await Printer().RenderAsync(LabelKind.PackagePassport,
            new { partB = "123456", package = "Package 1", lines = new[] { new { partA = "Lavandula angustifolia", partC = "B000001", partD = "GB" } } }, null,
            new LabelContext(LabelStyle.DefaultFor(LabelKind.PackagePassport), null, null, null), 1, TestContext.Current.CancellationToken, asPicture: true, dotsPerInch: dpi);
        var label = LabelBitmap.FromPng(png);
        var job = Encoding.ASCII.GetString(PrinterCommands.For(PrinterLanguage.Zpl, label, 2, dpi));
        var header = FormattableString.Invariant($"^XA^PW{label.Width}^LL{label.Height}^LH0,0^MTT^MNY");
        Assert.StartsWith(header, job, StringComparison.Ordinal);
        var fields = job[header.Length..].Split("^FS", StringSplitOptions.None);
        Assert.Equal("^PQ2^XZ", fields[^1]);

        var row = 0;
        foreach (var field in fields[..^1])
        {
            var parts = field.Split(',');
            Assert.Equal(6, parts.Length);
            var count = int.Parse(parts[2], CultureInfo.InvariantCulture);
            Assert.InRange(count, 1, 99999);
            Assert.Equal(0, count % label.BytesPerRow);
            Assert.StartsWith(FormattableString.Invariant($"^FO0,{row}^GFA,{count},{count},{label.BytesPerRow},"), field, StringComparison.Ordinal);
            Assert.Equal(Convert.ToHexString(label.Dots, row * label.BytesPerRow, count), parts[5]);
            row += count / label.BytesPerRow;
        }

        Assert.Equal(label.Height, row);
    }

    [Fact]
    public async Task A_long_botanical_name_keeps_every_required_passport_part()
    {
        var style = LabelStyle.DefaultFor(LabelKind.PlantPassport) with { WidthMm = 100, HeightMm = 60 };
        var name = "Pelargonium domesticum grandiflorum interspecificum cultivar exceptionally long botanical name";
        var pdf = await Printer().RenderAsync(LabelKind.PlantPassport,
            new { partA = name, partB = "123456", partC = "B000001", partD = "GB" }, null,
            new LabelContext(style, null, null, null), 1, TestContext.Current.CancellationToken);
        var text = Text(pdf);
        Assert.Contains("UK Plant Passport", text, StringComparison.Ordinal);
        foreach (var part in new[] { "A", "B", "C", "D", "E", "123456", "B000001", "GB" })
        {
            Assert.Contains(part, text.Split(' '), StringComparer.Ordinal);
        }
        foreach (var word in name.Split(' '))
        {
            Assert.Contains(word, text.Split(' '), StringComparer.Ordinal);
        }
    }

    [Fact]
    public async Task Stock_too_small_for_a_passport_gives_a_clear_refusal()
    {
        var style = LabelStyle.DefaultFor(LabelKind.PlantPassport) with { WidthMm = 20, HeightMm = 20 };
        var error = await Assert.ThrowsAsync<LabelStockTooSmallException>(() => Printer().RenderAsync(LabelKind.PlantPassport,
            new { partA = new string('a', 200), partB = "123456", partC = "B000001", partD = "GB" }, null,
            new LabelContext(style, null, null, null), 1, TestContext.Current.CancellationToken));
        Assert.Contains("label stock is too small for this passport", error.Message, StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_package_passport_prints_a_blank_part_e()
    {
        var pdf = await Printer().RenderAsync(LabelKind.PackagePassport,
            new { partB = "123456", package = "Package 1", lines = new[] { new { partA = "Lavandula angustifolia", partC = "B000001", partD = "GB" } } }, null,
            new LabelContext(LabelStyle.DefaultFor(LabelKind.PackagePassport), null, null, null), 1, TestContext.Current.CancellationToken);
        foreach (var part in new[] { "A", "B", "C", "D", "E", "123456", "B000001", "GB" })
        {
            Assert.Contains(part, Text(pdf).Split(' '), StringComparer.Ordinal);
        }
    }
}
