using System.Text.Json;
using Hortiplanner.Api.Data;
using Xunit;
using static Hortiplanner.Api.Work.WorkEndpoints;

namespace Hortiplanner.Tests;

public sealed class TrayLayoutFingerprintTests
{
    [Fact]
    public void Queued_start_and_transfer_requests_keep_their_original_fingerprints()
    {
        var at = new DateTimeOffset(2026, 12, 1, 9, 0, 0, TimeSpan.Zero);
        var start = new StartBatchRequest(Guid.Empty, at, Guid.Empty, 40,
            BatchSource.SeedLot, null, null, null, null, "GB", ContainerKind.Tray, null, null, null);
        var transfer = new TransferRequest(Guid.Empty, at, EventType.PrickedOut, Guid.Empty,
            40, ContainerKind.Tray, null, null);

        // Fingerprints from the original request shapes, before the tray layout fields.
        AssertCompatible(start, "/api/batches",
            "995ADB3C6D9F303742FB62A19F95F0951F7D79743FD8315BF91C0E4878DB000F");
        AssertCompatible(transfer, "/api/containers/00000000-0000-0000-0000-000000000000/transfer",
            "9B03ACB30C2E7A32EF72EC2CA352662CAD93BFBE32C6C26BFFA2CB3F693F6E27");
    }

    private static void AssertCompatible<T>(T request, string path, string originalFingerprint)
    {
        var webJson = JsonSerializer.Serialize(request, JsonSerializerOptions.Web);
        using var web = JsonDocument.Parse(webJson);
        Assert.False(web.RootElement.TryGetProperty("trays", out _));
        Assert.False(web.RootElement.TryGetProperty("cellsPerTray", out _));
        Assert.False(web.RootElement.TryGetProperty("otherSizes", out _));

        Assert.Equal(originalFingerprint, RequestFingerprint.For(new { Path = path, Request = request }));
    }
}
