namespace Hortiplanner.Api.Data;

/// <summary>
/// A job that comes round again, such as watering a house, feeding or spraying. Doing it moves the next date on
/// by its interval, never into the past.
/// </summary>
internal sealed class NurseryJob : IArchivable
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required string Title { get; set; }

    public string? Notes { get; set; }

    /// <summary>How many days until it comes round again.</summary>
    public required int EveryDays { get; set; }

    /// <summary>Month (1 to 12) when this job repeats on a fixed calendar date each year.</summary>
    public int? YearlyMonth { get; set; }

    /// <summary>Day of month (1 to 31) when this job repeats on a fixed calendar date each year.</summary>
    public int? YearlyDay { get; set; }

    /// <summary>True when only the owner should see and tick off this job (such as APHA or training duties).</summary>
    public bool OwnerOnly { get; set; }

    public required DateOnly NextDue { get; set; }

    /// <summary>The due date before completions on the current schedule, or null for an older job.</summary>
    public DateOnly? ScheduledDue { get; set; }

    /// <summary>Where the job is done, if it belongs to one place.</summary>
    public Guid? LocationId { get; set; }

    public DateTimeOffset? ArchivedAt { get; set; }

    public DateTimeOffset CreatedAt { get; private set; }
}
