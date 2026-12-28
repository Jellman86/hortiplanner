namespace Hortiplanner.Api.Transfer;

internal sealed record ImportKindColumns(ImportKind Kind, IReadOnlyList<ImportColumn> Columns);
