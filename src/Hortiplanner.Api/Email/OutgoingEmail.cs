namespace Hortiplanner.Api.Email;

internal sealed record OutgoingEmail(
    IReadOnlyList<string> To,
    string Subject,
    string TextBody,
    string HtmlBody);
