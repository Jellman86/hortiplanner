namespace Hortiplanner.Api.Printing;

internal sealed record PrinterQueryResult(
    PrintOutcome Outcome,
    int LatencyMs = 0,
    string ResolvedAddress = "",
    string Response = "");
