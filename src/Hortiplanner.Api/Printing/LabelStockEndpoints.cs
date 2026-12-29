using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Labels;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Printing;

/// <summary>
/// Physical rolls of label stock the nursery keeps for its printers, such as stick-in soil tags and
/// waterproof pot stickers, with their sensor settings, safe soil-tip margins and resin ribbon notes.
/// </summary>
internal static class LabelStockEndpoints
{
    private const int LongestName = 120;
    private const int LongestNote = 500;
    private const int LongestRibbonNote = 200;

    public static void MapLabelStockEndpoints(this IEndpointRouteBuilder app)
    {
        var stocks = app.MapGroup("/api/label-stocks");
        stocks.MapGet("/", ListAsync);
        stocks.MapPost("/", AddAsync).Produces<LabelStockAdded>(StatusCodes.Status201Created).RequireAuthorization(AccountServices.OwnerPolicy);
        stocks.MapPut("/{id:guid}", ChangeAsync).RequireAuthorization(AccountServices.OwnerPolicy);
        stocks.MapDelete("/{id:guid}", RemoveAsync).RequireAuthorization(AccountServices.OwnerPolicy);
    }

    internal static LabelStockDetails ToDetails(LabelStock stock) => new(
        stock.Id,
        stock.Name,
        stock.Form,
        stock.WidthMm,
        stock.HeightMm,
        stock.MediaType,
        stock.GapMm,
        stock.PrintMethod,
        stock.CoreMm,
        stock.RibbonNote,
        stock.UnprintableLeftMm,
        stock.UnprintableRightMm,
        stock.UnprintableTopMm,
        stock.UnprintableBottomMm,
        stock.Darkness,
        stock.SpeedIps,
        stock.Notes);

    private static async Task<List<LabelStockDetails>> ListAsync(HortiplannerDbContext db, CancellationToken cancellationToken) =>
        (await db.LabelStocks.AsNoTracking().OrderBy(stock => stock.Name).ToListAsync(cancellationToken))
            .ConvertAll(ToDetails);

    private static bool IsSensible(LabelStockRequest request) =>
        !string.IsNullOrWhiteSpace(request.Name) && request.Name.Trim().Length <= LongestName
        && Enum.IsDefined(request.Form)
        && Enum.IsDefined(request.MediaType)
        && Enum.IsDefined(request.PrintMethod)
        && request.WidthMm is >= LabelStyle.Smallest and <= LabelStyle.Largest
        && request.HeightMm is >= LabelStyle.Smallest and <= LabelStyle.Largest
        && request.GapMm is >= 0m and <= 25m
        && (request.CoreMm is null or (>= 10 and <= 100))
        && (request.RibbonNote is null || request.RibbonNote.Trim().Length <= LongestRibbonNote)
        && (request.Notes is null || request.Notes.Trim().Length <= LongestNote)
        && IsMarginSensible(request)
        && (request.Darkness is null or (>= 0 and <= 30))
        && (request.SpeedIps is null or (>= 1 and <= 12));

    private static bool IsMarginSensible(LabelStockRequest request) =>
        request.UnprintableLeftMm is >= 0 and <= 150
        && request.UnprintableRightMm is >= 0 and <= 150
        && request.UnprintableTopMm is >= 0 and <= 150
        && request.UnprintableBottomMm is >= 0 and <= 150
        && request.WidthMm - request.UnprintableLeftMm - request.UnprintableRightMm >= LabelStyle.SmallestPrintable
        && request.HeightMm - request.UnprintableTopMm - request.UnprintableBottomMm >= LabelStyle.SmallestPrintable;

    private static void Apply(LabelStockRequest request, LabelStock stock)
    {
        stock.Name = request.Name.Trim();
        stock.Form = request.Form;
        stock.WidthMm = request.WidthMm;
        stock.HeightMm = request.HeightMm;
        stock.MediaType = request.MediaType;
        stock.GapMm = request.GapMm;
        stock.PrintMethod = request.PrintMethod;
        stock.CoreMm = request.CoreMm;
        stock.RibbonNote = string.IsNullOrWhiteSpace(request.RibbonNote) ? null : request.RibbonNote.Trim();
        stock.UnprintableLeftMm = request.UnprintableLeftMm;
        stock.UnprintableRightMm = request.UnprintableRightMm;
        stock.UnprintableTopMm = request.UnprintableTopMm;
        stock.UnprintableBottomMm = request.UnprintableBottomMm;
        stock.Darkness = request.Darkness;
        stock.SpeedIps = request.SpeedIps;
        stock.Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();
    }

    private static async Task<IResult> AddAsync(LabelStockRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (!IsSensible(request))
        {
            return TypedResults.BadRequest();
        }

        var stock = new LabelStock { Name = string.Empty };
        Apply(request, stock);
        db.LabelStocks.Add(stock);
        return await SaveAsync(db, TypedResults.Created("/api/label-stocks", new LabelStockAdded(stock.Id)), cancellationToken);
    }

    private static async Task<IResult> ChangeAsync(Guid id, LabelStockRequest request, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.LabelStocks.FindAsync([id], cancellationToken) is not { } stock)
        {
            return TypedResults.NotFound();
        }

        if (!IsSensible(request))
        {
            return TypedResults.BadRequest();
        }

        Apply(request, stock);
        return await SaveAsync(db, TypedResults.NoContent(), cancellationToken);
    }

    private static async Task<IResult> RemoveAsync(Guid id, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (await db.LabelStocks.FindAsync([id], cancellationToken) is not { } stock)
        {
            return TypedResults.NotFound();
        }

        db.LabelStocks.Remove(stock);
        await db.SaveChangesAsync(cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<IResult> SaveAsync(HortiplannerDbContext db, IResult success, CancellationToken cancellationToken)
    {
        try
        {
            await db.SaveChangesAsync(cancellationToken);
            return success;
        }
        catch (DbUpdateException)
        {
            return TypedResults.Conflict();
        }
    }

    internal sealed record LabelStockDetails(
        Guid Id,
        string Name,
        LabelStockForm Form,
        int WidthMm,
        int HeightMm,
        PrinterMediaType MediaType,
        decimal GapMm,
        PrinterPrintMethod PrintMethod,
        int? CoreMm,
        string? RibbonNote,
        int UnprintableLeftMm,
        int UnprintableRightMm,
        int UnprintableTopMm,
        int UnprintableBottomMm,
        int? Darkness,
        int? SpeedIps,
        string? Notes);

    internal sealed record LabelStockRequest(
        string Name,
        LabelStockForm Form,
        int WidthMm,
        int HeightMm,
        PrinterMediaType MediaType = PrinterMediaType.Gap,
        decimal GapMm = 2m,
        PrinterPrintMethod PrintMethod = PrinterPrintMethod.ThermalTransfer,
        int? CoreMm = null,
        string? RibbonNote = null,
        int UnprintableLeftMm = 0,
        int UnprintableRightMm = 0,
        int UnprintableTopMm = 0,
        int UnprintableBottomMm = 0,
        int? Darkness = null,
        int? SpeedIps = null,
        string? Notes = null);

    internal sealed record LabelStockAdded(Guid Id);
}
