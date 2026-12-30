using System.Collections.Concurrent;
using System.Data.Common;
using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
using SkiaSharp;
using UglyToad.PdfPig;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>Regression guards for query shapes, payload sizes, sizing, logging and label batching.</summary>
public sealed partial class PerformanceQueryTests(PostgresFixture database)
{
    private sealed class SqlRecorder : DbCommandInterceptor
    {
        public ConcurrentQueue<string> Commands { get; } = new();

        public ConcurrentQueue<(string Sql, HashSet<Guid> GuidParams)> Entries { get; } = new();

        public void Clear()
        {
            while (Commands.TryDequeue(out _))
            {
            }

            while (Entries.TryDequeue(out _))
            {
            }
        }

        private void Record(DbCommand command)
        {
            Commands.Enqueue(command.CommandText);
            var guids = new HashSet<Guid>();
            foreach (DbParameter param in command.Parameters)
            {
                switch (param.Value)
                {
                    case Guid id:
                        guids.Add(id);
                        break;
                    case IEnumerable<Guid> ids:
                        foreach (var id in ids)
                        {
                            guids.Add(id);
                        }

                        break;
                }
            }

            Entries.Enqueue((command.CommandText, guids));
        }

        public override InterceptionResult<DbDataReader> ReaderExecuting(DbCommand command, CommandEventData eventData, InterceptionResult<DbDataReader> result)
        {
            Record(command);
            return base.ReaderExecuting(command, eventData, result);
        }

        public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<DbDataReader> result, CancellationToken cancellationToken = default)
        {
            Record(command);
            return base.ReaderExecutingAsync(command, eventData, result, cancellationToken);
        }

        public override InterceptionResult<object> ScalarExecuting(DbCommand command, CommandEventData eventData, InterceptionResult<object> result)
        {
            Record(command);
            return base.ScalarExecuting(command, eventData, result);
        }

