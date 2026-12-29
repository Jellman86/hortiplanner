using Hortiplanner.Api.Data;
using Hortiplanner.Api.Localization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Refuses passwords that are too easy to guess: common passwords, repeated or sequential runs,
/// the person's name or the nursery's name, and passwords shorter than 12 characters for owners.
/// Existing stored passwords are never re-checked on sign-in, so nobody is locked out.
/// </summary>
internal sealed class CommonPasswordValidator(HortiplannerDbContext db) : IPasswordValidator<AppUser>
{
    public const int StaffMinimumLength = 8;
    public const int OwnerMinimumLength = 12;

    private static readonly HashSet<string> CommonRoots = new(StringComparer.Ordinal)
    {
        "password", "passw0rd", "passcode", "passphrase", "letmein", "welcome", "changeme", "default",
        "admin", "administrator", "root", "superuser", "owner", "manager", "staff", "worker", "nursery",
        "hortiplanner", "growlog", "greenhouse", "polytunnel", "garden", "gardening", "plants", "flowers",
        "qwerty", "qwertyuiop", "qwertyui", "asdfgh", "asdfghjk", "asdfghjkl", "zxcvbn", "zxcvbnm",
        "qazwsx", "qazwsxedc", "1q2w3e4r", "1qaz2wsx", "zaq12wsx",
        "12345678", "123456789", "1234567890", "01234567", "0123456789", "87654321", "98765432", "987654321",
        "11111111", "00000000", "12341234", "12312312", "11223344", "69696969", "12121212", "12344321",
        "abcdefgh", "abcdef12", "abcd1234", "abc12345",
        "iloveyou", "sunshine", "princess", "football", "baseball", "basketball", "liverpool", "arsenal",
        "chelsea", "manchester", "united", "england", "britain", "london", "scotland", "wales",
        "monkey", "dragon", "shadow", "superman", "batman", "spiderman", "master", "mustang", "michael",
        "jessica", "ashley", "charlie", "thomas", "george", "oliver", "harry", "sophie", "emily", "daniel",
        "trustno1", "whatever", "nothing", "secret", "secrets", "freedom", "starwars", "pokemon", "minecraft",
        "chocolate", "coffee", "biscuit", "cupcake", "strawberry", "lavender", "rosemary", "sunflower",
        "daffodil", "bluebell", "snowdrop", "primrose", "marigold", "geranium", "hydrangea", "foxglove",
        "spring", "summer", "autumn", "winter", "january", "february", "september", "october", "november", "december",
        "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
        "testing", "testpass", "test1234", "demo1234", "sample", "example", "guest",
    };

    private static readonly HashSet<string> IgnoredNameWords = new(StringComparer.Ordinal)
    {
        "the", "and", "ltd", "limited", "inc", "plc", "co",
    };

    public async Task<IdentityResult> ValidateAsync(UserManager<AppUser> manager, AppUser user, string? password)
    {
        if (string.IsNullOrWhiteSpace(password))
        {
            return Fail("PasswordTooShort", ServerText.Say("passwords.empty"));
        }

        var isOwner = await IsOwnerOrFirstAccountAsync(manager, user);
        if (isOwner && password.Length < OwnerMinimumLength)
        {
            return Fail("OwnerPasswordTooShort", ServerText.Say("passwords.ownerTooShort"));
        }

        if (password.Length < StaffMinimumLength)
        {
            return Fail("PasswordTooShort", ServerText.Say("passwords.tooShort"));
        }

        var compact = Compact(password);
        var lettersOnly = StripOuterDigits(compact);

        if (IsTrivialPattern(password, compact, lettersOnly))
        {
            return Fail(
                "PasswordTooCommon",
                ServerText.Say("passwords.tooCommon"));
        }

        if (MatchesName(compact, lettersOnly, user.UserName))
        {
            return Fail("PasswordMatchesName", ServerText.Say("passwords.yourName"));
        }

        var nurseryName = await db.NurserySettings.AsNoTracking()
            .Select(settings => settings.NurseryName)
            .FirstOrDefaultAsync();
        if (MatchesName(compact, lettersOnly, nurseryName))
        {
            return Fail("PasswordMatchesName", ServerText.Say("passwords.nurseryName"));
        }

        return IdentityResult.Success;
    }

