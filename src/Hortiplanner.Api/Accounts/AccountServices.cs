using System.Globalization;
using System.Security.Claims;
using System.Security.Cryptography.X509Certificates;
using Hortiplanner.Api.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;

namespace Hortiplanner.Api.Accounts;

internal static class AccountServices
{
    public const string OwnerRole = "Owner";
    public const string OwnerPolicy = "Owner";
    public const string BenchPolicy = "BenchStation";
    public const string BenchScheme = "BenchStation";
    public const string ApiTokenScheme = "ApiToken";
    public const string ApiTokenPolicy = "ApiToken";
    public const string ApiTokenIdClaim = "api_token_id";
    public const string ApiTokenScopeClaim = "api_token_scope";
    public const string ApiTokenReadScope = "read";
    public const string ApiTokenWriteScope = "write";
    private const string DefaultAuthScheme = "HortiplannerAuth";

    /// <summary>The station ID for a bench session, which never carries the owner's powers.</summary>
    public const string BenchSessionClaim = "hortiplanner:bench_session";

    /// <summary>Whether this is the owner signed in as themselves: at a bench, by PIN, they act as staff.</summary>
    public static bool IsOwner(System.Security.Claims.ClaimsPrincipal user) =>
        user.IsInRole(OwnerRole) && user.FindFirst(BenchSessionClaim) is null;

    /// <summary>Whether this request authenticated using a permanent owner API token.</summary>
    public static bool IsApiToken(ClaimsPrincipal user) =>
        user.FindFirst(ApiTokenIdClaim) is not null;

    /// <summary>Whether an API token principal is allowed to make write changes.</summary>
    public static bool CanWriteWithToken(ClaimsPrincipal user) =>
        string.Equals(user.FindFirstValue(ApiTokenScopeClaim), ApiTokenWriteScope, StringComparison.Ordinal);
    public const string SignInMethodClaim = "hortiplanner:sign_in_method";
    public const string CredentialCheckedAtClaim = "hortiplanner:credential_checked_at";

    public static async Task SignInAsync(SignInManager<AppUser> signIn, AppUser person, string method)
    {
        var claims = new List<Claim> { new(SignInMethodClaim, method) };
        if (SignInRules.IsPersonalMethod(method))
        {
            var clock = signIn.Context.RequestServices.GetRequiredService<TimeProvider>();
            claims.Add(new Claim(CredentialCheckedAtClaim, clock.GetUtcNow().ToUnixTimeSeconds().ToString(CultureInfo.InvariantCulture)));
        }

        await signIn.SignInWithClaimsAsync(person, isPersistent: true, claims);
        if (!person.IsTeamAccount)
        {
            signIn.Context.RequestServices.GetRequiredService<RecognisedDevice>().Mark(signIn.Context, person.Id);
        }
    }

    public static Task RenewSignInAsync(SignInManager<AppUser> signIn, AppUser person, ClaimsPrincipal current) =>
        signIn.SignInWithClaimsAsync(person, isPersistent: true, SessionClaims(current));

    private static IEnumerable<Claim> SessionClaims(ClaimsPrincipal? principal) =>
        principal?.Claims.Where(claim => claim.Type is BenchSessionClaim or SignInMethodClaim or CredentialCheckedAtClaim) ?? [];

    public const string OidcScheme = "Oidc";

    /// <summary>The address people use, which this application can't tell from behind the proxy.</summary>
    public static string PublicOrigin(IConfiguration configuration)
    {
        var domain = configuration["Passkeys:ServerDomain"]
            ?? throw new InvalidOperationException("Passkeys:ServerDomain is not configured.");

        return configuration["Passkeys:Origin"] ?? $"https://{domain}";
    }

    public static void ConfigureIdentity(IdentityOptions options)
    {
        options.User.AllowedUserNameCharacters = string.Empty;

        // Length is what makes a password strong. Forced symbols only make it harder to remember.
        options.Password.RequiredLength = 8;
        options.Password.RequiredUniqueChars = 1;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireNonAlphanumeric = false;

        // A short PIN is only safe with a firm limit on guesses.
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);

