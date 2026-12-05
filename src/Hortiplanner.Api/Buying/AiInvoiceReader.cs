using System.Globalization;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Data;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Opt-in invoice reading through the nursery's configured OpenRouter model. Only the invoice document is sent (never
/// nursery records), using <c>data_collection: "deny"</c>, and the structured tool reply is fed back through the same
/// reconciliation, VAT checking and seed-line matching pipeline as local reading.
/// </summary>
internal static partial class AiInvoiceReader
{
    private const string ReadInvoiceTool = "read_invoice";
    private const int LongestText = 300;
    private const int MaxLines = 250;
    private const int MaxPromptTextChars = 40_000;

    internal const string NotSetUpReason = "AiNotSetUp";
    internal const string CantReadPhotosReason = "CantReadPhotos";
    internal const string TooManyReason = "TooMany";
    internal const string KeyRefusedReason = "KeyRefused";
    internal const string ModelUnavailableReason = "ModelUnavailable";
    internal const string UnavailableReason = "AiUnavailable";

    private const string Instructions = """
        You read supplier invoices and order confirmations for a UK plant nursery, and answer only with the read_invoice tool.
        Transcribe only what is printed on the document. Never invent items, prices, dates or supplier details.
        Return every purchasable item line (seeds, plants, sundries, compost, pots, trays) and any delivery/postage/carriage line (mark isCarriage true on delivery lines).
        Do not include subtotals, VAT summaries, or total rows as items; put those in printedSubtotal, printedVat and printedTotal.
        If an order-level discount or promo code is deducted below the items, put its positive amount in printedDiscount rather than inventing a negative item line.
        For each line, give lineNet as the line total shown for that row (after any per-line discount), and quantity as a positive number if shown.
        If the document shows VAT per line, fill in lineVat and/or vatCode (such as "S", "Z", "E", "20%", "0%").
        Dates must be YYYY-MM-DD (prefer the order or invoice date over any forwarded-email header date).
        Amounts must be plain decimal numbers in GBP without currency symbols.
        """;

    internal sealed record Outcome(InvoiceReading? Reading, string? FailureReason = null, decimal Cost = 0);

    public static async Task<Outcome> ReadAsync(
        byte[] content,
        string contentType,
        ClaimsPrincipal user,
        HortiplannerDbContext db,
        AssistantKeys keys,
        AskLimiter limiter,
        IHttpClientFactory clients,
        TimeProvider clock,
        ILoggerFactory logs,
        CancellationToken cancellationToken)
    {
        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var key = keys.Read(settings.AssistantKey);
        if (key is null || settings.AssistantModel is null)
        {
            return new Outcome(null, NotSetUpReason);
        }

        var client = clients.CreateClient(OpenRouter.ClientName);
        var model = OpenRouter.Instant(settings.AssistantModel);
        var isPdf = string.Equals(contentType, "application/pdf", StringComparison.Ordinal);

        if (!isPdf && await ModelLacksVisionAsync(client, model, clock, cancellationToken))
        {
            return new Outcome(null, CantReadPhotosReason);
        }

        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (!limiter.TryTake(userId))
        {
            return new Outcome(null, TooManyReason);
        }

        return await AskModelAsync(content, contentType, isPdf, key, model, userId, db, client, clock, logs, cancellationToken);
    }

    private static async Task<bool> ModelLacksVisionAsync(HttpClient client, string model, TimeProvider clock, CancellationToken cancellationToken)
    {
        var models = await OpenRouter.TryModelsAsync(client, clock, cancellationToken);
        return models?.Find(choice => string.Equals(choice.Id, model, StringComparison.Ordinal)) is { ReadsImages: false };
    }

    private static async Task<Outcome> AskModelAsync(
        byte[] content,
        string contentType,
        bool isPdf,
        string key,
        string model,
        Guid userId,
        HortiplannerDbContext db,
        HttpClient client,
        TimeProvider clock,
        ILoggerFactory logs,
        CancellationToken cancellationToken)
    {
        var logger = logs.CreateLogger("Hortiplanner.Buying.AiInvoiceReader");
        var (body, fallbackText) = BuildRequest(content, contentType, isPdf, model);
        decimal cost = 0;

        try
        {
            using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            timeout.CancelAfter(TimeSpan.FromSeconds(75));
            var reply = await OpenRouter.AskAsync(client, key, body, timeout.Token);
            cost = reply?["usage"]?["cost"] is JsonValue paid && paid.TryGetValue<double>(out var amount) ? (decimal)amount : 0;
            var reading = ParseReply(reply, fallbackText);
            return reading is null ? new Outcome(null, null, cost) : new Outcome(reading, null, cost);
        }
        catch (AssistantUnavailableException problem)
        {
            LogAiReadRefused(logger, problem.Status, problem.Message);
            return new Outcome(null, problem.Status switch
            {
                401 or 402 or 403 => KeyRefusedReason,
                404 => ModelUnavailableReason,
                _ => UnavailableReason,
            }, cost);
        }
        catch (Exception problem) when (problem is HttpRequestException or JsonException or InvalidOperationException or FormatException
            || (problem is OperationCanceledException && !cancellationToken.IsCancellationRequested))
        {
            LogAiReadFailed(logger, problem.GetType().Name, problem.Message);
            return new Outcome(null, UnavailableReason, cost);
        }
        finally
        {
            await AssistantSpending.TryRecordAsync(db, userId, cost, clock, logger);
        }
    }

