namespace Hortiplanner.Api.Lookup;

/// <summary>How large a copy of a photo a screen asks for. Left out, the photo comes as it was taken.</summary>
internal enum PictureSize
{
    /// <summary>For thumbnails, which are never more than a few centimetres across: 240 pixels on the shorter side.</summary>
    Small,

    /// <summary>For the faint photo behind a card: 800 pixels on the longer side.</summary>
    Medium,
}
