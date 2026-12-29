namespace Hortiplanner.Api.Accounts;

/// <summary>Structured 403 payload telling the web app why a credential action was refused.</summary>
internal sealed record CredentialCheckRefused(string Problem, bool HasPassword);