        // Version 3 adds the passkey table.
        options.Stores.SchemaVersion = IdentitySchemaVersions.Version3;
    }

    /// <summary>Leaving, or a stricter sign-in level, ends sessions within a minute rather than half an hour.</summary>
    private static void CheckSessionsOften(SecurityStampValidatorOptions options)
    {
        options.ValidationInterval = TimeSpan.FromMinutes(1);

        // Renewing the cookie preserves how and when the person signed in.
        options.OnRefreshingPrincipal = context =>
        {
            context.NewPrincipal?.Identities.First().AddClaims(SessionClaims(context.CurrentPrincipal));
            return Task.CompletedTask;
        };
    }

    private static void ConfigureKeyRing(IServiceCollection services, IConfiguration configuration)
    {
        // Kept in the database, so a redeploy of the container does not sign everyone out. The name is from before
        // the app was called Hortiplanner: changing it would make the saved keys, and everything they protect, unreadable.
        var protection = services.AddDataProtection().SetApplicationName("GrowLog").PersistKeysToDbContext<HortiplannerDbContext>();
        if (configuration["DataProtection:CertificatePath"] is { Length: > 0 } certificatePath)
        {
            var certificate = X509CertificateLoader.LoadPkcs12FromFile(
                certificatePath, configuration["DataProtection:CertificatePassword"], X509KeyStorageFlags.EphemeralKeySet);

            using var privateKey = certificate.GetRSAPrivateKey();
            if (privateKey is null)
            {
                certificate.Dispose();
                throw new InvalidOperationException("The Data Protection certificate must have an RSA private key.");
            }

            protection.ProtectKeysWithCertificate(certificate);
        }
    }

    private static AuthenticationBuilder AddAuthenticationSchemes(IServiceCollection services)
    {
        var authentication = services.AddAuthentication(options =>
        {
            options.DefaultScheme = DefaultAuthScheme;
            options.DefaultAuthenticateScheme = DefaultAuthScheme;
            options.DefaultChallengeScheme = DefaultAuthScheme;
            options.DefaultForbidScheme = DefaultAuthScheme;
            options.DefaultSignInScheme = IdentityConstants.ApplicationScheme;
            options.DefaultSignOutScheme = IdentityConstants.ApplicationScheme;
        });
        authentication.AddPolicyScheme(DefaultAuthScheme, "Cookie or API token", options =>
        {
            options.ForwardDefaultSelector = context =>
                context.Request.Headers.ContainsKey("Authorization")
                && !context.Request.Path.StartsWithSegments("/api/sensor-readings", StringComparison.OrdinalIgnoreCase)
                    ? ApiTokenScheme
                    : IdentityConstants.ApplicationScheme;
        });
        authentication.AddScheme<AuthenticationSchemeOptions, ApiTokenAuthenticationHandler>(ApiTokenScheme, _ => { });
        authentication.AddIdentityCookies();
        authentication.AddCookie(BenchScheme, options =>
        {
            options.Cookie.Name = "hortiplanner.bench";
            options.Cookie.SameSite = SameSiteMode.Strict;
            options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
            options.ExpireTimeSpan = TimeSpan.FromDays(365);
            options.SlidingExpiration = true;
            AnswerWithStatusCodes(options);
        });
        return authentication;
    }

    public static IServiceCollection AddHortiplannerAccounts(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddProxyForwarding(configuration);
        services.AddSingleton<PasswordSignInThrottle>();
        services.AddSingleton<RecognisedDevice>();
        ConfigureKeyRing(services, configuration);
        var authentication = AddAuthenticationSchemes(services);
        AddExternalSignIn(authentication, services);

        services.Configure<SecurityStampValidatorOptions>(CheckSessionsOften);

        services.ConfigureApplicationCookie(options =>
        {
            options.Cookie.Name = "hortiplanner.session";
            options.Cookie.SameSite = SameSiteMode.Strict;
            options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
            options.ExpireTimeSpan = TimeSpan.FromDays(30);
            options.SlidingExpiration = true;
            AnswerWithStatusCodes(options);
            options.Events.OnValidatePrincipal = ValidateSessionAsync;
        });

        services.AddAuthorizationBuilder()
            .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())
            .AddPolicy(OwnerPolicy, policy => policy
                .RequireRole(OwnerRole)
                .RequireAssertion(context => context.User.FindFirst(BenchSessionClaim) is null))
            .AddPolicy(ApiTokenPolicy, policy => policy
                .AddAuthenticationSchemes(ApiTokenScheme)
                .RequireRole(OwnerRole)
                .RequireClaim(ApiTokenIdClaim))
            .AddPolicy(BenchPolicy, policy => policy.AddAuthenticationSchemes(BenchScheme).RequireAuthenticatedUser());

        services.AddIdentityCore<AppUser>(ConfigureIdentity)
            .AddRoles<IdentityRole<Guid>>()
            .AddEntityFrameworkStores<HortiplannerDbContext>()
            .AddPasswordValidator<CommonPasswordValidator>()
            .AddSignInManager()
            .AddDefaultTokenProviders();

        services.Configure<DataProtectionTokenProviderOptions>(options => options.TokenLifespan = TimeSpan.FromDays(7));

        services.AddOptions<IdentityPasskeyOptions>().Configure<IConfiguration>((options, configuration) =>
        {
            var origin = PublicOrigin(configuration);

            options.ServerDomain = configuration["Passkeys:ServerDomain"];

            // Compared with the configured address, so this does not depend on proxy headers.
            options.ValidateOrigin = context => ValueTask.FromResult(
                !context.CrossOrigin && string.Equals(context.Origin, origin, StringComparison.Ordinal));
        });

        return services;
    }

    private static async Task ValidateSessionAsync(CookieValidatePrincipalContext context)
    {
        await SecurityStampValidator.ValidatePrincipalAsync(context);
        if (context.Principal is not { } principal)
        {
            return;
        }

        var cancellationToken = context.HttpContext.RequestAborted;
        var method = principal.FindFirst(SignInMethodClaim)?.Value;
        var services = context.HttpContext.RequestServices;
        if (principal.FindFirst(BenchSessionClaim) is { } station)
        {
            var db = services.GetRequiredService<HortiplannerDbContext>();
            var settings = await db.GetNurserySettingsAsync(cancellationToken);
            if (settings.FeaturesOff.Contains(NurseryFeature.BenchStations)
                || method is not "pin" && (method is not "name" || SignInRules.BenchNeedsPin(settings.SignInLevel))
                || !await BenchEndpoints.StationIsActiveAsync(station.Value, db, cancellationToken))
            {
                await EndSessionAsync(context);
            }

            return;
        }

        if (method is not (null or "name"))
        {
            return;
        }

        var nursery = services.GetRequiredService<HortiplannerDbContext>();
        var users = services.GetRequiredService<UserManager<AppUser>>();
        var person = await users.GetUserAsync(principal);
        var level = (await nursery.GetNurserySettingsAsync(cancellationToken)).SignInLevel;
        var isOwner = person is not null && await users.IsInRoleAsync(person, OwnerRole);
        var refused = method is null ? level == SignInLevel.Strict && !isOwner
            : person is null || !SignInRules.CanTapName(level, person.NameOnlySignIn, isOwner);
        if (refused)
        {
            await EndSessionAsync(context);
        }
    }

    private static Task EndSessionAsync(CookieValidatePrincipalContext context)
    {
        context.RejectPrincipal();
        return context.HttpContext.SignOutAsync(IdentityConstants.ApplicationScheme);
    }

    /// <summary>Always registered, because the owner can turn it on at any time. It does nothing until they do.</summary>
    private static void AddExternalSignIn(AuthenticationBuilder authentication, IServiceCollection services)
    {
        services.AddSingleton<ExternalSignInStore>();
        services.AddSingleton<IConfigureOptions<OpenIdConnectOptions>, ConfigureExternalSignIn>();
        services.AddHttpClient(ExternalSignInSettingsEndpoints.HttpClientName, client => client.Timeout = TimeSpan.FromSeconds(8));

        services.ConfigureExternalCookie(options =>
        {
            options.Cookie.Name = "hortiplanner.external";
            options.Cookie.SameSite = SameSiteMode.Lax;
            options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        });

        authentication.AddOpenIdConnect(OidcScheme, options =>
        {
            options.ResponseType = OpenIdConnectResponseType.Code;

            // Returned in the address, so Lax cookies are enough for the trip back.
            options.ResponseMode = OpenIdConnectResponseMode.Query;
            options.CorrelationCookie.SameSite = SameSiteMode.Lax;
            options.CorrelationCookie.SecurePolicy = CookieSecurePolicy.Always;
            options.NonceCookie.SameSite = SameSiteMode.Lax;
            options.NonceCookie.SecurePolicy = CookieSecurePolicy.Always;

            options.SignInScheme = IdentityConstants.ExternalScheme;
            options.MapInboundClaims = false;
            options.GetClaimsFromUserInfoEndpoint = false;
            options.Scope.Add("profile");
            options.BackchannelTimeout = TimeSpan.FromSeconds(10);
            options.DisableTelemetry = true;
            options.Events.OnRemoteFailure = context =>
            {
                context.Response.Redirect("/?sso=failed");
                context.HandleResponse();
                return Task.CompletedTask;
            };
        });
    }

    /// <summary>This is an API, so it answers with a status code rather than redirecting to a page.</summary>
    private static void AnswerWithStatusCodes(CookieAuthenticationOptions options)
    {
        options.Events.OnRedirectToLogin = context =>
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = context =>
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
    }
}
