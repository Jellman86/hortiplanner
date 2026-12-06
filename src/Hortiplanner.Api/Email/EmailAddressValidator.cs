using System.Net.Mail;

namespace Hortiplanner.Api.Email;

/// <summary>Validates and normalises outgoing email addresses, recipient lists and SMTP/digest options.</summary>
internal static class EmailAddressValidator
{
    public const int MaxRecipients = 10;

    private static readonly char[] ListSeparators = [',', ';', '\r', '\n'];

    public static bool TryNormalizeAddress(string? raw, out string normalized)
    {
        normalized = string.Empty;
        if (string.IsNullOrWhiteSpace(raw))
        {
            return false;
        }

        var trimmed = raw.Trim();
        if (trimmed.Length > 254
            || trimmed.Any(char.IsWhiteSpace)
            || trimmed.Contains('<', StringComparison.Ordinal)
            || trimmed.Contains('>', StringComparison.Ordinal))
        {
            return false;
        }

        var at = trimmed.IndexOf('@', StringComparison.Ordinal);
        if (at <= 0 || at != trimmed.LastIndexOf('@') || at == trimmed.Length - 1)
        {
            return false;
        }

        var domain = trimmed[(at + 1)..];
        if (!domain.Contains('.', StringComparison.Ordinal)
            || domain.StartsWith('.')
            || domain.EndsWith('.')
            || domain.Contains("..", StringComparison.Ordinal))
        {
            return false;
        }

        if (!MailAddress.TryCreate(trimmed, out var parsed)
            || !string.Equals(parsed.Address, trimmed, StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        normalized = parsed.Address;
        return true;
    }

    public static (List<string> Valid, List<string> Invalid) ParseRecipientList(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return ([], []);
        }

        return ParseRecipients(raw.Split(ListSeparators, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));
    }

    public static (List<string> Valid, List<string> Invalid) ParseRecipients(IEnumerable<string>? entries)
    {
        var valid = new List<string>();
        var invalid = new List<string>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        if (entries is null)
        {
            return (valid, invalid);
        }

        foreach (var entry in entries)
        {
            if (string.IsNullOrWhiteSpace(entry))
            {
                continue;
            }

            foreach (var token in entry.Split(ListSeparators, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            {
                if (TryNormalizeAddress(token, out var normalized))
                {
                    if (seen.Add(normalized))
                    {
                        valid.Add(normalized);
                    }
                }
                else
                {
                    invalid.Add(token);
                }
            }
        }

        return (valid, invalid);
    }

    public static string? NormalizeSecurity(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return "StartTls";
        }

        return value.Trim() switch
        {
            var s when string.Equals(s, "StartTls", StringComparison.OrdinalIgnoreCase) => "StartTls",
            var s when string.Equals(s, "SslOnConnect", StringComparison.OrdinalIgnoreCase) => "SslOnConnect",
            var s when string.Equals(s, "None", StringComparison.OrdinalIgnoreCase) => "None",
            _ => null,
        };
    }

    public static string? NormalizeFrequency(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return "Weekly";
        }

        return value.Trim() switch
        {
            var f when string.Equals(f, "Daily", StringComparison.OrdinalIgnoreCase) => "Daily",
            var f when string.Equals(f, "Weekly", StringComparison.OrdinalIgnoreCase) => "Weekly",
            _ => null,
        };
    }
}
