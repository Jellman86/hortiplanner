using System.Text.Json;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;

namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Reads the reply a passkey gave. Null when there's nothing to check: no reply was sent, or it's too long since the
/// phone or computer was asked for one.
/// </summary>
internal static class PasskeyReplies
{
    public static async Task<PasskeyAssertionResult<AppUser>?> CheckSignInAsync(SignInManager<AppUser> signIn, JsonElement credential) =>
        await CanCheckAsync(signIn, credential) ? await signIn.PerformPasskeyAssertionAsync(credential.GetRawText()) : null;

    public static async Task<PasskeyAttestationResult?> CheckNewAsync(SignInManager<AppUser> signIn, JsonElement credential) =>
        await CanCheckAsync(signIn, credential) ? await signIn.PerformPasskeyAttestationAsync(credential.GetRawText()) : null;

    // What the passkey was asked is kept in this short-lived cookie until it replies.
    private static async Task<bool> CanCheckAsync(SignInManager<AppUser> signIn, JsonElement credential) =>
        credential.ValueKind == JsonValueKind.Object
        && (await signIn.Context.AuthenticateAsync(IdentityConstants.TwoFactorUserIdScheme)).Succeeded;
}
