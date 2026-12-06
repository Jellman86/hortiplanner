namespace Hortiplanner.Api.Email;

internal sealed record EmailSendResult(
    bool Succeeded,
    string? ErrorSummary);
