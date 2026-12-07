using System.Globalization;
using System.Net.Sockets;
using Hortiplanner.Api.Data;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace Hortiplanner.Api.Email;

/// <summary>Sends outgoing mail through MailKit SMTP using saved nursery settings or environment fallback.</summary>
internal sealed partial class SmtpEmailSender(
    IConfiguration configuration,
    EmailSecrets secrets,
    ILogger<SmtpEmailSender> logger) : IEmailSender
{
    private const int DefaultPort = 587;
    private const int TimeoutMilliseconds = 15_000;

    public EffectiveEmailConfig ResolveConfig(NurserySettings settings) =>
        ResolveEffectiveConfig(configuration, secrets, settings);

    internal static EffectiveEmailConfig ResolveEffectiveConfig(
        IConfiguration configuration,
        EmailSecrets secrets,
        NurserySettings settings)
    {
        var disabled = configuration.GetValue<bool>("Email:Disabled");
        if (Clean(settings.EmailSmtpHost) is { } dbHost)
        {
            return ResolveDatabaseConfig(dbHost, disabled, secrets, settings);
        }

        if (Clean(configuration["Email:SmtpHost"]) is { } envHost)
        {
            return ResolveEnvironmentConfig(envHost, disabled, configuration, settings);
        }

        return new EffectiveEmailConfig(
            Configured: false,
            UsingEnvironmentFallback: false,
            disabled,
            Host: null,
            Port: DefaultPort,
            Security: "StartTls",
            Username: null,
            Password: null,
            FromAddress: null,
            FromName: Clean(settings.EmailFromName) ?? Clean(settings.NurseryName));
    }

    private static EffectiveEmailConfig ResolveDatabaseConfig(
        string dbHost,
        bool disabled,
        EmailSecrets secrets,
        NurserySettings settings)
    {
        var port = settings.EmailSmtpPort is >= 1 and <= 65535 ? settings.EmailSmtpPort.Value : DefaultPort;
        var security = EmailAddressValidator.NormalizeSecurity(settings.EmailSmtpSecurity) ?? "StartTls";
        var fromAddress = EmailAddressValidator.TryNormalizeAddress(settings.EmailFromAddress, out var parsedFrom)
            ? parsedFrom
            : null;
        return new EffectiveEmailConfig(
            fromAddress is not null,
            UsingEnvironmentFallback: false,
            disabled,
            dbHost,
            port,
            security,
            Clean(settings.EmailSmtpUsername),
            secrets.Read(settings.EmailSmtpPassword),
            fromAddress,
            Clean(settings.EmailFromName) ?? Clean(settings.NurseryName));
    }

    private static EffectiveEmailConfig ResolveEnvironmentConfig(
        string envHost,
        bool disabled,
        IConfiguration configuration,
        NurserySettings settings)
    {
        var envPortRaw = configuration["Email:SmtpPort"];
        var envPort = int.TryParse(envPortRaw, NumberStyles.Integer, CultureInfo.InvariantCulture, out var parsedPort)
            && parsedPort is >= 1 and <= 65535
                ? parsedPort
                : DefaultPort;
        var envSecurity = EmailAddressValidator.NormalizeSecurity(configuration["Email:SmtpSecurity"]) ?? "StartTls";
        var envPassword = string.IsNullOrEmpty(configuration["Email:SmtpPassword"]) ? null : configuration["Email:SmtpPassword"];
        var envFrom = EmailAddressValidator.TryNormalizeAddress(configuration["Email:FromAddress"], out var parsedEnvFrom)
            ? parsedEnvFrom
            : null;
        return new EffectiveEmailConfig(
            envFrom is not null,
            UsingEnvironmentFallback: true,
            disabled,
            envHost,
            envPort,
            envSecurity,
            Clean(configuration["Email:SmtpUsername"]),
            envPassword,
            envFrom,
            Clean(configuration["Email:FromName"]) ?? Clean(settings.NurseryName));
    }

    public async Task<EmailSendResult> SendAsync(EffectiveEmailConfig config, OutgoingEmail message, CancellationToken cancellationToken)
    {
        if (config.DisabledByEnvironment)
        {
            return new EmailSendResult(false, "Sending email is turned off on this server.");
        }

        if (!config.Configured || config.Host is not { } host || config.FromAddress is not { } fromAddress)
        {
            return new EmailSendResult(false, "Outgoing email is not set up yet.");
        }

        if (message.To.Count == 0)
        {
            return new EmailSendResult(false, "At least one recipient email address is needed.");
        }

        using var mime = BuildMimeMessage(fromAddress, config.FromName, message);
        using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeoutCts.CancelAfter(TimeoutMilliseconds);

        try
        {
            using var client = new SmtpClient { Timeout = TimeoutMilliseconds };
            await client.ConnectAsync(host, config.Port, MapSecurity(config.Security), timeoutCts.Token);

            if (!string.IsNullOrWhiteSpace(config.Username))
            {
                await client.AuthenticateAsync(config.Username, config.Password ?? string.Empty, timeoutCts.Token);
            }

            await client.SendAsync((MailKit.ISendRequest)mime, timeoutCts.Token);
            await client.DisconnectAsync(quit: true, timeoutCts.Token);
            return new EmailSendResult(true, null);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception exception)
        {
            LogSendFailed(logger, host, config.Port, exception.GetType().Name);
            return new EmailSendResult(false, DescribeFailure(exception));
        }
    }

    private static MimeMessage BuildMimeMessage(string fromAddress, string? fromName, OutgoingEmail message)
    {
        var mime = new MimeMessage();
        mime.From.Add(new MailboxAddress(fromName ?? "Hortiplanner", fromAddress));
        foreach (var address in message.To)
        {
            mime.To.Add(MailboxAddress.Parse(address));
        }

        mime.Subject = message.Subject;
        var builder = new BodyBuilder
        {
            TextBody = message.TextBody,
            HtmlBody = message.HtmlBody,
        };
        mime.Body = builder.ToMessageBody();
        return mime;
    }

    private static SecureSocketOptions MapSecurity(string security) => security switch
    {
        "SslOnConnect" => SecureSocketOptions.SslOnConnect,
        "None" => SecureSocketOptions.None,
        _ => SecureSocketOptions.StartTls,
    };

    private static string DescribeFailure(Exception exception) => exception switch
    {
        AuthenticationException => "The mail server rejected the username or password.",
        SslHandshakeException => "Could not agree on a secure connection with the mail server. Check the port and security setting.",
        SmtpCommandException smtp => $"The mail server rejected the message ({(int)smtp.StatusCode}). Check the sender address and recipient details.",
        SmtpProtocolException => "The mail server sent an unexpected reply. Check the server address, port and security setting.",
        SocketException => "Could not reach the mail server. Check the server address and port.",
        OperationCanceledException or TimeoutException => "The mail server took too long to answer. Check the server address, port and firewall.",
        _ => "Could not send the email through the mail server. Check the mail settings and try again.",
    };

    private static string? Clean(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    [LoggerMessage(Level = LogLevel.Warning, Message = "Outgoing email via {Host}:{Port} failed with {ExceptionKind}")]
    private static partial void LogSendFailed(ILogger logger, string host, int port, string exceptionKind);
}
