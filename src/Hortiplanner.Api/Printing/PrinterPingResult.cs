namespace Hortiplanner.Api.Printing;

/// <summary>Result of a zero-waste TCP connectivity check against a network label printer.</summary>
internal sealed record PrinterPingResult(PrintOutcome Outcome, int? LatencyMs = null, string? ResolvedAddress = null);
