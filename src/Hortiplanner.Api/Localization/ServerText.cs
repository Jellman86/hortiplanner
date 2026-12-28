using System.Collections.Frozen;
using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Hortiplanner.Api.Localization;

/// <summary>
/// Loads embedded JSON translation catalogs for server-generated on-screen copy (alerts, inspection
/// readiness, passport origin explanations, lifecycle timelines, work refusals and assistant fallbacks).
/// Never used for statutory documents, printed labels, exported spreadsheets or database storage.
/// </summary>
internal static class ServerText
{
    private sealed record Catalog(
        FrozenDictionary<string, string> Strings,
        FrozenDictionary<string, FrozenDictionary<string, string>> Plurals,
        FrozenDictionary<string, JsonElement> Raw);

    private static readonly FrozenDictionary<string, Catalog> Catalogs = LoadAll();
    private static readonly Catalog EnglishCatalog = Catalogs[AppLanguage.English];

    internal static IReadOnlyCollection<string> LoadedLanguages => Catalogs.Keys;

    internal static IReadOnlyDictionary<string, JsonElement>? RawCatalog(string lang) =>
        Catalogs.TryGetValue(lang, out var catalog) ? catalog.Raw : null;

    internal static string Get(string lang, string key)
    {
        if (Catalogs.TryGetValue(lang, out var catalog) && catalog.Strings.TryGetValue(key, out var value))
        {
            return value;
        }

        return EnglishCatalog.Strings.TryGetValue(key, out var fallback) ? fallback : key;
    }

    internal static string Format(string lang, string key, params (string Name, object? Value)[] args) =>
        Interpolate(Get(lang, key), lang, args);

    /// <summary>A message in the language of the request being answered.</summary>
    internal static string Say(string key, params (string Name, object? Value)[] args) =>
        Format(AppLanguage.Current, key, args);

    /// <summary>A message about a number of things, in the language of the request being answered.</summary>
    internal static string SayCount(string key, int count, params (string Name, object? Value)[] args) =>
        Plural(AppLanguage.Current, key, count, args);

    /// <summary>Puts whole sentences one after another. Japanese and Chinese leave no space between them.</summary>
    internal static string Sentences(string lang, params string?[] sentences) =>
        string.Join(lang is "ja" or "zh" ? string.Empty : " ", sentences.Where(sentence => !string.IsNullOrEmpty(sentence)));

    /// <summary>A few names in a row, then how many more there are.</summary>
    internal static string FirstNames(string lang, IReadOnlyCollection<string> names, int most = 3, string moreKey = "list.andMore")
    {
        var shown = string.Join(lang is "ja" or "zh" ? "、" : ", ", names.Take(most));
        return names.Count > most ? Plural(lang, moreKey, names.Count - most, ("names", shown)) : shown;
    }

    /// <summary>
    /// Words kept in the records in English, in the language of the request being answered. Only a sentence this
    /// application wrote is changed: one of the English messages under <paramref name="prefix"/>, with its values.
    /// </summary>
    internal static string? InCurrentLanguage(string prefix, string? kept)
    {
        if (string.IsNullOrEmpty(kept) || string.Equals(AppLanguage.Current, AppLanguage.English, StringComparison.Ordinal))
        {
            return kept;
        }

        foreach (var (key, english) in EnglishCatalog.Strings
            .Where(item => item.Key.StartsWith(prefix, StringComparison.Ordinal))
            .OrderByDescending(item => item.Value.Length))
        {
            var match = Regex.Match(kept, KeptPattern(english), RegexOptions.CultureInvariant | RegexOptions.ExplicitCapture, TimeSpan.FromSeconds(1));
            if (match.Success)
            {
                return Say(key, [.. match.Groups.Values.Skip(1).Select(group => (group.Name, (object?)group.Value))]);
            }
        }

        return kept;
    }

    private static string KeptPattern(string english) =>
        $"^{string.Join(string.Empty, Regex.Split(english, @"(?<value>\{\w+\})", RegexOptions.ExplicitCapture, TimeSpan.FromSeconds(1)).Select(part => part.StartsWith('{') ? $"(?<{part.Trim('{', '}')}>.+)" : Regex.Escape(part)))}$";

    internal static string Plural(string lang, string key, int count, params (string Name, object? Value)[] args)
    {
        var template = ResolvePluralTemplate(lang, key, count, AppLanguage.PluralCategory(lang, count));
        var countText = count.ToString(CultureInfo.InvariantCulture);
        var all = new (string Name, object? Value)[args.Length + 1];
        all[0] = ("count", countText);
        Array.Copy(args, 0, all, 1, args.Length);
        return Interpolate(template, lang, all);
    }

