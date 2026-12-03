namespace Hortiplanner.Api.Buying;

/// <summary>The words that sit on one line of a page, left to right.</summary>
internal sealed record TextRow(int Page, double Y, IReadOnlyList<TextWord> Words)
{
    public string Text => string.Join(' ', Words.Select(word => word.Text));

    public double Size => Words.Max(word => word.Size);

    /// <summary>The row split where the words are far apart, such as a label on the left and an address on the right.</summary>
    public IReadOnlyList<IReadOnlyList<TextWord>> Segments()
    {
        var segments = new List<IReadOnlyList<TextWord>>();
        var current = new List<TextWord>();

        foreach (var word in Words)
        {
            if (current.Count > 0 && word.Left - current[^1].Right > 1.5 * Size)
            {
                segments.Add(current);
                current = [];
            }

            current.Add(word);
        }

        if (current.Count > 0)
        {
            segments.Add(current);
        }

        return segments;
    }

    public static string TextOf(IEnumerable<TextWord> words) => string.Join(' ', words.Select(word => word.Text));
}
