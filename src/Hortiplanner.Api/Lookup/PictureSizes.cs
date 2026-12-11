using Microsoft.Extensions.Caching.Memory;
using Microsoft.Net.Http.Headers;
using SkiaSharp;

namespace Hortiplanner.Api.Lookup;

/// <summary>
/// Serves photos at the size a screen shows them. Production shows a photo of every crop and of the places they grow,
/// each a few centimetres across, and sending every photo whole made the screen slow on a phone. Each smaller copy is
/// made the first time it is asked for and kept in memory; photos never change once taken, so a copy never goes stale.
/// </summary>
internal sealed class PictureSizes : IDisposable
{
    private const int SmallShorterSide = 240;
    private const int SmallLongerSide = 960;
    private const int MediumLongerSide = 800;
    private const int Quality = 80;

    // A small file can hold a vast picture. Bound the source dimensions and the decoded 32-bit bitmap separately,
    // since JPEGs can be read at a fraction of their original size.
    private const long MostSourcePixels = 40_000_000;
    private const long MostPixelsRead = 16_000_000;

    // Roughly two thousand thumbnails, or five hundred backgrounds.
    private readonly MemoryCache copies = new(new MemoryCacheOptions { SizeLimit = 48L * 1024 * 1024 });

    // Each photo being shrunk holds a decoded picture in memory, so only a few are shrunk at once.
    private readonly SemaphoreSlim shrinking = new(Math.Clamp(Environment.ProcessorCount, 1, 4));

    /// <summary>
    /// Answers with the photo at the size asked for. The key names one photo whose content never changes, such as its
    /// id, so it serves as the photo's version too: a browser that already has it is told so without the photo being
    /// read again.
    /// </summary>
    public async Task<IResult> ServeAsync(
        HttpContext context,
        string key,
        PictureSize? size,
        bool permanent,
        Func<CancellationToken, Task<ImageFile?>> load,
        CancellationToken cancellationToken)
    {
        var tag = new EntityTagHeaderValue($"\"{key}-{size?.ToString().ToLowerInvariant() ?? "full"}\"");
        context.Response.Headers.XContentTypeOptions = "nosniff";
        context.Response.Headers.CacheControl = SpeciesEndpoints.CacheControl(permanent);

        if (AlreadyHas(context.Request, tag))
        {
            context.Response.Headers.ETag = tag.ToString();
            return TypedResults.StatusCode(StatusCodes.Status304NotModified);
        }

        var image = size is { } wanted
            ? await CopyAsync(key, wanted, load, cancellationToken)
            : await load(cancellationToken);

        return image is null
            ? TypedResults.NotFound()
            : TypedResults.File(image.Content, image.ContentType, entityTag: tag);
    }

    /// <summary>
    /// Whether the size asked for is one this serves. A number such as 42 reads as a size but names none, and would
    /// otherwise be shrunk and kept as a copy of its own, so it is turned away before any photo is looked up.
    /// </summary>
    public static bool IsKnown(PictureSize? size) => size is not { } asked || Enum.IsDefined(asked);

    private static bool AlreadyHas(HttpRequest request, EntityTagHeaderValue tag) =>
        EntityTagHeaderValue.TryParseList(request.Headers.IfNoneMatch, out var tags)
        && tags.Any(sent => sent.Equals(EntityTagHeaderValue.Any) || sent.Compare(tag, useStrongComparison: false));

    private async Task<ImageFile?> CopyAsync(string key, PictureSize size, Func<CancellationToken, Task<ImageFile?>> load, CancellationToken cancellationToken)
    {
        var cacheKey = (key, size);

        if (copies.TryGetValue(cacheKey, out ImageFile? kept))
        {
            return kept;
        }

        await shrinking.WaitAsync(cancellationToken);

        try
        {
            // Another request may have made it while this one waited.
            if (copies.TryGetValue(cacheKey, out kept))
            {
                return kept;
            }

            if (await load(cancellationToken) is not { } original)
            {
                return null;
            }

            var copy = Shrink(original, size) ?? original;
            copies.Set(cacheKey, copy, new MemoryCacheEntryOptions { Size = copy.Content.Length, SlidingExpiration = TimeSpan.FromDays(1) });
            return copy;
        }
        finally
        {
            shrinking.Release();
        }
    }

