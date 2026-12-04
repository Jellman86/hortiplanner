using System.Net.Http.Headers;
using System.Text.Json;

namespace Hortiplanner.Api.Buying;

/// <summary>Reads word positions from a scanned PDF or photo through the local OCR sidecar.</summary>
internal sealed partial class InvoiceOcrClient(HttpClient http, IConfiguration configuration, ILogger<InvoiceOcrClient> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly Uri? _endpoint = BuildEndpoint(configuration["InvoiceOcr:Url"]);

    public bool IsConfigured => _endpoint is not null;

    public async Task<IReadOnlyList<TextRow>?> ReadAsync(
        byte[] content,
        string contentType,
        Func<int, int, Task>? onPage,
        IReadOnlyList<int>? pdfPages,
        CancellationToken cancellationToken)
    {
        if (_endpoint is null)
        {
            return null;
        }

        using var request = new HttpRequestMessage(HttpMethod.Post, _endpoint) { Content = new ByteArrayContent(content) };
        request.Content.Headers.ContentType = new MediaTypeHeaderValue(contentType);

        if (pdfPages is { Count: > 0 })
        {
            request.Headers.Add("X-Invoice-Ocr-Pages", string.Join(',', pdfPages));
        }

        using var deadline = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        deadline.CancelAfter(http.Timeout);

        try
        {
            using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, deadline.Token);

            if (!response.IsSuccessStatusCode)
            {
                LogOcrHttpFailure(logger, (int)response.StatusCode);
                return null;
            }

            await using var stream = await response.Content.ReadAsStreamAsync(deadline.Token);
            return await ReadStreamAsync(stream, onPage, deadline.Token);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception exception) when (exception is HttpRequestException or OperationCanceledException or JsonException or IOException)
        {
            LogOcrFailed(logger, exception.GetType().Name);
            return null;
        }
    }

    private static async Task<IReadOnlyList<TextRow>?> ReadStreamAsync(
        Stream stream,
        Func<int, int, Task>? onPage,
        CancellationToken cancellationToken)
    {
        using var reader = new StreamReader(stream);

        while (await reader.ReadLineAsync(cancellationToken) is { } line)
        {
            if (string.IsNullOrWhiteSpace(line) || JsonSerializer.Deserialize<OcrMessage>(line, JsonOptions) is not { } message)
            {
                continue;
            }

            if (string.Equals(message.Stage, "Reading", StringComparison.Ordinal) && message.Page is > 0 && message.Pages is > 0 && onPage is not null)
            {
                await onPage(message.Page.Value, message.Pages.Value);
            }
            else if (string.Equals(message.Stage, "Done", StringComparison.Ordinal))
            {
                return ConvertRows(message.Rows);
            }
            else if (string.Equals(message.Stage, "Failed", StringComparison.Ordinal))
            {
                return null;
            }
        }

        return null;
    }

    private static List<TextRow> ConvertRows(IReadOnlyList<OcrRow>? rows)
    {
        if (rows is null || rows.Count == 0)
        {
            return [];
        }

        var result = new List<TextRow>(rows.Count);

        foreach (var row in rows)
        {
            if (row.Words is null || row.Words.Count == 0)
            {
                continue;
            }

            var words = row.Words
                .Select(word => new TextWord(InvoiceText.Clean(word.Text ?? string.Empty), word.Left, word.Right, word.Bottom, word.Size))
                .Where(word => word.Text.Length > 0)
                .ToList();

            if (words.Count > 0)
            {
                result.Add(new TextRow(row.Page, row.Y, words));
            }
        }

        return result;
    }

    private static Uri? BuildEndpoint(string? configured) =>
        !string.IsNullOrWhiteSpace(configured)
        && Uri.TryCreate(configured.Trim().TrimEnd('/') + "/ocr", UriKind.Absolute, out var uri)
        && uri.Scheme is "http" or "https"
            ? uri
            : null;

    [LoggerMessage(Level = LogLevel.Warning, Message = "Invoice OCR service answered with HTTP {StatusCode}.")]
    private static partial void LogOcrHttpFailure(ILogger logger, int statusCode);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Invoice OCR request could not be completed: {Kind}.")]
    private static partial void LogOcrFailed(ILogger logger, string kind);

    private sealed record OcrMessage(string? Stage, int? Page, int? Pages, IReadOnlyList<OcrRow>? Rows);

    private sealed record OcrRow(int Page, double Y, IReadOnlyList<OcrWord>? Words);

    private sealed record OcrWord(string? Text, double Left, double Right, double Bottom, double Size);
}
