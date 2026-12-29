using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Passports;
using Hortiplanner.Api.Settings;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Work;

/// <summary>
/// Plants sold from a tray, recorded by hand: how many, and the price for each if known. It's work like any other,
/// so it waits on a phone without a signal and can be undone. It keeps the VAT it was charged at, which is none while
/// the nursery isn't registered.
/// </summary>
internal static partial class WorkEndpoints
{
    private const decimal MostPriceEach = 9_999.99m;

    /// <summary>Whether a sale was recorded from a tray, rather than by an invoice or, later, a till.</summary>
    internal static bool IsTraySale(string payload)
    {
        using var details = JsonDocument.Parse(payload);
        return details.RootElement.TryGetProperty("sale", out var sale) && sale.ValueKind == JsonValueKind.String && string.Equals(sale.GetString(), "tray", StringComparison.Ordinal);
    }

    /// <summary>
    /// Why a sale can't be undone here, if it can't. Only one recorded from a tray is; any other is reversed where it
    /// came from, an invoice's by a credit note, so the two always agree. A sale is undone and recorded again, never
    /// given a new number, so its price and takings stay with it.
    /// </summary>
    private static IResult? SaleRefusal(string payload, CorrectRequest request) =>
        !IsTraySale(payload) ? Refused("SoldByInvoice")
        : request.Quantity is not null ? TypedResults.BadRequest()
        : null;

    private static async Task<IResult> RecordSaleAsync(Guid id, SaleRequest request, HttpContext http, ClaimsPrincipal user, HortiplannerDbContext db, EventStore store, DeviceClock device, TimeProvider clock, CancellationToken cancellationToken)
    {
        var lang = AppLanguage.Resolve(http);
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await store.LockRequestAsync(request.EventId, cancellationToken);
        if (await store.MatchRequestAsync(request.EventId, UserId(user), cancellationToken) is { } repeated)
        {
            return repeated == AppendResult.AlreadyStored ? TypedResults.Ok(new WorkRecorded(request.EventId)) : Refused("IdInUse");
        }

        await PlantHealth.LockAsync(db, cancellationToken);
        await store.LockAsync([id], cancellationToken);

        if (!IsValidQuantity(request.Quantity) || request.PriceEach is < 0 or > MostPriceEach || (request.PriceEach is { } price && decimal.Round(price, 2) != price))
        {
            return TypedResults.BadRequest();
        }

        if (await PlantHealth.IsTrayHeldAsync(id, [request.BatchId], db, store, cancellationToken))
        {
            return Refused("PlantHealthHold", ServerText.Get(lang, "work.plantHealthHold"));
        }

        if (await db.Batches.AsNoTracking().AnyAsync(batch => batch.Id == request.BatchId && batch.Purpose != BatchPurpose.ForSale, cancellationToken))
        {
            return Refused("NotForSale", ServerText.Get(lang, "work.notForSaleSold"));
        }

        // Nobody knows how many are in a tray not counted yet, so it's counted before a sale is taken from it.
        if (await store.IsNotCountedAsync(id, request.BatchId, cancellationToken))
        {
            return Refused("NotCounted");
        }

        // The day's rate, with the time put on the server's clock first, as the sale itself will be.
        var vatRate = await SaleVatRateAsync(request.BatchId, Costs.CostEndpoints.OnServerClock(request.OccurredAt, device, clock), db, clock, cancellationToken);
        var work = NewEvent(request.EventId, EventType.Sold, request.OccurredAt, user, id, details: new { sale = "tray", priceEach = request.PriceEach, vatRate });
        AddLine(work, id, request.BatchId, -request.Quantity);
        var result = await StoreSimpleAsync(store, work, cancellationToken, lang);

        if (result is IStatusCodeHttpResult { StatusCode: StatusCodes.Status200OK or StatusCodes.Status201Created })
        {
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    /// <summary>None while the nursery isn't registered; once it is, the plant's own rate on the day of the sale.</summary>
    private static async Task<decimal> SaleVatRateAsync(Guid batchId, DateTimeOffset occurredAt, HortiplannerDbContext db, TimeProvider clock, CancellationToken cancellationToken)
    {
        if (!(await db.GetNurserySettingsAsync(cancellationToken)).VatRegistered)
        {
            return 0m;
        }

        var band = await db.Batches.Where(batch => batch.Id == batchId).Join(db.Plants, batch => batch.PlantId, plant => plant.Id, (batch, plant) => (VatBand?)plant.VatBand).FirstOrDefaultAsync(cancellationToken);
        var day = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(occurredAt, clock.LocalTimeZone).DateTime);
        return band is { } known ? await VatRates.PercentAsync(db, known, day, cancellationToken) : 0m;
    }

    /// <param name="PriceEach">What one sold for, VAT included, if known.</param>
    internal sealed record SaleRequest(Guid EventId, DateTimeOffset OccurredAt, Guid BatchId, int Quantity, decimal? PriceEach = null);
}
