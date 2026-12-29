using System.Globalization;
using System.Text.Json.Serialization;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>
/// Everyone who has been sent plants from some batches, whether or not a plant passport went with them. A consignment,
/// its passport and its invoice are one delivery, so nobody is counted twice when they have to be warned.
/// </summary>
internal sealed class OnwardDeliveries
{
    private readonly ILookup<Guid, SentLine> sent;
    private readonly ILookup<Guid, LoosePassport> passports;
    private readonly ILookup<Guid, InvoicedLine> invoiced;
    private readonly Dictionary<Guid, InvoicedLine> invoiceLines;
    private readonly ILookup<Guid, string> packagePassports;

    private OnwardDeliveries(
        List<SentLine> sent, List<LoosePassport> passports, List<InvoicedLine> invoiced, Dictionary<Guid, InvoicedLine> invoiceLines, ILookup<Guid, string> packagePassports)
    {
        this.sent = sent.ToLookup(line => line.BatchId);
        this.passports = passports.ToLookup(passport => passport.BatchId);
        this.invoiced = invoiced.ToLookup(line => line.BatchId);
        this.invoiceLines = invoiceLines;
        this.packagePassports = packagePassports;
    }

    /// <param name="today">A consignment dated later than this has only gone if a passport has been made for it.</param>
    public static async Task<OnwardDeliveries> LoadAsync(Guid[] batchIds, DateOnly today, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        var standing = await db.IssuedPassports.AsNoTracking()
            .Where(passport => passport.VoidedAt == null && batchIds.Contains(passport.BatchId))
            .Select(passport => new { passport.BatchId, passport.PackageId, passport.IssuedOn, passport.IssuedTo, passport.Quantity, passport.PartC })
            .ToListAsync(cancellationToken);
        var byPackage = standing.Where(passport => passport.PackageId != null).ToLookup(passport => passport.PackageId!.Value, passport => passport.PartC);
        var consignedLines = await db.Set<PackageLine>().AsNoTracking()
            .Where(line => batchIds.Contains(line.BatchId))
            .Join(db.Set<ConsignmentPackage>(), line => line.PackageId, package => package.Id, (line, package) => new { line, package.ConsignmentId })
            .Join(db.Consignments.Where(consignment => consignment.NotSentAt == null), row => row.ConsignmentId, consignment => consignment.Id, (row, consignment) =>
                new SentLine(row.line.BatchId, row.line.PackageId, consignment.Number, consignment.SentOn, consignment.SentTo, row.line.Quantity, row.line.InvoiceLineId))
            .ToListAsync(cancellationToken);
        var gone = consignedLines.Where(line => line.SentOn <= today || byPackage.Contains(line.PackageId)).ToList();

        var billed = await db.InvoiceLines.AsNoTracking()
            .Where(line => line.BatchId != null && batchIds.Contains(line.BatchId.Value))
            .Join(db.Invoices.Where(invoice => invoice.Kind == InvoiceKind.Invoice), line => line.InvoiceId, invoice => invoice.Id, (line, invoice) =>
                new InvoicedLine(line.Id, line.BatchId!.Value, invoice.Number, invoice.IssuedOn, invoice.CustomerName, line.Quantity, db.Invoices.Any(credit => credit.CreditsInvoiceId == invoice.Id)))
            .ToListAsync(cancellationToken);
        var consigned = gone.Where(line => line.InvoiceLineId != null).ToLookup(line => line.InvoiceLineId!.Value, line => line.Quantity);
        var notConsigned = billed
            .Select(line => line with { Quantity = line.Quantity - consigned[line.Id].Sum() })
            .Where(line => line.Quantity > 0)
            .ToList();

        return new OnwardDeliveries(
            gone,
            [.. standing.Where(passport => passport.PackageId == null).Select(passport => new LoosePassport(passport.BatchId, passport.IssuedOn, passport.IssuedTo, passport.Quantity, passport.PartC))],
            notConsigned,
            billed.ToDictionary(line => line.Id),
            byPackage);
    }