    internal static string PluralDecimal(string lang, string key, decimal amount, string format = "0.##", params (string Name, object? Value)[] args)
    {
        var template = ResolvePluralTemplate(lang, key, amount == 0m ? 0 : null, AppLanguage.PluralCategory(lang, amount));
        var amountText = AppLanguage.FormatQuantity(amount, lang, format);
        var all = new (string Name, object? Value)[args.Length + 1];
        all[0] = ("count", amountText);
        Array.Copy(args, 0, all, 1, args.Length);
        return Interpolate(template, lang, all);
    }

    /// <summary>Joins up to 3 names cleanly, summarising further items with the localised "other" count.</summary>
    internal static string JoinNames(string lang, IReadOnlyList<string> names, string otherPluralKey) => names.Count switch
    {
        0 => string.Empty,
        1 => names[0],
        2 => Format(lang, "list.two", ("a", names[0]), ("b", names[1])),
        3 => Format(lang, "list.three", ("a", names[0]), ("b", names[1]), ("c", names[2])),
        _ => Format(lang, "list.more",
            ("a", names[0]),
            ("b", names[1]),
            ("rest", Plural(lang, otherPluralKey, names.Count - 2))),
    };

    private static string ResolvePluralTemplate(string lang, string key, int? exactInt, string category)
    {
        if (Catalogs.TryGetValue(lang, out var catalog) && catalog.Plurals.TryGetValue(key, out var forms))
        {
            if (exactInt == 0 && forms.TryGetValue("zero", out var zeroForm))
            {
                return zeroForm;
            }

            if (forms.TryGetValue(category, out var matched))
            {
                return matched;
            }

            if (forms.TryGetValue("other", out var other))
            {
                return other;
            }
        }

        if (EnglishCatalog.Plurals.TryGetValue(key, out var enForms))
        {
            var enCategory = exactInt is { } count ? AppLanguage.PluralCategory(AppLanguage.English, count) : "other";
            if (exactInt == 0 && enForms.TryGetValue("zero", out var enZero))
            {
                return enZero;
            }

            return enForms.TryGetValue(enCategory, out var enMatched)
                ? enMatched
                : enForms.GetValueOrDefault("other", key);
        }

        return key;
    }

    private static string Interpolate(string template, string lang, (string Name, object? Value)[] args)
    {
        if (args.Length == 0 || !template.Contains('{', StringComparison.Ordinal))
        {
            return template;
        }

        var result = template;
        var culture = string.Equals(lang, AppLanguage.English, StringComparison.Ordinal)
            ? CultureInfo.InvariantCulture
            : AppLanguage.Culture(lang);

        foreach (var (name, value) in args)
        {
            var text = value switch
            {
                null => string.Empty,
                string s => s,
                IFormattable f => f.ToString(null, culture),
                _ => value.ToString() ?? string.Empty,
            };
            result = result.Replace($"{{{name}}}", text, StringComparison.Ordinal);
        }

        return result;
    }

    private static FrozenDictionary<string, Catalog> LoadAll()
    {
        var assembly = typeof(ServerText).Assembly;
        var prefix = "Localization.";
        var suffix = ".json";
        var loaded = new Dictionary<string, Catalog>(StringComparer.Ordinal);

        foreach (var resourceName in assembly.GetManifestResourceNames())
        {
            if (!resourceName.StartsWith(prefix, StringComparison.Ordinal)
                || !resourceName.EndsWith(suffix, StringComparison.Ordinal))
            {
                continue;
            }

            var code = resourceName[prefix.Length..^suffix.Length];
            using var stream = assembly.GetManifestResourceStream(resourceName);
            if (stream is null)
            {
                continue;
            }

            using var reader = new StreamReader(stream, Encoding.UTF8);
            using var doc = JsonDocument.Parse(reader.ReadToEnd());

            var strings = new Dictionary<string, string>(StringComparer.Ordinal);
            var plurals = new Dictionary<string, FrozenDictionary<string, string>>(StringComparer.Ordinal);
            var raw = new Dictionary<string, JsonElement>(StringComparer.Ordinal);

            foreach (var prop in doc.RootElement.EnumerateObject())
            {
                raw[prop.Name] = prop.Value.Clone();
                if (prop.Value.ValueKind == JsonValueKind.String)
                {
                    strings[prop.Name] = prop.Value.GetString() ?? string.Empty;
                }
                else if (prop.Value.ValueKind == JsonValueKind.Object)
                {
                    var forms = new Dictionary<string, string>(StringComparer.Ordinal);
                    foreach (var form in prop.Value.EnumerateObject())
                    {
                        if (form.Value.ValueKind == JsonValueKind.String)
                        {
                            forms[form.Name] = form.Value.GetString() ?? string.Empty;
                        }
                    }

                    plurals[prop.Name] = forms.ToFrozenDictionary(StringComparer.Ordinal);
                }
            }

            loaded[code] = new Catalog(
                strings.ToFrozenDictionary(StringComparer.Ordinal),
                plurals.ToFrozenDictionary(StringComparer.Ordinal),
                raw.ToFrozenDictionary(StringComparer.Ordinal));
        }

        return loaded.ToFrozenDictionary(StringComparer.Ordinal);
    }
}
