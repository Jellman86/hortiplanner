using System.Net;
using System.Net.Sockets;

namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Limits repeated wrong password attempts separately for devices the person has signed in on (by device ID) and
/// devices that are new to them (by normalised caller address), each with a cap for the account across all of them,
/// separate from bench PIN lockout so wrong passwords never block passkeys, staff logins, API tokens or bench PINs.
/// </summary>
internal sealed class PasswordSignInThrottle(TimeProvider clock)
{
    internal static readonly TimeSpan Window = TimeSpan.FromMinutes(15);
    internal const int MaxFailuresPerAccountAndCaller = 5;
    internal const int MaxFailuresPerCaller = 15;
    internal const int MaxFailuresPerAccountUnrecognised = 20;
    internal const int MaxFailuresPerAccountRecognised = 20;
    private const int PruneThreshold = 512;

    private readonly Lock gate = new();
    private readonly Dictionary<(string CallerKey, string Target), Bucket> byCallerTarget = [];
    private readonly Dictionary<string, Bucket> byCaller = new(StringComparer.Ordinal);
    private readonly Dictionary<string, Bucket> byUnrecognisedTarget = new(StringComparer.Ordinal);
    private readonly Dictionary<string, Bucket> byRecognisedTarget = new(StringComparer.Ordinal);

    internal sealed record CallerScope(string Key, bool IsRecognisedDevice)
    {
        public static CallerScope ForRecognisedDevice(Guid deviceId) =>
            new($"d:{deviceId:N}", IsRecognisedDevice: true);

        public static CallerScope ForUnrecognisedAddress(string address) =>
            new($"a:{address}", IsRecognisedDevice: false);
    }

    internal static string CallerAddress(HttpContext context) =>
        NormalizeAddress(context.Connection.RemoteIpAddress);

    internal static string NormalizeAddress(IPAddress? ip)
    {
        if (ip is null)
        {
            return "local";
        }

        if (ip.IsIPv4MappedToIPv6)
        {
            ip = ip.MapToIPv4();
        }

        if (ip.AddressFamily == AddressFamily.InterNetworkV6)
        {
            var bytes = ip.GetAddressBytes();
            Array.Clear(bytes, 8, 8);
            return $"{new IPAddress(bytes)}/64";
        }

        return ip.ToString();
    }

    internal static string UserKey(Guid userId) => $"u:{userId:N}";

    internal static string NameKey(string name) => $"n:{name.Trim().ToUpperInvariant()}";

    public ThrottleStatus CheckCaller(CallerScope caller)
    {
        var now = clock.GetUtcNow();
        lock (gate)
        {
            return CheckCallerLocked(caller.Key, now);
        }
    }

    public ThrottleStatus Check(CallerScope caller, string targetKey)
    {
        var now = clock.GetUtcNow();
        lock (gate)
        {
            var callerStatus = CheckCallerLocked(caller.Key, now);
            if (callerStatus.Outcome != ThrottleOutcome.Allowed)
            {
                return callerStatus;
            }

            if (byCallerTarget.TryGetValue((caller.Key, targetKey), out var pair))
            {
                pair.Prune(now);
                if (pair.LockedUntil is { } lockedUntil && lockedUntil > now)
                {
                    return new ThrottleStatus(ThrottleOutcome.AccountLocked, RetrySeconds(lockedUntil - now));
                }
            }

            if ((caller.IsRecognisedDevice ? byRecognisedTarget : byUnrecognisedTarget).TryGetValue(targetKey, out var account))
            {
                account.Prune(now);
                if (account.LockedUntil is { } lockedUntil && lockedUntil > now)
                {
                    return new ThrottleStatus(ThrottleOutcome.AccountLocked, RetrySeconds(lockedUntil - now));
                }
            }

            return ThrottleStatus.Allow;
        }
    }

    public ThrottleStatus RecordFailure(CallerScope caller, string targetKey)
    {
        var now = clock.GetUtcNow();
        lock (gate)
        {
            MaybePrune(now);

            var pairStatus = RecordInto(byCallerTarget, (caller.Key, targetKey), MaxFailuresPerAccountAndCaller, ThrottleOutcome.AccountLocked, now);
            var accountStatus = caller.IsRecognisedDevice
                ? RecordInto(byRecognisedTarget, targetKey, MaxFailuresPerAccountRecognised, ThrottleOutcome.AccountLocked, now)
                : RecordInto(byUnrecognisedTarget, targetKey, MaxFailuresPerAccountUnrecognised, ThrottleOutcome.AccountLocked, now);
            var callerStatus = RecordInto(byCaller, caller.Key, MaxFailuresPerCaller, ThrottleOutcome.AddressBlocked, now);

            if (pairStatus.Outcome != ThrottleOutcome.Allowed)
            {
                return pairStatus;
            }

            if (accountStatus.Outcome != ThrottleOutcome.Allowed)
            {
                return accountStatus;
            }

            return callerStatus;
        }
    }

