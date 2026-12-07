using Hortiplanner.Api.Buying;
using Xunit;

namespace Hortiplanner.Tests;

/// <summary>Reads the made-up invoices under Invoices/ and checks what's suggested from each.</summary>
public sealed class InvoiceReaderTests
{
    private const string Nursery = "Bramble End Nursery";

    private static async Task<InvoiceDraft> DraftAsync(string name) =>
        InvoiceReconciler.Reconcile(InvoiceReader.Read(await InvoiceFixtures.PdfAsync(name), Nursery), new VatPercentages(20, 5));

    private static (string, decimal?, decimal, string?, bool) Line(DraftLine line) =>
        (line.Description, line.Quantity, line.NetCost, line.VatBand, line.IsPlants);

    private static string[] Codes(InvoiceDraft draft) => [.. draft.Warnings.Select(warning => warning.Code)];

    [Fact]
    public async Task A_seed_shops_costs_after_discount_are_kept_and_its_carriage_is_a_line_with_vat()
    {
        var draft = await DraftAsync("seed-shop");

        // The costs add up to the net total less the discounts, so they're already after the discount beside them;
        // the one for two packets is for the line. The hidden copy on page 2 isn't read twice.
        Assert.Equal(
            [
                ("Sweet Pepper Golden Bell - 25", 1m, 1.35m, "Zero", true),
                ("Tomato Gardener's Delight - 100 Seeds", 2m, 3.60m, "Zero", true),
                ("Basil Genovese - Organic - 500", 1m, 2.25m, "Zero", true),
                ("Chilli Padron - 30 Seeds", 1m, 1.80m, "Zero", true),
                ("Carriage", null, 3.95m, "Standard", false),
            ],
            draft.Lines.Select(Line));
        Assert.Equal("40071234", draft.Reference);
        Assert.Equal(new DateOnly(2026, 10, 14), draft.Date);
        Assert.Equal("Larkspur Seed Company Ltd", draft.SupplierName);
        Assert.Equal(new InvoiceTotals(10.00m, 0.79m, 13.74m), draft.Totals);
        Assert.Equal("Total", draft.VatRounding);
        Assert.Empty(draft.Warnings);
        Assert.DoesNotContain(draft.Lines, line => line.Unsure);
    }

