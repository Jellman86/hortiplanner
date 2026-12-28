using System.Security.Claims;
using System.Security.Cryptography;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Issues and verifies a long-lived protected cookie marking devices where somebody has signed in before,
/// carrying a stable random device ID and the IDs of the last few people who signed in on it, most recent first.
/// </summary>
internal sealed class RecognisedDevice(IDataProtectionProvider dataProtection)
{
    internal const string CookieName = "hortiplanner.device";
    private const string Purpose = "Hortiplanner.RecognisedDevice.v2";

    /// <summary>Enough for the people who share a nursery phone. Whoever used it longest ago is forgotten first.</summary>
    internal const int MostPeople = 8;

    private static readonly TimeSpan CookieLifetime = TimeSpan.FromDays(365);

    private readonly IDataProtector protector = dataProtection.CreateProtector(Purpose);

    internal sealed record DeviceCookie(Guid DeviceId, IReadOnlyList<Guid> UserIds);

    public void Mark(HttpContext context, Guid userId)
    {
        var existing = TryReadCookie(context, out var cookie) ? cookie : null;
        var people = (existing?.UserIds ?? []).Where(id => id != userId).Prepend(userId).Take(MostPeople);
        var payload = string.Join(':', people.Prepend(existing?.DeviceId ?? NewRandomDeviceId()).Select(id => id.ToString("N")));
        context.Response.Cookies.Append(
            CookieName,
            protector.Protect(payload),
            new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Strict,
                IsEssential = true,
                MaxAge = CookieLifetime,
                Path = "/",
            });
    }

    /// <summary>
    /// Someone who is signed in on a device that doesn't remember them keeps their session, so it remembers them the next
    /// time Hortiplanner opens on it. The staff login, bench PINs and API tokens don't mark a device.
    /// </summary>
    public void MarkIfSignedInBefore(HttpContext context, ClaimsPrincipal user, AppUser? person)
    {
        if (person is { IsTeamAccount: false, ArchivedAt: null }
            && user.FindFirst(AccountServices.BenchSessionClaim) is null
            && !AccountServices.IsApiToken(user)
            && !(TryReadCookie(context, out var cookie) && cookie!.UserIds.Contains(person.Id)))
        {
            Mark(context, person.Id);
        }
    }

    public static void Clear(HttpContext context) =>
        context.Response.Cookies.Delete(
            CookieName,
            new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Strict,
                IsEssential = true,
                Path = "/",
            });

    public bool TryReadCookie(HttpContext context, out DeviceCookie? cookie)
    {
        cookie = null;
        if (!context.Request.Cookies.TryGetValue(CookieName, out var raw) || string.IsNullOrEmpty(raw))
        {
            return false;
        }

        try
        {
            // The device, then the people. Cookies made before devices were shared name one person.
            var ids = protector.Unprotect(raw).Split(':')
                .Select(part => Guid.TryParseExact(part, "N", out var id) ? id : (Guid?)null)
                .ToList();
            if (ids.Count < 2 || ids.Contains(null))
            {
                return false;
            }

            cookie = new DeviceCookie(ids[0]!.Value, [.. ids.Skip(1).Select(id => id!.Value)]);
            return true;
        }
        catch (CryptographicException)
        {
            return false;
        }
    }

    public bool HasValidCookie(HttpContext context) => TryReadCookie(context, out _);

    /// <summary>The device's own ID when this person has signed in on it, or null when it's a new device to them.</summary>
    public Guid? DeviceKnownFor(HttpContext context, AppUser? person) =>
        person is { ArchivedAt: null, IsTeamAccount: false } && TryReadCookie(context, out var cookie) && cookie!.UserIds.Contains(person.Id)
            ? cookie.DeviceId
            : null;

    private async Task<bool> SomebodyHereHasSignedInAsync(HttpContext context, HortiplannerDbContext db, CancellationToken cancellationToken) =>
        TryReadCookie(context, out var cookie)
        && await db.Users.AsNoTracking()
            .AnyAsync(user => cookie!.UserIds.Contains(user.Id) && user.ArchivedAt == null && !user.IsTeamAccount, cancellationToken);

    public async Task<bool> IsRecognisedAsync(HttpContext context, HortiplannerDbContext db, CancellationToken cancellationToken)
    {
        if (context.User.Identity?.IsAuthenticated == true
            || await SomebodyHereHasSignedInAsync(context, db, cancellationToken))
        {
            return true;
        }

        var bench = await context.AuthenticateAsync(AccountServices.BenchScheme);
        return bench.Succeeded
            && await BenchEndpoints.StationIsActiveAsync(bench.Principal.FindFirstValue(BenchEndpoints.StationClaim), db, cancellationToken);
    }

    /// <summary>
    /// Private-network levels (Open and Names) still show the sign-in list on new devices; Personal and Strict
    /// show it only on recognised devices, signed-in sessions and active bench stations.
    /// </summary>
    public Task<bool> CanSeePeopleAsync(
        HttpContext context,
        HortiplannerDbContext db,
        SignInLevel level,
        CancellationToken cancellationToken) =>
        level is SignInLevel.Open or SignInLevel.Names
            ? Task.FromResult(true)
            : IsRecognisedAsync(context, db, cancellationToken);

    private static Guid NewRandomDeviceId()
    {
        Span<byte> bytes = stackalloc byte[16];
        RandomNumberGenerator.Fill(bytes);
        return new Guid(bytes);
    }
}
