using System.Net;
using System.Net.Http.Headers;
using Microsoft.AspNetCore.Hosting;
using Xunit;

namespace Hortiplanner.Tests;

public sealed class IndexCacheControlTests(PostgresFixture database)
{
    [Fact]
    public async Task Static_files_send_expected_cache_control_and_compression_headers()
    {
        var webRoot = Path.Combine(Path.GetTempPath(), $"hortiplanner-webroot-{Guid.NewGuid():N}");
        Directory.CreateDirectory(Path.Combine(webRoot, "assets"));
        await File.WriteAllTextAsync(Path.Combine(webRoot, "index.html"), "<!doctype html><html><body>ok</body></html>", TestContext.Current.CancellationToken);
        await File.WriteAllTextAsync(Path.Combine(webRoot, "sw.js"), "self.addEventListener('fetch', () => {});", TestContext.Current.CancellationToken);
        await File.WriteAllTextAsync(Path.Combine(webRoot, "sw-assets.json"), "[\"/assets/app.js\"]", TestContext.Current.CancellationToken);
        await File.WriteAllTextAsync(Path.Combine(webRoot, "THIRD-PARTY-NOTICES.txt"), "Copyright © José", TestContext.Current.CancellationToken);
        await File.WriteAllTextAsync(Path.Combine(webRoot, "assets", "app.js"), string.Concat(Enumerable.Repeat("console.log('hortiplanner');\n", 200)), TestContext.Current.CancellationToken);

        try
        {
            await using var factory = new TestApp(
                ("ConnectionStrings:Hortiplanner", database.ConnectionString),
                (WebHostDefaults.WebRootKey, webRoot));

            using var client = factory.CreateClient();

            foreach (var path in new[] { "/", "/index.html", "/trays/C000001", "/sw.js", "/sw-assets.json" })
            {
                using var response = await client.GetAsync(new Uri(path, UriKind.Relative), TestContext.Current.CancellationToken);
                Assert.Equal(HttpStatusCode.OK, response.StatusCode);
                Assert.True(response.Headers.CacheControl?.NoCache, $"Expected Cache-Control: no-cache for {path}, got '{response.Headers.CacheControl}'.");
            }

            // SEC-07: without the character set, browsers show the names and copyright signs as nonsense.
            using var notices = await client.GetAsync(new Uri("/THIRD-PARTY-NOTICES.txt", UriKind.Relative), TestContext.Current.CancellationToken);
            Assert.Equal(HttpStatusCode.OK, notices.StatusCode);
            Assert.Equal("text/plain; charset=utf-8", notices.Content.Headers.ContentType?.ToString());

            using var assetRequest = new HttpRequestMessage(HttpMethod.Get, new Uri("/assets/app.js", UriKind.Relative));
            assetRequest.Headers.AcceptEncoding.Add(new StringWithQualityHeaderValue("gzip"));
            using var asset = await client.SendAsync(assetRequest, TestContext.Current.CancellationToken);
            Assert.Equal(HttpStatusCode.OK, asset.StatusCode);
            Assert.False(asset.Headers.CacheControl?.NoCache ?? false);
            Assert.Contains("max-age=31536000", asset.Headers.CacheControl?.ToString() ?? string.Empty, StringComparison.Ordinal);
            Assert.Contains("immutable", asset.Headers.CacheControl?.ToString() ?? string.Empty, StringComparison.Ordinal);
            Assert.Contains("gzip", asset.Content.Headers.ContentEncoding, StringComparer.OrdinalIgnoreCase);

            using var brotliRequest = new HttpRequestMessage(HttpMethod.Get, new Uri("/assets/app.js", UriKind.Relative));
            brotliRequest.Headers.AcceptEncoding.Add(new StringWithQualityHeaderValue("br"));
            using var brotliAsset = await client.SendAsync(brotliRequest, TestContext.Current.CancellationToken);
            Assert.Equal(HttpStatusCode.OK, brotliAsset.StatusCode);
            Assert.Contains("br", brotliAsset.Content.Headers.ContentEncoding, StringComparer.OrdinalIgnoreCase);
        }
        finally
        {
            Directory.Delete(webRoot, recursive: true);
        }
    }
}
