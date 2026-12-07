namespace Hortiplanner.Api.Buying;

/// <summary>A word on an invoice page, where it sits and how big its text is.</summary>
internal sealed record TextWord(string Text, double Left, double Right, double Bottom, double Size)
{
    public double Width => Right - Left;
}
