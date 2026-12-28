using Hortiplanner.Api.Localization;

namespace Hortiplanner.Api.Transfer;

internal static class ImportFields
{
    private const int Long = 2000;

    public static readonly IReadOnlyList<ImportKindColumns> All =
    [
        new(ImportKind.Plants,
        [
            new("commonName", FieldType.Text, true, ["name", "plant", "plant name"]),
            new("variety", FieldType.Text, false, ["cultivar", "cv"]),
            new("botanicalName", FieldType.Text, false, ["latin name", "scientific name", "species", "latin"]),
            new("category", FieldType.Text, false, ["type", "group"]),
            new("position", FieldType.Text, false, ["sun", "aspect", "light"]),
            new("watering", FieldType.Text, false, ["water"]),
            new("hardiness", FieldType.Text, false, ["hardy", "rhs hardiness"]),
            new("xylellaHost", FieldType.YesNo, false, ["xylella"]),
            new("protectedVariety", FieldType.YesNo, false, ["pbr", "plant breeders rights", "protected"]),
            new("vatBand", FieldType.VatRate, false, ["vat", "vat band", "vat code", "tax rate"]),
        ]),
        new(ImportKind.Suppliers,
        [
            new("name", FieldType.Text, true, ["supplier", "company", "supplier name"]),
            new("contactName", FieldType.Text, false, ["contact name", "contact person"]),
            new("phone", FieldType.Text, false, ["telephone", "tel", "mobile"]),
            new("email", FieldType.Text, false, ["e-mail", "email address"]),
            new("address", FieldType.Text, false, ["postal address"], Long),
            new("accountReference", FieldType.Text, false, ["account", "account number", "account no"]),
            new("supplies", FieldType.Text, false, ["products", "what they supply"]),
            new("typicalLeadTimeDays", FieldType.Number, false, ["lead time", "lead time days"]),
            new("passportRegistrationNumber", FieldType.Text, false, ["registration", "registration number", "plant passport number", "reg no"]),
            new("otherRegistrations", FieldType.Text, false, ["other registration numbers"], Long),
            new("notes", FieldType.Text, false, ["comments"], Long),
        ]),
        new(ImportKind.Customers,
        [
            new("name", FieldType.Text, true, ["customer", "company", "customer name", "business"]),
            new("address", FieldType.Text, false, ["postal address", "invoice address"], Long),
            new("email", FieldType.Text, false, ["e-mail", "email address"]),
            new("phone", FieldType.Text, false, ["telephone", "tel", "mobile"]),
            new("vatNumber", FieldType.Text, false, ["vat", "vat no", "vat reg"]),
        ]),
    ];

    /// <summary>The columns with their names in the reader's language. The English name still finds its column in a file.</summary>
    public static IReadOnlyList<ImportKindFields> InCurrentLanguage() =>
        [.. All.Select(item => new ImportKindFields(item.Kind, [.. item.Columns.Select(InCurrentLanguage)]))];

    public static ImportColumn Find(ImportKind kind, string key) =>
        All.First(item => item.Kind == kind).Columns.First(column => string.Equals(column.Key, key, StringComparison.Ordinal));

    private static ImportField InCurrentLanguage(ImportColumn column) =>
        new(
            column.Key,
            column.Label,
            column.Type,
            column.Required,
            string.Equals(AppLanguage.Current, AppLanguage.English, StringComparison.Ordinal)
                ? column.Aliases
                : [ServerText.Get(AppLanguage.English, $"import.columns.{column.Key}"), .. column.Aliases],
            column.Longest);
}
