namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Enforces two hard boundaries for API token requests:
/// 1. API tokens may never access account credentials/sign-in routes (except reading <c>/api/account/me</c>),
///    staff management, nursery/API settings, external sign-in settings, AI assistant keys/spend,
///    sensor key management, map imagery keys, demo loading, bench registration, invites or setup.
/// 2. Read-only API tokens may only issue GET, HEAD or OPTIONS requests outside <c>/mcp</c>.
/// </summary>
internal sealed class ApiTokenGuardMiddleware(RequestDelegate next)
{
    private static readonly PathString AccountMePath = new("/api/account/me");

    private static readonly PathString[] BlockedPrefixes =
    [
        new("/api/account"),
        new("/api/staff"),
        new("/api/settings"),
        new("/api/api-tokens"),
        new("/api/external-sign-in"),
        new("/api/assistant"),
        new("/api/sensors"),
        new("/api/locations/map"),
        new("/api/demo"),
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
        if (IsBlockedPath(path, context.Request.Method))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }

        if (!path.StartsWithSegments("/mcp", StringComparison.OrdinalIgnoreCase)
            && !AccountServices.CanWriteWithToken(context.User)
            && !IsReadOnlyMethod(context.Request.Method))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }

        await next(context);
    }

    private static bool IsBlockedPath(PathString path, string method)
    {
        if (IsReadOnlyMethod(method) && path.Equals(AccountMePath, StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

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
