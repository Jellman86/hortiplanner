namespace Hortiplanner.Api.Printing;

/// <summary>How the printer puts ink on the label: a resin/wax ribbon for outdoor plastic stock, or heat-sensitive paper.</summary>
internal enum PrinterPrintMethod
{
    ThermalTransfer,
    DirectThermal,
}
