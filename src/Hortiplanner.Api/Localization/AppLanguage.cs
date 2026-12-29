using System.Collections.Frozen;
using System.Globalization;
using Microsoft.Net.Http.Headers;

namespace Hortiplanner.Api.Localization;

/// <summary>
/// Resolves the active UI language from HTTP <c>Accept-Language</c> headers, provides CLDR plural
/// category selection (including Polish and Russian 4-form rules), and formats locale-aware dates,
/// numbers and GBP amounts while keeping UK time and pounds sterling.
/// </summary>
internal static class AppLanguage
{
    internal const string English = "en";

    internal static readonly string[] AllCodes = ["en", "de", "es", "fr", "it", "ja", "pl", "pt", "ru", "vi", "zh"];

    private static readonly FrozenSet<string> SupportedSet = AllCodes.ToFrozenSet(StringComparer.Ordinal);

    private static readonly FrozenDictionary<string, CultureInfo> Cultures = new Dictionary<string, CultureInfo>(StringComparer.Ordinal)
    {
        ["en"] = CultureInfo.GetCultureInfo("en-GB"),
        ["de"] = CultureInfo.GetCultureInfo("de"),
        ["es"] = CultureInfo.GetCultureInfo("es"),
        ["fr"] = CultureInfo.GetCultureInfo("fr"),
        ["it"] = CultureInfo.GetCultureInfo("it"),
        ["ja"] = CultureInfo.GetCultureInfo("ja"),
        ["pl"] = CultureInfo.GetCultureInfo("pl"),
        ["pt"] = CultureInfo.GetCultureInfo("pt-PT"),
        ["ru"] = CultureInfo.GetCultureInfo("ru"),
        ["vi"] = CultureInfo.GetCultureInfo("vi"),
        ["zh"] = CultureInfo.GetCultureInfo("zh-Hans"),
    }.ToFrozenDictionary(StringComparer.Ordinal);

    private static readonly FrozenDictionary<string, string> PromptNames = new Dictionary<string, string>(StringComparer.Ordinal)
    {
        ["en"] = "plain UK English",
        ["de"] = "German (Deutsch)",
        ["es"] = "Spanish (Español)",
        ["fr"] = "French (Français)",
        ["it"] = "Italian (Italiano)",
        ["ja"] = "Japanese (日本語)",
        ["pl"] = "Polish (Polski)",
        ["pt"] = "European Portuguese (português europeu)",
        ["ru"] = "Russian (Русский)",
        ["vi"] = "Vietnamese (Tiếng Việt)",
        ["zh"] = "Simplified Chinese (简体中文)",
    }.ToFrozenDictionary(StringComparer.Ordinal);

    private static readonly AsyncLocal<string?> CurrentLanguage = new();

    /// <summary>
    /// The language of the request being answered, or English outside one (emails, background work and tests).
    /// For messages made deep inside a request. A piece of code that is handed a language uses that instead.
    /// </summary>
    internal static string Current => CurrentLanguage.Value ?? English;

    /// <summary>Remembers the language each request asks for, so any message made while answering it can be in that language.</summary>
    internal static IApplicationBuilder UseRequestLanguage(this IApplicationBuilder app) => app.Use(async (context, next) =>
    {
        // Being async keeps the language inside this request: whoever called it still has their own.
        CurrentLanguage.Value = Resolve(context);
        await next(context);
    });

    internal static string Resolve(HttpContext? http) =>
        http is null ? English : Resolve(http.Request.Headers.AcceptLanguage.ToString());

    internal static string Resolve(string? acceptLanguage)
    {
        if (string.IsNullOrWhiteSpace(acceptLanguage))
        {
            return English;
        }

        if (!StringWithQualityHeaderValue.TryParseList([acceptLanguage], out var parsed) || parsed.Count == 0)
        {
            return Normalize(acceptLanguage) ?? English;
        }

        foreach (var item in parsed
            .Where(header => header.Quality is null or > 0)
            .OrderByDescending(header => header.Quality ?? 1.0))
        {
            var code = Normalize(item.Value.Value);
            if (code is not null)
            {
                return code;
            }
        }

        return English;
    }

    internal static string? Normalize(string? tag)
    {
        if (string.IsNullOrWhiteSpace(tag))
        {
            return null;
        }

        var trimmed = tag.Trim();
        var sep = trimmed.IndexOfAny(['-', '_']);
        var primary = (sep > 0 ? trimmed[..sep] : trimmed).ToLowerInvariant();
        return SupportedSet.Contains(primary) ? primary : null;
    }

    internal static CultureInfo Culture(string lang) =>
        Cultures.TryGetValue(lang, out var culture) ? culture : Cultures[English];

    internal static string PromptName(string lang) =>
        PromptNames.TryGetValue(lang, out var name) ? name : PromptNames[English];

    internal static IReadOnlyList<string> RequiredPluralForms(string lang) => lang switch
    {
        "pl" or "ru" => ["one", "few", "many", "other"],
        "ja" or "vi" or "zh" => ["other"],
        _ => ["one", "other"],
    };