        public override ValueTask<InterceptionResult<object>> ScalarExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<object> result, CancellationToken cancellationToken = default)
        {
            Record(command);
            return base.ScalarExecutingAsync(command, eventData, result, cancellationToken);
        }
    }

    private static byte[] SampleJpeg(int width = 1600, int height = 1200)
    {
        using var bitmap = new SKBitmap(width, height, SKColorType.Rgba8888, SKAlphaType.Opaque);
        using (var canvas = new SKCanvas(bitmap))
        {
            canvas.Clear(new SKColor(70, 120, 60));
            using var paint = new SKPaint { Color = new SKColor(200, 60, 90) };
            canvas.DrawCircle(width / 3f, height / 2f, height / 4f, paint);
        }

        using var image = SKImage.FromBitmap(bitmap);
        using var encoded = image.Encode(SKEncodedImageFormat.Jpeg, 90);
        return encoded.ToArray();
    }

    private static (int Width, int Height) ImageSize(byte[] picture)
    {
        using var codec = SKCodec.Create(new MemoryStream(picture));
        return (codec.Info.Width, codec.Info.Height);
    }

    [GeneratedRegex(@"(?:octet_length|length)\s*\([^)]*\)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex LengthCallPattern();

    [GeneratedRegex(@"\.\s*""?content""?\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 1000)]
    private static partial Regex ContentColumnPattern();

    private static bool SelectsBlobContentColumn(string sql)
    {
        // octet_length(x.content) / length(x.content) inspects byte length in SQL without returning blob bytes.
        var withoutLengths = LengthCallPattern().Replace(sql, "");
        return ContentColumnPattern().IsMatch(withoutLengths);
    }

    private static async Task<(Guid PlantId, Guid SeedStockId, Guid BatchId)> SeedMediaRecordsAsync(HttpClient owner)
    {
        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Salvia", variety = "Caradonna", botanicalName = "Salvia nemorosa", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        var supplierId = Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Meadow Seed Co" })).GetProperty("id").GetGuid();
        var siteId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Main Nursery", kind = "Site" })).GetProperty("id").GetGuid();
        var benchId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Bench A", kind = "Bench", parentId = siteId })).GetProperty("id").GetGuid();

        var photo = SampleJpeg(800, 600);
        await UploadImageAsync(owner, HttpMethod.Post, $"/api/plants/{plantId}/photos?kind=Flower", photo, HttpStatusCode.Created);
        await UploadImageAsync(owner, HttpMethod.Put, $"/api/suppliers/{supplierId}/logo", photo, HttpStatusCode.NoContent);
        await UploadImageAsync(owner, HttpMethod.Post, $"/api/catalogue-photos/Location/{benchId}", photo, HttpStatusCode.Created);

        var purchaseId = Json(await PostForTextAsync(owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            reference = "INV-101",
            lines = new[] { new { description = "Salvia seed packet", kind = "Seed", quantity = 2, netCost = 4.00m, vat = 0.80m } },
        })).GetProperty("id").GetGuid();
        await UploadImageAsync(owner, HttpMethod.Post, $"/api/purchases/{purchaseId}/receipts", photo, HttpStatusCode.Created);

        var seedStockId = Json(await PostForTextAsync(owner, "/api/seed-stock", new
        {
            requestId = Guid.NewGuid(),
            plantId,
            description = "Salvia seed packet",
            supplierId,
            unit = "Packets",
            initialAmount = 2,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();
        await UploadImageAsync(owner, HttpMethod.Post, $"/api/seed-stock/{seedStockId}/photos?photoId={Guid.NewGuid()}", photo, HttpStatusCode.Created);

        var started = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            plantId,
            quantity = 24,
            source = "SeedLot",
            seedStockId,
            originCountry = "GB",
            containerKind = "Tray",
            locationId = benchId,
        }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var containerId = started.GetProperty("containerId").GetGuid();
        await UploadImageAsync(owner, HttpMethod.Post, $"/api/batches/{batchId}/photos?kind=Growing&containerId={containerId}", photo, HttpStatusCode.Created);
        return (plantId, seedStockId, batchId);
    }

    private static async Task UploadImageAsync(HttpClient client, HttpMethod method, string path, byte[] bytes, HttpStatusCode expected)
    {
        using var request = new HttpRequestMessage(method, Route(path)) { Content = new ByteArrayContent(bytes) };
        using var response = await client.SendAsync(request, Cancellation);
        Assert.Equal(expected, response.StatusCode);
    }

    [Fact]
    public async Task No_list_query_selects_photo_or_receipt_content_bytes()
    {
        var recorder = new SqlRecorder();
        await using var app = await CreateAppAsync(
            database,
            configureServices: services => services.ConfigureDbContext<HortiplannerDbContext>(options => options.AddInterceptors(recorder)));

        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var (plantId, seedStockId, batchId) = await SeedMediaRecordsAsync(owner);

        string[] listEndpoints =
        [
            "/api/seed-stock",
            "/api/alerts",
            "/api/where-we-stand",
            "/api/inspection-readiness",
            "/api/resolve",
            "/api/lifecycles",
            "/api/lifecycles?includeFinished=true",
            "/api/purchases",
            "/api/plants",
            "/api/locations",
            "/api/suppliers",
            "/api/pot-sizes",
            "/api/production",
            "/api/production/bench-counts",
            "/api/containers/active",
            $"/api/batches/{batchId}/photos",
            $"/api/plants/{plantId}/photos",
            $"/api/plants/{plantId}/batch-photos",
            $"/api/seed-stock/{seedStockId}/photos",
        ];

        foreach (var path in listEndpoints)
        {
            recorder.Clear();
            using var response = await owner.GetAsync(Route(path), Cancellation);
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);

            var offenders = recorder.Commands.Where(SelectsBlobContentColumn).ToList();
            Assert.True(offenders.Count == 0, $"Endpoint {path} selected blob content column in SQL:\n{string.Join("\n---\n", offenders)}");
        }
    }

    [Fact]
    public async Task Saving_work_tray_history_and_batch_edit_lookup_events_by_indexed_union_not_or_exists()
    {
        var recorder = new SqlRecorder();
        await using var app = await CreateAppAsync(
            database,
            configureServices: services => services.ConfigureDbContext<HortiplannerDbContext>(options => options.AddInterceptors(recorder)));

        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var plant = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Lavender", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        var bench = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Site A", kind = "Site" })).GetProperty("id").GetGuid();
        var house = Json(await PostForTextAsync(owner, "/api/locations", new { name = "House 1", kind = "Greenhouse", parentId = bench })).GetProperty("id").GetGuid();
        var place = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Bench 1", kind = "Bench", parentId = house })).GetProperty("id").GetGuid();

        var sownAt = DateTimeOffset.UtcNow.AddDays(-5);
        var started = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = sownAt,
            plantId = plant,
            quantity = 30,
            source = "SeedLot",
            originCountry = "GB",
            containerKind = "Tray",
            locationId = place,
        }));
        var trayId = started.GetProperty("containerId").GetGuid();
        var batchId = started.GetProperty("batchId").GetGuid();

        // SPEED-02: Saving work (StartedAsync) must use UNION across container_id and event_lines rather than OR EXISTS.
        recorder.Clear();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{trayId}/notes", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, note = "Looking healthy" }));
        var saveQueries = recorder.Commands.ToList();
        Assert.Contains(saveQueries, sql => sql.Contains("UNION", StringComparison.OrdinalIgnoreCase) && sql.Contains("event_lines", StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(saveQueries, sql => sql.Contains("container_id = ANY", StringComparison.OrdinalIgnoreCase) && sql.Contains("OR EXISTS", StringComparison.OrdinalIgnoreCase));

        // SPEED-02: Tray history must also use UNION rather than OR EXISTS across events and event_lines.
        recorder.Clear();
        var history = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/containers/{trayId}/history"), Cancellation);
        Assert.True(history.GetArrayLength() >= 2);
        var historyQueries = recorder.Commands.ToList();
        Assert.Contains(historyQueries, sql => sql.Contains("UNION", StringComparison.OrdinalIgnoreCase) && sql.Contains("event_lines", StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(historyQueries, sql => sql.Contains("container_id =", StringComparison.OrdinalIgnoreCase) && sql.Contains("OR EXISTS", StringComparison.OrdinalIgnoreCase));

        // SPEED-02: Batch details (StartCanChangeAsync) must also use UNION rather than OR EXISTS.
        recorder.Clear();
        var details = await owner.GetFromJsonAsync<JsonElement>(Route($"/api/batches/{batchId}"), Cancellation);
        Assert.Equal(batchId, details.GetProperty("id").GetGuid());
        var batchQueries = recorder.Commands.ToList();
        Assert.Contains(batchQueries, sql => sql.Contains("UNION", StringComparison.OrdinalIgnoreCase) && sql.Contains("event_lines", StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(batchQueries, sql => sql.Contains("container_id =", StringComparison.OrdinalIgnoreCase) && sql.Contains("OR EXISTS", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task Database_connections_disable_postgresql_jit_by_default()
    {
        Assert.Contains("-c jit=off", HortiplannerDbContext.WithJitDisabled("Host=localhost;Database=hp;Username=hp;Password=hp"), StringComparison.OrdinalIgnoreCase);
        Assert.Equal("Host=localhost;Database=hp;Options=\"-c jit=on\"", HortiplannerDbContext.WithJitDisabled("Host=localhost;Database=hp;Options=-c jit=on"));

        await using var app = await CreateAppAsync(database);
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<HortiplannerDbContext>();
        var jit = await db.Database.SqlQuery<string>($"SELECT current_setting('jit') AS \"Value\"").SingleAsync(Cancellation);
        Assert.Equal("off", jit);
    }

    [Fact]
    public async Task Bench_counts_endpoint_matches_owner_staff_and_feature_toggle_rules()
    {
        await using var nursery = await TwoPersonNursery.CreateAsync(database);
        await SeedBenchCountsFixturesAsync(nursery.Owner);

        var ownerCounts = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/production/bench-counts"), Cancellation);
        AssertBenchCounts(ownerCounts, buyingWaiting: 1, loggedInvoices: 1, seedStore: 1, uncertainSeed: 1, growing: 1, ready: 1);

        // Staff must never see buying counts.
        var staffCounts = await nursery.Staff.GetFromJsonAsync<JsonElement>(Route("/api/production/bench-counts"), Cancellation);
        AssertBenchCounts(staffCounts, buyingWaiting: 0, loggedInvoices: 0, seedStore: 1, uncertainSeed: 1, growing: 1, ready: 1);

        // Turning Purchases off must also hide buying counts for the owner while leaving seed and tray counts intact.
        using var disablePurchases = await nursery.Owner.PutAsJsonAsync(Route("/api/settings/features/Purchases"), new { on = false }, Cancellation);
        Assert.Equal(HttpStatusCode.NoContent, disablePurchases.StatusCode);
        var purchasesOffCounts = await nursery.Owner.GetFromJsonAsync<JsonElement>(Route("/api/production/bench-counts"), Cancellation);
        AssertBenchCounts(purchasesOffCounts, buyingWaiting: 0, loggedInvoices: 0, seedStore: 1, uncertainSeed: 1, growing: 1, ready: 1);
    }

    private static async Task SeedBenchCountsFixturesAsync(HttpClient owner)
    {
        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Thyme", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        var supplierId = Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Hilltop Plugs" })).GetProperty("id").GetGuid();
        var siteId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Site", kind = "Site" })).GetProperty("id").GetGuid();
        var benchId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Bench", kind = "Bench", parentId = siteId })).GetProperty("id").GetGuid();

        await PostForTextAsync(owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            lines = new[] { new { description = "Thyme plugs", kind = "Plants", quantity = 40, netCost = 12.00m, vat = 2.40m } },
        });
        var seedId = Json(await PostForTextAsync(owner, "/api/seed-stock", new
        {
            requestId = Guid.NewGuid(),
            plantId,
            description = "Thyme seed",
            supplierId,
            unit = "Packets",
            initialAmount = 2,
            originCountry = "GB",
        })).GetProperty("id").GetGuid();
        await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-3),
            plantId,
            quantity = 1,
            source = "SeedLot",
            sownAs = "Unknown",
            seedStockId = seedId,
            leaveSeedStockUnmeasured = true,
            originCountry = "GB",
            containerKind = "Tray",
            locationId = benchId,
        });
        var tray2 = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow.AddDays(-2),
            plantId,
            quantity = 10,
            source = "Cuttings",
            originCountry = "GB",
            containerKind = "Tray",
            locationId = benchId,
        })).GetProperty("containerId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{tray2}/ready", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-1) }));
    }

    private static void AssertBenchCounts(JsonElement counts, int buyingWaiting, int loggedInvoices, int seedStore, int uncertainSeed, int growing, int ready)
    {
        Assert.Equal(buyingWaiting, counts.GetProperty("buyingWaitingCount").GetInt32());
        Assert.Equal(loggedInvoices, counts.GetProperty("loggedInvoiceCount").GetInt32());
        Assert.Equal(seedStore, counts.GetProperty("seedStoreCount").GetInt32());
        Assert.Equal(uncertainSeed, counts.GetProperty("uncertainSeedCount").GetInt32());
        Assert.Equal(growing, counts.GetProperty("growingTrayCount").GetInt32());
        Assert.Equal(ready, counts.GetProperty("readyTrayCount").GetInt32());
    }

    [Fact]
    public async Task Climate_and_alerts_use_lateral_latest_sensor_queries_instead_of_row_number_scans()
    {
        var recorder = new SqlRecorder();
        await using var app = await CreateAppAsync(
            database,
            configureServices: services => services.ConfigureDbContext<HortiplannerDbContext>(options => options.AddInterceptors(recorder)));

        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var siteId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Site", kind = "Site" })).GetProperty("id").GetGuid();
        var houseId = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Glasshouse", kind = "Greenhouse", parentId = siteId })).GetProperty("id").GetGuid();

        var sensor = Json(await PostForTextAsync(owner, "/api/sensors", new { name = "Glasshouse Sensor", locationId = houseId }));
        var sensorKey = sensor.GetProperty("key").GetString()!;

        using (var readingReq = new HttpRequestMessage(HttpMethod.Post, Route("/api/sensor-readings")))
        {
            readingReq.Headers.Add("Authorization", $"Bearer {sensorKey}");
            readingReq.Content = JsonContent.Create(new { temperature = 1.5m, humidity = 70m });
            using var res = await owner.SendAsync(readingReq, Cancellation);
            Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
        }

        recorder.Clear();
        var climate = await owner.GetFromJsonAsync<JsonElement>(Route("/api/climate"), Cancellation);
        Assert.Equal(1, climate.GetArrayLength());
        var climateQueries = recorder.Commands.ToList();
        Assert.Contains(climateQueries, sql => sql.Contains("CROSS JOIN LATERAL", StringComparison.OrdinalIgnoreCase) && sql.Contains("sensor_readings", StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(climateQueries, sql => sql.Contains("ROW_NUMBER()", StringComparison.OrdinalIgnoreCase) && sql.Contains("sensor_readings", StringComparison.OrdinalIgnoreCase));

        recorder.Clear();
        var alerts = await owner.GetFromJsonAsync<JsonElement>(Route("/api/alerts"), Cancellation);
        Assert.Contains(alerts.EnumerateArray(), a => string.Equals(a.GetProperty("kind").GetString(), "ClimateFrost", StringComparison.Ordinal));
        var alertQueries = recorder.Commands.ToList();
        Assert.Contains(alertQueries, sql => sql.Contains("CROSS JOIN LATERAL", StringComparison.OrdinalIgnoreCase) && sql.Contains("sensor_readings", StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(alertQueries, sql => sql.Contains("ROW_NUMBER()", StringComparison.OrdinalIgnoreCase) && sql.Contains("sensor_readings", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task Batch_and_plant_photos_support_size_query_parameter_and_caching()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);

        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Rosemary", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        var started = Json(await PostForTextAsync(owner, "/api/batches", new
        {
            eventId = Guid.NewGuid(),
            occurredAt = DateTimeOffset.UtcNow,
            plantId,
            quantity = 12,
            source = "Cuttings",
            originCountry = "GB",
            containerKind = "Tray",
        }));
        var batchId = started.GetProperty("batchId").GetGuid();
        var photo = SampleJpeg(1600, 1200);

        Guid batchPhotoId;
        using (var body = new ByteArrayContent(photo))
        using (var added = await owner.PostAsync(Route($"/api/batches/{batchId}/photos?kind=Growing"), body, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Created, added.StatusCode);
            batchPhotoId = Json(await added.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();
        }

        Guid plantPhotoId;
        using (var body = new ByteArrayContent(photo))
        using (var added = await owner.PostAsync(Route($"/api/plants/{plantId}/photos?kind=Foliage"), body, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Created, added.StatusCode);
            plantPhotoId = Json(await added.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();
        }

        foreach (var path in new[] { $"/api/batch-photos/{batchPhotoId}", $"/api/plant-photos/{plantPhotoId}" })
        {
            using var small = await owner.GetAsync(Route($"{path}?size=Small"), Cancellation);
            Assert.Equal(HttpStatusCode.OK, small.StatusCode);
            var smallBytes = await small.Content.ReadAsByteArrayAsync(Cancellation);
            Assert.Equal((320, 240), ImageSize(smallBytes));
            Assert.True(smallBytes.Length < photo.Length);
            Assert.Equal(TimeSpan.FromDays(365), small.Headers.CacheControl?.MaxAge);
            Assert.NotNull(small.Headers.ETag);

            using var conditional = new HttpRequestMessage(HttpMethod.Get, Route($"{path}?size=Small"));
            conditional.Headers.IfNoneMatch.Add(small.Headers.ETag!);
            using var notModified = await owner.SendAsync(conditional, Cancellation);
            Assert.Equal(HttpStatusCode.NotModified, notModified.StatusCode);

            using var bad = await owner.GetAsync(Route($"{path}?size=42"), Cancellation);
            Assert.Equal(HttpStatusCode.BadRequest, bad.StatusCode);
        }
    }

    [Fact]
    public void Default_appsettings_silences_ef_and_aspnetcore_information_logs()
    {
        var path = Path.Combine(AppContext.BaseDirectory, "appsettings.json");
        Assert.True(File.Exists(path), $"Expected appsettings.json at {path}");
        using var doc = JsonDocument.Parse(File.ReadAllText(path));
        var levels = doc.RootElement.GetProperty("Logging").GetProperty("LogLevel");
        Assert.Equal("Warning", levels.GetProperty("Microsoft.AspNetCore").GetString());
        Assert.Equal("Warning", levels.GetProperty("Microsoft.EntityFrameworkCore").GetString());
    }

    [Fact]
    public async Task Label_sheet_batches_queries_and_renders_all_requested_tray_labels()
    {
        var recorder = new SqlRecorder();
        await using var app = await CreateAppAsync(
            database,
            configureServices: services => services.ConfigureDbContext<HortiplannerDbContext>(options => options.AddInterceptors(recorder)));

        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Mint", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();

        var labels = new List<string>();
        for (var i = 0; i < 6; i++)
        {
            var started = Json(await PostForTextAsync(owner, "/api/batches", new
            {
                eventId = Guid.NewGuid(),
                occurredAt = DateTimeOffset.UtcNow,
                plantId,
                quantity = 10,
                source = "Cuttings",
                originCountry = "GB",
                containerKind = "Tray",
            }));
            labels.Add(started.GetProperty("labelCode").GetString()!);
        }

        recorder.Clear();
        using var response = await PostAsync(owner, "/api/labels/sheets", new { kind = "ContainerLabel", targets = labels, sheet = "21", copies = 4 });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var pdfBytes = await response.Content.ReadAsByteArrayAsync(Cancellation);
        Assert.StartsWith("%PDF", Encoding.ASCII.GetString(pdfBytes, 0, 4), StringComparison.Ordinal);

        // Batched sheet loading should run a small constant number of queries, not 8 per container.
        Assert.True(recorder.Commands.Count <= 15, $"Expected <= 15 queries for 6-label sheet, got {recorder.Commands.Count}");

        // 6 trays x 4 copies = 24 labels -> 2 A4 pages on a 21-per-sheet layout.
        using var pdf = PdfDocument.Open(pdfBytes);
        Assert.Equal(2, pdf.NumberOfPages);

        // Picture preview of the first sheet renders valid PNG bytes.
        using var preview = await PostAsync(owner, "/api/labels/sheets", new { kind = "ContainerLabel", targets = labels, sheet = "21", picture = true });
        Assert.Equal(HttpStatusCode.OK, preview.StatusCode);
        Assert.Equal("image/png", preview.Content.Headers.ContentType?.MediaType);
        var pngBytes = await preview.Content.ReadAsByteArrayAsync(Cancellation);
        Assert.True(pngBytes.Length > 1000 && pngBytes[0] == 0x89 && pngBytes[1] == (byte)'P' && pngBytes[2] == (byte)'N' && pngBytes[3] == (byte)'G');
    }

    [Fact]
    public async Task Lifecycles_active_only_matches_full_list_filtered_to_unfinished()
    {
        var recorder = new SqlRecorder();
        await using var app = await CreateAppAsync(
            database,
            configureServices: services => services.ConfigureDbContext<HortiplannerDbContext>(options => options.AddInterceptors(recorder)));
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);

        var finishedPlantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Verbena", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        var heldPlantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Lavender", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();

        var finished = Json(await PostForTextAsync(owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-12), plantId = finishedPlantId, quantity = 10, source = "Cuttings", originCountry = "GB", containerKind = "Tray" }));
        var finishedTray = finished.GetProperty("containerId").GetGuid();
        var finishedBatch = finished.GetProperty("batchId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{finishedTray}/losses", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-11), batchId = finishedBatch, quantity = 10, reason = "Disease" }));

        // Finished parent with a plant health hold whose growing child batch must still show the inherited hold.
        var parent = Json(await PostForTextAsync(owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-10), plantId = heldPlantId, quantity = 20, source = "Cuttings", originCountry = "GB", containerKind = "Tray" }));
        var parentTray = parent.GetProperty("containerId").GetGuid();
        var parentBatch = parent.GetProperty("batchId").GetGuid();
        var child = Json(await PostForTextAsync(owner, "/api/batches", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-6), plantId = heldPlantId, quantity = 12, source = "Cuttings", originCountry = "GB", containerKind = "Tray", parentBatchId = parentBatch }));
        var childBatch = child.GetProperty("batchId").GetGuid();
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{parentTray}/plant-health", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-5), outcome = "Suspected", findings = "Leaf spots on parent tray." }));
        Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{parentTray}/losses", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-4), batchId = parentBatch, quantity = 20, reason = "Disease" }));

        recorder.Clear();
        var activeList = await owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles"), Cancellation);
        var activeEntries = recorder.Entries.ToList();

        // Active-only loading must exclude finished crops' batches and plants from detail/costing queries.
        static bool IsLifecycleDetailQuery(string sql) =>
            sql.Contains("batch_costs", StringComparison.OrdinalIgnoreCase)
            || sql.Contains("received_passports", StringComparison.OrdinalIgnoreCase)
            || sql.Contains("input_uses", StringComparison.OrdinalIgnoreCase)
            || sql.Contains("FROM plants", StringComparison.OrdinalIgnoreCase);

        Assert.Contains(activeEntries, e => IsLifecycleDetailQuery(e.Sql) && e.GuidParams.Contains(childBatch));
        Assert.DoesNotContain(activeEntries, e => IsLifecycleDetailQuery(e.Sql) && e.GuidParams.Contains(finishedBatch));
        Assert.DoesNotContain(activeEntries, e => IsLifecycleDetailQuery(e.Sql) && e.GuidParams.Contains(parentBatch));
        Assert.DoesNotContain(activeEntries, e => IsLifecycleDetailQuery(e.Sql) && e.GuidParams.Contains(finishedPlantId));

        recorder.Clear();
        var fullList = await owner.GetFromJsonAsync<JsonElement>(Route("/api/lifecycles?includeFinished=true"), Cancellation);
        var fullEntries = recorder.Entries.ToList();
        Assert.Contains(fullEntries, e => IsLifecycleDetailQuery(e.Sql) && e.GuidParams.Contains(finishedBatch));
        Assert.Contains(fullEntries, e => IsLifecycleDetailQuery(e.Sql) && e.GuidParams.Contains(parentBatch));

        var expectedActive = fullList.EnumerateArray().Where(item => !item.GetProperty("isFinished").GetBoolean()).ToList();
        Assert.Single(activeList.EnumerateArray());
        Assert.Equal(3, fullList.GetArrayLength());
        Assert.Equal(JsonSerializer.Serialize(expectedActive), JsonSerializer.Serialize(activeList.EnumerateArray().ToList()));
        Assert.Equal(childBatch, activeList[0].GetProperty("id").GetGuid());
        Assert.True(activeList[0].GetProperty("onPlantHealthHold").GetBoolean());
    }

    [Fact]
    public async Task Money_figures_and_csv_run_in_constant_queries_as_batches_grow()
    {
        var recorder = new SqlRecorder();
        await using var app = await CreateAppAsync(
            database,
            configureServices: services => services.ConfigureDbContext<HortiplannerDbContext>(options => options.AddInterceptors(recorder)));
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        await NameNurseryAsync(owner);

        var (plantId, supplierId, customerId, potId) = await SeedMoneyQueryLookupDataAsync(owner);
        await SeedMoneyQueryBatchesAsync(owner, plantId, supplierId, customerId, potId, count: 3);

        var (moneySmall, csvSmall) = await MeasureMoneyQueriesAsync(owner, recorder);

        await SeedMoneyQueryBatchesAsync(owner, plantId, supplierId, customerId, potId, count: 9);

        var (moneyLarge, csvLarge) = await MeasureMoneyQueriesAsync(owner, recorder);

        Assert.Equal(moneySmall, moneyLarge);
        Assert.Equal(csvSmall, csvLarge);
        Assert.True(moneyLarge <= 32, $"Expected constant bulk queries (<= 32) for /api/figures/money with 12 batches, got {moneyLarge}");
        Assert.True(csvLarge <= 28, $"Expected constant bulk queries (<= 28) for /api/figures/money.csv with 12 batches, got {csvLarge}");
    }

    private static async Task<(Guid PlantId, Guid SupplierId, Guid CustomerId, Guid PotId)> SeedMoneyQueryLookupDataAsync(HttpClient owner)
    {
        var plantId = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Lavender", variety = "Hidcote", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();
        var supplierId = Json(await PostForTextAsync(owner, "/api/suppliers", new { name = "Hillside Seeds" })).GetProperty("id").GetGuid();
        var customerId = Json(await PostForTextAsync(owner, "/api/customers", new { name = "Valley Garden Centre", address = "1 High Street" })).GetProperty("id").GetGuid();
        var potId = Json(await PostForTextAsync(owner, "/api/pot-sizes", new { name = "9cm" })).GetProperty("id").GetGuid();
        using var allowance = await owner.PutAsJsonAsync(Route($"/api/pot-sizes/{potId}/allowance"), new { costEach = 0.25m, includesVat = true }, Cancellation);
        Assert.Equal(HttpStatusCode.OK, allowance.StatusCode);
        return (plantId, supplierId, customerId, potId);
    }

    private static async Task SeedMoneyQueryBatchesAsync(HttpClient owner, Guid plantId, Guid supplierId, Guid customerId, Guid potId, int count)
    {
        var purchasedOn = DateOnly.FromDateTime(DateTime.UtcNow).AddDays(-5);
        var purchaseId = Json(await PostForTextAsync(owner, "/api/purchases", new
        {
            supplierId,
            purchasedOn = purchasedOn.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            reference = $"BULK-{Guid.NewGuid():N}"[..14],
            lines = new[]
            {
                new { description = "Lavender seed", kind = "Seed", quantity = 20, netCost = 10.00m, vat = 2.00m },
                new { description = "Lavender plugs", kind = "Plants", quantity = 100, netCost = 20.00m, vat = 4.00m },
            },
        })).GetProperty("id").GetGuid();
        var lines = (await owner.GetFromJsonAsync<JsonElement>(Route($"/api/purchases/{purchaseId}"), Cancellation)).GetProperty("lines").EnumerateArray().ToList();
        var seedStockId = lines.Single(l => string.Equals(l.GetProperty("kind").GetString(), "Seed", StringComparison.Ordinal)).GetProperty("seedStockId").GetGuid();
        var boughtLineId = lines.Single(l => string.Equals(l.GetProperty("kind").GetString(), "Plants", StringComparison.Ordinal)).GetProperty("id").GetGuid();

        for (var i = 0; i < count; i++)
        {
            object payload = (i % 3) switch
            {
                0 => new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-2), plantId, quantity = 20, source = "SeedLot", seedStockId, seedStockUsed = 1m, originCountry = "GB", containerKind = "Tray" },
                1 => new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-2), plantId, quantity = 20, source = "BoughtIn", supplierId, purchaseLineId = boughtLineId, originCountry = "GB", containerKind = "Tray" },
                _ => new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-2), plantId, quantity = 20, source = "SeedLot", originCountry = "GB", containerKind = "Tray", costAmount = 3.00m },
            };
            var started = Json(await PostForTextAsync(owner, "/api/batches", payload));
            var (batchId, trayId) = (started.GetProperty("batchId").GetGuid(), started.GetProperty("containerId").GetGuid());
            Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/batches/{batchId}/costs", new { eventId = Guid.NewGuid(), kind = "Other", answer = "Amount", amount = 1.20m, note = "Feed", occurredAt = DateTimeOffset.UtcNow.AddDays(-1) }));
            var potted = Json(await PostForTextAsync(owner, $"/api/containers/{trayId}/transfer", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow.AddDays(-1), type = "PottedOn", batchId, quantity = 10, containerKind = "PotGroup", potSizeId = potId }));
            var potGroupId = potted.GetProperty("containerId").GetGuid();
            Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, $"/api/containers/{potGroupId}/sold", new { eventId = Guid.NewGuid(), occurredAt = DateTimeOffset.UtcNow, batchId, quantity = 2, priceEach = 4.00m }));
            Assert.Equal(HttpStatusCode.Created, await PostStatusAsync(owner, "/api/invoices", new { customerId, lines = new[] { new { description = "Lavender", quantity = 2, unitPrice = 3.50m, vatRate = 0m, plantId, containerId = potGroupId, batchId } } }));
        }
    }

    private static async Task<(int MoneyQueries, int CsvQueries)> MeasureMoneyQueriesAsync(HttpClient owner, SqlRecorder recorder)
    {
        recorder.Clear();
        using (var moneyRes = await owner.GetAsync(Route("/api/figures/money?started=All"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.OK, moneyRes.StatusCode);
        }

        var moneyQueries = recorder.Commands.Count;

        recorder.Clear();
        using (var csvRes = await owner.GetAsync(Route("/api/figures/money.csv?started=All"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.OK, csvRes.StatusCode);
        }

        return (moneyQueries, recorder.Commands.Count);
    }
}
