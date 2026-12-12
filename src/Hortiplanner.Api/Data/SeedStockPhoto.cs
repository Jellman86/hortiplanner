namespace Hortiplanner.Api.Data;

internal sealed class SeedStockPhoto
{
    public required Guid Id { get; init; }

    public required Guid SeedStockId { get; init; }

    public bool IsMain { get; set; }

    public required string ContentType { get; init; }

    public required byte[] Content { get; init; }

    public required Guid UploadedBy { get; init; }

    public DateTimeOffset CreatedAt { get; private set; }
}