    private static (JsonObject Body, string FallbackText) BuildRequest(byte[] content, string contentType, bool isPdf, string model)
    {
        var userParts = new JsonArray();
        string fallbackText = string.Empty;
        JsonArray? plugins = null;

        if (isPdf && TryExtractDigitalPdfText(content) is { } extractedText)
        {
            fallbackText = extractedText;
            var trimmed = extractedText.Length > MaxPromptTextChars ? extractedText[..MaxPromptTextChars] : extractedText;
            userParts.Add(new JsonObject
            {
                ["type"] = "text",
                ["text"] = $"Read this supplier invoice / order confirmation text and call read_invoice:\n\n{trimmed}",
            });
        }
        else if (isPdf)
        {
            var dataUrl = $"data:application/pdf;base64,{Convert.ToBase64String(content)}";
            userParts.Add(new JsonObject { ["type"] = "text", ["text"] = "Read this supplier invoice PDF and call read_invoice." });
            userParts.Add(new JsonObject
            {
                ["type"] = "file",
                ["file"] = new JsonObject { ["filename"] = "invoice.pdf", ["file_data"] = dataUrl },
            });
            plugins = new JsonArray(new JsonObject
            {
                ["id"] = "file-parser",
                ["pdf"] = new JsonObject { ["engine"] = "mistral-ocr" },
            });
        }
        else
        {
            var dataUrl = $"data:{contentType};base64,{Convert.ToBase64String(content)}";
            userParts.Add(new JsonObject { ["type"] = "text", ["text"] = "Read this supplier invoice photo and call read_invoice." });
            userParts.Add(new JsonObject
            {
                ["type"] = "image_url",
                ["image_url"] = new JsonObject { ["url"] = dataUrl },
            });
        }

        var request = new JsonObject
        {
            ["model"] = model,
            ["temperature"] = 0,
            ["max_tokens"] = 4000,
            ["messages"] = new JsonArray(
                new JsonObject { ["role"] = "system", ["content"] = Instructions },
                new JsonObject { ["role"] = "user", ["content"] = userParts }),
            ["tools"] = new JsonArray(BuildToolSchema()),
            ["tool_choice"] = new JsonObject { ["type"] = "function", ["function"] = new JsonObject { ["name"] = ReadInvoiceTool } },
        };

        if (plugins is not null)
        {
            request["plugins"] = plugins;
        }

        return (request, fallbackText);
    }

    private static string? TryExtractDigitalPdfText(byte[] content)
    {
        try
        {
            var (rows, scannedPages) = InvoiceText.Read(content);
            var wordCount = rows.Sum(row => row.Words.Count);
            if (scannedPages.Count > 0 || wordCount < InvoiceText.MinimumTextLayerWords)
            {
                return null;
            }

            var builder = new StringBuilder();
            foreach (var page in rows.GroupBy(row => row.Page).OrderBy(group => group.Key))
            {
                builder.Append(CultureInfo.InvariantCulture, $"--- Page {page.Key} ---\n");
                foreach (var row in page)
                {
                    builder.AppendLine(row.Text);
                }
            }

            return builder.ToString();
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            return null;
        }
    }

    private static JsonObject BuildToolSchema()
    {
        var str = new JsonObject { ["type"] = "string" };
        var num = new JsonObject { ["type"] = "number" };
        var flag = new JsonObject { ["type"] = "boolean" };

        var lineProperties = new JsonObject
        {
            ["description"] = str.DeepClone(),
            ["quantity"] = num.DeepClone(),
            ["unitPrice"] = num.DeepClone(),
            ["lineNet"] = num.DeepClone(),
            ["lineVat"] = num.DeepClone(),
            ["vatCode"] = str.DeepClone(),
            ["isCarriage"] = flag.DeepClone(),
        };

        var properties = new JsonObject
        {
            ["supplierName"] = str.DeepClone(),
            ["reference"] = str.DeepClone(),
            ["date"] = new JsonObject { ["type"] = "string", ["description"] = "Invoice or order date as YYYY-MM-DD." },
            ["printedSubtotal"] = num.DeepClone(),
            ["printedVat"] = num.DeepClone(),
            ["printedTotal"] = num.DeepClone(),
            ["printedDiscount"] = num.DeepClone(),
            ["printedCarriage"] = num.DeepClone(),
            ["lines"] = new JsonObject
            {
                ["type"] = "array",
                ["items"] = new JsonObject
                {
                    ["type"] = "object",
                    ["properties"] = lineProperties,
                    ["required"] = new JsonArray("description", "lineNet"),
                },
            },
        };

        return new JsonObject
        {
            ["type"] = "function",
            ["function"] = new JsonObject
            {
                ["name"] = ReadInvoiceTool,
                ["description"] = "Structured details extracted from the supplier invoice or order confirmation.",
                ["parameters"] = new JsonObject
                {
                    ["type"] = "object",
                    ["properties"] = properties,
                    ["required"] = new JsonArray("lines"),
                },
            },
        };
    }

