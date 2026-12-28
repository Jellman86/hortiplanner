using System.Text.Json;
using System.Text.RegularExpressions;
using Hortiplanner.Api.Assistant;
using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Hortiplanner.Api.Passports;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Hortiplanner.Tests;

public sealed partial class LocalizationTests
{
    private static readonly HashSet<string> AllowedIdenticalKeys = new(StringComparer.Ordinal)
    {
        "units.grams",
    };

    /// <summary>English counts with no counted word that changes: the plant is named instead ("1 Lavender went to…").</summary>
    private static readonly HashSet<string> SameForOneAndMany = new(StringComparer.Ordinal)
    {
        "standing.consignment.wentYesterday.oneKind",
        "standing.consignment.wentOn.oneKind",
    };

    [Theory]
    [InlineData(null, "en")]
    [InlineData("", "en")]
    [InlineData("en-GB", "en")]
    [InlineData("de", "de")]
    [InlineData("de-DE,de;q=0.9,en;q=0.8", "de")]
    [InlineData("fr-CA;q=0.5, pl-PL;q=0.9", "pl")]
    [InlineData("zh-CN,zh;q=0.9", "zh")]
    [InlineData("zh-Hans-SG", "zh")]
    [InlineData("ja-JP", "ja")]
    [InlineData("ru-RU", "ru")]
    [InlineData("vi-VN", "vi")]
    [InlineData("pt-BR", "pt")]
    [InlineData("sv-SE,no;q=0.8", "en")]
    public void Resolves_supported_languages_from_accept_language_headers(string? header, string expected) =>
        Assert.Equal(expected, AppLanguage.Resolve(header));

    [Theory]
    [InlineData("pl", 1, "one")]
    [InlineData("pl", 2, "few")]
    [InlineData("pl", 4, "few")]
    [InlineData("pl", 5, "many")]
    [InlineData("pl", 12, "many")]
    [InlineData("pl", 14, "many")]
    [InlineData("pl", 22, "few")]
    [InlineData("pl", 25, "many")]
    [InlineData("ru", 1, "one")]
    [InlineData("ru", 2, "few")]
    [InlineData("ru", 5, "many")]
    [InlineData("ru", 11, "many")]
    [InlineData("ru", 21, "one")]
    [InlineData("ru", 22, "few")]
    [InlineData("ru", 25, "many")]
    [InlineData("fr", 0, "one")]
    [InlineData("fr", 1, "one")]
    [InlineData("fr", 2, "other")]
    [InlineData("pt", 0, "other")]
    [InlineData("pt", 1, "one")]
    [InlineData("pt", 2, "other")]
    [InlineData("de", 0, "other")]
    [InlineData("de", 1, "one")]
    [InlineData("de", 2, "other")]
    [InlineData("ja", 1, "other")]
    [InlineData("ja", 5, "other")]
    [InlineData("vi", 1, "other")]
    [InlineData("zh", 1, "other")]
    public void Applies_cldr_cardinal_plural_rules(string lang, int count, string expected) =>
        Assert.Equal(expected, AppLanguage.PluralCategory(lang, count));

    [Fact]
    public void Embedded_server_catalogs_match_english_keys_placeholders_and_plural_forms()
    {
        Assert.Equal(["a", "b"], Placeholders("{a} and {b}").Order(StringComparer.Ordinal).ToArray());
        Assert.Equal(
            AppLanguage.AllCodes.Order(StringComparer.Ordinal).ToArray(),
            ServerText.LoadedLanguages.Order(StringComparer.Ordinal).ToArray());

        var english = ServerText.RawCatalog(AppLanguage.English);
        Assert.NotNull(english);
        Assert.NotEmpty(english);

        var failures = new List<string>();
        foreach (var (key, enValue) in english)
        {
            ValidateEnglishEntry(key, enValue, failures);
        }

        foreach (var code in ServerText.LoadedLanguages.Where(c => !string.Equals(c, AppLanguage.English, StringComparison.Ordinal)))
        {
            var catalog = ServerText.RawCatalog(code)!;

            foreach (var extra in catalog.Keys.Except(english.Keys, StringComparer.Ordinal))
            {
                failures.Add($"{code}.{extra}: extra key not present in en.json");
            }

            foreach (var (key, enValue) in english)
            {
                if (!catalog.TryGetValue(key, out var localized))
                {
                    failures.Add($"{code}.{key}: missing key");
                    continue;
                }

                ValidateLocalizedEntry(code, key, enValue, localized, failures);
            }
        }

        Assert.Empty(failures);
    }

