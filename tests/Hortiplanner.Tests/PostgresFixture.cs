using Hortiplanner.Api.Accounts;
using Hortiplanner.Api.Data;
using Hortiplanner.Tests;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Testcontainers.PostgreSql;
using Xunit;

[assembly: AssemblyFixture(typeof(PostgresFixture))]

namespace Hortiplanner.Tests;

/// <summary>One throwaway PostgreSQL server for the whole test run. Needs Docker.</summary>
public sealed class PostgresFixture : IAsyncLifetime
{
    private const string Image =
        "postgres:18.6-alpine@sha256:123b17998ccaf47e53b502e8c6a1e79afd8f579c6f3eec83c563da026f957395";

    // Every test application keeps its own pool of connections, and many run at once.
    // Give PostgreSQL enough /dev/shm and skip parallel gather workers on tiny test tables so CI runners don't exhaust the 64 MiB default shm.
    private readonly PostgreSqlContainer container = new PostgreSqlBuilder(Image)
        .WithCommand("-c", "max_connections=1000", "-c", "max_parallel_workers_per_gather=0")
        .WithCreateParameterModifier(parameters =>
        {
            parameters.HostConfig ??= new();
            parameters.HostConfig.ShmSize = 512L * 1024 * 1024;
        })
        .Build();

    // The Identity tables in the model depend on these options, as they do in the application.
    private readonly ServiceProvider services = new ServiceCollection()
        .Configure<IdentityOptions>(AccountServices.ConfigureIdentity)
        .BuildServiceProvider();

    public string ConnectionString => container.GetConnectionString();

    /// <summary>An existing person, for events to be recorded against.</summary>
    public Guid UserId { get; } = Guid.CreateVersion7();

    public async ValueTask InitializeAsync()
    {
        await container.StartAsync(TestContext.Current.CancellationToken);

        await using var db = CreateContext();
        await db.Database.MigrateAsync(TestContext.Current.CancellationToken);

        db.Users.Add(new AppUser { Id = UserId, UserName = "Test worker", NormalizedUserName = "TEST WORKER" });
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
    }

    /// <summary>Creates an empty database, for tests that need a system with no accounts.</summary>
    public async Task<string> CreateDatabaseAsync()
    {
        var name = $"isolated_{Guid.NewGuid():N}";
        var result = await container.ExecScriptAsync($"CREATE DATABASE {name};", TestContext.Current.CancellationToken);
        Assert.True(result.ExitCode == 0, result.Stderr);

        return new NpgsqlConnectionStringBuilder(ConnectionString) { Database = name }.ConnectionString;
    }

    public async ValueTask DisposeAsync()
    {
        await services.DisposeAsync();
        await container.DisposeAsync();
    }

    /// <summary>A database of its own, for tests whose table locks would block everyone else's.</summary>
    internal async Task<HortiplannerDbContext> CreateMigratedDatabaseAsync()
    {
        var db = CreateContext(await CreateDatabaseAsync());
        await db.Database.MigrateAsync(TestContext.Current.CancellationToken);
        return db;
    }

    internal HortiplannerDbContext CreateContext(string? connectionString = null)
    {
        var options = new DbContextOptionsBuilder<HortiplannerDbContext>();
        HortiplannerDbContext.Configure(options, connectionString ?? ConnectionString);
        options.UseApplicationServiceProvider(services);
        return new HortiplannerDbContext(options.Options);
    }
}