    internal static InvoiceReading? ParseReply(JsonNode? reply, string fallbackText)
    {
        var call = reply?["choices"]?[0]?["message"]?["tool_calls"]?.AsArray()
            .FirstOrDefault(item => string.Equals(item?["function"]?["name"]?.GetValue<string>(), ReadInvoiceTool, StringComparison.Ordinal));
        var arguments = call?["function"]?["arguments"]?.GetValue<string>();
        if (string.IsNullOrWhiteSpace(arguments) || JsonNode.Parse(arguments) is not JsonObject parsed)
        {
            return null;
        }

        var lines = ParseLines(parsed["lines"]?.AsArray());
        var totals = ParseTotals(parsed);
        var supplierName = CleanText(parsed["supplierName"]);
        var reference = CleanText(parsed["reference"]);
        var date = ParseDate(parsed["date"]);

        if (lines.Count == 0 && supplierName is null && reference is null && totals.Total is null)
        {
            return null;
        }

        return new InvoiceReading(reference, date, supplierName, lines, totals, [], lines.Count > 0)
        {
            Text = string.IsNullOrWhiteSpace(fallbackText)
                ? string.Join('\n', new[] { supplierName, reference }.Concat(lines.Select(line => line.Description)).OfType<string>())
                : fallbackText,
        };
    }

    private static List<ReadLine> ParseLines(JsonArray? array)
    {
        if (array is null)
        {
            return [];
        }

        var result = new List<ReadLine>();
        foreach (var node in array.Take(MaxLines))
        {
            if (node is not JsonObject obj)
            {
                continue;
            }

            var description = CleanText(obj["description"]);
            var lineNet = ReadDecimal(obj["lineNet"]);
            if (description is null || lineNet is null or < 0)
            {
                continue;
            }

            var quantity = ReadDecimal(obj["quantity"]);
            var unitPrice = ReadDecimal(obj["unitPrice"]);
            var lineVat = ReadDecimal(obj["lineVat"]);
            var vatCode = CleanText(obj["vatCode"]);
            var isCarriage = ReadBool(obj["isCarriage"]) || InvoiceLabels.IsCarriage(description);

            result.Add(new ReadLine(description, quantity is > 0 ? quantity : null, unitPrice is >= 0 ? unitPrice : null, lineNet)
            {
                VatText = vatCode,
                VatAmount = lineVat is >= 0 ? lineVat : null,
                IsCarriage = isCarriage,
            });
        }

        return result;
    }

    private static PrintedTotals ParseTotals(JsonObject parsed)
    {
        var discountAmount = ReadDecimal(parsed["printedDiscount"]);
        return new PrintedTotals
        {
            Net = ReadDecimal(parsed["printedSubtotal"]),
            Vat = ReadDecimal(parsed["printedVat"]),
            Total = ReadDecimal(parsed["printedTotal"]),
            Discount = discountAmount is > 0 ? new InvoiceDiscount(discountAmount, null) : null,
            Carriage = ReadDecimal(parsed["printedCarriage"]),
        };
    }

    private static string? CleanText(JsonNode? node)
    {
        if (node is not JsonValue value || !value.TryGetValue<string>(out var raw))
        {
            return null;
        }

        var tidy = raw.Trim();
        if (tidy.Length == 0)
        {
            return null;
        }

        return tidy.Length > LongestText ? tidy[..LongestText] : tidy;
    }

    private static decimal? ReadDecimal(JsonNode? node)
    {
        if (node is not JsonValue value)
        {
            return null;
        }

        if (value.TryGetValue<decimal>(out var dec))
        {
            return decimal.Round(dec, 2);
        }

        if (value.TryGetValue<double>(out var dbl) && double.IsFinite(dbl))
        {
            return decimal.Round((decimal)dbl, 2);
        }

        if (value.TryGetValue<string>(out var text)
            && decimal.TryParse(text.Trim().TrimStart('£'), NumberStyles.Number, CultureInfo.InvariantCulture, out var parsed))
        {
            return decimal.Round(parsed, 2);
        }

        return null;
    }

    private static bool ReadBool(JsonNode? node) =>
        node is JsonValue value && value.TryGetValue<bool>(out var flag) && flag;

    private static DateOnly? ParseDate(JsonNode? node) =>
        CleanText(node) is { } text && DateOnly.TryParseExact(text, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)
            ? date
            : null;

    [LoggerMessage(Level = LogLevel.Warning, Message = "AI invoice read refused ({Status}): {Reason}")]
    private static partial void LogAiReadRefused(ILogger logger, int status, string reason);

    [LoggerMessage(Level = LogLevel.Warning, Message = "AI invoice read failed ({Kind}): {Reason}")]
    private static partial void LogAiReadFailed(ILogger logger, string kind, string reason);
}