    [Fact]
    public void Assistant_instructions_answer_in_chosen_language_without_changing_privacy_limits()
    {
        using var db = new HortiplannerDbContext(new Microsoft.EntityFrameworkCore.DbContextOptions<HortiplannerDbContext>());
        var store = new EventStore(db, TimeProvider.System);

        var staffDe = new ToolContext(db, store, TimeProvider.System, CancellationToken.None)
        {
            IsOwner = false,
            ShareBusinessData = false,
            Language = "de",
        };
        var staffInstructions = AssistantEndpoints.Instructions(staffDe);
        Assert.Contains("German (Deutsch)", staffInstructions, StringComparison.Ordinal);
        Assert.Contains("UK Plant Passport", staffInstructions, StringComparison.Ordinal);
        Assert.Contains("APHA", staffInstructions, StringComparison.Ordinal);
        Assert.Contains("Record work = Arbeit erfassen", staffInstructions, StringComparison.Ordinal);
        Assert.Contains("pounds sterling (£)", staffInstructions, StringComparison.Ordinal);
        Assert.Contains("You do not have money, prices, supplier invoices, trade invoices, customer details or staff names", staffInstructions, StringComparison.Ordinal);
        Assert.DoesNotContain("financial and buying data sharing for this owner session", staffInstructions, StringComparison.Ordinal);

        var ownerJa = new ToolContext(db, store, TimeProvider.System, CancellationToken.None)
        {
            IsOwner = true,
            ShareBusinessData = true,
            Language = "ja",
        };
        var ownerInstructions = AssistantEndpoints.Instructions(ownerJa);
        Assert.Contains("Japanese (日本語)", ownerInstructions, StringComparison.Ordinal);
        Assert.Contains("financial and buying data sharing for this owner session", ownerInstructions, StringComparison.Ordinal);

        var english = new ToolContext(db, store, TimeProvider.System, CancellationToken.None)
        {
            IsOwner = false,
            ShareBusinessData = false,
            Language = "en",
        };
        Assert.Contains("Answer in plain UK English, briefly, using metric units and UK dates.", AssistantEndpoints.Instructions(english), StringComparison.Ordinal);
    }

    [Fact]
    public void Passport_origin_keeps_iso_country_code_unchanged_in_every_language()
    {
        var now = new DateTimeOffset(2026, 6, 1, 10, 0, 0, TimeSpan.Zero);
        var facts = new PassportOrigin.Facts(BatchSource.SeedLot, "GB", now.AddDays(-10), now, false, null, false);

        foreach (var code in AppLanguage.AllCodes)
        {
            var decision = PassportOrigin.Decide(facts, code);
            Assert.Equal("GB", decision.Country);
            Assert.False(string.IsNullOrWhiteSpace(decision.Rule));
        }

        Assert.Contains("Großbritannien", PassportOrigin.Decide(facts, "de").Rule, StringComparison.Ordinal);
        Assert.Contains("Wielkiej Brytanii", PassportOrigin.Decide(facts, "pl").Rule, StringComparison.Ordinal);
        Assert.Contains("Великобритании", PassportOrigin.Decide(facts, "ru").Rule, StringComparison.Ordinal);
        Assert.Contains("グレートブリテン", PassportOrigin.Decide(facts, "ja").Rule, StringComparison.Ordinal);
    }

    [Fact]
    public void Server_plurals_render_every_cldr_form_for_polish_and_russian()
    {
        Assert.Equal("1 skrzynka wymaga kontroli zdrowia roślin", ServerText.Plural("pl", "alerts.cropHealthCheckDue.title", 1));
        Assert.Equal("2 skrzynki wymagają kontroli zdrowia roślin", ServerText.Plural("pl", "alerts.cropHealthCheckDue.title", 2));
        Assert.Equal("5 skrzynek wymaga kontroli zdrowia roślin", ServerText.Plural("pl", "alerts.cropHealthCheckDue.title", 5));

        Assert.Equal("1 лоток требует осмотра растений", ServerText.Plural("ru", "alerts.cropHealthCheckDue.title", 1));
        Assert.Equal("2 лотка требуют осмотра растений", ServerText.Plural("ru", "alerts.cropHealthCheckDue.title", 2));
        Assert.Equal("5 лотков требуют осмотра растений", ServerText.Plural("ru", "alerts.cropHealthCheckDue.title", 5));
        Assert.Equal("21 лоток требует осмотра растений", ServerText.Plural("ru", "alerts.cropHealthCheckDue.title", 21));
    }

    [Fact]
    public async Task Messages_follow_the_language_of_the_request_and_kept_words_are_put_into_it()
    {
        const string kept = "The mail server rejected the message (550). Check the sender address and recipient details.";
        Assert.Equal(kept, ServerText.InCurrentLanguage("emailFailure.", kept));

        var app = new ApplicationBuilder(new ServiceCollection().BuildServiceProvider());
        app.UseRequestLanguage();
        var said = new List<string?>();
        app.Run(context =>
        {
            said.Add(ServerText.Say("features.off"));
            said.Add(ServerText.InCurrentLanguage("emailFailure.", kept));
            said.Add(ServerText.InCurrentLanguage("emailFailure.", "A note somebody typed."));
            return Task.CompletedTask;
        });

        var request = new DefaultHttpContext();
        request.Request.Headers.AcceptLanguage = "de";
        await app.Build()(request);

        Assert.Equal(ServerText.Get("de", "features.off"), said[0]);
        Assert.Equal(ServerText.Format("de", "emailFailure.rejected", ("code", 550)), said[1]);
        Assert.Equal("A note somebody typed.", said[2]);
        Assert.Equal(AppLanguage.English, AppLanguage.Current);
    }

