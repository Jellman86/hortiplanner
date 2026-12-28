namespace Hortiplanner.Api.Reminders;

/// <summary>When a repeating job comes round again.</summary>
internal static class JobDates
{
    /// <summary>
    /// The next date after a job was done on <paramref name="doneOn"/>: its interval on, and on again until it is
    /// after today, so a job done late doesn't leave a backlog of dates already past.
    /// </summary>
    public static DateOnly NextAfter(DateOnly doneOn, int everyDays, DateOnly today)
    {
        var next = doneOn.AddDays(everyDays);

        while (next <= today)
        {
            next = next.AddDays(everyDays);
        }

        return next;
    }

    /// <summary>
    /// The next occurrence of a yearly calendar date after both <paramref name="doneOn"/> and <paramref name="today"/>.
    /// Clamps 29 February to 28 February in non-leap years without drifting in leap years.
    /// </summary>
    public static DateOnly NextYearlyAfter(DateOnly doneOn, int month, int day, DateOnly today)
    {
        static DateOnly OnYear(int year, int m, int d) => new(year, m, Math.Min(d, DateTime.DaysInMonth(year, m)));

        var year = doneOn.Year;
        var next = OnYear(year, month, day);
        while (next <= doneOn || next <= today)
        {
            year++;
            next = OnYear(year, month, day);
        }

        return next;
    }
}
