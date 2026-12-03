using System.Collections.Concurrent;
using System.Diagnostics;

namespace Hortiplanner.Tests;

/// <summary>
/// Made-up supplier invoices, written in Typst under Invoices/ and made into PDFs when a test first asks for one. They
/// copy the layouts of real invoices with invented names and figures: the repository is public.
/// </summary>
internal static class InvoiceFixtures
{
    private static readonly ConcurrentDictionary<string, Lazy<Task<byte[]>>> Made = new(StringComparer.Ordinal);

    public static Task<byte[]> PdfAsync(string name) =>
        Made.GetOrAdd(name, key => new Lazy<Task<byte[]>>(() => MakeAsync(key))).Value;

    private static async Task<byte[]> MakeAsync(string name)
    {
        var source = Path.Combine(AppContext.BaseDirectory, "Invoices", $"{name}.typ");
        var output = Path.Combine(Path.GetTempPath(), $"hortiplanner-invoice-{name}-{Guid.NewGuid():N}.pdf");
        var start = new ProcessStartInfo(Environment.GetEnvironmentVariable("Typst__Path") ?? "typst")
        {
            RedirectStandardError = true,
            UseShellExecute = false,
        };
        start.ArgumentList.Add("compile");
        start.ArgumentList.Add(source);
        start.ArgumentList.Add(output);

        using var process = Process.Start(start) ?? throw new InvalidOperationException("Typst did not start.");
        var errors = await process.StandardError.ReadToEndAsync();
        await process.WaitForExitAsync();

        if (process.ExitCode != 0)
        {
            throw new InvalidOperationException($"Typst could not make {name}: {errors}");
        }

        try
        {
            return await File.ReadAllBytesAsync(output);
        }
        finally
        {
            File.Delete(output);
        }
    }
}
