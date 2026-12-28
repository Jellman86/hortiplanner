using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Passports;

/// <summary>Reads the corrections kept for consignments' dates and phytosanitary certificates, oldest first.</summary>
internal static class RecordCorrections
{
    internal const int LongestReason = 500;

    internal static async Task<List<DateChange>> SentOnChangesAsync(Guid consignmentId, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        [.. (await SentOnChangesAsync([consignmentId], db, cancellationToken))[consignmentId]];

    internal static async Task<ILookup<Guid, DateChange>> SentOnChangesAsync(IReadOnlyCollection<Guid> consignmentIds, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        (await WithPerson(db.RecordCorrections.Where(change => change.ConsignmentId != null && consignmentIds.Contains(change.ConsignmentId.Value)), db).ToListAsync(cancellationToken))
        .ToLookup(row => row.Change.ConsignmentId!.Value, row => new DateChange(row.Change.PreviousDate!.Value, row.Change.NewDate!.Value, row.Change.CorrectedAt, row.Person, row.Change.Reason));

    /// <summary>Changes to the certificate of a batch, of the packet it was sown from, or of both.</summary>
    internal static async Task<List<CertificateChange>> CertificateChangesAsync(Guid? batchId, Guid? seedStockId, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        (await WithPerson(
            db.RecordCorrections.Where(change => (batchId != null && change.BatchId == batchId) || (seedStockId != null && change.SeedStockId == seedStockId)), db)
            .ToListAsync(cancellationToken))
        .ConvertAll(row => new CertificateChange(
            row.Change.PreviousNumber, row.Change.PreviousDate, row.Change.NewNumber, row.Change.NewDate, row.Change.Reason, row.Change.CorrectedAt, row.Person));

    private static IQueryable<Corrected> WithPerson(IQueryable<RecordCorrection> changes, HortiplannerDbContext db) =>
        changes.AsNoTracking()
            .OrderBy(change => change.CorrectedAt)
            .ThenBy(change => change.Id)
            .Select(change => new Corrected(change, db.Users.Where(person => person.Id == change.CorrectedBy).Select(person => person.UserName).FirstOrDefault()));

    private sealed record Corrected(RecordCorrection Change, string? Person);

    /// <summary>A consignment's date sent, before and after it was corrected.</summary>
    internal sealed record DateChange(DateOnly Before, DateOnly After, DateTimeOffset ChangedAt, string? ChangedBy, string? Reason);

    /// <summary>A phytosanitary certificate, before and after it was corrected. No new number means it was taken off.</summary>
    internal sealed record CertificateChange(
        string? PreviousNumber, DateOnly? PreviousDate, string? NewNumber, DateOnly? NewDate, string? Reason, DateTimeOffset ChangedAt, string? ChangedBy);
}
