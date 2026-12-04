using Hortiplanner.Api.Buying;
using Xunit;

namespace Hortiplanner.Tests;

/// <summary>
/// Invoice layouts built word by word, where they sit on the page, to check the reader's harder cases without a PDF.
/// Each word is 5 points to a letter, in 9 point text.
/// </summary>
public sealed class InvoiceLayoutTests
{
    private const double Size = 9;

    /// <summary>A line of the page: each piece of text starts where it's given, its words a space apart.</summary>
    private static TextRow Row(double y, params (string Text, double Left)[] pieces)
    {
        var words = new List<TextWord>();

        foreach (var (text, left) in pieces)
        {
            var x = left;

            foreach (var word in text.Split(' '))
            {
                words.Add(new TextWord(word, x, x + (5.0 * word.Length), y, Size));
                x += (5.0 * word.Length) + 3;
            }
        }

        return new TextRow(1, y, words);
    }

    private static InvoiceDraft Draft(params TextRow[] rows) =>
        InvoiceReconciler.Reconcile(InvoiceReader.Read(rows, null), new VatPercentages(20, 5));

    private static TextRow Headings(double y, bool vat = false) => vat
        ? Row(y, ("Description", 40), ("Qty", 250), ("Price", 310), ("Total", 380), ("VAT", 450))
        : Row(y, ("Description", 40), ("Qty", 250), ("Price", 310), ("Total", 380));

    [Fact]
    public void A_net_total_in_the_description_column_ends_the_items_and_is_read_as_the_net()
    {
        var draft = Draft(
            Headings(700),
            Row(686, ("Lavender 9cm", 40), ("1", 260), ("10.00", 310), ("10.00", 380)),
            Row(660, ("Net", 40), ("10.00", 380)),
            Row(648, ("VAT", 40), ("2.00", 380)),
            Row(636, ("Total", 40), ("12.00", 380)));

        Assert.Equal(["Lavender 9cm"], draft.Lines.Select(line => line.Description), StringComparer.Ordinal);
        Assert.Equal(new InvoiceTotals(10.00m, 2.00m, 12.00m), draft.Totals);
        Assert.Empty(draft.Warnings);
    }