    /// <summary>The deliveries with plants from any of these batches, newest first.</summary>
    public List<OnwardRecipient> For(IReadOnlyCollection<Guid> batchIds) =>
        [.. batchIds.SelectMany(id => sent[id]).GroupBy(line => line.Consignment).Select(Consigned)
            .Concat(batchIds.SelectMany(id => passports[id]).Select(passport => new OnwardRecipient(
                passport.IssuedOn, passport.IssuedTo, passport.Quantity, ServerText.Say("holdDetails.passport", ("batch", passport.PartC)), PassportCodes: [passport.PartC])))
            .Concat(batchIds.SelectMany(id => invoiced[id]).GroupBy(line => line.Number).Select(lines => new OnwardRecipient(
                lines.First().IssuedOn, lines.First().CustomerName, lines.Sum(line => line.Quantity), InvoiceReference(lines.First()), lines.First().Credited, InvoiceNumbers: [lines.Key])))
            .OrderByDescending(row => row.Date)
            .ThenBy(row => row.Recipient, StringComparer.OrdinalIgnoreCase)];

    private OnwardRecipient Consigned(IGrouping<int, SentLine> lines)
    {
        var first = lines.First();
        var codes = lines.SelectMany(line => packagePassports[line.PackageId]).Distinct(StringComparer.Ordinal).Order(StringComparer.Ordinal).ToList();
        var without = lines.Any(line => !packagePassports.Contains(line.PackageId));
        var invoices = lines
            .Select(line => line.InvoiceLineId is { } id ? invoiceLines.GetValueOrDefault(id) : null)
            .OfType<InvoicedLine>()
            .DistinctBy(line => line.Number)
            .OrderBy(line => line.Number)
            .ToList();
        string[] reference =
        [
            ServerText.Say("holdDetails.consignment", ("number", lines.Key)),
            .. codes.Select(code => ServerText.Say("holdDetails.passport", ("batch", code))),
            .. without ? [ServerText.Say(codes.Count == 0 ? "holdDetails.noPassport" : "holdDetails.somePassport")] : Array.Empty<string>(),
            .. invoices.Select(InvoiceReference),
        ];
        var billedTo = invoices.Select(line => line.CustomerName).Where(name => !string.Equals(name, first.SentTo, StringComparison.OrdinalIgnoreCase)).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
        return new OnwardRecipient(
            first.SentOn, first.SentTo, lines.Sum(line => line.Quantity), string.Join(" · ", reference),
            ConsignmentNumber: lines.Key,
            WithoutPassport: without,
            BilledTo: billedTo.Count == 0 ? null : string.Join(", ", billedTo),
            PassportCodes: codes,
            InvoiceNumbers: invoices.ConvertAll(line => line.Number));
    }

    private static string InvoiceReference(InvoicedLine line) =>
        ServerText.Say(line.Credited ? "holdDetails.invoiceCredited" : "holdDetails.invoice", ("number", line.Number.ToString("D4", CultureInfo.InvariantCulture)));

    private sealed record SentLine(Guid BatchId, Guid PackageId, int Consignment, DateOnly SentOn, string SentTo, int Quantity, Guid? InvoiceLineId);

    private sealed record LoosePassport(Guid BatchId, DateOnly IssuedOn, string IssuedTo, int Quantity, string PartC);

    private sealed record InvoicedLine(Guid Id, Guid BatchId, int Number, DateOnly IssuedOn, string CustomerName, int Quantity, bool Credited);

    /// <summary>One delivery of plants to somebody.</summary>
    /// <param name="Date">The day it was sent, or the day of the passport or invoice when there is no consignment.</param>
    /// <param name="Reference">The consignment, passports and invoices it was recorded on, in words.</param>
    /// <param name="Credited">The invoice was credited, and nothing else shows that the plants went.</param>
    /// <param name="WithoutPassport">Some or all of the plants in the consignment went without a plant passport.</param>
    /// <param name="BilledTo">Who the invoice was made out to, when that isn't who the plants were sent to.</param>
    internal sealed record OnwardRecipient(
        DateOnly Date,
        string Recipient,
        int Quantity,
        string Reference,
        bool Credited = false,
        int? ConsignmentNumber = null,
        bool WithoutPassport = false,
        string? BilledTo = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<string>? PassportCodes = null,
        [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<int>? InvoiceNumbers = null);
}
