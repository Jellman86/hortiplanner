using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace Hortiplanner.Tests;

/// <summary>The real application, in memory, with the given settings.</summary>
internal sealed class TestApp(params (string Key, string? Value)[] settings) : WebApplicationFactory<Program>
{
    public TimeProvider? Clock { get; init; }

    /// <summary>Answers calls to outside services, so tests never touch the real ones.</summary>
    public HttpMessageHandler? OutsideWorld { get; init; }

    public Action<IServiceCollection>? ConfigureServices { get; init; }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("Species:MatchPlants", "false");
        foreach (var (key, value) in settings)
        {
            builder.UseSetting(key, value);
        }

        if (Clock is not null)
        {
            builder.ConfigureTestServices(services => services.AddSingleton(Clock));
        }

        if (ConfigureServices is not null)
        {
            builder.ConfigureTestServices(ConfigureServices);
        }

        if (OutsideWorld is not null)
        {
            builder.ConfigureTestServices(services =>
            {
                services.ConfigureHttpClientDefaults(client => client.ConfigurePrimaryHttpMessageHandler(() => OutsideWorld));

                // The picture client sets its own public-only handler, so it's pointed at the stand-in by name.
                services.AddHttpClient(Hortiplanner.Api.Accounts.PersonPictureEndpoints.ClientName)
                    .ConfigurePrimaryHttpMessageHandler(() => OutsideWorld);
            });
        }
    }
}