    /// <summary>A smaller copy, turned the way the camera said to hold it, or null where the original will do: it is already small enough, or isn't a picture this can read.</summary>
    internal static ImageFile? Shrink(ImageFile original, PictureSize size)
    {
        using var data = SKData.CreateCopy(original.Content);
        using var codec = SKCodec.Create(data);

        if (codec is null || codec.Info.Width <= 0 || codec.Info.Height <= 0
            || (long)codec.Info.Width * codec.Info.Height > MostSourcePixels)
        {
            return null;
        }

        var origin = codec.EncodedOrigin;
        var turned = origin is SKEncodedOrigin.LeftTop or SKEncodedOrigin.RightTop or SKEncodedOrigin.RightBottom or SKEncodedOrigin.LeftBottom;
        var shownWidth = turned ? codec.Info.Height : codec.Info.Width;
        var shownHeight = turned ? codec.Info.Width : codec.Info.Height;
        var scale = size == PictureSize.Small
            ? Math.Min((double)SmallShorterSide / Math.Min(shownWidth, shownHeight), (double)SmallLongerSide / Math.Max(shownWidth, shownHeight))
            : (double)MediumLongerSide / Math.Max(shownWidth, shownHeight);

        if (scale >= 1)
        {
            return null;
        }

        var width = Math.Max(1, (int)Math.Round(shownWidth * scale));
        var height = Math.Max(1, (int)Math.Round(shownHeight * scale));
        var opaque = codec.Info.AlphaType == SKAlphaType.Opaque;
        var alpha = opaque ? SKAlphaType.Opaque : SKAlphaType.Premul;
        using var srgb = SKColorSpace.CreateSrgb();

        using var source = Decode(codec, turned ? height : width, turned ? width : height, alpha, srgb);

        if (source is null)
        {
            return null;
        }

        using var target = new SKBitmap(new SKImageInfo(width, height, SKImageInfo.PlatformColorType, alpha, srgb));
        using (var canvas = new SKCanvas(target))
        using (var picture = SKImage.FromBitmap(source))
        {
            canvas.Clear(SKColors.Transparent);
            canvas.SetMatrix(Orientation(origin, width, height));
            var drawn = turned ? SKRect.Create(height, width) : SKRect.Create(width, height);
            canvas.DrawImage(picture, drawn, new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
        }

        using var shrunk = SKImage.FromBitmap(target);
        using var encoded = shrunk.Encode(opaque ? SKEncodedImageFormat.Jpeg : SKEncodedImageFormat.Webp, Quality);

        if (encoded is null || encoded.Size >= original.Content.Length)
        {
            return null;
        }

        return new ImageFile(encoded.ToArray(), opaque ? "image/jpeg" : "image/webp");
    }

    /// <summary>Reads the picture, at a fraction of its size where the format allows (as JPEG does) without going below what is needed.</summary>
    private static SKBitmap? Decode(SKCodec codec, int neededWidth, int neededHeight, SKAlphaType alpha, SKColorSpace colorSpace)
    {
        var scale = (float)Math.Max((double)neededWidth / codec.Info.Width, (double)neededHeight / codec.Info.Height);
        var dimensions = codec.GetScaledDimensions(scale);
        if (dimensions.Width < neededWidth || dimensions.Height < neededHeight)
        {
            dimensions = codec.GetScaledDimensions(Math.Min(1, scale * 2));
        }

        if ((long)dimensions.Width * dimensions.Height > MostPixelsRead)
        {
            return null;
        }

        var info = new SKImageInfo(dimensions.Width, dimensions.Height, SKImageInfo.PlatformColorType, alpha, colorSpace);
        var bitmap = new SKBitmap(info);

        // A picture cut short would make a copy with a grey or missing part, so only a whole one is shrunk.
        if (bitmap.GetPixels() != IntPtr.Zero && codec.GetPixels(info, bitmap.GetPixels()) == SKCodecResult.Success)
        {
            return bitmap;
        }

        bitmap.Dispose();
        return null;
    }

    /// <summary>Turns and flips the picture as its camera recorded, so the copy stands the way the original is shown.</summary>
    private static SKMatrix Orientation(SKEncodedOrigin origin, int width, int height) => origin switch
    {
        SKEncodedOrigin.TopRight => new SKMatrix(-1, 0, width, 0, 1, 0, 0, 0, 1),
        SKEncodedOrigin.BottomRight => new SKMatrix(-1, 0, width, 0, -1, height, 0, 0, 1),
        SKEncodedOrigin.BottomLeft => new SKMatrix(1, 0, 0, 0, -1, height, 0, 0, 1),
        SKEncodedOrigin.LeftTop => new SKMatrix(0, 1, 0, 1, 0, 0, 0, 0, 1),
        SKEncodedOrigin.RightTop => new SKMatrix(0, -1, width, 1, 0, 0, 0, 0, 1),
        SKEncodedOrigin.RightBottom => new SKMatrix(0, -1, width, -1, 0, height, 0, 0, 1),
        SKEncodedOrigin.LeftBottom => new SKMatrix(0, 1, 0, -1, 0, height, 0, 0, 1),
        _ => SKMatrix.Identity,
    };

    public void Dispose()
    {
        copies.Dispose();
        shrinking.Dispose();
    }
}
