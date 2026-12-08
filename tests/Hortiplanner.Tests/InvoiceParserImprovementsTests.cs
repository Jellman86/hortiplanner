using System.Text.Json.Nodes;
using Hortiplanner.Api.Buying;
using Hortiplanner.Api.Catalogue;
using Hortiplanner.Api.Data;
using Xunit;

namespace Hortiplanner.Tests;

/// <summary>
/// Synthetic, anonymized layout tests covering multi-row headings, 4-decimal money, inflated glyph boxes,
/// multi-page boundaries, horizontal totals, supplier fallbacks and seed line parsing.
/// </summary>
public sealed class InvoiceParserImprovementsTests
{
    private const double Size = 9;
    private const string Nursery = "Bramble End Nursery";

    private static TextRow Row(double y, params (string Text, double Left)[] pieces) => PageRow(1, y, pieces);

    private static TextRow PageRow(int page, double y, params (string Text, double Left)[] pieces)
    {
        var words = new List<TextWord>();

        foreach (var (text, left) in pieces)
        {
            var x = left;

            foreach (var word in text.Split(' ', StringSplitOptions.RemoveEmptyEntries))
            {
                words.Add(new TextWord(word, x, x + (5.0 * word.Length), y, Size));
                x += (5.0 * word.Length) + 3;
            }
        }

        return new TextRow(page, y, words);
    }

    private static InvoiceDraft Draft(params TextRow[] rows) =>
        InvoiceReconciler.Reconcile(InvoiceReader.Read(rows, Nursery), new VatPercentages(20, 5));