    public ThrottleStatus RecordCallerFailure(CallerScope caller)
    {
        var now = clock.GetUtcNow();
        lock (gate)
        {
            MaybePrune(now);
            return RecordInto(byCaller, caller.Key, MaxFailuresPerCaller, ThrottleOutcome.AddressBlocked, now);
        }
    }

    public void Reset(CallerScope caller, Guid userId)
    {
        lock (gate)
        {
            byCallerTarget.Remove((caller.Key, UserKey(userId)));
        }
    }

    public void ResetUser(Guid userId)
    {
        var key = UserKey(userId);
        lock (gate)
        {
            var matching = byCallerTarget.Keys.Where(entry => string.Equals(entry.Target, key, StringComparison.Ordinal)).ToList();
            foreach (var entry in matching)
            {
                byCallerTarget.Remove(entry);
            }

            byUnrecognisedTarget.Remove(key);
            byRecognisedTarget.Remove(key);
        }
    }

    internal static IResult TooManyRequests(HttpContext context, int retryAfterSeconds)
    {
        context.Response.Headers.RetryAfter = retryAfterSeconds.ToString(System.Globalization.CultureInfo.InvariantCulture);
        return TypedResults.StatusCode(StatusCodes.Status429TooManyRequests);
    }

    private ThrottleStatus CheckCallerLocked(string callerKey, DateTimeOffset now)
    {
        if (byCaller.TryGetValue(callerKey, out var bucket))
        {
            bucket.Prune(now);
            if (bucket.LockedUntil is { } lockedUntil && lockedUntil > now)
            {
                return new ThrottleStatus(ThrottleOutcome.AddressBlocked, RetrySeconds(lockedUntil - now));
            }
        }

        return ThrottleStatus.Allow;
    }

    private static ThrottleStatus RecordInto<TKey>(
        Dictionary<TKey, Bucket> map,
        TKey key,
        int limit,
        ThrottleOutcome blockedOutcome,
        DateTimeOffset now) where TKey : notnull
    {
        if (!map.TryGetValue(key, out var bucket))
        {
            bucket = new Bucket();
            map[key] = bucket;
        }

        bucket.Prune(now);
        if (bucket.LockedUntil is { } existingLock && existingLock > now)
        {
            return new ThrottleStatus(blockedOutcome, RetrySeconds(existingLock - now));
        }

        bucket.Failures.Enqueue(now);
        if (bucket.Failures.Count >= limit)
        {
            bucket.Failures.Clear();
            bucket.LockedUntil = now + Window;
            return new ThrottleStatus(blockedOutcome, RetrySeconds(Window));
        }

        return ThrottleStatus.Allow;
    }

    private void MaybePrune(DateTimeOffset now)
    {
        if (byCallerTarget.Count + byCaller.Count + byUnrecognisedTarget.Count + byRecognisedTarget.Count < PruneThreshold)
        {
            return;
        }

        PruneMap(byCallerTarget, now);
        PruneMap(byCaller, now);
        PruneMap(byUnrecognisedTarget, now);
        PruneMap(byRecognisedTarget, now);
    }

    private static void PruneMap<TKey>(Dictionary<TKey, Bucket> map, DateTimeOffset now) where TKey : notnull
    {
        var stale = new List<TKey>();
        foreach (var (key, bucket) in map)
        {
            bucket.Prune(now);
            if (bucket.IsEmpty)
            {
                stale.Add(key);
            }
        }

        foreach (var key in stale)
        {
            map.Remove(key);
        }
    }

    private static int RetrySeconds(TimeSpan remaining) =>
        Math.Max(1, (int)Math.Ceiling(remaining.TotalSeconds));

    private sealed class Bucket
    {
        public Queue<DateTimeOffset> Failures { get; } = new();

        public DateTimeOffset? LockedUntil { get; set; }

        public bool IsEmpty => Failures.Count == 0 && LockedUntil is null;

        public void Prune(DateTimeOffset now)
        {
            if (LockedUntil is { } until && until <= now)
            {
                LockedUntil = null;
            }

            while (Failures.Count > 0 && now - Failures.Peek() >= Window)
            {
                Failures.Dequeue();
            }
        }
    }

    internal enum ThrottleOutcome
    {
        Allowed,
        AccountLocked,
        AddressBlocked,
    }

    internal sealed record ThrottleStatus(ThrottleOutcome Outcome, int RetryAfterSeconds)
    {
        public static ThrottleStatus Allow { get; } = new(ThrottleOutcome.Allowed, 0);
    }
}
