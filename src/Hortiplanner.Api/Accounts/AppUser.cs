using Microsoft.AspNetCore.Identity;

namespace Hortiplanner.Api.Accounts;

/// <summary>A person who records work. UserName holds the name shown to them and to colleagues.</summary>
internal sealed class AppUser : IdentityUser<Guid>
{
    public DateTimeOffset CreatedAt { get; private set; }

    /// <summary>Hash of the short PIN used at a bench station.</summary>
    public string? PinHash { get; set; }

    /// <summary>
    /// The owner has chosen to let this person sign in just by tapping their name.
    /// Never set for the owner, and cleared once they set a password or passkey.
    /// </summary>
    public bool NameOnlySignIn { get; set; }

    /// <summary>The shared account work is recorded under when the nursery chooses no signing in.</summary>
    public bool IsTeamAccount { get; set; }

    /// <summary>Set when someone leaves. They are kept so that older records still name them.</summary>
    public DateTimeOffset? ArchivedAt { get; set; }

    /// <summary>Set when the owner removes a leaver's personal details, even when statutory records keep their name.</summary>
    public DateTimeOffset? ErasedAt { get; set; }

    /// <summary>Set when this person puts away the first-run setup or welcome card on Record work.</summary>
    public DateTimeOffset? WelcomeCardDismissedAt { get; set; }
}
