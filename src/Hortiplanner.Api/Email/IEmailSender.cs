using Hortiplanner.Api.Data;

namespace Hortiplanner.Api.Email;

internal interface IEmailSender
{
    EffectiveEmailConfig ResolveConfig(NurserySettings settings);

    Task<EmailSendResult> SendAsync(EffectiveEmailConfig config, OutgoingEmail message, CancellationToken cancellationToken);
}
