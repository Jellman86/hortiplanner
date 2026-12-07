namespace Hortiplanner.Api.Email;

internal sealed record EffectiveEmailConfig(
    bool Configured,
    bool UsingEnvironmentFallback,
    bool DisabledByEnvironment,
    string? Host,
    int Port,
    string Security,
    string? Username,
    string? Password,
    string? FromAddress,
    string? FromName);
