using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Settings;

/// <summary>
/// Lets the owner empty the nursery's records and start afresh after trying Hortiplanner out. Only while Demo:Enabled is set,
/// because real plant passport records must be kept for three years. Sign-ins, staff, bench devices, nursery details,
/// label styles, the plant lookup cache and what Ask Hortiplanner has cost (real money, matching the
/// key's own total) are kept.
/// </summary>
internal static class ClearRecordsEndpoints
{
    /// <summary>What the owner types to show they mean it.</summary>
    public const string Confirmation = "clear everything";

    /// <summary>Every table of nursery records. Listed together so PostgreSQL refuses if a table that refers to them is left out.</summary>
    private static readonly string[] RecordTables =
    [
        "input_uses", "consumables",
        "invoice_lines", "invoices", "customers",
        "till_takings", "purchase_receipts", "purchase_lines", "purchases", "received_passports", "issued_passports", "record_corrections", "package_lines", "consignment_packages", "consignments",
        "seed_put_aways", "seed_stock_photos", "seed_stock_adjustments", "seed_stock_costs", "seed_stock",
        "legacy_count", "count_adjustments", "event_lines", "events", "batch_photos", "batch_costs", "containers", "batches", "mother_plants",
        "plant_notes", "plant_photos", "plant_prices", "plants", "catalogue_entry_photos", "catalogue_changes",
        "jobs_done", "jobs", "sensor_readings", "sensors", "pot_size_costs", "pot_sizes", "supplier_logos", "suppliers", "location_changes", "locations",

        // Ask Hortiplanner conversations quote the records, so they go with them. What questions cost stays.
        "assistant_messages", "assistant_conversations",
    ];

    private static readonly string[] Numbering = ["batch_numbers", "container_numbers", "place_numbers"];

    /// <summary>
    /// The append-only records refuse to be removed, so their guards are lifted for the one statement that empties them.
    /// The whole script runs in a transaction, so a failure leaves every guard and record as it was.
    /// </summary>
    private static readonly string ClearScript = string.Join(
        ";\n",
        [
            .. RecordTables.Select(table => "ALTER TABLE " + table + " DISABLE TRIGGER USER"),
            "TRUNCATE " + string.Join(", ", RecordTables),
            .. RecordTables.Select(table => "ALTER TABLE " + table + " ENABLE TRIGGER USER"),
            .. Numbering.Select(sequence => "ALTER SEQUENCE " + sequence + " RESTART"),
        ]);

    private static readonly string[] ExamplePeople = ["Example Worker", "Sample Helper"];

    public static void MapClearRecordsEndpoints(this IEndpointRouteBuilder app) =>
        app.MapPost("/api/settings/clear-records", ClearAsync).RequireAuthorization(AccountServices.OwnerPolicy);

    private static async Task<IResult> ClearAsync(ClearRecordsRequest request, IConfiguration configuration, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!configuration.GetValue<bool>("Demo:Enabled"))
        {
            return TypedResults.NotFound();
        }

        if (!string.Equals(request.Confirmation?.Trim(), Confirmation, StringComparison.OrdinalIgnoreCase))
        {
            return TypedResults.BadRequest();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.Database.ExecuteSqlRawAsync(ClearScript, cancellationToken);

        // The made-up people from the example data have no way in, so they go too.
        await db.Users.Where(user => ExamplePeople.Contains(user.UserName) && user.ArchivedAt != null).ExecuteDeleteAsync(cancellationToken);

        // Bring the getting-started card back when starting afresh on an empty nursery.
        await db.Users.ExecuteUpdateAsync(setters => setters.SetProperty(user => user.WelcomeCardDismissedAt, (DateTimeOffset?)null), cancellationToken);

        await transaction.CommitAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    internal sealed record ClearRecordsRequest(string? Confirmation);
}