    private static void ValidateEnglishEntry(string key, JsonElement enValue, List<string> failures)
    {
        if (enValue.ValueKind == JsonValueKind.String)
        {
            if (string.IsNullOrWhiteSpace(enValue.GetString()))
            {
                failures.Add($"en.{key}: blank string");
            }
        }
        else if (enValue.ValueKind == JsonValueKind.Object)
        {
            foreach (var required in AppLanguage.RequiredPluralForms(AppLanguage.English))
            {
                if (!enValue.TryGetProperty(required, out var form) || form.ValueKind != JsonValueKind.String || string.IsNullOrWhiteSpace(form.GetString()))
                {
                    failures.Add($"en.{key}: missing required plural form '{required}'");
                }
            }

            if (!SameForOneAndMany.Contains(key)
                && enValue.TryGetProperty("one", out var one)
                && enValue.TryGetProperty("other", out var other)
                && string.Equals(one.GetString(), other.GetString(), StringComparison.Ordinal))
            {
                failures.Add($"en.{key}: 'one' is the same as 'other'");
            }
        }
        else
        {
            failures.Add($"en.{key}: unsupported JSON value kind {enValue.ValueKind}");
        }
    }

    private static void ValidateLocalizedEntry(string code, string key, JsonElement enValue, JsonElement localized, List<string> failures)
    {
        if (enValue.ValueKind != localized.ValueKind)
        {
            failures.Add($"{code}.{key}: expected {enValue.ValueKind} but found {localized.ValueKind}");
            return;
        }

        if (enValue.ValueKind == JsonValueKind.String)
        {
            var src = enValue.GetString()!;
            var dst = localized.GetString() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(dst))
            {
                failures.Add($"{code}.{key}: blank translation");
                return;
            }

            if (!Placeholders(src).SetEquals(Placeholders(dst)))
            {
                failures.Add($"{code}.{key}: placeholders mismatch (expected [{string.Join(", ", Placeholders(src))}], got [{string.Join(", ", Placeholders(dst))}])");
            }

            if (!AllowedIdenticalKeys.Contains(key) && string.Equals(src, dst, StringComparison.Ordinal) && LooksLikeEnglishProse(src))
            {
                failures.Add($"{code}.{key}: looks untranslated (identical to English)");
            }

            return;
        }

        ValidateLocalizedPluralEntry(code, key, enValue, localized, failures);
    }

    private static void ValidateLocalizedPluralEntry(string code, string key, JsonElement enValue, JsonElement localized, List<string> failures)
    {
        var requiredForms = AppLanguage.RequiredPluralForms(code);
        var expectedTokens = Placeholders(enValue.GetProperty("other").GetString()!);
        var allowedCategories = new HashSet<string>(StringComparer.Ordinal) { "zero", "one", "two", "few", "many", "other" };
        foreach (var prop in localized.EnumerateObject())
        {
            if (!allowedCategories.Contains(prop.Name))
            {
                failures.Add($"{code}.{key}.{prop.Name}: unknown plural form");
            }
        }

        // Russian uses "one" for 21/31/101 and French uses "one" for 0, so their "one" forms must keep {count}.
        var oneNeedsCount = code is "ru" or "fr";
        foreach (var formName in requiredForms)
        {
            if (!localized.TryGetProperty(formName, out var form) || form.ValueKind != JsonValueKind.String || string.IsNullOrWhiteSpace(form.GetString()))
            {
                failures.Add($"{code}.{key}: missing required plural form '{formName}'");
                continue;
            }

            var dst = form.GetString()!;
            var allowedTokens = new HashSet<string>(expectedTokens, StringComparer.Ordinal);
            var actualTokens = Placeholders(dst);
            if (!oneNeedsCount && string.Equals(formName, "one", StringComparison.Ordinal) && expectedTokens.Contains("count") && !actualTokens.Contains("count"))
            {
                allowedTokens.Remove("count");
            }

            if (!allowedTokens.SetEquals(actualTokens))
            {
                failures.Add($"{code}.{key}.{formName}: placeholders mismatch (expected [{string.Join(", ", allowedTokens)}], got [{string.Join(", ", actualTokens)}])");
            }
        }
    }

    private static HashSet<string> Placeholders(string text) =>
        PlaceholderPattern().Matches(text).Select(m => m.Groups["name"].Value).ToHashSet(StringComparer.Ordinal);

    private static bool LooksLikeEnglishProse(string text) =>
        text.Length >= 28 && EnglishProsePattern().IsMatch(text);

    [GeneratedRegex(@"\{(?<name>\w+)\}", RegexOptions.CultureInvariant | RegexOptions.ExplicitCapture, matchTimeoutMilliseconds: 100)]
    private static partial Regex PlaceholderPattern();

    [GeneratedRegex(@"[A-Za-z]{4,}\s+[A-Za-z]{4,}", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex EnglishProsePattern();
}
