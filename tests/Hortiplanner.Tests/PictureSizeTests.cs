using System.Net;
using System.Net.Http.Headers;
using Hortiplanner.Api.Lookup;
using SkiaSharp;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

// Production shows a photo of every crop and of the places they grow, each a few centimetres across. Lists ask for a
// small copy, a card's faint background a medium one, and the whole photo is still there for anyone who opens it.
public sealed class PictureSizeTests(PostgresFixture database)
{
    /// <summary>A photo as a phone app uploads it: 1600 by 1200, optionally with the camera's "turn this" note.</summary>
    private static byte[] Photo(int width = 1600, int height = 1200, ushort? orientation = null)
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
        var jpeg = encoded.ToArray();
        return orientation is { } turn ? WithOrientation(jpeg, turn) : jpeg;
    }

    /// <summary>Adds an EXIF block holding only the orientation, straight after the JPEG's start marker.</summary>
    private static byte[] WithOrientation(byte[] jpeg, ushort orientation)
    {
        byte[] tiff =
        [
            0x4D, 0x4D, 0x00, 0x2A, 0x00, 0x00, 0x00, 0x08,
            0x00, 0x01,
            0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, (byte)(orientation >> 8), (byte)orientation, 0x00, 0x00,
            0x00, 0x00, 0x00, 0x00,
        ];
        byte[] exif = [.. "Exif\0\0"u8, .. tiff];
        var length = exif.Length + 2;
        return [jpeg[0], jpeg[1], 0xFF, 0xE1, (byte)(length >> 8), (byte)length, .. exif, .. jpeg[2..]];
    }

    /// <summary>A black and white PNG of one colour, written by hand so the test never holds the whole picture.</summary>
    private static byte[] PlainPng(int width, int height)
    {
        using var file = new MemoryStream();
        file.Write([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

        var header = new byte[13];
        System.Buffers.Binary.BinaryPrimitives.WriteInt32BigEndian(header, width);
        System.Buffers.Binary.BinaryPrimitives.WriteInt32BigEndian(header.AsSpan(4), height);
        header[8] = 1; // one bit for each pixel, greyscale
        WriteChunk(file, "IHDR"u8, header);

        using (var pixels = new MemoryStream())
        {
            using (var squeezed = new System.IO.Compression.ZLibStream(pixels, System.IO.Compression.CompressionLevel.Fastest, leaveOpen: true))
            {
                var row = new byte[1 + ((width + 7) / 8)];
                for (var line = 0; line < height; line++)
                {
                    squeezed.Write(row);
                }
            }

            WriteChunk(file, "IDAT"u8, pixels.ToArray());
        }

        WriteChunk(file, "IEND"u8, []);
        return file.ToArray();
    }

    private static void WriteChunk(Stream file, ReadOnlySpan<byte> type, ReadOnlySpan<byte> body)
    {
        Span<byte> number = stackalloc byte[4];
        System.Buffers.Binary.BinaryPrimitives.WriteInt32BigEndian(number, body.Length);
        file.Write(number);
        byte[] checkedPart = [.. type, .. body];
        file.Write(checkedPart);
        System.Buffers.Binary.BinaryPrimitives.WriteUInt32BigEndian(number, Crc32(checkedPart));
        file.Write(number);
    }

    private static uint Crc32(byte[] bytes)
    {
        var crc = 0xFFFFFFFFu;
        foreach (var value in bytes)
        {
            crc ^= value;
            for (var bit = 0; bit < 8; bit++)
            {
                crc = (crc & 1) != 0 ? (crc >> 1) ^ 0xEDB88320u : crc >> 1;
            }
        }

        return ~crc;
    }

    private static (int Width, int Height) SizeOf(byte[] picture)
    {
        using var codec = SKCodec.Create(new MemoryStream(picture));
        return (codec.Info.Width, codec.Info.Height);
    }

    [Fact]
    public void A_small_copy_keeps_240_pixels_on_its_shorter_side_and_a_medium_one_800_on_its_longer()
    {
        var original = new ImageFile(Photo(), "image/jpeg");

        var small = PictureSizes.Shrink(original, PictureSize.Small);
        var medium = PictureSizes.Shrink(original, PictureSize.Medium);

        Assert.NotNull(small);
        Assert.Equal("image/jpeg", small.ContentType);
        Assert.Equal((320, 240), SizeOf(small.Content));
        Assert.NotNull(medium);
        Assert.Equal((800, 600), SizeOf(medium.Content));
        Assert.True(small.Content.Length < medium.Content.Length);
        Assert.True(medium.Content.Length < original.Content.Length);
    }

    [Fact]
    public void A_copy_stands_the_way_the_camera_said_to_hold_the_photo()
    {
        // Taken on its side: stored 1600 wide, shown 1200 wide and 1600 tall.
        var copy = PictureSizes.Shrink(new ImageFile(Photo(orientation: 6), "image/jpeg"), PictureSize.Small);

        Assert.NotNull(copy);
        Assert.Equal((240, 320), SizeOf(copy.Content));
    }

    [Fact]
    public void A_photo_already_small_enough_or_unreadable_is_left_as_it_is()
    {
        Assert.Null(PictureSizes.Shrink(new ImageFile(Photo(300, 200), "image/jpeg"), PictureSize.Small));
        Assert.Null(PictureSizes.Shrink(new ImageFile(Photo(700, 500), "image/jpeg"), PictureSize.Medium));
        Assert.Null(PictureSizes.Shrink(new ImageFile([0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3], "image/jpeg"), PictureSize.Small));
    }

    [Fact]
    public void A_long_thin_photo_is_shrunk_along_its_length_too()
    {
        var copy = PictureSizes.Shrink(new ImageFile(Photo(8000, 400), "image/jpeg"), PictureSize.Small);

        Assert.NotNull(copy);
        Assert.Equal((960, 48), SizeOf(copy.Content));
    }

    [Fact]
    public async Task A_small_file_holding_a_vast_picture_is_sent_as_it_is_rather_than_read()
    {
        // A plain 20,000 pixel square: under a megabyte as a PNG, 1.6 GB once read.
        var png = PlainPng(20_000, 20_000);
        Assert.True(png.Length < 1_000_000);
        Assert.Equal((20_000, 20_000), SizeOf(png));

        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var bench = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Bench 3", kind = "Site" })).GetProperty("id").GetGuid();
        using var content = new ByteArrayContent(png);
        using var added = await owner.PostAsync(Route($"/api/catalogue-photos/Location/{bench}"), content, Cancellation);
        Assert.Equal(HttpStatusCode.Created, added.StatusCode);

        using var deadline = CancellationTokenSource.CreateLinkedTokenSource(Cancellation);
        deadline.CancelAfter(TimeSpan.FromSeconds(5));
        using var response = await owner.GetAsync(Route($"{added.Headers.Location}?size=Small"), deadline.Token);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("image/png", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal(png, await response.Content.ReadAsByteArrayAsync(deadline.Token));
    }

    [Fact]
    public void A_photo_cut_short_is_sent_as_it_is_rather_than_as_a_part_drawn_copy()
    {
        var whole = Photo();
        var cut = whole[..(whole.Length / 2)];

        Assert.Equal((1600, 1200), SizeOf(cut));
        Assert.Null(PictureSizes.Shrink(new ImageFile(cut, "image/jpeg"), PictureSize.Small));
    }

    [Fact]
    public async Task A_place_photo_comes_whole_or_as_a_smaller_copy_and_each_is_kept_for_a_year()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var bench = Json(await PostForTextAsync(owner, "/api/locations", new { name = "Bench 3", kind = "Site" })).GetProperty("id").GetGuid();
        var photo = Photo();
        using (var content = new ByteArrayContent(photo))
        using (var added = await owner.PostAsync(Route($"/api/catalogue-photos/Location/{bench}"), content, Cancellation))
        {
            Assert.Equal(HttpStatusCode.Created, added.StatusCode);
        }

        var id = Json(await (await owner.GetAsync(Route("/api/locations"), Cancellation)).Content.ReadAsStringAsync(Cancellation))
            .EnumerateArray().Single(place => place.GetProperty("id").GetGuid() == bench).GetProperty("photoIds")[0].GetGuid();

        using var whole = await owner.GetAsync(Route($"/api/catalogue-photos/{id}"), Cancellation);
        Assert.Equal(photo, await whole.Content.ReadAsByteArrayAsync(Cancellation));

        using var small = await owner.GetAsync(Route($"/api/catalogue-photos/{id}?size=Small"), Cancellation);
        Assert.Equal(HttpStatusCode.OK, small.StatusCode);
        Assert.Equal("image/jpeg", small.Content.Headers.ContentType?.MediaType);
        Assert.Equal((320, 240), SizeOf(await small.Content.ReadAsByteArrayAsync(Cancellation)));
        Assert.Equal(TimeSpan.FromDays(365), small.Headers.CacheControl?.MaxAge);

        using var medium = await owner.GetAsync(Route($"/api/catalogue-photos/{id}?size=Medium"), Cancellation);
        Assert.Equal((800, 600), SizeOf(await medium.Content.ReadAsByteArrayAsync(Cancellation)));

        using var missing = await owner.GetAsync(Route($"/api/catalogue-photos/{Guid.CreateVersion7()}?size=Small"), Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
        using var unknown = await owner.GetAsync(Route($"/api/catalogue-photos/{id}?size=Huge"), Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, unknown.StatusCode);
        using var numbered = await owner.GetAsync(Route($"/api/catalogue-photos/{id}?size=42"), Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, numbered.StatusCode);
    }

    [Fact]
    public async Task A_plants_main_picture_is_checked_each_time_and_only_sent_again_when_it_changes()
    {
        await using var app = await CreateAppAsync(database);
        using var owner = Client(app);
        using var key = new TestAuthenticator();
        await SetUpOwnerAsync(owner, key);
        var plant = Json(await PostForTextAsync(owner, "/api/plants", new { commonName = "Foxglove", xylellaHost = false, protectedVariety = false })).GetProperty("id").GetGuid();

        async Task<Guid> AddAsync(byte[] body)
        {
            using var content = new ByteArrayContent(body);
            using var added = await owner.PostAsync(Route($"/api/plants/{plant}/photos?kind=Flower"), content, Cancellation);
            Assert.Equal(HttpStatusCode.Created, added.StatusCode);
            return Json(await added.Content.ReadAsStringAsync(Cancellation)).GetProperty("id").GetGuid();
        }

        async Task<HttpResponseMessage> ThumbAsync(EntityTagHeaderValue? had = null)
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, Route($"/api/plants/{plant}/photo?size=Small"));
            if (had is not null)
            {
                request.Headers.IfNoneMatch.Add(had);
            }

            return await owner.SendAsync(request, Cancellation);
        }

        await AddAsync(Photo());
        using (var numbered = await owner.GetAsync(Route($"/api/plants/{plant}/photo?size=42"), Cancellation))
        {
            Assert.Equal(HttpStatusCode.BadRequest, numbered.StatusCode);
        }

        using var first = await ThumbAsync();
        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        Assert.True(first.Headers.CacheControl?.NoCache);
        Assert.Equal((320, 240), SizeOf(await first.Content.ReadAsByteArrayAsync(Cancellation)));
        var tag = first.Headers.ETag;
        Assert.NotNull(tag);

        using (var again = await ThumbAsync(tag))
        {
            Assert.Equal(HttpStatusCode.NotModified, again.StatusCode);
            Assert.Empty(await again.Content.ReadAsByteArrayAsync(Cancellation));
        }

        // A different main picture is a different version, so the browser's copy is replaced.
        var foliage = await AddAsync(Photo(1200, 1600));
        using (var main = await owner.PutAsync(Route($"/api/plant-photos/{foliage}/main"), null, Cancellation))
        {
            Assert.Equal(HttpStatusCode.NoContent, main.StatusCode);
        }

        using var changed = await ThumbAsync(tag);
        Assert.Equal(HttpStatusCode.OK, changed.StatusCode);
        Assert.NotEqual(tag, changed.Headers.ETag);
        Assert.Equal((240, 320), SizeOf(await changed.Content.ReadAsByteArrayAsync(Cancellation)));
    }
}
