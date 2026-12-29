namespace Hortiplanner.Api.Printing;

internal sealed record ZplHostIdentity(
    string Model,
    string Firmware,
    int? DotsPerInch,
    string Memory);
