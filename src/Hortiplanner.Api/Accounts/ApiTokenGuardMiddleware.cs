namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Enforces two hard boundaries for API token requests:
/// 1. API tokens may never access account credentials, staff management, API token management,
///    external sign-in settings, bench registration or record-clearing routes.
/// 2. Read-only API tokens may only issue GET, HEAD or OPTIONS requests under <c>/api/*</c>.
/// </summary>
internal sealed class ApiTokenGuardMiddleware(RequestDelegate next)
{
    private static readonly PathString[] BlockedPrefixes =
    [
        new("/api/account/settings"),
        new("/api/account/external"),
        new("/api/account/sign-out"),
        new("/api/account/picture"),
        new("/api/staff"),
        new("/api/settings/api-tokens"),
        new("/api/api-tokens"),
        new("/api/external-sign-in"),
        new("/api/settings/clear-records"),
        new("/api/bench"),
        new("/api/invites"),
        new("/api/setup"),
    ];

    public async Task InvokeAsync(HttpContext context)
    {
        if (!AccountServices.IsApiToken(context.User))
        {
            await next(context);
            return;
        }

        var path = context.Request.Path;
        if (IsBlockedPath(path))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }

        if (path.StartsWithSegments("/api", StringComparison.OrdinalIgnoreCase)
            && !AccountServices.CanWriteWithToken(context.User)
            && !IsReadOnlyMethod(context.Request.Method))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }

        await next(context);
    }

    private static bool IsBlockedPath(PathString path)
    {
        foreach (var prefix in BlockedPrefixes)
        {
            if (path.StartsWithSegments(prefix, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        return false;
    }

    private static bool IsReadOnlyMethod(string method) =>
        HttpMethods.IsGet(method) || HttpMethods.IsHead(method) || HttpMethods.IsOptions(method);
}
