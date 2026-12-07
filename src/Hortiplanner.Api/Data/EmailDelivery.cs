namespace Hortiplanner.Api.Data;

/// <summary>An audit record of an outgoing email attempt (test message, inspection checklist or scheduled digest).</summary>
internal sealed class EmailDelivery
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required string Kind { get; init; }

    public required string Recipients { get; init; }

    public required string Subject { get; init; }

    public required string Status { get; init; }

    public string? ErrorSummary { get; init; }

    public Guid? SentBy { get; init; }

    public DateTimeOffset SentAt { get; init; }
}