    /// <summary>CLDR cardinal plural category for an integer count.</summary>
    internal static string PluralCategory(string lang, int count)
    {
        var n = Math.Abs((long)count);
        var mod10 = n % 10;
        var mod100 = n % 100;

        return lang switch
        {
            "ja" or "vi" or "zh" => "other",
            "pl" => n == 1 ? "one"
                : mod10 is >= 2 and <= 4 && mod100 is < 12 or > 14 ? "few"
                : "many",
            "ru" => mod10 == 1 && mod100 != 11 ? "one"
                : mod10 is >= 2 and <= 4 && mod100 is < 12 or > 14 ? "few"
                : "many",
            "fr" => n is 0 or 1 ? "one" : "other",
            _ => n == 1 ? "one" : "other",
        };
    }

    /// <summary>CLDR cardinal plural category for a decimal quantity.</summary>
    internal static string PluralCategory(string lang, decimal amount)
    {
        if (decimal.Truncate(amount) != amount)
        {
            // French says one for everything under two, so 1.5 is one as well.
            return string.Equals(lang, "fr", StringComparison.Ordinal) && Math.Abs(amount) < 2m ? "one" : "other";
        }

        var truncated = Math.Abs(amount);
        return truncated <= int.MaxValue ? PluralCategory(lang, (int)truncated) : "other";
    }

    /// <summary>Formats a date with weekday, matching en-GB "ddd d MMM yyyy" in English.</summary>
    internal static string FormatWeekdayDate(DateOnly day, string lang) => lang switch
    {
        English => day.ToString("ddd d MMM yyyy", Cultures[English]),
        "ja" or "zh" => day.ToString("yyyy年M月d日(ddd)", Culture(lang)),
        "de" => day.ToString("ddd, d. MMM yyyy", Culture(lang)),
        _ => day.ToString("ddd d MMM yyyy", Culture(lang)),
    };

    /// <summary>Formats a full date, matching en-GB "d MMMM yyyy" in English.</summary>
    internal static string FormatLongDate(DateOnly day, string lang) => day.ToString(lang switch
    {
        "ja" or "zh" => "yyyy年M月d日",
        "de" => "d. MMMM yyyy",
        "es" or "pt" => "d 'de' MMMM 'de' yyyy",
        "vi" => "d 'tháng' M, yyyy",
        _ => "d MMMM yyyy",
    }, Culture(lang));

    /// <summary>Formats a day and month with no year, matching en-GB "d MMMM" in English.</summary>
    internal static string FormatDayAndMonth(DateOnly day, string lang) => day.ToString(lang switch
    {
        "ja" or "zh" => "M月d日",
        "de" => "d. MMMM",
        "es" or "pt" => "d 'de' MMMM",
        "vi" => "d 'tháng' M",
        _ => "d MMMM",
    }, Culture(lang));

    /// <summary>Formats a short date, matching en-GB "d MMM yyyy" in English.</summary>
    internal static string FormatShortDate(DateOnly day, string lang) => lang switch
    {
        English => day.ToString("d MMM yyyy", Cultures[English]),
        "ja" or "zh" => day.ToString("yyyy年M月d日", Culture(lang)),
        "de" => day.ToString("d. MMM yyyy", Culture(lang)),
        _ => day.ToString("d MMM yyyy", Culture(lang)),
    };

    /// <summary>Formats month and year, matching en-GB "MMM yyyy" in English.</summary>
    internal static string FormatMonthYear(DateOnly day, string lang) => lang switch
    {
        English => day.ToString("MMM yyyy", Cultures[English]),
        "ja" or "zh" => day.ToString("yyyy年M月", Culture(lang)),
        _ => day.ToString("MMM yyyy", Culture(lang)),
    };

    /// <summary>Formats a temperature in degrees Celsius using locale decimal separators.</summary>
    internal static string FormatTemperature(decimal celsius, string lang) =>
        $"{celsius.ToString("0.0", Culture(lang))} °C";

    /// <summary>Formats pounds sterling while preserving exact "£0.00" output in English.</summary>
    internal static string FormatPounds(decimal amount, string lang)
    {
        if (string.Equals(lang, English, StringComparison.Ordinal))
        {
            return string.Create(CultureInfo.InvariantCulture, $"£{amount:0.00}");
        }

        var formatted = amount.ToString("N2", Culture(lang));
        return lang switch
        {
            "de" or "es" or "fr" or "it" or "pl" or "pt" or "ru" or "vi" => $"{formatted} £",
            _ => $"£{formatted}",
        };
    }

    /// <summary>Formats a decimal quantity concisely (e.g. 0.## or 0.###) for the active locale.</summary>
    internal static string FormatQuantity(decimal value, string lang, string format = "0.##") =>
        string.Equals(lang, English, StringComparison.Ordinal)
            ? value.ToString(format, CultureInfo.InvariantCulture)
            : value.ToString(format, Culture(lang));

    /// <summary>Formats a signed decimal adjustment concisely (e.g. +2.5 or -1).</summary>
    internal static string FormatSignedQuantity(decimal value, string lang, string format = "0.##")
    {
        var sign = value > 0 ? "+" : "-";
        var abs = FormatQuantity(Math.Abs(value), lang, format);
        return $"{sign}{abs}";
    }

    internal static string FormatGroupedInt(int value, string lang) =>
        value.ToString("N0", Culture(lang));
}