    [Fact]
    public void Absurd_amounts_are_refused_when_read_so_the_figures_can_always_be_worked_out()
    {
        Assert.Null(InvoiceAmounts.Money("100000000000000000000000.00"));
        Assert.Null(InvoiceAmounts.Money("10,000,000.00"));
        Assert.Null(InvoiceAmounts.Money("1,000,000,000,000,000,000,000,000,000,000.00"));
        Assert.Equal(9_999_999.99m, InvoiceAmounts.Money("9,999,999.99"));
        Assert.Null(InvoiceAmounts.Quantity("99999999999999999999999999999999"));

        var draft = Draft(
            Headings(700),
            Row(686, ("Lavender 9cm", 40), ("999999", 250), ("100000000000000000000000.00", 300)),
            Row(674, ("Thyme", 40), ("2", 260), ("3.00", 310), ("6.00", 380)),
            Row(650, ("Total", 330), ("6.00", 380)));

        // The line whose price can't be read is kept, at nought, for the person to fill in.
        Assert.Equal(["Lavender 9cm", "Thyme"], draft.Lines.Select(line => line.Description), StringComparer.Ordinal);
        Assert.Equal([0m, 6.00m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal(["NoAmount", null], draft.Lines.Select(line => line.UnsureReason), StringComparer.Ordinal);
    }

    [Fact]
    public void A_credit_comes_off_the_goods_at_its_own_vat_rate()
    {
        var draft = Draft(
            Headings(700, vat: true),
            Row(686, ("Tomato seeds", 40), ("1", 260), ("100.00", 310), ("100.00", 380), ("Z", 455)),
            Row(674, ("Terracotta pots", 40), ("1", 260), ("100.00", 310), ("100.00", 380), ("S", 455)),
            Row(662, ("Credit for broken pots", 40), ("-10.00", 380), ("S", 455)),
            Row(640, ("Sub-total", 310), ("190.00", 380)),
            Row(628, ("VAT", 310), ("18.00", 380)),
            Row(616, ("Total", 310), ("208.00", 380)));

        Assert.Equal([100.00m, 90.00m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal(["Zero", "Standard"], draft.Lines.Select(line => line.VatBand), StringComparer.Ordinal);
        Assert.Equal([new InvoiceWarning("DiscountSpread", 10.00m, null)], draft.Warnings);
    }

    [Fact]
    public void A_credit_with_printed_vat_takes_it_off_the_lines_at_that_rate()
    {
        var draft = Draft(
            Row(700, ("Description", 40), ("Qty", 250), ("Total", 330), ("VAT Amount", 400)),
            Row(686, ("Hanging baskets", 40), ("2", 260), ("40.00", 330), ("8.00", 400)),
            Row(674, ("Basket liners", 40), ("2", 260), ("10.00", 330), ("2.00", 400)),
            Row(662, ("Credit for a split basket", 40), ("-20.00", 330), ("-4.00", 400)),
            Row(640, ("Total", 300), ("36.00", 330)));

        Assert.Equal([24.00m, 6.00m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal([4.80m, 1.20m], draft.Lines.Select(line => line.Vat));
        Assert.Equal(["DiscountSpread"], draft.Warnings.Select(warning => warning.Code), StringComparer.Ordinal);
    }

    [Theory]
    [InlineData("beneath")]
    [InlineData("beside")]
    public void The_customer_under_or_beside_a_bill_to_label_is_never_the_supplier(string where)
    {
        var customer = string.Equals(where, "beside", StringComparison.Ordinal)
            ? new[] { Row(780, ("Bill To:", 40), ("Bramble Garden Centre", 120)) }
            : [Row(780, ("Bill To:", 40)), Row(768, ("Bramble Garden Centre", 65)), Row(756, ("Mill Cottages", 65))];
        var rows = customer.Concat([Row(720, ("Orchard Pots Ltd", 350)), Headings(600), Row(586, ("Pots", 40), ("1", 260), ("1.00", 310), ("1.00", 380))]).ToArray();

        Assert.Equal("Orchard Pots Ltd", InvoiceReader.Read(rows, null).SupplierName);
        Assert.Null(InvoiceReader.Read([.. customer, Headings(600), Row(586, ("Pots", 40), ("1", 260), ("1.00", 310), ("1.00", 380))], null).SupplierName);
    }

    [Fact]
    public void A_supplier_email_identifies_an_invoice_whose_letterhead_is_an_image()
    {
        var contact = Row(770, ("E-mail address: sales@brookfieldbulbs.co.uk", 40));
        var town = Row(715, ("Mereford", 390));
        var heading = Headings(680);
        var item = Row(666, ("Snowdrop bulbs", 40), ("1", 250), ("12.00", 310), ("12.00", 380));
        var reading = InvoiceReader.Read([contact, town, heading, item], null);

        Assert.Equal("brookfieldbulbs.co.uk", reading.SupplierName);
        var supplier = (Guid.NewGuid(), "Brookfield Bulbs Ltd");
        Assert.Equal(supplier, SupplierMatch.Find([supplier], reading.SupplierName, reading.Text));
        Assert.Null(SupplierMatch.Find([supplier, (Guid.NewGuid(), "Brookfield Bulbs")], reading.SupplierName, reading.Text));

        var logo = Row(745, ("BROOKFIELD BULBS", 390));
        logo = logo with { Words = [.. logo.Words.Select(word => word with { Size = 25 })] };
        Assert.Equal("BROOKFIELD BULBS", InvoiceReader.Read([contact, logo, town, heading, item], null).SupplierName);
    }

    [Theory]
    [InlineData(9)]
    [InlineData(13)]
    public void Words_above_and_below_an_unlabelled_item_belong_to_its_figures(int size)
    {
        TextRow Large(TextRow row) => row with { Words = [.. row.Words.Select(word => word with { Size = size })] };

        var draft = Draft(
            Headings(722),
            Large(Row(700, ("Primrose plugs", 40), ("2", 250), ("3.00", 310), ("6.00", 380))),
            Large(Row(677, ("Snowdrop bulbs", 40))),
            Large(Row(671, ("1", 250), ("12.00", 310), ("12.00", 380))),
            Large(Row(665, ("Pack size: twenty", 40))),
            Row(640, ("Total", 320), ("18.00", 380)));

        Assert.Equal(["Primrose plugs", "Snowdrop bulbs Pack size: twenty"], draft.Lines.Select(line => line.Description), StringComparer.Ordinal);
        Assert.Equal([6m, 12m], draft.Lines.Select(line => line.NetCost));
        Assert.Empty(draft.Warnings);
    }

    [Theory]
    [InlineData("-£2.50")]
    [InlineData("- £2.50")]
    [InlineData("- £ 2.50")]
    public void A_trade_discount_and_redeemed_points_both_come_off_the_goods(string discount)
    {
        var draft = Draft(
            Row(760, ("Loyalty points", 280), ("(£5.00)", 450)),
            Headings(720),
            Row(700, ("Snowdrop bulbs", 40), ("2", 250), ("10.00", 310), ("20.00", 380)),
            Row(680, ("Daffodil bulbs", 40), ("1", 250), ("10.00", 310), ("10.00", 380)),
            Row(652, ("Subtotal:", 280), ("£30.00", 450)),
            Row(637, ("Trade discount:", 280), (discount, 450)),
            Row(622, ("Delivery:", 280), ("£4.00", 450)),
            Row(607, ("Loyalty points:", 280), ("- £1.50", 450)),
            Row(592, ("VAT:", 280), ("£0.00", 450)),
            Row(577, ("Total:", 280), ("£30.00", 450)),
            Row(562, ("Loyalty points:", 280), ("(£5.00)", 450)));

        Assert.Equal(30m, draft.Lines.Sum(line => line.NetCost));
        Assert.Equal([17.33m, 8.67m, 4m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal([new InvoiceWarning("DiscountSpread", 4m, null)], draft.Warnings);
    }

    [Fact]
    public void A_due_date_printed_first_with_its_label_far_from_it_is_passed_over()
    {
        var reading = InvoiceReader.Read(
            [
                Row(700, ("Due Date:", 40), ("31/10/2026", 200)),
                Row(688, ("Invoice Date:", 40), ("01/10/2026", 200)),
            ],
            null);

        Assert.Equal(new DateOnly(2026, 10, 1), reading.Date);
    }

    [Fact]
    public void A_price_in_fractions_of_a_penny_is_read_and_the_line_rounded_to_the_penny()
    {
        var draft = Draft(
            Headings(700),
            Row(686, ("Lavender 9cm", 40), ("20", 260), ("0.625", 310), ("12.50", 380)),
            Row(674, ("Thyme plugs", 40), ("3", 260), ("0.3333", 310), ("1.50", 380)));

        Assert.Equal([12.50m, 1.50m], draft.Lines.Select(line => line.NetCost));
        Assert.Equal([0.625m, 0.3333m], draft.Lines.Select(line => line.UnitPrice));
        Assert.Equal([null, "DoesntAddUp"], draft.Lines.Select(line => line.UnsureReason), StringComparer.Ordinal);
    }

    [Theory]
    [InlineData("14/10/2026")]
    [InlineData("2026-10-14")]
    [InlineData("14 October 2026")]
    public void A_date_under_the_invoice_title_is_never_its_reference(string date)
    {
        var reading = InvoiceReader.Read([Row(780, ("INVOICE", 400)), Row(768, (date, 400))], null);

        Assert.Null(reading.Reference);
        Assert.Equal(new DateOnly(2026, 10, 14), reading.Date);
    }
}
