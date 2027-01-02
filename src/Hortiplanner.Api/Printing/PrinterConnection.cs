using System.Diagnostics;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Text;

namespace Hortiplanner.Api.Printing;

/// <summary>Sends a print job to a printer's raw port, as every network label printer accepts.</summary>
internal sealed class PrinterConnection(IConfiguration configuration)
{
    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(8);
    private static readonly TimeSpan QueryReadTimeout = TimeSpan.FromMilliseconds(1500);
    private const int MaxQueryBytes = 4096;

    public async Task<PrintOutcome> SendAsync(string address, int port, byte[] job, CancellationToken cancellationToken)
    {
        var (outcome, usable) = await ResolveAsync(address, port, cancellationToken);
        if (outcome != PrintOutcome.Sent)
        {
            return outcome;
        }

        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(Timeout);

        try
        {
            using var client = new TcpClient();
            await client.ConnectAsync(usable, port, timeout.Token);
            await using var stream = client.GetStream();
            await stream.WriteAsync(job, timeout.Token);
            await stream.FlushAsync(timeout.Token);
            client.Client.Shutdown(SocketShutdown.Send);
            return PrintOutcome.Sent;
        }
        catch (Exception error) when (error is SocketException or IOException or OperationCanceledException && !cancellationToken.IsCancellationRequested)
        {
            return PrintOutcome.Unreachable;
        }
    }

    /// <summary>Checks whether the printer accepts a TCP connection without sending any print bytes.</summary>
    public async Task<PrinterPingResult> PingAsync(string address, int port, CancellationToken cancellationToken)
    {
        var (outcome, usable) = await ResolveAsync(address, port, cancellationToken);
        if (outcome != PrintOutcome.Sent)
        {
            return new PrinterPingResult(outcome);
        }

        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(Timeout);
        var started = Stopwatch.StartNew();

        try
        {
            using var client = new TcpClient();
            await client.ConnectAsync(usable, port, timeout.Token);
            started.Stop();
            var remote = (client.Client.RemoteEndPoint as IPEndPoint)?.Address.ToString() ?? usable[0].ToString();
            return new PrinterPingResult(PrintOutcome.Sent, (int)started.ElapsedMilliseconds, remote);
        }
        catch (Exception error) when (error is SocketException or IOException or OperationCanceledException && !cancellationToken.IsCancellationRequested)
        {
            return new PrinterPingResult(PrintOutcome.Unreachable);
        }
    }

    /// <summary>
    /// Asks the printer a short question and reads its answer.
    /// Falls back gracefully with an empty response if a bridge does not return two-way data over port 9100.
    /// </summary>
    /// <param name="timeLimit">How long to wait to get through, and then for an answer. Null allows a slow network its time.</param>
    public async Task<PrinterQueryResult> QueryAsync(string address, int port, PrinterQuery query, CancellationToken cancellationToken, TimeSpan? timeLimit = null)
    {
        var (outcome, usable) = await ResolveAsync(address, port, cancellationToken);
        if (outcome != PrintOutcome.Sent)
        {
            return new PrinterQueryResult(outcome);
        }

        using var connectTimeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        connectTimeout.CancelAfter(timeLimit ?? Timeout);
        var started = Stopwatch.StartNew();

        try
        {
            using var client = new TcpClient();
            await client.ConnectAsync(usable, port, connectTimeout.Token);
            started.Stop();
            var remote = (client.Client.RemoteEndPoint as IPEndPoint)?.Address.ToString() ?? usable[0].ToString();

            await using var stream = client.GetStream();
            await stream.WriteAsync(query.Command, connectTimeout.Token);
            await stream.FlushAsync(connectTimeout.Token);

            var response = await ReadReplyAsync(stream, query.Frames, timeLimit ?? QueryReadTimeout, cancellationToken);
            return new PrinterQueryResult(PrintOutcome.Sent, (int)started.ElapsedMilliseconds, remote, response);
        }
        catch (Exception error) when (error is SocketException or IOException or OperationCanceledException && !cancellationToken.IsCancellationRequested)
        {
            return new PrinterQueryResult(PrintOutcome.Unreachable);
        }
    }

    private static async Task<string> ReadReplyAsync(NetworkStream stream, int frames, TimeSpan timeLimit, CancellationToken cancellationToken)
    {
        using var readTimeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        readTimeout.CancelAfter(timeLimit);

        var buffer = new byte[512];
        using var received = new MemoryStream();
        var etxCount = 0;

        try
        {
            while (received.Length < MaxQueryBytes && (frames == 0 ? received.Length == 0 : etxCount < frames))
            {
                var read = await stream.ReadAsync(buffer, readTimeout.Token);
                if (read == 0)
                {
                    break;
                }

                var toWrite = Math.Min(read, MaxQueryBytes - (int)received.Length);
                received.Write(buffer, 0, toWrite);
                for (var i = 0; i < toWrite; i++)
                {
                    if (buffer[i] == 0x03)
                    {
                        etxCount++;
                    }
                }
            }
        }
        catch (Exception error) when (error is IOException or SocketException or OperationCanceledException && !cancellationToken.IsCancellationRequested)
        {
            // Normal when a printer sends fewer frames or a unidirectional USB bridge sends no reply.
        }

        // Latin 1 keeps every byte as it came. A TSPL printer uses the top one to report a fault.
        return received.Length == 0 ? string.Empty : Encoding.Latin1.GetString(received.ToArray());
    }

    private async Task<(PrintOutcome Outcome, IPAddress[] Usable)> ResolveAsync(string address, int port, CancellationToken cancellationToken)
    {
        var allowLocal = configuration.GetValue<bool>("Printing:AllowLocal");
        if (!allowLocal && !IsPrinterPort(port))
        {
            return (PrintOutcome.NotAllowed, []);
        }

        IPAddress[] found;
        try
        {
            found = IPAddress.TryParse(address, out var literal) ? [literal] : await Dns.GetHostAddressesAsync(address, cancellationToken);
        }
        catch (SocketException)
        {
            return (PrintOutcome.NotFound, []);
        }

        // A printer is on the nursery's network, never the server itself or the cloud's own addresses.
        var usable = found.Where(ip => allowLocal || IsPrinterAddress(ip)).ToArray();
        if (usable.Length == 0)
        {
            return (found.Length == 0 ? PrintOutcome.NotFound : PrintOutcome.NotAllowed, []);
        }

        return (PrintOutcome.Sent, usable);
    }

    internal static bool IsPrinterPort(int port) => port is >= 9100 and <= 9102 or 515 or 631;

    internal static bool IsPrinterAddress(IPAddress ip)
    {
        if (ip.IsIPv4MappedToIPv6)
        {
            ip = ip.MapToIPv4();
        }

        var local = NetworkInterface.GetAllNetworkInterfaces().SelectMany(network => network.GetIPProperties().UnicastAddresses).Select(address => address.Address);
        if (local.Any(address => address.Equals(ip)) || IPAddress.IsLoopback(ip) || ip.Equals(IPAddress.Any) || ip.Equals(IPAddress.IPv6Any) || ip.IsIPv6LinkLocal || ip.IsIPv6Multicast)
        {
            return false;
        }

        var bytes = ip.GetAddressBytes();
        return ip.AddressFamily != AddressFamily.InterNetwork
            || !(bytes[0] == 169 && bytes[1] == 254) && bytes[0] < 224 && bytes[0] != 0;
    }
}
