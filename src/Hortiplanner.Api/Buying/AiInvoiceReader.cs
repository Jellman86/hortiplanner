using System.Globalization;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Settings;

namespace Hortiplanner.Api.Buying;

/// <summary>
/// Opt-in invoice reading through the nursery's configured OpenRouter model. Only the invoice document is sent (never
/// nursery records), requesting <c>data_collection: "deny"</c>, and the structured tool reply is fed back through the
/// same reconciliation, VAT checking and seed-line matching pipeline as local reading.
/// </summary>
internal static partial class AiInvoiceReader
{
    private const string ReadInvoiceTool = "read_invoice";
    private const int LongestText = 300;
    private const int MaxLines = 250;
    private const int MaxPromptTextChars = 40_000;
    private const int MaxBinaryPayloadBytes = 6 * 1024 * 1024;
    private const int DefaultMaxOutputTokens = 16_384;
    private const int ReasoningMaxOutputTokens = 24_000;
    private const int MinOutputTokens = 1_024;
    private const int MaxChunkCalls = 6;
    private const int CallTimeoutSeconds = 120;

    internal const string NotSetUpReason = "AiNotSetUp";
    internal const string CantReadPhotosReason = "CantReadPhotos";
    internal const string TooManyReason = "TooMany";
    internal const string TooLargeReason = "TooLarge";
    internal const string KeyRefusedReason = "KeyRefused";
    internal const string ModelUnavailableReason = "ModelUnavailable";
    internal const string TruncatedReason = "AiTruncated";
    internal const string UnavailableReason = "AiUnavailable";

    private const string Instructions = """
        You read supplier invoices and order confirmations for a UK plant nursery, and answer only with the read_invoice tool.
        Transcribe only what is printed on the document. Never invent items, prices, dates or supplier details.
        Return every purchasable item line (seeds, plants, sundries, compost, pots, trays) and any delivery/postage/carriage line (mark isCarriage true on delivery lines).
        Do not include subtotals, VAT summaries, or total rows as items; put those in printedSubtotal, printedVat and printedTotal.
        If an order-level discount or promo code is deducted below the items, put its positive amount (and percentage/VAT band if shown) in printedDiscount or discounts rather than inventing a negative item line.
        For each line, give lineNet as the line total shown for that row (after any per-line discount), and quantity as a positive number if shown.
        If a row's price is unreadable or cut off, still return the row with lineNet omitted so the user can review it.
        If the document shows VAT per line, fill in lineVat and/or vatCode (such as "S", "Z", "E", "20%", "0%").
        For seed or plant lines, also suggest suggestedCommonName (clean plant common name without variety, e.g. "Sweet Pea"), suggestedVariety (cultivar/variety separated out cleanly with no surrounding quotes, e.g. "Mammoth Mixed"), suggestedCategory (one of Annual, Biennial, Perennial, Vegetable, Herb, Fruit, Climber, Shrub, Tree, Bulb, Grass, Alpine) and suggestedVatBand ("Zero" for edible vegetables, fruit and culinary herbs; "Standard" for ornamental flowers and plants).
        Keep the tool call compact: omit optional fields when unknown, empty or false (do not emit null values or isCarriage: false, and omit unitPrice when quantity is 1 and unitPrice equals lineNet).
        Dates must be YYYY-MM-DD (prefer the order or invoice date over any forwarded-email header date).
        Amounts must be plain decimal numbers in GBP without currency symbols.
        """;

    internal sealed record Outcome(InvoiceReading? Reading, string? FailureReason = null, decimal Cost = 0, bool WasClipped = false);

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
        if (!await db.IsOnAsync(NurseryFeature.Assistant, cancellationToken))
        {
            return new Outcome(null, NotSetUpReason);
        }

        var settings = await db.GetNurserySettingsAsync(cancellationToken);
        var key = keys.Read(settings.AssistantKey);
        if (key is null || settings.AssistantModel is null)
        {
            return new Outcome(null, NotSetUpReason);
        }

        var userId = Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (!limiter.TryTake(userId))
        {
            return new Outcome(null, TooManyReason);
        }

        var client = clients.CreateClient(OpenRouter.ClientName);
        var model = OpenRouter.Instant(settings.AssistantModel);
        var isPdf = string.Equals(contentType, "application/pdf", StringComparison.Ordinal);

