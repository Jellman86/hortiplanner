namespace Hortiplanner.Api.Operations;

internal static class TextPattern
{
    /// <summary>
    /// How long one text match may take, in milliseconds. It stops a runaway pattern. It's clock time, so it must also be
    /// longer than a busy server can pause in the middle of a short match, or an ordinary page answers with an error.
    /// </summary>
    internal const int TimeLimit = 2000;
}
