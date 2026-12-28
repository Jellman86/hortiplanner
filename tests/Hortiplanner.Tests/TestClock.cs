namespace Hortiplanner.Tests;

/// <summary>A clock tests can move forward, for checking timeouts and time zones without waiting.</summary>
internal sealed class TestClock(DateTimeOffset? start = null, TimeZoneInfo? localTimeZone = null) : TimeProvider
{
    private DateTimeOffset now = start ?? DateTimeOffset.UtcNow;

    public override DateTimeOffset GetUtcNow() => now;

    public override TimeZoneInfo LocalTimeZone => localTimeZone ?? base.LocalTimeZone;

    public void Advance(TimeSpan time) => now += time;
}