    [Fact]
    public async Task A_sales_order_with_wrapped_descriptions_and_vat_rounded_line_by_line_adds_up()
    {
        var draft = await DraftAsync("sundries-order");

        Assert.Equal(
            [
                ("ROOTWELL Capillary matting 1m x 10m roll black heavy duty", 1m, 12.49m, "Standard", true),
                ("Seed tray insert 24 cell (100 per box)", 20m, 12.40m, "Standard", true),
                ("Horticultural grit 25kg bag washed **", 1m, 7.49m, "Standard", true),
                ("Delivery charge", null, 9.99m, "Standard", false),
            ],
            draft.Lines.Select(Line));
        Assert.Equal("OGS#2045", draft.Reference);
        Assert.Equal(new DateOnly(2026, 10, 12), draft.Date);
        Assert.Equal("Oakridge Growing Supplies", draft.SupplierName);

        // 20% of the total would be £8.47, but the supplier rounds each line: £2.50, £2.48, £1.50 and £2.00.
        Assert.Equal("PerLine", draft.VatRounding);
        Assert.Equal([2.50m, 2.48m, 1.50m, 2.00m], draft.Lines.Select(line => line.Vat));
        Assert.Equal(0.62m, draft.Lines[1].UnitPrice);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public async Task A_tax_invoice_takes_each_lines_printed_vat_and_its_charges_table()
    {
        var draft = await DraftAsync("tax-invoice");

        Assert.Equal(
            [
                ("ROOTWELL Capillary matti", 1m, 12.49m, "Standard", true),
                ("Seed tray insert 24 cell", 20m, 12.40m, "Standard", true),
                ("Horticultural grit 25kg 1", 1m, 7.49m, "Standard", true),
                ("Shipping Cost (Parcel Delivery)", null, 9.99m, "Standard", false),
            ],
            draft.Lines.Select(Line));
        Assert.Equal([2.50m, 2.48m, 1.50m, 2.00m], draft.Lines.Select(line => line.Vat));
        Assert.Equal("OGS#2045", draft.Reference);

        // The due date is printed first, but the invoice date is the one wanted.
        Assert.Equal(new DateOnly(2026, 10, 13), draft.Date);
        Assert.Equal("Oakridge Growing Supplies", draft.SupplierName);
        Assert.Equal(new InvoiceTotals(32.38m, 8.48m, 50.85m), draft.Totals);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public async Task Price_discount_and_net_columns_take_the_net_and_read_each_vat_code()
    {
        var draft = await DraftAsync("discount-columns");

        // The reported case: the net is read, not the discount beside the price, and the codes stay out of the way.
        Assert.Equal(
            [
                ("Lavandula 'Hidcote' 9cm", 12m, 34.56m, "Standard", true),
                ("Rosmarinus 'Miss Jessopp' 2L", 6m, 27.00m, "Zero", true),
                ("Acer palmatum 'Bloodgood' 10L", 3m, 25.47m, "Standard", true),
            ],
            draft.Lines.Select(Line));
        Assert.Equal([3.20m, 4.50m, 9.99m], draft.Lines.Select(line => line.UnitPrice));
        Assert.Equal("FH-208811", draft.Reference);
        Assert.Equal(new DateOnly(2026, 10, 1), draft.Date);
        Assert.Equal("Fernhollow Wholesale Plants Ltd", draft.SupplierName);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public async Task A_trade_discount_is_spread_over_the_goods_to_the_penny()
    {
        var draft = await DraftAsync("trade-discount");

        Assert.Equal(
            [
                ("Lavandula angustifolia 'Hidcote' 9cm pot, grown peat free on our own nursery and hardened off outside", 24m, 45.36m, "Standard", true),
                ("Tomato 'Sungold' plug plants", 50m, 20.25m, "Zero", true),
                ("Peat-free compost 50 litre", 10m, 58.50m, "Standard", true),
                ("Carriage", 1m, 12.00m, "Standard", false),
            ],
            draft.Lines.Select(Line));
        Assert.Equal(136.11m, draft.Lines.Sum(line => line.NetCost));
        Assert.Equal("INV-30418", draft.Reference);
        Assert.Equal(new DateOnly(2026, 10, 5), draft.Date);
        Assert.Equal("Thistledown Nurseries Ltd", draft.SupplierName);
        Assert.Equal([new InvoiceWarning("DiscountSpread", 13.79m, null)], draft.Warnings);
    }

    [Fact]
    public async Task Totals_that_dont_add_up_are_reported_and_the_odd_line_is_marked()
    {
        var draft = await DraftAsync("two-pages");

        Assert.Equal(45, draft.Lines.Count);
        Assert.Equal("Geranium 'Rozanne' 1L pot, tray 45", draft.Lines[^1].Description);
        Assert.Equal([("Geranium 'Rozanne' 1L pot, tray 7", "DoesntAddUp")], draft.Lines.Where(line => line.Unsure).Select(line => (line.Description, line.UnsureReason)));
        Assert.Equal("MP-5521", draft.Reference);
        Assert.Equal(new DateOnly(2026, 10, 8), draft.Date);
        Assert.Equal(
            [new InvoiceWarning("VatDoesntMatch", 72.00m, 72.40m), new InvoiceWarning("LinesDontAddUp", 360.00m, 361.00m)],
            draft.Warnings);
    }

    [Fact]
    public async Task Without_headings_lines_ending_in_an_amount_are_picked_out()
    {
        var draft = await DraftAsync("no-table");

        Assert.Equal(["Bamboo canes 1.2m x", "Jute twine rolls"], draft.Lines.Select(line => line.Description), StringComparer.Ordinal);
        Assert.Equal([18.00m, 7.50m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal(["NoTableFound"], Codes(draft));
    }

    /// <summary>A row of words at the given left edges, each about 6 points a letter wide, as a PDF's text would give.</summary>
    private static TextRow Row(double y, params (string Text, double Left)[] words) =>
        new(1, y, [.. words.Select(word => new TextWord(word.Text, word.Left, word.Left + (word.Text.Length * 6.0), y, 10))]);

    [Fact]
    public void Without_headings_an_amount_is_read_whole_and_keeps_its_sign()
    {
        var reading = InvoiceReader.Read(
            [
                Row(700, ("10", 40), ("Terracotta", 60), ("pots", 130), ("1234.56", 400)),
                Row(680, ("2", 40), ("Broken", 60), ("pots", 110), ("-20.00", 400)),
                Row(660, ("1", 40), ("Strawberry", 60), ("runners", 130), ("15.00", 400), ("CR", 440)),
                Row(640, ("3", 40), ("Seed", 60), ("trays", 100), ("-", 392), ("£", 396), ("4.50", 400)),
            ],
            Nursery);

        Assert.Equal([1234.56m, -20.00m, -15.00m, -4.50m], reading.Lines.Select(line => line.Net));
        Assert.Equal([10m, 2m, 1m, 3m], reading.Lines.Select(line => line.Quantity));
    }

    [Fact]
    public void Vat_printed_on_a_line_is_kept_when_the_invoice_has_no_totals()
    {
        var reading = InvoiceReader.Read(
            [
                Row(700, ("Description", 40), ("Qty", 250), ("Net", 330), ("VAT", 420), ("Amount", 442)),
                Row(680, ("Lavender", 40), ("pots", 95), ("10", 250), ("9.00", 330), ("1.80", 420)),
            ],
            Nursery);

        Assert.Equal(("Lavender pots", 10m, 9.00m, 1.80m), Assert.Single(reading.Lines) is var read ? (read.Description, read.Quantity, read.Net, read.VatAmount) : default);
        var draft = InvoiceReconciler.Reconcile(reading, new VatPercentages(20, 5));

        Assert.Equal(1.80m, Assert.Single(draft.Lines).Vat);
        Assert.Null(draft.VatRounding);
    }

    [Fact]
    public void A_discount_is_shared_by_largest_remainder_and_adds_up()
    {
        var shares = InvoiceReconciler.Shares([10.00m, 10.00m, 10.00m], 1.00m);

        Assert.Equal([0.34m, 0.33m, 0.33m], shares);
        Assert.Equal(0m, InvoiceReconciler.Shares([0m, 5m], 0m).Sum());
    }

    [Theory]
    [InlineData("S", "Standard")]
    [InlineData("T1", "Standard")]
    [InlineData("20%", "Standard")]
    [InlineData("20.00", "Standard")]
    [InlineData("R", "Reduced")]
    [InlineData("T5", "Reduced")]
    [InlineData("5%", "Reduced")]
    [InlineData("Z", "Zero")]
    [InlineData("E", "Zero")]
    [InlineData("T0", "Zero")]
    [InlineData("0%", "Zero")]
    [InlineData("Exempt", "Zero")]
    [InlineData("Q", null)]
    public void Vat_codes_and_rates_read_as_bands(string code, string? band) =>
        Assert.Equal(band, InvoiceVat.BandOf(code, new VatPercentages(20, 5)));

    [Fact]
    public void Forwarded_order_summary_reads_wrapped_items_dates_discounts_and_inclusive_vat()
    {
        var reading = InvoiceReader.Read(
            [
                Row(790, ("From:", 40), ("Buyer", 80), ("buyer@example.invalid", 120)),
                Row(775, ("Date:", 40), ("5", 80), ("December", 95), ("2026", 155), ("at", 190), ("14:00", 210)),
                Row(760, ("Sent", 40), ("from", 70), ("my", 100), ("iPhone", 120)),
                Row(740, ("Sent:", 40), ("Sunday,", 80), ("25", 130), ("October", 150), ("2026", 205), ("at", 240), ("19:08:37", 260), ("GMT+0", 320)),
                Row(710, ("Meadow", 40), ("Seeds", 90), ("ORDER", 360), ("#MS1042", 405)),
                Row(680, ("Order", 40), ("summary", 80)),
                Row(650, ("Mint", 40), ("Seeds", 75), ("-", 115), ("500x", 125), ("Herb", 160), ("Seeds", 195)),
                Row(640, ("£2.00", 420)),
                Row(633, ("Vegetable", 40), ("Seeds", 105), ("×", 145), ("1", 160)),
                Row(580, ("Viola", 40), ("Pansy", 80), ("Mix", 120), ("Seeds", 150), ("-", 190), ("Free", 200), ("Delivery", 230), ("×", 285), ("2", 300), ("£12.00", 420)),
                Row(520, ("Subtotal", 40), ("£14.00", 420)),
                Row(500, ("Order", 40), ("discount", 80), ("-£2.00", 420)),
                Row(480, ("Shipping", 40), ("£1.20", 420)),
                Row(460, ("Taxes", 40), ("£1.91", 420)),
                Row(430, ("Total", 40), ("£13.20", 420), ("GBP", 465)),
            ],
            Nursery);

        Assert.Equal("Meadow Seeds", reading.SupplierName);
        Assert.Equal("MS1042", reading.Reference);
        Assert.Equal(new DateOnly(2026, 10, 25), reading.Date);
        Assert.Equal(2, reading.Lines.Count);
        Assert.Equal([1m, 2m], reading.Lines.Select(line => line.Quantity));

        var draft = InvoiceReconciler.Reconcile(reading, new VatPercentages(20, 5));
        Assert.Equal(3, draft.Lines.Count);
        Assert.Equal("Zero", draft.Lines[0].VatBand);
        Assert.Equal("Standard", draft.Lines[1].VatBand);
        Assert.Equal("Shipping", draft.Lines[2].Description);
        var totalNet = draft.Lines.Sum(line => line.NetCost);
        var totalVat = draft.Lines.Sum(line => line.Vat ?? 0m);
        Assert.Equal(13.20m, totalNet + (string.Equals(draft.VatRounding, "Total", StringComparison.Ordinal) ? 1.91m : totalVat));
    }

    [Fact]
    public void Mixed_edible_and_ornamental_seed_orders_reconcile_uk_vat_to_the_penny()
    {
        var reading = InvoiceReader.Read(
            [
                Row(760, ("Thanks", 40), ("for", 85), ("buying", 110), ("from", 155), ("Fieldgate", 190), ("Seeds", 250), ("Commercial.", 295)),
                Row(740, ("Order", 40), ("Number:", 80), ("600123", 140)),
                Row(720, ("Date", 40), ("Ordered:", 70), ("16", 125), ("November", 142), ("2026", 196)),
                Row(680, ("Item", 40), ("Price", 320), ("Quantity", 380), ("Total", 450)),
                Row(650, ("Tomato", 40), ("Sweet", 90), ("Aperitif", 135), ("£3.00", 320), ("1", 390), ("£3.00", 450)),
                Row(620, ("Helianthus", 40), ("Sun\uFB02ower", 110), ("Mix", 180), ("£10.00", 320), ("1", 390), ("£10.00", 450)),
                Row(560, ("Sub-Total:", 320), ("£13.00", 450)),
                Row(540, ("Total", 320), ("VAT:", 360), ("£2.00", 450)),
                Row(520, ("Total", 320), ("(Inc.", 360), ("VAT):", 395), ("£15.00", 450)),
            ],
            Nursery);

        Assert.Equal("Fieldgate Seeds Commercial", reading.SupplierName);
        Assert.Equal(new DateOnly(2026, 11, 16), reading.Date);

        var draft = InvoiceReconciler.Reconcile(reading, new VatPercentages(20, 5));
        Assert.Empty(draft.Warnings);
        Assert.Equal(["Zero", "Standard"], draft.Lines.Select(line => line.VatBand), StringComparer.Ordinal);
        Assert.Equal("Sunflower", InvoiceText.Clean("Sun\uFB02ower"));
    }

    [Fact]
    public void Pdf_detection_tolerates_a_leading_bom_before_the_pdf_header()
    {
        byte[] content = [0xEF, 0xBB, 0xBF, (byte)'%', (byte)'P', (byte)'D', (byte)'F', (byte)'-', (byte)'1', (byte)'.', (byte)'4'];
        Assert.Equal("application/pdf", InvoiceText.DetectContentType(content));
        Assert.Equal(3, InvoiceText.PdfHeaderOffset(content));
    }
}
