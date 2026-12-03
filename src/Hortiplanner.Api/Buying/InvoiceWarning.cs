namespace Hortiplanner.Api.Buying;

/// <summary>
/// Something that didn't add up, or that was changed to make it add up: a code such as "LinesDontAddUp", with the
/// figure worked out from the items and the figure the invoice prints, where they help.
/// </summary>
internal sealed record InvoiceWarning(string Code, decimal? Found, decimal? Printed);
