using System.Net;
using System.Net.Sockets;
using Microsoft.AspNetCore.HttpOverrides;

namespace Hortiplanner.Api.Accounts;

/// <summary>
/// Configures forwarded-header handling only for explicitly configured trusted reverse proxies
/// (<c>Proxy:TrustedProxies</c>), ignoring proxy headers from any other peer and logging one warning
/// if a forwarded header arrives without any trusted proxy configured.
/// </summary>
internal static partial class ProxyForwarding
{
    internal sealed class State(bool hasTrustedProxies)
    {
        private int warned;

        public bool HasTrustedProxies { get; } = hasTrustedProxies;

        public bool TryClaimWarning() => Interlocked.Exchange(ref warned, 1) == 0;
    }

    public static IServiceCollection AddProxyForwarding(this IServiceCollection services, IConfiguration configuration)
    {
        var entries = ReadTrustedProxyEntries(configuration);
        var forwardLimit = Math.Clamp(configuration.GetValue("Proxy:ForwardLimit", defaultValue: 1), 1, 10);
        services.AddSingleton(new State(entries.Count > 0));

        services.Configure<ForwardedHeadersOptions>(options =>
        {
            options.KnownProxies.Clear();
            options.KnownIPNetworks.Clear();

            if (entries.Count == 0)
            {
                options.ForwardedHeaders = ForwardedHeaders.None;
                return;
            }

            options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            options.ForwardLimit = forwardLimit;

            foreach (var entry in entries)
            {
                if (entry.Contains('/', StringComparison.Ordinal))
                {
                    if (!System.Net.IPNetwork.TryParse(entry, out var network))
                    {
                        throw new InvalidOperationException(
                            $"Invalid Proxy:TrustedProxies network '{entry}'. Use CIDR notation such as 172.18.0.0/16.");
                    }

                    options.KnownIPNetworks.Add(network);
                }
                else
                {
                    if (!IPAddress.TryParse(entry, out var address))
                    {
                        throw new InvalidOperationException(
                            $"Invalid Proxy:TrustedProxies address '{entry}'. Use an IP address such as 127.0.0.1.");
                    }

                    options.KnownProxies.Add(address);
                    if (address.AddressFamily == AddressFamily.InterNetwork)
                    {
                        options.KnownProxies.Add(address.MapToIPv6());
                    }
                }
            }
        });

        return services;
    }

    public static IApplicationBuilder UseProxyForwarding(this IApplicationBuilder app)
    {
        var state = app.ApplicationServices.GetRequiredService<State>();
        var logger = app.ApplicationServices.GetRequiredService<ILoggerFactory>().CreateLogger("Hortiplanner.Proxy");

        if (!state.HasTrustedProxies)
        {
            app.Use((context, next) =>
            {
                if (context.Request.Headers.ContainsKey("X-Forwarded-For") && state.TryClaimWarning())
                {
                    LogForwardedHeaderIgnored(logger);
                }

                return next();
            });
        }

        return app.UseForwardedHeaders();
    }

    private static List<string> ReadTrustedProxyEntries(IConfiguration configuration)
    {
        var section = configuration.GetSection("Proxy:TrustedProxies");
        var raw = new List<string>();

        if (section.Value is { Length: > 0 } single)
        {
            raw.Add(single);
        }

        foreach (var child in section.GetChildren())
        {
            if (child.Value is { Length: > 0 } item)
            {
                raw.Add(item);
            }
        }

        return raw
            .SelectMany(value => value.Split([',', ';', ' '], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            .Distinct(StringComparer.Ordinal)
            .ToList();
    }

    [LoggerMessage(
        Level = LogLevel.Warning,
        Message = "A request carried X-Forwarded-For while Proxy__TrustedProxies is not configured, so forwarded proxy headers are ignored. Set Proxy__TrustedProxies if Hortiplanner runs behind a reverse proxy.")]
    private static partial void LogForwardedHeaderIgnored(ILogger logger);
}
