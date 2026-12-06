using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Hortiplanner.Api.Mcp;

/// <summary>JSON-RPC 2.0 and MCP protocol shapes and argument parsing helpers.</summary>
internal static class McpProtocol
{
    public const string LatestVersion = "2025-03-26";
    public const string LegacyVersion = "2024-11-05";

    public const int ParseErrorCode = -32700;
    public const int InvalidRequestCode = -32600;
    public const int MethodNotFoundCode = -32601;
    public const int InvalidParamsCode = -32602;
    public const int InternalErrorCode = -32603;
    public const int ForbiddenCode = -32003;

    public const int DefaultListLimit = 200;
    public const int MaxListLimit = 500;

    public static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        Converters = { new JsonStringEnumConverter() },
    };

    public sealed record McpToolAnnotations(bool ReadOnlyHint, bool IdempotentHint);

    public sealed record McpToolDefinition(
        string Name,
        string Description,
        object InputSchema,
        McpToolAnnotations Annotations,
        [property: JsonIgnore] bool RequiresWrite);

    public sealed record McpToolResult(string Text, bool IsError)
    {
        public static McpToolResult Ok(object payload) =>
            new(JsonSerializer.Serialize(payload, JsonOptions), false);

        public static McpToolResult Error(string message) =>
            new(JsonSerializer.Serialize(new { error = message }, JsonOptions), true);
    }

    public static object SuccessResponse(JsonElement? id, object result) => new
    {
        jsonrpc = "2.0",
        id = NormalizeId(id),
        result,
    };

    public static object ErrorResponse(JsonElement? id, int code, string message) => new
    {
        jsonrpc = "2.0",
        id = NormalizeId(id),
        error = new { code, message },
    };

    public static object ToolCallPayload(McpToolResult result) => new
    {
        content = new[] { new { type = "text", text = result.Text } },
        isError = result.IsError,
    };

    private static JsonElement? NormalizeId(JsonElement? id) =>
        id is null || id.Value.ValueKind == JsonValueKind.Null ? null : id.Value;

    public static bool IsValidRequestId(JsonElement id) =>
        id.ValueKind is JsonValueKind.String or JsonValueKind.Number;

    public static bool HasProperty(JsonElement args, string name) =>
        args.ValueKind == JsonValueKind.Object && args.TryGetProperty(name, out _);

    public static bool TryGetListLimit(JsonElement args, out int limit, out string? error)
    {
        limit = DefaultListLimit;
        error = null;
        if (!TryGetOptionalInt(args, "limit", out var parsed, out error))
        {
            return false;
        }

        if (parsed is null)
        {
            return true;
        }

        if (parsed.Value < 1 || parsed.Value > MaxListLimit)
        {
            error = $"'limit' must be between 1 and {MaxListLimit}.";
            return false;
        }

        limit = parsed.Value;
        return true;
    }

    public static bool TryGetRequiredText(JsonElement args, string name, int maxLength, out string value, out string? error)
    {
        value = string.Empty;
        error = null;
        if (args.ValueKind != JsonValueKind.Object
            || !args.TryGetProperty(name, out var element)
            || element.ValueKind != JsonValueKind.String)
        {
            error = $"'{name}' must be a non-empty string.";
            return false;
        }

        var trimmed = element.GetString()?.Trim();
        if (string.IsNullOrEmpty(trimmed))
        {
            error = $"'{name}' cannot be empty.";
            return false;
        }

        if (trimmed.Length > maxLength)
        {
            error = $"'{name}' must be at most {maxLength} characters.";
            return false;
        }

        value = trimmed;
        return true;
    }

    public static string? GetOptionalString(JsonElement args, string name)
    {
        if (args.ValueKind != JsonValueKind.Object
            || !args.TryGetProperty(name, out var element)
            || element.ValueKind != JsonValueKind.String)
        {
            return null;
        }

        return element.GetString();
    }

    public static bool TryGetOptionalNullableString(JsonElement args, string name, out string? value)
    {
        value = null;
        if (args.ValueKind != JsonValueKind.Object || !args.TryGetProperty(name, out var element))
        {
            return true;
        }

        if (element.ValueKind == JsonValueKind.Null)
        {
            return true;
        }

        if (element.ValueKind == JsonValueKind.String)
        {
            value = element.GetString();
            return true;
        }

        return false;
    }

    public static bool TryGetRequiredGuid(JsonElement args, string name, out Guid value, out string? error)
    {
        value = Guid.Empty;
        error = null;
        if (args.ValueKind != JsonValueKind.Object
            || !args.TryGetProperty(name, out var element)
            || element.ValueKind != JsonValueKind.String
            || !Guid.TryParse(element.GetString(), out value)
            || value == Guid.Empty)
        {
            error = $"A valid UUID is required for '{name}'.";
            return false;
        }

        return true;
    }

    public static bool TryGetOptionalGuid(JsonElement args, string name, out Guid? value, out string? error)
    {
        value = null;
        error = null;
        if (args.ValueKind != JsonValueKind.Object
            || !args.TryGetProperty(name, out var element)
            || element.ValueKind == JsonValueKind.Null)
        {
            return true;
        }

        if (element.ValueKind == JsonValueKind.String)
        {
            var raw = element.GetString();
            if (string.IsNullOrWhiteSpace(raw))
            {
                return true;
            }

            if (Guid.TryParse(raw, out var parsed) && parsed != Guid.Empty)
            {
                value = parsed;
                return true;
            }
        }

        error = $"'{name}' must be a valid UUID or null.";
        return false;
    }

    public static bool TryGetOptionalBool(JsonElement args, string name, out bool? value, out string? error)
    {
        value = null;
        error = null;
        if (args.ValueKind != JsonValueKind.Object
            || !args.TryGetProperty(name, out var element)
            || element.ValueKind == JsonValueKind.Null)
        {
            return true;
        }

        if (element.ValueKind is JsonValueKind.True or JsonValueKind.False)
        {
            value = element.GetBoolean();
            return true;
        }

        error = $"'{name}' must be true, false or null.";
        return false;
    }

    public static bool TryGetOptionalInt(JsonElement args, string name, out int? value, out string? error)
    {
        value = null;
        error = null;
        if (args.ValueKind != JsonValueKind.Object
            || !args.TryGetProperty(name, out var element)
            || element.ValueKind == JsonValueKind.Null)
        {
            return true;
        }

        if (element.ValueKind == JsonValueKind.Number && element.TryGetInt32(out var parsed))
        {
            value = parsed;
            return true;
        }

        error = $"'{name}' must be a whole number or null.";
        return false;
    }

    public static bool TryGetOptionalDecimal(JsonElement args, string name, out decimal? value, out string? error)
    {
        value = null;
        error = null;
        if (args.ValueKind != JsonValueKind.Object
            || !args.TryGetProperty(name, out var element)
            || element.ValueKind == JsonValueKind.Null)
        {
            return true;
        }

        if (element.ValueKind == JsonValueKind.Number && element.TryGetDecimal(out var parsed))
        {
            value = parsed;
            return true;
        }

        error = $"'{name}' must be a number or null.";
        return false;
    }

    public static bool TryGetOptionalDateOnly(JsonElement args, string name, out DateOnly? value, out string? error)
    {
        value = null;
        error = null;
        if (args.ValueKind != JsonValueKind.Object
            || !args.TryGetProperty(name, out var element)
            || element.ValueKind == JsonValueKind.Null)
        {
            return true;
        }

        if (element.ValueKind == JsonValueKind.String)
        {
            var raw = element.GetString()?.Trim();
            if (string.IsNullOrEmpty(raw))
            {
                return true;
            }

            if (DateOnly.TryParseExact(raw, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var full))
            {
                value = full;
                return true;
            }

            if (DateOnly.TryParseExact(raw + "-01", "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var month))
            {
                value = month;
                return true;
            }
        }

        error = $"'{name}' must be a date in YYYY-MM-DD or YYYY-MM format, or null.";
        return false;
    }
}
