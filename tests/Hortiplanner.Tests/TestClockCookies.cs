using System.Text.RegularExpressions;

namespace Hortiplanner.Tests;

/// <summary>
/// Leaves it to the app, and so to the test's own clock, to say when a cookie has run out. A test whose clock stands at
/// 1 December gets a sign-in cookie dated to 31 December, and the client would throw it away once the real date passed
/// that. Cookies the app deletes, which it dates to 1970, are still deleted.
/// </summary>
internal sealed partial class TestClockCookies : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var response = await base.SendAsync(request, cancellationToken);
        if (response.Headers.TryGetValues("Set-Cookie", out var cookies))
        {
            var kept = cookies.Select(cookie => cookie.Contains(" 1970 ", StringComparison.Ordinal) ? cookie : Expiry().Replace(cookie, "")).ToArray();
            response.Headers.Remove("Set-Cookie");
            response.Headers.TryAddWithoutValidation("Set-Cookie", kept);
        }

        return response;
    }

    [GeneratedRegex(";\\s*expires=[^;]*", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant | RegexOptions.NonBacktracking)]
    private static partial Regex Expiry();
}
