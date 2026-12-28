using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Hortiplanner.Api.Accounts;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using static Hortiplanner.Tests.AccountHarness;

namespace Hortiplanner.Tests;

/// <summary>A device is known for each person who has signed in on it, and is a new device to everyone else.</summary>
public sealed class SharedDeviceTests(PostgresFixture database)
{
    private const string OwnerPassword = "a sensible owner password";
    private const string StaffPassword = "a sensible staff password";
    private const string Address = "X-Test-Address";

    /// <summary>Lets each request say which address it comes from.</summary>
    private sealed class AddressFilter : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            app.Use((context, continuation) =>
            {
                context.Connection.RemoteIpAddress = IPAddress.Parse(context.Request.Headers[Address].FirstOrDefault() ?? "192.0.2.1");
                return continuation();
            });
            next(app);
        };
    }

    private Task<TestApp> CreateAsync(TimeProvider? clock = null) =>
        CreateAppAsync(database, clock: clock, configureServices: services => services.AddSingleton<IStartupFilter>(new AddressFilter()));

    private static HttpClient ClientAt(TestApp app, string address)
    {
        var client = Client(app);
        client.DefaultRequestHeaders.Add(Address, address);
        return client;
    }

    private static async Task<Guid> SetUpAsync(HttpClient owner)
    {
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/setup/complete-with-password", new { token = SetupToken, name = "Sam Fielding", password = OwnerPassword }));
        return (await owner.GetFromJsonAsync<JsonElement>(Route("/api/account/me"), Cancellation)).GetProperty("id").GetGuid();
    }

    private static async Task<Guid> AddPersonAsync(HttpClient owner, string name) =>
        Json(await PostForTextAsync(owner, "/api/staff", new { name, password = StaffPassword })).GetProperty("id").GetGuid();

    private static Task<HttpStatusCode> TryAsync(HttpClient client, Guid person, string password) =>
        PostStatusAsync(client, "/api/account/sign-in/password", new { userId = person, password });

    private static async Task SignInAndOutAsync(HttpClient client, Guid person, string password)
    {
        Assert.Equal(HttpStatusCode.NoContent, await TryAsync(client, person, password));
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(client, "/api/account/sign-out"));
    }

    private static async Task WrongAsync(HttpClient client, Guid person, int times)
    {
        for (var i = 0; i < times; i++)
        {
            Assert.Equal(HttpStatusCode.Unauthorized, await TryAsync(client, person, "wrong password"));
        }
    }

    [Fact]
    public async Task A_device_is_new_to_people_who_have_not_signed_in_on_it()
    {
        await using var app = await CreateAsync();
        using var owner = ClientAt(app, "192.0.2.1");
        var sam = await SetUpAsync(owner);
        var alex = await AddPersonAsync(owner, "Alex Green");
        using var phone = ClientAt(app, "192.0.2.2");
        using var tablet = ClientAt(app, "192.0.2.2");
        await SignInAndOutAsync(phone, alex, StaffPassword);
        await SignInAndOutAsync(tablet, alex, StaffPassword);

        // Two devices at one address share a new device's tries for somebody who has used neither.
        await WrongAsync(phone, sam, 4);
        Assert.Equal(HttpStatusCode.Locked, await TryAsync(tablet, sam, "wrong password"));
        Assert.Equal(HttpStatusCode.Locked, await TryAsync(phone, sam, OwnerPassword));

        // Alex's own tries on the same devices are counted apart.
        await SignInAndOutAsync(phone, alex, StaffPassword);
        await SignInAndOutAsync(owner, sam, OwnerPassword);
    }

    [Fact]
    public async Task A_shared_phone_is_known_for_each_person_who_signed_in_on_it()
    {
        await using var app = await CreateAsync();
        using var owner = ClientAt(app, "192.0.2.1");
        var sam = await SetUpAsync(owner);
        var alex = await AddPersonAsync(owner, "Alex Green");
        using var phone = ClientAt(app, "192.0.2.2");
        await SignInAndOutAsync(phone, sam, OwnerPassword);
        await SignInAndOutAsync(phone, alex, StaffPassword);

        // Tries from another device at the same address leave the shared phone alone, for both people.
        using var other = ClientAt(app, "192.0.2.2");
        foreach (var person in new[] { sam, alex })
        {
            await WrongAsync(other, person, 4);
            Assert.Equal(HttpStatusCode.Locked, await TryAsync(other, person, "wrong password"));
        }

        await SignInAndOutAsync(phone, sam, OwnerPassword);
        await SignInAndOutAsync(phone, alex, StaffPassword);
    }

    [Fact]
    public async Task Wrong_passwords_on_known_devices_are_also_counted_for_the_person()
    {
        var clock = new TestClock();
        await using var app = await CreateAsync(clock);
        using var owner = ClientAt(app, "192.0.2.1");
        var sam = await SetUpAsync(owner);
        var alex = await AddPersonAsync(owner, "Alex Green");
        var phones = Enumerable.Range(2, 6).Select(last => ClientAt(app, $"192.0.2.{last}")).ToList();
        try
        {
            foreach (var phone in phones)
            {
                await SignInAndOutAsync(phone, alex, StaffPassword);
            }

            foreach (var phone in phones.Take(4))
            {
                await WrongAsync(phone, alex, 4);
            }

            await WrongAsync(phones[4], alex, 3);
            Assert.Equal(HttpStatusCode.Locked, await TryAsync(phones[4], alex, "wrong password"));
            Assert.Equal(HttpStatusCode.Locked, await TryAsync(phones[5], alex, StaffPassword));

            // Nobody else is affected, and it passes.
            await SignInAndOutAsync(phones[5], sam, OwnerPassword);
            clock.Advance(TimeSpan.FromMinutes(16));
            await SignInAndOutAsync(phones[5], alex, StaffPassword);
        }
        finally
        {
            phones.ForEach(phone => phone.Dispose());
        }
    }

    [Fact]
    public async Task Tries_from_new_devices_do_not_stop_a_person_signing_in_on_a_device_they_have_used()
    {
        await using var app = await CreateAsync();
        using var owner = ClientAt(app, "192.0.2.1");
        var sam = await SetUpAsync(owner);
        var alex = await AddPersonAsync(owner, "Alex Green");
        Assert.Equal(HttpStatusCode.NoContent, await PostStatusAsync(owner, "/api/account/sign-out"));
        for (var i = 0; i < 12; i++)
        {
            using var device = ClientAt(app, $"192.0.2.{10 + i}");
            await SignInAndOutAsync(device, alex, StaffPassword);
            for (var j = 0; j < 4; j++)
            {
                Assert.NotEqual(HttpStatusCode.NoContent, await TryAsync(device, sam, "wrong password"));
            }
        }

        using var newDevice = ClientAt(app, "192.0.2.200");
        Assert.Equal(HttpStatusCode.Locked, await TryAsync(newDevice, sam, "wrong password"));
        await SignInAndOutAsync(owner, sam, OwnerPassword);
    }

    [Fact]
    public async Task A_cookie_from_before_devices_were_shared_still_works_for_the_person_it_names()
    {
        await using var app = await CreateAsync();
        using var owner = ClientAt(app, "192.0.2.1");
        var sam = await SetUpAsync(owner);
        var alex = await AddPersonAsync(owner, "Alex Green");
        var cookie = app.Services.GetRequiredService<IDataProtectionProvider>().CreateProtector("Hortiplanner.RecognisedDevice.v2").Protect($"{Guid.NewGuid():N}:{sam:N}");
        using var old = ClientAt(app, "192.0.2.2");
        old.DefaultRequestHeaders.Add("Cookie", $"{RecognisedDevice.CookieName}={cookie}");
        using var other = ClientAt(app, "192.0.2.2");
        foreach (var person in new[] { sam, alex })
        {
            await WrongAsync(other, person, 4);
            Assert.Equal(HttpStatusCode.Locked, await TryAsync(other, person, "wrong password"));
        }

        Assert.Equal(HttpStatusCode.NoContent, await TryAsync(old, sam, OwnerPassword));
        Assert.Equal(HttpStatusCode.Locked, await TryAsync(old, alex, StaffPassword));
    }

    [Fact]
    public async Task A_device_remembers_the_people_who_used_it_most_recently()
    {
        await using var app = await CreateAsync();
        using var owner = ClientAt(app, "192.0.2.1");
        await SetUpAsync(owner);
        var people = new List<Guid>();
        for (var i = 1; i <= 9; i++)
        {
            people.Add(await AddPersonAsync(owner, $"Worker {i}"));
        }

        using var phone = ClientAt(app, "192.0.2.2");
        foreach (var person in people)
        {
            await SignInAndOutAsync(phone, person, StaffPassword);
        }

        // At another address the phone is a new device to the first person, whose tries there are used up.
        using var other = ClientAt(app, "192.0.2.2");
        foreach (var person in new[] { people[0], people[1] })
        {
            await WrongAsync(other, person, 4);
            Assert.Equal(HttpStatusCode.Locked, await TryAsync(other, person, "wrong password"));
        }

        Assert.Equal(HttpStatusCode.Locked, await TryAsync(phone, people[0], StaffPassword));
        Assert.Equal(HttpStatusCode.NoContent, await TryAsync(phone, people[1], StaffPassword));
    }
}