        var (modelFailure, choice) = await CheckModelSupportAsync(client, model, isPdf, clock, cancellationToken);
        if (modelFailure is not null)
        {
            return new Outcome(null, modelFailure);
        }

        return await AskModelAsync(content, contentType, isPdf, key, model, choice, userId, db, client, clock, logs, cancellationToken);
    }

    internal static int OutputTokenLimit(OpenRouter.ModelChoice? choice)
    {
        var desired = choice?.SupportsReasoning == true ? ReasoningMaxOutputTokens : DefaultMaxOutputTokens;
        return choice?.MaxCompletionTokens is { } cap and >= MinOutputTokens
            ? Math.Min(desired, cap)
            : desired;
    }

    private static async Task<(string? FailureReason, OpenRouter.ModelChoice? Choice)> CheckModelSupportAsync(
        HttpClient client,
        string model,
        bool isPdf,
        TimeProvider clock,
        CancellationToken cancellationToken)
    {
        var models = await OpenRouter.TryModelsAsync(client, clock, cancellationToken);
        if (models is null)
        {
            return (null, null);
        }

        var chosen = models.Find(choice => string.Equals(choice.Id, model, StringComparison.Ordinal));
        if (chosen is null)
        {
            return (ModelUnavailableReason, null);
        }

        return !isPdf && !chosen.ReadsImages ? (CantReadPhotosReason, chosen) : (null, chosen);
    }

    private sealed record PdfPageText(int Page, string Text);

    private sealed record SingleCallResult(InvoiceReading? Reading, string? FailureReason, decimal Cost);

    private static async Task<Outcome> AskModelAsync(
        byte[] content,
        string contentType,
        bool isPdf,
        string key,
        string model,
        OpenRouter.ModelChoice? choice,
        Guid userId,
        HortiplannerDbContext db,
        HttpClient client,
        TimeProvider clock,
        ILoggerFactory logs,
        CancellationToken cancellationToken)
    {
        var logger = logs.CreateLogger("Hortiplanner.Buying.AiInvoiceReader");
        var totalCost = 0m;
        var anyReply = false;

        try
        {
            if (isPdf && TryExtractDigitalPdfPages(content) is { } pdf)
            {
                return await ReadDigitalPdfAsync(pdf, key, model, choice, client, logger, cost =>
                {
                    anyReply = true;
                    totalCost += cost;
                }, cancellationToken);
            }

            if (content.Length > MaxBinaryPayloadBytes)
            {
                return new Outcome(null, TooLargeReason);
            }

            var body = BuildBinaryRequest(content, contentType, isPdf, model, choice);
            var single = await SendCallAsync(client, key, model, body, string.Empty, logger, cancellationToken);
            anyReply = true;
            totalCost += single.Cost;
            return new Outcome(single.Reading, single.FailureReason, totalCost);
        }
        catch (AssistantUnavailableException problem)
        {
            LogAiReadRefused(logger, problem.Status, problem.Message);
            return new Outcome(null, MapProviderFailure(problem.Status), totalCost);
        }
        catch (Exception problem) when (problem is HttpRequestException or JsonException or InvalidOperationException or FormatException
            || (problem is OperationCanceledException && !cancellationToken.IsCancellationRequested))
        {
            LogAiReadFailed(logger, problem.GetType().Name, problem.Message);
            return new Outcome(null, UnavailableReason, totalCost);
        }
        finally
        {
            if (anyReply)
            {
                await AssistantSpending.TryRecordAsync(db, userId, totalCost, clock, logger);
            }
        }
    }

    private static async Task<Outcome> ReadDigitalPdfAsync(
        (string FullText, List<PdfPageText> Pages) pdf,
        string key,
        string model,
        OpenRouter.ModelChoice? choice,
        HttpClient client,
        ILogger logger,
        Action<decimal> onReplyCost,
        CancellationToken cancellationToken)
    {
        var callsMade = 0;
        var initialCost = 0m;
        if (pdf.FullText.Length <= MaxPromptTextChars)
        {
            var body = BuildTextRequest(
                $"Read this supplier invoice / order confirmation text and call read_invoice:\n\n{pdf.FullText}",
                model,
                choice);
            var single = await SendCallAsync(client, key, model, body, pdf.FullText, logger, cancellationToken);
            callsMade++;
            initialCost += single.Cost;
            onReplyCost(single.Cost);

            if (!string.Equals(single.FailureReason, TruncatedReason, StringComparison.Ordinal) || pdf.Pages.Count <= 1)
            {
                return new Outcome(single.Reading, single.FailureReason, single.Cost);
            }
        }
        else if (pdf.Pages.Count <= 1)
        {
            var clippedText = pdf.FullText[..MaxPromptTextChars];
            var body = BuildTextRequest(
                $"Read this supplier invoice / order confirmation text and call read_invoice:\n\n{clippedText}",
                model,
                choice);
            var single = await SendCallAsync(client, key, model, body, pdf.FullText, logger, cancellationToken);
            onReplyCost(single.Cost);
            return new Outcome(single.Reading, single.FailureReason, single.Cost, WasClipped: true);
        }

        // Long multi-page digital PDFs (either exceeding prompt limit or truncating in one pass) are split across page chunks.
        return await ReadPageChunksAsync(pdf, callsMade, initialCost, key, model, choice, client, logger, onReplyCost, cancellationToken);
    }

    private static async Task<Outcome> ReadPageChunksAsync(
        (string FullText, List<PdfPageText> Pages) pdf,
        int callsMade,
        decimal initialCost,
        string key,
        string model,
        OpenRouter.ModelChoice? choice,
        HttpClient client,
        ILogger logger,
        Action<decimal> onReplyCost,
        CancellationToken cancellationToken)
    {
        var initialChunks = SplitPagesIntoChunks(pdf.Pages, Math.Max(2, (pdf.FullText.Length + MaxPromptTextChars - 1) / MaxPromptTextChars));
        var queue = new Queue<List<PdfPageText>>(initialChunks);
        var readings = new List<InvoiceReading>();
        var totalCost = initialCost;
        var anyClipped = false;

        while (queue.Count > 0)
        {
            if (callsMade >= MaxChunkCalls)
            {
                return new Outcome(null, TruncatedReason, totalCost, anyClipped);
            }

            var chunk = queue.Dequeue();
            var chunkText = string.Concat(chunk.Select(page => page.Text));
            if (chunkText.Length > MaxPromptTextChars)
            {
                if (chunk.Count > 1 && callsMade + queue.Count + 2 <= MaxChunkCalls)
                {
                    EnqueueHalves(queue, chunk);
                    continue;
                }

                chunkText = chunkText[..MaxPromptTextChars];
                anyClipped = true;
            }

            var result = await SendCallAsync(client, key, model, BuildTextRequest(ChunkPrompt(chunk, pdf.Pages.Count, chunkText), model, choice), chunkText, logger, cancellationToken);
            callsMade++;
            totalCost += result.Cost;
            onReplyCost(result.Cost);

            if (string.Equals(result.FailureReason, TruncatedReason, StringComparison.Ordinal))
            {
                if (chunk.Count > 1 && callsMade + queue.Count + 2 <= MaxChunkCalls)
                {
                    EnqueueHalves(queue, chunk);
                    continue;
                }

                return new Outcome(null, TruncatedReason, totalCost, anyClipped);
            }

            if (result.FailureReason is not null)
            {
                return new Outcome(null, result.FailureReason, totalCost, anyClipped);
            }

            if (result.Reading is not null)
            {
                readings.Add(result.Reading);
            }
        }

        return new Outcome(MergeReadings(readings, pdf.FullText), null, totalCost, anyClipped);
    }

    private static string ChunkPrompt(List<PdfPageText> chunk, int totalPages, string chunkText) =>
        chunk.Count == 1
            ? $"Read page {chunk[0].Page} of {totalPages} of this supplier invoice / order confirmation and call read_invoice for the items and totals printed on this page only:\n\n{chunkText}"
            : $"Read pages {chunk[0].Page}-{chunk[^1].Page} of {totalPages} of this supplier invoice / order confirmation and call read_invoice for the items and totals printed on these pages only:\n\n{chunkText}";

    private static void EnqueueHalves(Queue<List<PdfPageText>> queue, List<PdfPageText> chunk)
    {
        var mid = chunk.Count / 2;
        var rest = queue.ToList();
        queue.Clear();
        queue.Enqueue(chunk.GetRange(0, mid));
        queue.Enqueue(chunk.GetRange(mid, chunk.Count - mid));
        foreach (var item in rest)
        {
            queue.Enqueue(item);
        }
    }

    private static List<List<PdfPageText>> SplitPagesIntoChunks(List<PdfPageText> pages, int chunkCount)
    {
        var count = Math.Clamp(chunkCount, 1, Math.Min(pages.Count, MaxChunkCalls));
        var chunks = new List<List<PdfPageText>>(count);
        var start = 0;
        for (var i = 0; i < count; i++)
        {
            var remainingPages = pages.Count - start;
            var remainingChunks = count - i;
            var take = (remainingPages + remainingChunks - 1) / remainingChunks;
            chunks.Add(pages.GetRange(start, take));
            start += take;
        }

        return chunks;
    }

    internal static InvoiceReading? MergeReadings(IReadOnlyList<InvoiceReading> readings, string fullText)
    {
        if (readings.Count == 0)
        {
            return null;
        }

        if (readings.Count == 1)
        {
            return readings[0] with { Text = fullText };
        }

        var lines = readings.SelectMany(reading => reading.Lines).Take(MaxLines).ToList();
        var supplierName = readings.Select(reading => reading.SupplierName).FirstOrDefault(value => !string.IsNullOrWhiteSpace(value));
        var reference = readings.Select(reading => reading.Reference).FirstOrDefault(value => !string.IsNullOrWhiteSpace(value));
        var date = readings.Select(reading => reading.Date).FirstOrDefault(value => value is not null);
        var totals = new PrintedTotals
        {
            Net = readings.Select(reading => reading.Totals.Net).LastOrDefault(value => value is not null),
            Vat = readings.Select(reading => reading.Totals.Vat).LastOrDefault(value => value is not null),
            Total = readings.Select(reading => reading.Totals.Total).LastOrDefault(value => value is not null),
            Discount = readings.Select(reading => reading.Totals.Discount).LastOrDefault(value => value is not null),
            Carriage = readings.Select(reading => reading.Totals.Carriage).LastOrDefault(value => value is not null),
        };
        var discounts = readings.SelectMany(reading => reading.Discounts).Distinct().Take(20).ToList();

        if (lines.Count == 0 && supplierName is null && reference is null && totals.Total is null)
        {
            return null;
        }

        return new InvoiceReading(reference, date, supplierName, lines, totals, discounts, lines.Count > 0)
        {
            Text = fullText,
        };
    }

    private static async Task<SingleCallResult> SendCallAsync(
        HttpClient client,
        string key,
        string model,
        JsonObject body,
        string fallbackText,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(TimeSpan.FromSeconds(CallTimeoutSeconds));
        var reply = await OpenRouter.AskAsync(client, key, body, timeout.Token);
        var cost = reply?["usage"]?["cost"] is JsonValue paid && paid.TryGetValue<double>(out var amount) ? (decimal)amount : 0m;

        var finish = reply?["choices"]?[0]?["finish_reason"]?.GetValue<string>();
        if (string.Equals(finish, "length", StringComparison.OrdinalIgnoreCase))
        {
            var completionTokens = reply?["usage"]?["completion_tokens"] is JsonValue tokens && tokens.TryGetValue<int>(out var count) ? count : 0;
            LogAiReadTruncated(logger, model, completionTokens);
            return new SingleCallResult(null, TruncatedReason, cost);
        }

        var reading = ParseReply(reply, fallbackText);
        return new SingleCallResult(reading, null, cost);
    }

    private static string MapProviderFailure(int status) => status switch
    {
        401 or 402 or 403 => KeyRefusedReason,
        404 => ModelUnavailableReason,
        _ => UnavailableReason,
    };

    internal static JsonObject BuildTextRequest(string promptText, string model, OpenRouter.ModelChoice? choice) =>
        BuildRequestEnvelope(
            new JsonArray(new JsonObject { ["type"] = "text", ["text"] = promptText }),
            model,
            choice,
            plugins: null);

    private static JsonObject BuildBinaryRequest(byte[] content, string contentType, bool isPdf, string model, OpenRouter.ModelChoice? choice)
    {
        var userParts = new JsonArray();
        JsonArray? plugins = null;

        if (isPdf)
        {
            var dataUrl = $"data:application/pdf;base64,{Convert.ToBase64String(content)}";
            userParts.Add(new JsonObject { ["type"] = "text", ["text"] = "Read this supplier invoice PDF and call read_invoice." });
            userParts.Add(new JsonObject
            {
                ["type"] = "file",
                ["file"] = new JsonObject { ["filename"] = "invoice.pdf", ["file_data"] = dataUrl },
            });
            plugins = new JsonArray(new JsonObject { ["id"] = "file-parser", ["pdf"] = new JsonObject { ["engine"] = "mistral-ocr" } });
        }
        else
        {
            var dataUrl = $"data:{contentType};base64,{Convert.ToBase64String(content)}";
            userParts.Add(new JsonObject { ["type"] = "text", ["text"] = "Read this supplier invoice photo and call read_invoice." });
            userParts.Add(new JsonObject { ["type"] = "image_url", ["image_url"] = new JsonObject { ["url"] = dataUrl } });
        }

        return BuildRequestEnvelope(userParts, model, choice, plugins);
    }

    private static JsonObject BuildRequestEnvelope(JsonArray userParts, string model, OpenRouter.ModelChoice? choice, JsonArray? plugins)
    {
        var request = new JsonObject
        {
            ["model"] = model,
            ["max_tokens"] = OutputTokenLimit(choice),
            ["messages"] = new JsonArray(
                new JsonObject { ["role"] = "system", ["content"] = Instructions },
                new JsonObject { ["role"] = "user", ["content"] = userParts }),
            ["tools"] = new JsonArray(BuildToolSchema()),
            ["tool_choice"] = new JsonObject { ["type"] = "function", ["function"] = new JsonObject { ["name"] = ReadInvoiceTool } },
        };
        if (choice?.SupportsTemperature != false)
        {
            request["temperature"] = 0;
        }

        if (choice?.SupportsReasoning == true)
        {
            request["reasoning"] = new JsonObject { ["effort"] = "low", ["exclude"] = true };
        }

        if (plugins is not null)
        {
            request["plugins"] = plugins;
        }

        return request;
    }

    private static (string FullText, List<PdfPageText> Pages)? TryExtractDigitalPdfPages(byte[] content)
    {
        try
        {
            var (rows, scannedPages) = InvoiceText.Read(content);
            var wordCount = rows.Sum(row => row.Words.Count);
            if (scannedPages.Count > 0 || wordCount < InvoiceText.MinimumTextLayerWords)
            {
                return null;
            }

            var pages = new List<PdfPageText>();
            var full = new StringBuilder();
            var pageBuilder = new StringBuilder();
            foreach (var page in rows.GroupBy(row => row.Page).OrderBy(group => group.Key))
            {
                pageBuilder.Clear();
                pageBuilder.Append(CultureInfo.InvariantCulture, $"--- Page {page.Key} ---\n");
                foreach (var row in page)
                {
                    pageBuilder.AppendLine(row.Text);
                }

                var pageText = pageBuilder.ToString();
                pages.Add(new PdfPageText(page.Key, pageText));
                full.Append(pageText);
            }

            return (full.ToString(), pages);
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
            ["discounts"] = BuildDiscountsSchema(str, num),
            ["lines"] = BuildLinesSchema(str, num),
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

    private static JsonObject BuildLinesSchema(JsonObject str, JsonObject num) => new()
    {
        ["type"] = "array",
        ["items"] = new JsonObject
        {
            ["type"] = "object",
            ["properties"] = new JsonObject
            {
                ["description"] = str.DeepClone(),
                ["quantity"] = num.DeepClone(),
                ["unitPrice"] = num.DeepClone(),
                ["lineNet"] = num.DeepClone(),
                ["lineVat"] = num.DeepClone(),
                ["vatCode"] = str.DeepClone(),
                ["isCarriage"] = new JsonObject { ["type"] = "boolean" },
                ["suggestedCommonName"] = str.DeepClone(),
                ["suggestedVariety"] = str.DeepClone(),
                ["suggestedCategory"] = new JsonObject { ["type"] = "string", ["enum"] = new JsonArray([.. SeedPlantSuggester.CanonicalCategories.Select(c => JsonValue.Create(c))]) },
                ["suggestedVatBand"] = new JsonObject { ["type"] = "string", ["enum"] = new JsonArray("Standard", "Zero", "Reduced") },
            },
            ["required"] = new JsonArray("description"),
        },
    };

    private static JsonObject BuildDiscountsSchema(JsonObject str, JsonObject num) => new()
    {
        ["type"] = "array",
        ["items"] = new JsonObject
        {
            ["type"] = "object",
            ["properties"] = new JsonObject
            {
                ["amount"] = num.DeepClone(),
                ["percent"] = num.DeepClone(),
                ["vatBand"] = new JsonObject { ["type"] = "string", ["enum"] = new JsonArray("Standard", "Reduced", "Zero") },
                ["vatAmount"] = num.DeepClone(),
            },
        },
    };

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
        var discounts = ParseDiscounts(parsed["discounts"]?.AsArray());
        var totals = ParseTotals(parsed);
        var supplierName = CleanText(parsed["supplierName"]);
        var reference = CleanText(parsed["reference"]);
        var date = ParseDate(parsed["date"]);

        if (lines.Count == 0 && supplierName is null && reference is null && totals.Total is null)
        {
            return null;
        }

        return new InvoiceReading(reference, date, supplierName, lines, totals, discounts, lines.Count > 0)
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
            if (node is not JsonObject obj || CleanText(obj["description"]) is not { } description)
            {
                continue;
            }

            var rawNet = ReadDecimal(obj["lineNet"]);
            // Keep unreadable or missing-price rows with Net = null so reconciliation flags them for human review.
            var lineNet = rawNet is >= 0 ? rawNet : null;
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
                SuggestedCommonName = CleanText(obj["suggestedCommonName"]),
                SuggestedVariety = SeedPlantSuggester.CleanVariety(CleanText(obj["suggestedVariety"])),
                SuggestedCategory = SeedPlantSuggester.NormaliseCategory(CleanText(obj["suggestedCategory"])),
                SuggestedVatBand = SeedPlantSuggester.ParseVatBand(CleanText(obj["suggestedVatBand"])),
            });
        }

        return result;
    }

    private static List<InvoiceDiscount> ParseDiscounts(JsonArray? array)
    {
        if (array is null)
        {
            return [];
        }

        var result = new List<InvoiceDiscount>();
        foreach (var node in array.Take(20))
        {
            if (node is not JsonObject obj)
            {
                continue;
            }

            var amount = ReadDecimal(obj["amount"]);
            var percent = ReadDecimal(obj["percent"]);
            var positiveAmount = amount is > 0 ? amount : amount is < 0 ? Math.Abs(amount.Value) : null;
            var positivePercent = percent is > 0 and <= 100 ? percent : null;
            if (positiveAmount is null && positivePercent is null)
            {
                continue;
            }

            result.Add(new InvoiceDiscount(positiveAmount, positivePercent)
            {
                Band = NormalizeBand(CleanText(obj["vatBand"])),
                Vat = ReadDecimal(obj["vatAmount"]) is { } vat ? Math.Abs(vat) : null,
            });
        }

        return result;
    }

    private static string? NormalizeBand(string? band) => band?.Trim().ToUpperInvariant() switch
    {
        "STANDARD" or "S" or "20%" => "Standard",
        "REDUCED" or "R" or "5%" => "Reduced",
        "ZERO" or "Z" or "0%" or "EXEMPT" or "E" => "Zero",
        _ => null,
    };

    private static PrintedTotals ParseTotals(JsonObject parsed)
    {
        var discountAmount = ReadDecimal(parsed["printedDiscount"]);
        var positiveDiscount = discountAmount is > 0 ? discountAmount : discountAmount is < 0 ? Math.Abs(discountAmount.Value) : null;
        return new PrintedTotals
        {
            Net = ReadDecimal(parsed["printedSubtotal"]),
            Vat = ReadDecimal(parsed["printedVat"]),
            Total = ReadDecimal(parsed["printedTotal"]),
            Discount = positiveDiscount is not null ? new InvoiceDiscount(positiveDiscount, null) : null,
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

    [LoggerMessage(Level = LogLevel.Warning, Message = "AI invoice read truncated on {Model} after {CompletionTokens} completion tokens")]
    private static partial void LogAiReadTruncated(ILogger logger, string model, int completionTokens);

    [LoggerMessage(Level = LogLevel.Warning, Message = "AI invoice read failed ({Kind}): {Reason}")]
    private static partial void LogAiReadFailed(ILogger logger, string kind, string reason);
}
