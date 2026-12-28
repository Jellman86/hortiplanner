using System.Security.Claims;
using Microsoft.AspNetCore.Identity;

namespace Hortiplanner.Api.Accounts;

/// <summary>Changing credentials requires a recent check of a personal sign-in method.</summary>
internal sealed class PersonalCredentialFilter : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var user = context.HttpContext.User;
        var services = context.HttpContext.RequestServices;
        var clock = services.GetRequiredService<TimeProvider>();
        var signIn = services.GetRequiredService<SignInManager<AppUser>>();

        if (await signIn.ValidateSecurityStampAsync(user) is not { ArchivedAt: null, IsTeamAccount: false } person)
        {
            return TypedResults.Forbid();
        }

        if (!SignInRules.IsPersonal(user))
        {
            return TypedResults.Json(
                new CredentialCheckRefused("PersonalSignInRequired", person.PasswordHash is not null),
                statusCode: StatusCodes.Status403Forbidden);
        }

        if (!SignInRules.IsRecentCredentialCheck(user.FindFirstValue(AccountServices.CredentialCheckedAtClaim), clock))
        {
            return TypedResults.Json(
                new CredentialCheckRefused("RecentSignInRequired", person.PasswordHash is not null),
                statusCode: StatusCodes.Status403Forbidden);
        }

        return await next(context);
    }
}