    [Fact]
    public void Multi_row_wrapped_headers_parse_quantity_unit_cost_and_already_applied_discount()
    {
        var draft = Draft(
            Row(760, ("Shipping Method Tracked 24", 40)),
            Row(730, ("Order Id:", 40)),
            Row(732.7, ("409876", 100)),
            Row(710, ("Date:", 40), ("2026 Nov 08", 100)),
            Row(670, ("Quantit", 260), ("Unit", 315), ("Cost (ex.", 375)),
            Row(660, ("Item", 40), ("Tax", 445), ("Line Cost", 500)),
            Row(650, ("y", 260), ("Cost", 315), ("Tax)", 375)),
            Row(620, ("Aji Pineapple 100 Chilli Seeds", 40), ("1", 265), ("7.99", 315), ("5.99", 375), ("£0.00", 445), ("5.99", 500)),
            Row(600, ("Habanero Red Chilli Seeds x 100", 40), ("1", 265), ("7.99", 315), ("5.99", 375), ("£0.00", 445), ("5.99", 500)),
            Row(560, ("SUB TOTAL", 360), ("11.98", 500)),
            Row(545, ("Discount", 360), ("4.00 GBP", 500)),
            Row(530, ("Postage", 360), ("2.69", 500)),
            Row(515, ("TAX", 360), ("0.00", 500)),
            Row(500, ("TOTAL", 360), ("14.67", 500)),
            Row(40, ("herbweb.example : Meadow Spice Ltd", 40)));

        Assert.Equal("409876", draft.Reference);
        Assert.Equal(new DateOnly(2026, 11, 8), draft.Date);
        Assert.Equal("Meadow Spice Ltd", draft.SupplierName);
        Assert.Equal(3, draft.Lines.Count);
        Assert.Equal([5.99m, 5.99m, 2.69m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal([1m, 1m, null], draft.Lines.Select(line => line.Quantity));
        Assert.Equal(["Zero", "Zero", "Zero"], draft.Lines.Select(line => line.VatBand), StringComparer.Ordinal);
        Assert.DoesNotContain(draft.Warnings, warning => string.Equals(warning.Code, InvoiceReconciler.DiscountSpread, StringComparison.Ordinal));
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public void Three_row_erp_headers_with_nett_value_and_horizontal_totals_reconcile_cleanly()
    {
        var draft = Draft(
            Row(770, ("Jane Doe", 40), ("Fieldstone Seeds Ltd", 350)),
            Row(758, ("12 High Street", 40), ("Unit 4, Nursery Way", 350)),
            Row(746, ("Market Town", 40), ("OX1 2AB", 350)),
            Row(734, ("AB1 2CD", 40)),
            Row(700, ("Date of Order: 20/05/2026", 40), ("Date of Issue: 03/12/2026", 350)),
            Row(685, ("Invoice No: SO0100999", 40)),
            Row(650, ("Discount", 250), ("Discount", 305), ("Line", 365), ("Vat", 415), ("Nett", 465)),
            Row(640, ("Item", 40), ("Description", 95), ("QTY", 210)),
            Row(630, ("Percent", 250), ("Amount", 305), ("Value", 365), ("Value", 415), ("Value", 465)),
            Row(605, ("43731", 40), ("Petunia Eagle Mix F1", 95), ("2.00", 210), ("0.00", 255), ("0.00", 310), ("6.00", 365), ("1.00", 415), ("5.00", 465)),
            Row(590, ("24218", 40), ("Tomato Gardener's Delight", 95), ("1.00", 210), ("0.00", 255), ("0.00", 310), ("3.00", 365), ("0.00", 415), ("3.00", 465)),
            Row(530, ("Sales Subtotal", 40), ("Total Discount", 140), ("Total Charges", 240), ("Net Amount", 340), ("VAT", 420), ("Total", 480)),
            Row(516, ("8.00", 50), ("0.00", 150), ("2.50", 250), ("10.50", 350), ("1.50", 420), ("12.00", 480)));

        Assert.Equal("Fieldstone Seeds Ltd", draft.SupplierName);
        Assert.Equal("SO0100999", draft.Reference);
        Assert.Equal(new DateOnly(2026, 12, 3), draft.Date);
        Assert.Equal(new InvoiceTotals(10.50m, 1.50m, 12.00m), draft.Totals);
        Assert.Equal([5.00m, 3.00m, 2.50m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal([2m, 1m, null], draft.Lines.Select(line => line.Quantity));
        Assert.Equal(["Standard", "Zero", "Standard"], draft.Lines.Select(line => line.VatBand), StringComparer.Ordinal);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public void Three_row_hire_headers_footer_company_and_zero_amount_due_parse_cleanly()
    {
        var draft = Draft(
            Row(760, ("your order instead.", 40)),
            Row(740, ("Invoice Number: BR100420", 40), ("Invoice Date: 07/10/2026", 300)),
            Row(680, ("Hire Start", 165), ("Hire End", 230), ("Rate", 290), ("Std", 345), ("Damage", 385), ("Total Charges", 485), ("VAT", 565)),
            Row(670, ("Product", 40)),
            Row(660, ("Qty", 135), ("Date", 165), ("Date", 230), ("Structure", 290), ("Charge", 345), ("Waiver", 385), ("Transport", 430), ("to Date", 485), ("Rate", 565)),
            Row(635, ("SHARP SAND JUMBO BAG", 40), ("1", 140), ("13/10/2026", 165), ("Sale", 290), ("£57.00", 345), ("£10.00", 430), ("£67.00", 485), ("20.0%", 565)),
            Row(580, ("Total Charges/(Credits)", 330), ("£67.00", 485)),
            Row(565, ("VAT", 330), ("£13.40", 485)),
            Row(550, ("Invoice Total", 330), ("£80.40", 485)),
            Row(535, ("Amount due", 330), ("£0.00", 485)),
            Row(40, ("Northgate Hire Limited is a limited company registered in England and Wales", 40)));

        Assert.Equal("Northgate Hire Limited", draft.SupplierName);
        Assert.Equal("BR100420", draft.Reference);
        Assert.Equal(new InvoiceTotals(67.00m, 13.40m, 80.40m), draft.Totals);
        var line = Assert.Single(draft.Lines);
        Assert.Equal("SHARP SAND JUMBO BAG", line.Description);
        Assert.Equal(1m, line.Quantity);
        Assert.Equal(67.00m, line.NetCost);
        Assert.Equal("Standard", line.VatBand);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public void Four_decimal_money_amounts_delivery_table_and_payments_received_guard_work_together()
    {
        var draft = Draft(
            Row(760, ("Oakwood Systems Ltd", 40)),
            Row(740, ("Invoice No: 300112", 40), ("Date: 12/10/2026", 300)),
            Row(700, ("Description", 40), ("Qty", 250), ("Unit Price", 300), ("Line Total", 370), ("VAT%", 440), ("Line VAT", 490)),
            Row(680, ("Polythene tunnel film 7.2m", 40), ("1", 255), ("68.6000", 300), ("68.6000", 370), ("20.00", 440), ("13.7200", 490)),
            Row(640, ("Delivery", 40), ("Net", 370), ("VAT %", 440), ("VAT", 490)),
            Row(625, ("Pallet courier delivery", 40), ("27.0000", 370), ("20.00", 440), ("5.4000", 490)),
            Row(580, ("Payments Received", 40), ("Comments", 200), ("Amount", 370), ("Change", 460)),
            Row(565, ("Card payment", 40), ("Paid online", 200), ("114.7200", 370), ("0.0000", 460)),
            Row(520, ("Order Net", 350), ("95.6000", 470)),
            Row(505, ("VAT", 350), ("19.1200", 470)),
            Row(490, ("Invoice Total", 350), ("114.7200", 470)));

        Assert.Equal(2, draft.Lines.Count);
        Assert.Equal([68.60m, 27.00m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal([13.72m, 5.40m], draft.Lines.Select(line => line.Vat));
        Assert.Equal(new InvoiceTotals(95.60m, 19.12m, 114.72m), draft.Totals);
        Assert.DoesNotContain(draft.Lines, line => line.Description.Contains("Card", StringComparison.OrdinalIgnoreCase));
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public void Inflated_overlapping_glyph_boxes_still_split_into_distinct_table_columns()
    {
        TextRow InflatedRow(double y, params (string Text, double Left)[] words) =>
            new(1, y, [.. words.Select(word => new TextWord(word.Text, word.Left, word.Left + (word.Text.Length * 5.0) + 18.0, y, Size))]);

        var draft = Draft(
            Row(760, ("Riverbend Seeds Ltd", 40)),
            InflatedRow(
                700,
                ("Stock", 30), ("Code", 58),
                ("Description", 105),
                ("Qty", 240),
                ("Net", 275), ("Unit", 293),
                ("%", 335), ("Disc", 345),
                ("Disc", 385), ("Unit", 408),
                ("%", 448), ("VAT", 458),
                ("Net", 495), ("Total", 513)),
            InflatedRow(
                682,
                ("88G", 30),
                ("Ammi", 105), ("visnaga", 130),
                ("1", 245),
                ("2.50", 280),
                ("0.00", 340),
                ("2.50", 390),
                ("20.0", 450),
                ("2.50", 500)),
            InflatedRow(
                668,
                ("12T", 30),
                ("Tomato", 105), ("Sungold", 142),
                ("1", 245),
                ("3.00", 280),
                ("0.00", 340),
                ("3.00", 390),
                ("0.0", 450),
                ("3.00", 500)),
            Row(620, ("Net Total", 410), ("5.50", 500)),
            Row(605, ("VAT", 410), ("0.50", 500)),
            Row(590, ("Total", 410), ("6.00", 500)));

        Assert.Equal(2, draft.Lines.Count);
        Assert.Equal(["Ammi visnaga", "Tomato Sungold"], draft.Lines.Select(line => line.Description), StringComparer.Ordinal);
        Assert.Equal([2.50m, 3.00m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal(["Standard", "Zero"], draft.Lines.Select(line => line.VatBand), StringComparer.Ordinal);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public void Multipage_headers_sku_above_item_comment_rows_and_vat_analysis_block_are_handled()
    {
        var draft = Draft(
            PageRow(1, 780, ("Cotswold Seed & Co Ltd. Mill Farm, Market Road, Market Town, AB1 2CD", 40)),
            PageRow(1, 745, ("INVOICE", 40)),
            PageRow(1, 730, ("245 Church Street", 40)),
            PageRow(1, 710, ("Your Ref", 40), ("Account", 120), ("Date", 360), ("Number", 440)),
            PageRow(1, 696, ("ORD1", 40), ("ACC9", 120), ("5 NOV 26", 360), ("401234", 440)),
            PageRow(1, 660, ("Description", 40), ("Quantity", 260), ("Price £", 330), ("Discount £", 395), ("Value £", 470), ("*", 530)),
            PageRow(1, 642, ("Order Ref - 501234", 40), ("1.00", 265)),
            PageRow(1, 628, ("CAP 09", 40)),
            PageRow(1, 618, ("Tomato Sungold", 40), ("1.00", 265), ("2.50", 335), ("0.00", 400), ("2.50", 475), ("0", 530)),
            PageRow(1, 598, ("CAP 138", 40)),
            PageRow(1, 588, ("Lobelia Crystal Palace", 40), ("2.00", 265), ("3.00", 335), ("0.00", 400), ("6.00", 475), ("1", 530)),
            PageRow(1, 40, ("Page 1 of 2", 470)),
            PageRow(2, 780, ("Cotswold Seed & Co Ltd. Mill Farm, Market Road, Market Town, AB1 2CD", 40)),
            PageRow(2, 740, ("G072", 40), ("Page:2", 260), ("5 NOV 26", 360), ("401234", 475)),
            PageRow(2, 700, ("Description", 40), ("Quantity", 260), ("Price £", 330), ("Discount £", 395), ("Value £", 470), ("*", 530)),
            PageRow(2, 680, ("CAP 210", 40)),
            PageRow(2, 670, ("Cosmos Purity", 40), ("1.00", 265), ("4.00", 335), ("0.00", 400), ("4.00", 475), ("1", 530)),
            PageRow(2, 650, ("Payment Received With Thanks", 40), ("1.00", 265)),
            PageRow(2, 600, ("<--- £ VAT Analysis --->", 40), ("Paid at time of order", 220), ("Net £", 400), ("12.50", 475)),
            PageRow(2, 586, ("VAT £", 400), ("2.00", 475)),
            PageRow(2, 572, ("Total £", 400), ("14.50", 475)));

        Assert.Equal("Cotswold Seed & Co Ltd.", draft.SupplierName);
        Assert.Equal("401234", draft.Reference);
        Assert.Equal(new DateOnly(2026, 11, 5), draft.Date);
        Assert.Equal(new InvoiceTotals(12.50m, 2.00m, 14.50m), draft.Totals);
        Assert.Equal(3, draft.Lines.Count);
        Assert.DoesNotContain(draft.Lines, line => line.NetCost > 1000m);
        Assert.DoesNotContain(draft.Lines[0].Description, "CAP 138", StringComparison.Ordinal);
        Assert.Contains("CAP 138", draft.Lines[1].Description, StringComparison.Ordinal);
        Assert.Equal(["Zero", "Standard", "Standard"], draft.Lines.Select(line => line.VatBand), StringComparer.Ordinal);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public void Remaining_to_pay_zero_does_not_overwrite_positive_invoice_total_and_su_units_parse()
    {
        var draft = Draft(
            Row(760, ("Greenway Supplies Ltd", 40)),
            Row(740, ("Invoice No: IN-90012", 40), ("Date: 13/10/2026", 300)),
            Row(700, ("SU Qty", 30), ("Description", 120), ("Unit £", 340), ("Net £", 420), ("VAT", 490)),
            Row(680, ("20.000 70lt", 30), ("Peat-free potting substrate", 120), ("5.00", 340), ("100.00", 420), ("GB01", 490)),
            Row(660, ("1.000 100lt", 30), ("Perlite coarse grade", 120), ("20.00", 340), ("20.00", 420), ("GB01", 490)),
            Row(600, ("Net Total", 330), ("120.00", 420)),
            Row(585, ("VAT", 330), ("24.00", 420)),
            Row(570, ("Invoice Total", 330), ("144.00", 420)),
            Row(555, ("Remaining To Pay", 330), ("0.00", 420)));

        Assert.Equal([20m, 1m], draft.Lines.Select(line => line.Quantity));
        Assert.Equal(new InvoiceTotals(120.00m, 24.00m, 144.00m), draft.Totals);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public void Fallback_item_reader_skips_trailing_percent_and_five_digit_leading_sku()
    {
        var reading = InvoiceReader.Read(
            [
                Row(700, ("SHARP", 40), ("SAND", 75), ("JUMBO", 105), ("BAG", 140), ("1", 180), ("£57.00", 260), ("£67.00", 340), ("20.0%", 410)),
                Row(680, ("43731", 40), ("Tomato", 80), ("Sungold", 120), ("2", 200), ("5.98", 340)),
            ],
            Nursery);

        Assert.Equal(2, reading.Lines.Count);
        Assert.Equal([1m, 2m], reading.Lines.Select(line => line.Quantity));
        Assert.Equal([67.00m, 5.98m], reading.Lines.Select(line => line.Net));
    }

    [Theory]
    [InlineData("20.000 70lt", 20)]
    [InlineData("1.000 100lt", 1)]
    [InlineData("5 kg", 5)]
    [InlineData("2 pk", 2)]
    [InlineData("3 pkt", 3)]
    [InlineData("10 l", 10)]
    [InlineData("500 g", 500)]
    public void Quantity_accepts_common_unit_tokens_from_su_columns(string text, decimal expected) =>
        Assert.Equal(expected, InvoiceAmounts.Quantity(text));

    [Theory]
    [InlineData("Tomato Gardener's Delight - 800x Seeds", 800)]
    [InlineData("310x Viola Tricolor Seeds", 310)]
    [InlineData("1100x Lettuce Iceberg Great Lakes 118 Seeds", 1100)]
    [InlineData("Aji Pineapple 100 Chilli Seeds", 100)]
    [InlineData("Habanero Red Chilli Seeds x 100", 100)]
    [InlineData("Jalapeno Early Chilli Seeds 100", 100)]
    public void Seed_line_parser_extracts_explicit_seed_counts_and_keeps_cultivar_numbers(string description, int expected)
    {
        var parsed = SeedLineParser.Parse(description);
        Assert.Equal(expected, parsed.SeedsPerPacket);
        Assert.True(SeedLineParser.IsSeedCue(description));

        if (description.Contains("Great Lakes 118", StringComparison.Ordinal))
        {
            Assert.Contains("Great Lakes 118", parsed.PlantQuery, StringComparison.Ordinal);
        }
    }

    [Fact]
    public void Seed_line_parser_guards_sundry_false_positives_stock_codes_and_vegetative_stock()
    {
        Assert.False(SeedLineParser.IsSundryCue("700 Coriander/Cilantro Seeds - Free Delivery - Finest Herb Seeds"));
        Assert.True(SeedLineParser.IsSeedCue("700 Coriander/Cilantro Seeds - Free Delivery - Finest Herb Seeds"));

        Assert.False(SeedLineParser.IsSundryCue("Cosmos Dwarf Mixed Flower Seeds For Pots & Garden - 100x Seeds"));
        Assert.True(SeedLineParser.IsSeedCue("Cosmos Dwarf Mixed Flower Seeds For Pots & Garden - 100x Seeds"));

        Assert.False(SeedLineParser.IsSundryCue("Lavandula angustifolia 'Hidcote' 9cm pot, grown peat free on our nursery"));

        Assert.False(SeedLineParser.IsSeedCue("88G Ammi visnaga"));
        Assert.Null(SeedLineParser.Parse("88G Ammi visnaga").PacketSays);

        foreach (var sundry in new[]
        {
            "Black hanging pot 25cm",
            "6-cell bedding pack (100)",
            "Thermo-form 9cm pots",
            "Woven ground cover membrane",
            "Coco coir block 5kg",
            "Peat free multipurpose compost 50L",
            "Fish blood and bone 10kg",
        })
        {
            Assert.True(SeedLineParser.IsSundryCue(sundry), sundry);
            Assert.False(SeedLineParser.IsSeedCue(sundry), sundry);
        }

        foreach (var vegetative in new[]
        {
            "Garlic Provence Wight",
            "Onion Sets Autumn Champion",
            "Shallot Sets Golden Gourmet",
            "Seed Potatoes Charlotte 2kg",
            "Daffodil Bulbs Tete-a-Tete",
        })
        {
            Assert.True(SeedLineParser.IsVegetativeStockCue(vegetative), vegetative);
            Assert.False(SeedLineParser.IsSeedCue(vegetative), vegetative);
        }

        Assert.False(SeedLineParser.IsVegetativeStockCue("Garlic Chives 250 Seeds"));
        Assert.True(SeedLineParser.IsSeedCue("Garlic Chives 250 Seeds"));

        Assert.False(SeedLineParser.IsVegetativeStockCue("Runner Bean Scarlet Emperor - 50 Seeds"));
        Assert.True(SeedLineParser.IsSeedCue("Runner Bean Scarlet Emperor - 50 Seeds"));

        Assert.False(SeedLineParser.IsVegetativeStockCue("Squash Crown Prince 20 Seeds"));
        Assert.True(SeedLineParser.IsSeedCue("Squash Crown Prince 20 Seeds"));
    }

    [Fact]
    public void Unpriced_quantity_one_item_is_kept_as_no_amount_instead_of_dropped()
    {
        var draft = Draft(
            Row(760, ("Meadowbrook Nursery Supplies Ltd", 40)),
            Row(700, ("Description", 40), ("Qty", 260), ("Net", 340), ("VAT", 420)),
            Row(680, ("Lavender Hidcote 9cm", 40), ("1", 265)),
            Row(660, ("Rosemary Miss Jessopp", 40), ("2", 265), ("6.00", 340), ("1.20", 420)));

        Assert.Equal(2, draft.Lines.Count);
        Assert.Equal("Lavender Hidcote 9cm", draft.Lines[0].Description);
        Assert.Equal(0m, draft.Lines[0].NetCost);
        Assert.True(draft.Lines[0].Unsure);
        Assert.Equal("NoAmount", draft.Lines[0].UnsureReason);
    }

    [Fact]
    public void Parses_inline_passport_seed_line_without_code_noise_or_bogus_below_lot()
    {
        var tomato = SeedLineParser.Parse(
            "GGTOM 107 TOMATO Sweet Aperitif (PPP A.Solanum lycopersicum B. GB40557 C.lot no below D. GB)");
        Assert.Equal("TOMATO Sweet Aperitif", tomato.PlantQuery);
        Assert.Equal("Tomato Sweet Aperitif", tomato.DisplayName);
        Assert.Equal("GGTOM 107", tomato.SupplierCode);
        Assert.Null(tomato.SourceReference);
        Assert.NotNull(tomato.InlinePassport);
        Assert.Equal("Solanum lycopersicum", tomato.InlinePassport!.BotanicalName);
        Assert.Equal("GB40557", tomato.InlinePassport.RegistrationNumber);
        Assert.Null(tomato.InlinePassport.TraceabilityCode);
        Assert.Equal("GB", tomato.InlinePassport.OriginCountry);

        var pepper = SeedLineParser.Parse(
            "CAP 09 Pepper California Wonder Batch: LOT99 (PP A:Capsicum annuum B:GB12345 C:LOT99 D:NL)");
        Assert.Equal("Pepper California Wonder", pepper.PlantQuery);
        Assert.Equal("Pepper California Wonder", pepper.DisplayName);
        Assert.Equal("CAP 09", pepper.SupplierCode);
        Assert.Equal("LOT99", pepper.SourceReference);
        Assert.NotNull(pepper.InlinePassport);
        Assert.Equal("Capsicum annuum", pepper.InlinePassport!.BotanicalName);
        Assert.Equal("GB12345", pepper.InlinePassport.RegistrationNumber);
        Assert.Equal("LOT99", pepper.InlinePassport.TraceabilityCode);
        Assert.Equal("NL", pepper.InlinePassport.OriginCountry);

        var stopwordOnly = SeedLineParser.Parse("Calendula Officinalis Lot no: below");
        Assert.Null(stopwordOnly.SourceReference);
    }

    [Fact]
    public void Extracts_sp_sku_prefixes_promo_notes_and_title_cases_shouty_names_cleanly()
    {
        var rudbeckia = SeedLineParser.Parse(
            "RUD 001 SP RUDBECKIA HIRTA GOLDILOCKS RHS AGM F1 100 SEEDS (FREE OF CHARGE)");
        Assert.Equal("RUD 001 SP", rudbeckia.SupplierCode);
        Assert.Equal(100, rudbeckia.SeedsPerPacket);
        Assert.Equal("100 seeds", rudbeckia.PacketSays);
        Assert.Equal("FREE OF CHARGE", rudbeckia.ExtraNotes);
        Assert.Equal("Rudbeckia Hirta Goldilocks RHS AGM F1", rudbeckia.DisplayName);

        var cosmos = SeedLineParser.Parse(
            "COS 012 COSMOS BIPINNATUS PURITY (LOWER GERM) 250 SEEDS (PP A.Cosmos bipinnatus D. NL)");
        Assert.Equal("COS 012", cosmos.SupplierCode);
        Assert.Equal("LOWER GERM", cosmos.ExtraNotes);
        Assert.Equal("Cosmos Bipinnatus Purity", cosmos.DisplayName);
        Assert.Equal("Cosmos bipinnatus", cosmos.InlinePassport?.BotanicalName);
        Assert.Equal("NL", cosmos.InlinePassport?.OriginCountry);
    }

    [Fact]
    public void Explicit_seed_count_beats_small_leading_pack_multiplier_while_keeping_large_lead_counts()
    {
        var smallPack = SeedLineParser.Parse("3x Cosmos 100 Seeds");
        Assert.Equal(100, smallPack.SeedsPerPacket);

        var delimitedPack = SeedLineParser.Parse("3x Tomato Sweet Pea - 12 Seeds");
        Assert.Equal(12, delimitedPack.SeedsPerPacket);

        var cultivarNumber = SeedLineParser.Parse("5x Lettuce Great Lakes 118 Seeds");
        Assert.Equal(5, cultivarNumber.SeedsPerPacket);
        Assert.Contains("Great Lakes 118", cultivarNumber.DisplayName, StringComparison.Ordinal);

        var largeLead = SeedLineParser.Parse("1100x Lettuce Iceberg Great Lakes 118 Seeds");
        Assert.Equal(1100, largeLead.SeedsPerPacket);
    }

    [Fact]
    public void Strips_ecommerce_tags_extracts_botanical_hints_and_keeps_qualifiers_in_notes()
    {
        var pansy = SeedLineParser.Parse("300x Ruby-Crimson Pansy Seeds - Viola Cornuta - Perennial - Flower");
        Assert.Equal(300, pansy.SeedsPerPacket);
        Assert.Equal("300 seeds", pansy.PacketSays);
        Assert.Equal("Ruby-Crimson Pansy", pansy.DisplayName);
        Assert.Equal("Viola cornuta", pansy.BotanicalHint);

        var lettuce = SeedLineParser.Parse("1100x Lettuce Iceberg Great Lakes 118 Seeds - Sweet Variety - Vegetable");
        Assert.Equal(1100, lettuce.SeedsPerPacket);
        Assert.Equal("Lettuce Iceberg Great Lakes 118", lettuce.DisplayName);

        var aji = SeedLineParser.Parse("Aji Pineapple 100 Chilli Seeds");
        Assert.Equal(100, aji.SeedsPerPacket);
        Assert.Equal("Aji Pineapple Chilli", aji.DisplayName);

        var reaper = SeedLineParser.Parse("Carolina Reaper Chocolate Chilli Seeds x 100");
        Assert.Equal(100, reaper.SeedsPerPacket);
        Assert.Equal("Carolina Reaper Chocolate Chilli", reaper.DisplayName);

        var wholesalePepper = SeedLineParser.Parse("Golden California Wonder Sweet Pepper 100 Seeds Wholesale");
        Assert.Equal(100, wholesalePepper.SeedsPerPacket);
        Assert.Equal("Golden California Wonder Sweet Pepper", wholesalePepper.DisplayName);
        Assert.Equal("Wholesale", wholesalePepper.ExtraNotes);

        var coriander = SeedLineParser.Parse("700 Coriander/Cilantro Seeds - Free Delivery - Finest Herb Seeds");
        Assert.Equal(700, coriander.SeedsPerPacket);
        Assert.Equal("Coriander/Cilantro", coriander.DisplayName);

        var marigold = SeedLineParser.Parse("Marigold Mr Majestic Doubles Packet");
        Assert.Null(marigold.SeedsPerPacket);
        Assert.Equal("Marigold Mr Majestic Doubles", marigold.DisplayName);

        var salpiglossis = SeedLineParser.Parse("Salpiglossis Casino Mixed F1 Hybrid");
        Assert.Equal("Salpiglossis Casino Mixed F1", salpiglossis.DisplayName);

        var courgette = SeedLineParser.Parse("Courgette Ronde De Nice -Organic - 15");
        Assert.Equal(15, courgette.SeedsPerPacket);
        Assert.Equal("Courgette Ronde De Nice", courgette.DisplayName);
        Assert.Equal("Organic", courgette.ExtraNotes);

        var hotPepper = SeedLineParser.Parse("Dwarf Pepper HOT - PICCANTE A MAZZETTI - 40");
        Assert.Equal(40, hotPepper.SeedsPerPacket);
        Assert.Equal("Dwarf Pepper Hot - Piccante A Mazzetti", hotPepper.DisplayName);
    }

    [Fact]
    public void Preserves_cultivars_and_extracts_lowercase_botanical_hints()
    {
        var lowercaseBinomial = SeedLineParser.Parse("300x Ruby-Crimson Pansy Seeds - Viola cornuta - Perennial - Flower");
        Assert.Equal(300, lowercaseBinomial.SeedsPerPacket);
        Assert.Equal("Ruby-Crimson Pansy", lowercaseBinomial.DisplayName);
        Assert.Equal("Viola cornuta", lowercaseBinomial.BotanicalHint);

        var crystalPalace = SeedLineParser.Parse("Lobelia - Crystal Palace - 500 Seeds");
        Assert.Equal(500, crystalPalace.SeedsPerPacket);
        Assert.Equal("Lobelia - Crystal Palace", crystalPalace.DisplayName);
        Assert.Null(crystalPalace.BotanicalHint);

        var missJekyll = SeedLineParser.Parse("Nigella - Miss Jekyll - 200 Seeds");
        Assert.Equal(200, missJekyll.SeedsPerPacket);
        Assert.Equal("Nigella - Miss Jekyll", missJekyll.DisplayName);
        Assert.Null(missJekyll.BotanicalHint);

        var velvetQueen = SeedLineParser.Parse("Sunflower - Velvet Queen - 50 Seeds");
        Assert.Equal(50, velvetQueen.SeedsPerPacket);
        Assert.Equal("Sunflower - Velvet Queen", velvetQueen.DisplayName);
        Assert.Null(velvetQueen.BotanicalHint);

        var carolinaReaper = SeedLineParser.Parse("Dwarf Pepper HOT - CAROLINA REAPER - 40");
        Assert.Equal(40, carolinaReaper.SeedsPerPacket);
        Assert.Equal("Dwarf Pepper Hot - Carolina Reaper", carolinaReaper.DisplayName);
        Assert.Null(carolinaReaper.BotanicalHint);

        var inlinePassportCultivar = SeedLineParser.Parse("Tomato - Costoluto Fiorentino (PP A.Solanum lycopersicum D.GB)");
        Assert.Equal("Tomato - Costoluto Fiorentino", inlinePassportCultivar.DisplayName);
        Assert.Equal("Solanum lycopersicum", inlinePassportCultivar.InlinePassport?.BotanicalName);
        Assert.Null(inlinePassportCultivar.BotanicalHint);
    }

    [Fact]
    public void Preserves_qualifiers_compound_chilli_counts_colours_and_flower_names()
    {
        var organicBeforeSeeds = SeedLineParser.Parse("Basil Genovese 500 Organic Seeds");
        Assert.Equal(500, organicBeforeSeeds.SeedsPerPacket);
        Assert.Equal("Basil Genovese", organicBeforeSeeds.DisplayName);
        Assert.Equal("Organic", organicBeforeSeeds.ExtraNotes);

        var parenthesisedOrganic = SeedLineParser.Parse("Basil Genovese (Organic) 500 Seeds");
        Assert.Equal(500, parenthesisedOrganic.SeedsPerPacket);
        Assert.Equal("Basil Genovese", parenthesisedOrganic.DisplayName);
        Assert.Equal("Organic", parenthesisedOrganic.ExtraNotes);

        var chilliPepper = SeedLineParser.Parse("Aji Pineapple 100 Chilli Pepper Seeds");
        Assert.Equal(100, chilliPepper.SeedsPerPacket);
        Assert.Equal("Aji Pineapple Chilli Pepper", chilliPepper.DisplayName);

        var hotChilli = SeedLineParser.Parse("Scotch Bonnet 50 Hot Chilli Seeds");
        Assert.Equal(50, hotChilli.SeedsPerPacket);
        Assert.Equal("Scotch Bonnet Hot Chilli", hotChilli.DisplayName);

        var colourSegment = SeedLineParser.Parse("Cabbage - Red - 100 Seeds");
        Assert.Equal(100, colourSegment.SeedsPerPacket);
        Assert.Equal("Cabbage - Red", colourSegment.DisplayName);

        var flowerName = SeedLineParser.Parse("Passion Flower Seeds");
        Assert.Equal("Passion Flower", flowerName.DisplayName);

        var numericSku = SeedLineParser.Parse("43731 Tomato Moneymaker 50 Seeds");
        Assert.Equal(50, numericSku.SeedsPerPacket);
    }

    [Fact]
    public void Seed_plant_suggester_extracts_structured_common_name_variety_category_and_vat_band()
    {
        var sweetPea = SeedPlantSuggester.Suggest(
            "Sweet Pea 'Mammoth Mixed' 50 Seeds",
            SeedLineParser.Parse("Sweet Pea 'Mammoth Mixed' 50 Seeds"));
        Assert.Equal("Sweet Pea", sweetPea.CommonName);
        Assert.Equal("Mammoth Mixed", sweetPea.Variety);
        Assert.Equal("Climber", sweetPea.Category);
        Assert.Equal(VatBand.Standard, sweetPea.VatBand);

        var tomato = SeedPlantSuggester.Suggest(
            "Tomato Sungold F1 20 Seeds",
            SeedLineParser.Parse("Tomato Sungold F1 20 Seeds"));
        Assert.Equal("Tomato", tomato.CommonName);
        Assert.Equal("Sungold F1", tomato.Variety);
        Assert.Equal("Vegetable", tomato.Category);
        Assert.Equal(VatBand.Zero, tomato.VatBand);

        var basil = SeedPlantSuggester.Suggest(
            "Basil Genovese 500 Organic Seeds",
            SeedLineParser.Parse("Basil Genovese 500 Organic Seeds"));
        Assert.Equal("Basil", basil.CommonName);
        Assert.Equal("Genovese", basil.Variety);
        Assert.Equal("Herb", basil.Category);
        Assert.Equal(VatBand.Zero, basil.VatBand);

        var aiOverride = SeedPlantSuggester.Suggest(
            "SWEET PEA MAMMOTH MIXED 30 SEEDS",
            SeedLineParser.Parse("SWEET PEA MAMMOTH MIXED 30 SEEDS"),
            aiCommonName: "Sweet Pea",
            aiVariety: "'Mammoth Mixed'",
            aiCategory: "annual",
            aiVatBand: VatBand.Standard);
        Assert.Equal("Sweet Pea", aiOverride.CommonName);
        Assert.Equal("Mammoth Mixed", aiOverride.Variety);
        Assert.Equal("Annual", aiOverride.Category);
        Assert.Equal(VatBand.Standard, aiOverride.VatBand);
    }

    [Fact]
    public void Ai_invoice_reader_parses_structured_plant_suggestions_from_tool_reply()
    {
        const string toolArgs = """
            {"supplierName":"Meadow Seeds Ltd","reference":"INV-445","date":"2026-11-12","printedTotal":6.50,"lines":[
              {"description":"Sweet Pea 'Mammoth Mixed' 50 Seeds","quantity":2,"lineNet":4.00,"vatCode":"S","suggestedCommonName":"Sweet Pea","suggestedVariety":"\"Mammoth Mixed\"","suggestedCategory":"Climber","suggestedVatBand":"Standard"},
              {"description":"Tomato Sungold 20 Seeds","quantity":1,"lineNet":2.50,"vatCode":"Z","suggestedCommonName":"Tomato","suggestedVariety":"'Sungold'","suggestedCategory":"Vegetable","suggestedVatBand":"Zero"}
            ]}
            """;

        var reply = new JsonObject
        {
            ["choices"] = new JsonArray(new JsonObject
            {
                ["message"] = new JsonObject
                {
                    ["tool_calls"] = new JsonArray(new JsonObject
                    {
                        ["function"] = new JsonObject { ["name"] = "read_invoice", ["arguments"] = toolArgs },
                    }),
                },
            }),
        };

        var reading = AiInvoiceReader.ParseReply(reply, string.Empty);
        Assert.NotNull(reading);
        Assert.Equal(2, reading.Lines.Count);
        Assert.Equal("Sweet Pea", reading.Lines[0].SuggestedCommonName);
        Assert.Equal("Mammoth Mixed", reading.Lines[0].SuggestedVariety);
        Assert.Equal("Climber", reading.Lines[0].SuggestedCategory);
        Assert.Equal(VatBand.Standard, reading.Lines[0].SuggestedVatBand);
        Assert.Equal("Tomato", reading.Lines[1].SuggestedCommonName);
        Assert.Equal("Sungold", reading.Lines[1].SuggestedVariety);
        Assert.Equal("Vegetable", reading.Lines[1].SuggestedCategory);
        Assert.Equal(VatBand.Zero, reading.Lines[1].SuggestedVatBand);
    }

    [Fact]
    public void Plant_matcher_uses_structured_common_name_and_variety_without_picking_wrong_cultivar()
    {
        var sungold = new PlantMatcher.MatchedPlant(Guid.CreateVersion7(), "Tomato", "Sungold", "Solanum lycopersicum");
        var moneymaker = new PlantMatcher.MatchedPlant(Guid.CreateVersion7(), "Tomato", "Moneymaker", "Solanum lycopersicum");
        var sweetPeaMammoth = new PlantMatcher.MatchedPlant(Guid.CreateVersion7(), "Sweet Pea", "Mammoth Mixed", "Lathyrus odoratus");
        var matcher = new PlantMatcher([sungold, moneymaker, sweetPeaMammoth]);

        var pluralMatch = matcher.Match("Tomatoes Sungold", null, "Tomato", "Sungold");
        Assert.Equal(sungold.Id, pluralMatch.SuggestedPlantId);

        var differentVariety = matcher.Match("Tomato Alicante", "Solanum lycopersicum", "Tomato", "Alicante");
        Assert.Null(differentVariety.SuggestedPlantId);
        Assert.Contains(differentVariety.Candidates, candidate => candidate.Id == sungold.Id);

        var sweetPeaMatch = matcher.Match("Lathyrus Sweet Pea Mammoth Mixed", null, "Sweet Pea", "Mammoth Mixed");
        Assert.Equal(sweetPeaMammoth.Id, sweetPeaMatch.SuggestedPlantId);

        Assert.Null(SeedPlantSuggester.ParseVatBand("EXEMPT"));
    }

    [Fact]
    public void Plant_matcher_does_not_auto_link_subset_common_names_to_a_different_species()
    {
        var sweetPea = new PlantMatcher.MatchedPlant(Guid.CreateVersion7(), "Sweet Pea", null, "Lathyrus odoratus");
        var appleMint = new PlantMatcher.MatchedPlant(Guid.CreateVersion7(), "Apple Mint", null, "Mentha suaveolens");
        var mint = new PlantMatcher.MatchedPlant(Guid.CreateVersion7(), "Mint", null, "Mentha spicata");

        var peasOnlySweetPea = new PlantMatcher([sweetPea]).Match("Peas", null, "Pea", null);
        Assert.Null(peasOnlySweetPea.SuggestedPlantId);

        var mintOnlyAppleMint = new PlantMatcher([appleMint]).Match("Mint", null, "Mint", null);
        Assert.Null(mintOnlyAppleMint.SuggestedPlantId);

        var mintExactWins = new PlantMatcher([mint, appleMint]).Match("Mint", null, "Mint", null);
        Assert.Equal(mint.Id, mintExactWins.SuggestedPlantId);
    }
}
