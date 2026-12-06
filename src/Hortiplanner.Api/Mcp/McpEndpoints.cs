using System.Security.Claims;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Mvc;
using static Hortiplanner.Api.Mcp.McpProtocol;

namespace Hortiplanner.Api.Mcp;

/// <summary>
/// Built-in Streamable HTTP Model Context Protocol (MCP) endpoint at <c>/mcp</c>, authenticated by owner API tokens.
/// </summary>
internal static partial class McpEndpoints
{
    private const int MaxRequestBodyBytes = 16 * 1024 * 1024;

    [LoggerMessage(Level = LogLevel.Error, Message = "Unhandled error while handling MCP request.")]
    private static partial void LogUnhandledMcpError(ILogger logger, Exception exception);

    private const string ReadWriteInstructions =
        "Hortiplanner nursery records and catalogue server. Use read tools to inspect suppliers, plants, purchases, "
        + "seed stock, lifecycles and locations, and write tools to enrich or link records.";

    private const string ReadOnlyInstructions =
        "Hortiplanner nursery records and catalogue server. This token is read-only and can inspect suppliers, plants, "
        + "purchases, seed stock, lifecycles and locations.";

    public static void MapMcpEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/mcp", HandlePostAsync)
            .RequireAuthorization(AccountServices.ApiTokenPolicy)
            .WithMetadata(new RequestSizeLimitAttribute(MaxRequestBodyBytes))
            .ExcludeFromDescription();

        app.MapGet("/mcp", HandleMethodNotAllowed)
            .RequireAuthorization(AccountServices.ApiTokenPolicy)
            .ExcludeFromDescription();