    internal static PasswordRefused DescribeFailure(IdentityResult result)
    {
        var first = result.Errors.FirstOrDefault();
        return first?.Code switch
        {
            "OwnerPasswordTooShort" => new PasswordRefused("OwnerPasswordTooShort", first.Description),
            "PasswordTooShort" => new PasswordRefused("PasswordTooShort", ServerText.Say("passwords.tooShort")),
            "PasswordTooCommon" => new PasswordRefused("PasswordTooCommon", first.Description),
            "PasswordMatchesName" => new PasswordRefused("PasswordMatchesName", first.Description),
            _ => new PasswordRefused("InvalidPassword", ServerText.Say("passwords.notAccepted")),
        };
    }

    private async Task<bool> IsOwnerOrFirstAccountAsync(UserManager<AppUser> manager, AppUser user)
    {
        if (!await db.Users.AnyAsync())
        {
            return true;
        }

        return user.Id != Guid.Empty
            && await db.Users.AnyAsync(existing => existing.Id == user.Id)
            && await manager.IsInRoleAsync(user, AccountServices.OwnerRole);
    }

    private static bool IsTrivialPattern(string raw, string compact, string lettersOnly)
    {
        var trimmed = raw.Trim();
        if (trimmed.Distinct().Count() <= 1 || compact.Length == 0)
        {
            return true;
        }

        if (CommonRoots.Contains(compact)
            || (lettersOnly.Length >= 4 && CommonRoots.Contains(lettersOnly)))
        {
            return true;
        }

        return IsSequential(compact);
    }

    private static bool IsSequential(string compact)
    {
        if (compact.Length < 6)
        {
            return false;
        }

        var ascending = true;
        var descending = true;
        for (var i = 1; i < compact.Length; i++)
        {
            var diff = compact[i] - compact[i - 1];
            if (diff != 1)
            {
                ascending = false;
            }

            if (diff != -1)
            {
                descending = false;
            }
        }

        return ascending || descending;
    }

    private static bool MatchesName(string compact, string lettersOnly, string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return false;
        }

        var full = Compact(name);
        if (full.Length >= 4 && compact.Contains(full, StringComparison.Ordinal))
        {
            return true;
        }

        var parts = name.Split([' ', '-', '_', '\'', '.', ','], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        foreach (var part in parts)
        {
            var token = Compact(part);
            if (token.Length < 4 || IgnoredNameWords.Contains(token))
            {
                continue;
            }

            if (string.Equals(compact, token, StringComparison.Ordinal)
                || string.Equals(lettersOnly, token, StringComparison.Ordinal))
            {
                return true;
            }
        }

        return false;
    }

    private static string Compact(string text)
    {
        Span<char> buffer = stackalloc char[Math.Min(text.Length, 256)];
        var count = 0;
        foreach (var ch in text)
        {
            if (char.IsLetterOrDigit(ch))
            {
                if (count < buffer.Length)
                {
                    buffer[count++] = char.ToLowerInvariant(ch);
                }
            }
        }

        return new string(buffer[..count]);
    }

    private static string StripOuterDigits(string compact)
    {
        var start = 0;
        var end = compact.Length;
        while (start < end && char.IsDigit(compact[start]))
        {
            start++;
        }

        while (end > start && char.IsDigit(compact[end - 1]))
        {
            end--;
        }

        return compact[start..end];
    }

    private static IdentityResult Fail(string code, string description) =>
        IdentityResult.Failed(new IdentityError { Code = code, Description = description });

    internal sealed record PasswordRefused(string Problem, string Detail);
}
