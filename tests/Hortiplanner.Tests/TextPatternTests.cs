using System.Reflection;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Operations;
using Xunit;

namespace Hortiplanner.Tests;

public sealed class TextPatternTests
{
    // A limit is measured by the clock, so it also counts time when a busy server isn't running the match at all.
    // Pauses of 1.2 seconds were measured on a loaded machine, and a limit below that turned an ordinary page into an error.
    [Fact]
    public void Every_text_pattern_allows_for_a_busy_server()
    {
        const BindingFlags AnyStatic = BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly;
        var patterns = typeof(Program).Assembly.GetTypes()
            .Where(type => type.Namespace?.StartsWith("Hortiplanner.", StringComparison.Ordinal) == true)
            .SelectMany(type => type.GetMethods(AnyStatic))
            .Where(method => method.ReturnType == typeof(Regex) && method.GetParameters().Length == 0)
            .Select(method => (Name: $"{method.DeclaringType!.Name}.{method.Name}", Limit: ((Regex)method.Invoke(null, null)!).MatchTimeout))
            .ToList();

        Assert.True(patterns.Count > 100, $"Only {patterns.Count} patterns were found.");
        Assert.Empty(patterns.Where(pattern => pattern.Limit != TimeSpan.FromMilliseconds(TextPattern.TimeLimit)).Select(pattern => $"{pattern.Name}: {pattern.Limit.TotalMilliseconds} ms"));
        Assert.True(TextPattern.TimeLimit >= 2000);
    }
}