        app.MapDelete("/mcp", HandleMethodNotAllowed)
            .RequireAuthorization(AccountServices.ApiTokenPolicy)
            .ExcludeFromDescription();
    }

    private static IResult HandleMethodNotAllowed(HttpContext context, IConfiguration configuration)
    {
        if (!IsAllowedOrigin(context.Request, configuration))
        {
            return Results.StatusCode(StatusCodes.Status403Forbidden);
        }

        context.Response.Headers.Allow = "POST";
        return Results.StatusCode(StatusCodes.Status405MethodNotAllowed);
    }

    private static async Task<IResult> HandlePostAsync(
        HttpContext context,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        IConfiguration configuration,
        ILoggerFactory loggerFactory,
        CancellationToken cancellationToken)
    {
        if (!IsAllowedOrigin(context.Request, configuration))
        {
            return Results.StatusCode(StatusCodes.Status403Forbidden);
        }

        JsonDocument? document;
        try
        {
            document = await JsonDocument.ParseAsync(context.Request.Body, cancellationToken: cancellationToken);
        }
        catch (JsonException)
        {
            return JsonRpcResult(ErrorResponse(null, ParseErrorCode, "Invalid JSON payload."), StatusCodes.Status400BadRequest);
        }
        catch (BadHttpRequestException exception) when (exception.StatusCode == StatusCodes.Status413PayloadTooLarge)
        {
            return JsonRpcResult(
                ErrorResponse(null, InvalidRequestCode, "Request body exceeds the 16 MB limit."),
                StatusCodes.Status413PayloadTooLarge);
        }

        using (document)
        {
            return await DispatchSafelyAsync(document.RootElement, user, db, store, clock, loggerFactory, cancellationToken);
        }
    }

    private static async Task<IResult> DispatchSafelyAsync(
        JsonElement root,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        EventStore store,
        TimeProvider clock,
        ILoggerFactory loggerFactory,
        CancellationToken cancellationToken)
    {
        JsonElement? requestId = null;
        if (root.ValueKind == JsonValueKind.Object
            && root.TryGetProperty("id", out var candidateId)
            && IsValidRequestId(candidateId))
        {
            requestId = candidateId.Clone();
        }

        try
        {
            return await DispatchAsync(root, user, db, store, clock, cancellationToken);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception exception)
        {
            var logger = loggerFactory.CreateLogger("Hortiplanner.Api.Mcp");
            LogUnhandledMcpError(logger, exception);
            return JsonRpcResult(
                ErrorResponse(requestId, InternalErrorCode, "Internal server error."),
                StatusCodes.Status500InternalServerError);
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
            || version.ValueKind != JsonValueKind.String
            || !string.Equals(version.GetString(), "2.0", StringComparison.Ordinal)
            || !root.TryGetProperty("method", out var methodElement)
            || methodElement.ValueKind != JsonValueKind.String)
        {
            return JsonRpcResult(ErrorResponse(null, InvalidRequestCode, "Invalid JSON-RPC 2.0 request."), StatusCodes.Status400BadRequest);
        }

        var hasId = root.TryGetProperty("id", out var idValue);
        if (hasId && !IsValidRequestId(idValue))
        {
            return JsonRpcResult(ErrorResponse(null, InvalidRequestCode, "JSON-RPC 'id' must be a string or number."), StatusCodes.Status400BadRequest);
        }

        var method = methodElement.GetString()!;
        if (!hasId)
        {
            return Results.StatusCode(StatusCodes.Status202Accepted);
        }

        JsonElement? id = idValue.Clone();
        if (method.StartsWith("notifications/", StringComparison.Ordinal))
        {
            return JsonRpcResult(ErrorResponse(id, InvalidRequestCode, "Notifications must not include an 'id'."), StatusCodes.Status400BadRequest);
        }

        var parameters = root.TryGetProperty("params", out var paramsValue) ? paramsValue : default;
        if (parameters.ValueKind != JsonValueKind.Undefined && parameters.ValueKind != JsonValueKind.Object)
        {
            return JsonRpcResult(ErrorResponse(id, InvalidParamsCode, "JSON-RPC 'params' must be an object."));
        }

        return method switch
        {
            "initialize" => HandleInitialize(id, parameters, user),
            "ping" => JsonRpcResult(SuccessResponse(id, new { })),
            "tools/list" => JsonRpcResult(SuccessResponse(id, new { tools = McpToolCatalog.ForUser(user) })),
            "tools/call" => await HandleToolCallAsync(id, parameters, user, db, store, clock, cancellationToken),
            _ => JsonRpcResult(ErrorResponse(id, MethodNotFoundCode, $"Method '{method}' is not supported.")),
        };
    }

    private static IResult HandleInitialize(JsonElement? id, JsonElement parameters, ClaimsPrincipal user)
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
            instructions = AccountServices.CanWriteWithToken(user) ? ReadWriteInstructions : ReadOnlyInstructions,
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
            return JsonRpcResult(ErrorResponse(id, ForbiddenCode, "This API token is read-only and cannot call write tools."));
        }

        JsonElement args = default;
        if (parameters.ValueKind == JsonValueKind.Object && parameters.TryGetProperty("arguments", out var argsElement))
        {
            if (argsElement.ValueKind == JsonValueKind.Object)
            {
                args = argsElement;
            }
            else if (argsElement.ValueKind != JsonValueKind.Null)
            {
                return JsonRpcResult(ErrorResponse(id, InvalidParamsCode, "Tool 'arguments' must be an object."));
            }
        }

        var result = await McpToolCatalog.ExecuteAsync(tool.Name, args, user, db, store, clock, cancellationToken);
        return JsonRpcResult(SuccessResponse(id, ToolCallPayload(result)));
    }

    private static bool IsAllowedOrigin(HttpRequest request, IConfiguration configuration)
    {
        if (!request.Headers.TryGetValue("Origin", out var origins) || origins.Count == 0)
        {
            return true;
        }

        if (origins.Count != 1)
        {
            return false;
        }

        var origin = origins[0];
        if (string.IsNullOrWhiteSpace(origin))
        {
            return false;
        }

        var expected = AccountServices.PublicOrigin(configuration);
        if (string.Equals(origin, expected, StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if (request.Host.HasValue)
        {
            var requestOrigin = $"{request.Scheme}://{request.Host}";
            return string.Equals(origin, requestOrigin, StringComparison.OrdinalIgnoreCase);
        }

        return false;
    }

    private static IResult JsonRpcResult(object payload, int statusCode = StatusCodes.Status200OK) =>
        Results.Json(payload, McpProtocol.JsonOptions, "application/json", statusCode);
}
