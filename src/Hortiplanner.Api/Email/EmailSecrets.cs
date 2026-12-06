using System.Security.Cryptography;
using Microsoft.AspNetCore.DataProtection;

namespace Hortiplanner.Api.Email;

/// <summary>Keeps the nursery's SMTP password encrypted at rest. Passwords never leave the server.</summary>
internal sealed class EmailSecrets(IDataProtectionProvider protection)
{
    private readonly IDataProtector protector = protection.CreateProtector("Hortiplanner.Email.SmtpPassword");

    public string Protect(string secret) => protector.Protect(secret);

    /// <summary>Returns the saved secret, or null if none is saved or it cannot be decrypted.</summary>
    public string? Read(string? stored)
    {
        if (string.IsNullOrEmpty(stored))
        {
            return null;
        }

        try
        {
            return protector.Unprotect(stored);
        }
        catch (CryptographicException)
        {
            return null;
        }
    }
}
