namespace Hortiplanner.Api.Printing;

/// <summary>What a printer says it is, when it answers questions.</summary>
internal sealed record PrinterIdentity(
    string Model,
    string Firmware,
    int? DotsPerInch,
    string Memory);
