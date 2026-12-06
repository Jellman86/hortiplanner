using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using static Hortiplanner.Api.Mcp.McpProtocol;

namespace Hortiplanner.Api.Mcp;

/// <summary>
/// Built-in Streamable HTTP Model Context Protocol (MCP) endpoint at <c>/mcp</c>, authenticated by owner API tokens.
/// </summary>
internal static class McpEndpoints
{
    private const string ServerInstructions =
        "Hortiplanner nursery records and catalogue server. Use read tools to inspect suppliers, plants, purchases, "
        + "seed stock, lifecycles and locations, and write tools (with a read-and-write token) to enrich or link records.";

    public static void MapMcpEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/mcp", HandlePostAsync)
            .RequireAuthorization(AccountServices.ApiTokenPolicy)
            .ExcludeFromDescription();

        app.MapGet("/mcp", HandleGet)
            .RequireAuthorization(AccountServices.ApiTokenPolicy)
            .ExcludeFromDescription();
    }

    private static IResult HandleGet(HttpContext context)
    {
        context.Response.Headers.Allow = "POST";
        return Results.StatusCode(StatusCodes.Status405MethodNotAllowed);
    }

    private static async Task<IResult> HandlePostAsync(
        HttpContext context,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        JsonDocument? document;
        try
        {
            document = await JsonDocument.ParseAsync(context.Request.Body, cancellationToken: cancellationToken);
        }
        catch (JsonException)
        {
            return JsonRpcResult(ErrorResponse(null, ParseErrorCode, "Invalid JSON payload."), StatusCodes.Status400BadRequest);
        }

        using (document)
        {
            return await DispatchAsync(document.RootElement, user, db, store, clock, cancellationToken);
        }
    }

    private static async Task<IResult> DispatchAsync(
        JsonElement root,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        if (root.ValueKind != JsonValueKind.Object
            || !root.TryGetProperty("jsonrpc", out var version)
            || !string.Equals(version.GetString(), "2.0", StringComparison.Ordinal)
            || !root.TryGetProperty("method", out var methodElement)
            || methodElement.ValueKind != JsonValueKind.String)
        {
            return JsonRpcResult(ErrorResponse(null, InvalidRequestCode, "Invalid JSON-RPC 2.0 request."), StatusCodes.Status400BadRequest);
        }

        var hasId = root.TryGetProperty("id", out var idValue);
        JsonElement? id = hasId ? idValue.Clone() : null;
        var method = methodElement.GetString()!;
        var parameters = root.TryGetProperty("params", out var paramsValue) ? paramsValue : default;

        if (!hasId && method.StartsWith("notifications/", StringComparison.Ordinal))
        {
            return Results.StatusCode(StatusCodes.Status202Accepted);
        }

        return method switch
        {
            "initialize" => HandleInitialize(id, parameters),
            "notifications/initialized" => JsonRpcResult(SuccessResponse(id, new { })),
            "ping" => JsonRpcResult(SuccessResponse(id, new { })),
            "tools/list" => JsonRpcResult(SuccessResponse(id, new { tools = McpToolCatalog.All })),
            "tools/call" => await HandleToolCallAsync(id, parameters, user, db, store, clock, cancellationToken),
            _ => JsonRpcResult(ErrorResponse(id, MethodNotFoundCode, $"Method '{method}' is not supported.")),
        };
    }

    private static IResult HandleInitialize(JsonElement? id, JsonElement parameters)
    {
        var requested = GetOptionalString(parameters, "protocolVersion");
        var negotiated = string.Equals(requested, LegacyVersion, StringComparison.Ordinal)
            ? LegacyVersion
            : LatestVersion;

        return JsonRpcResult(SuccessResponse(id, new
        {
            protocolVersion = negotiated,
            capabilities = new
            {
                tools = new { listChanged = false },
            },
            serverInfo = new
            {
                name = "hortiplanner",
                version = "1.0.0",
            },
            instructions = ServerInstructions,
        }));
    }

    private static async Task<IResult> HandleToolCallAsync(
        JsonElement? id,
        JsonElement parameters,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var toolName = GetOptionalString(parameters, "name");
        if (string.IsNullOrWhiteSpace(toolName))
        {
            return JsonRpcResult(ErrorResponse(id, InvalidParamsCode, "Tool 'name' is required."));
        }

        var tool = McpToolCatalog.Find(toolName);
        if (tool is null)
        {
            return JsonRpcResult(ErrorResponse(id, InvalidParamsCode, $"Unknown tool '{toolName}'."));
        }

        if (tool.RequiresWrite && !AccountServices.CanWriteWithToken(user))
        {
            return JsonRpcResult(
                ErrorResponse(id, ForbiddenCode, "This API token is read-only and cannot call write tools."),
                StatusCodes.Status403Forbidden);
        }

        var args = parameters.ValueKind == JsonValueKind.Object
            && parameters.TryGetProperty("arguments", out var argsElement)
            && argsElement.ValueKind == JsonValueKind.Object
                ? argsElement
                : default;

        var result = await McpToolCatalog.ExecuteAsync(tool.Name, args, user, db, store, clock, cancellationToken);
        return JsonRpcResult(SuccessResponse(id, ToolCallPayload(result)));
    }

    private static IResult JsonRpcResult(object payload, int statusCode = StatusCodes.Status200OK) =>
        Results.Json(payload, JsonOptions, "application/json", statusCode);
}
