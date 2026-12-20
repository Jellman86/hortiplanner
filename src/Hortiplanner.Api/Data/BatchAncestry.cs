using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Data;

internal static class BatchAncestry
{
    internal static IQueryable<Guid> AncestorIds(HortiplannerDbContext db, Guid[] batchIds) =>
        db.Database.SqlQueryRaw<Guid>("""
            WITH RECURSIVE edges AS (
                SELECT id AS child_id, parent_batch_id AS parent_id FROM batches WHERE parent_batch_id IS NOT NULL
                UNION
                SELECT b.id AS child_id, ss.parent_batch_id AS parent_id
                FROM batches b
                JOIN seed_stock ss ON ss.id = b.seed_stock_id
                WHERE ss.parent_batch_id IS NOT NULL
            ),
            ancestors AS (
                SELECT id FROM batches WHERE id = ANY({0})
                UNION
                SELECT e.parent_id FROM edges e JOIN ancestors a ON e.child_id = a.id
            )
            SELECT id AS "Value" FROM ancestors
            """, [batchIds]);

    internal static IQueryable<Guid> DescendantIds(HortiplannerDbContext db, Guid[] batchIds) =>
        db.Database.SqlQueryRaw<Guid>("""
            WITH RECURSIVE edges AS (
                SELECT id AS child_id, parent_batch_id AS parent_id FROM batches WHERE parent_batch_id IS NOT NULL
                UNION
                SELECT b.id AS child_id, ss.parent_batch_id AS parent_id
                FROM batches b
                JOIN seed_stock ss ON ss.id = b.seed_stock_id
                WHERE ss.parent_batch_id IS NOT NULL
            ),
            descendants AS (
                SELECT id FROM batches WHERE id = ANY({0})
                UNION
                SELECT e.child_id FROM edges e JOIN descendants d ON e.parent_id = d.id
            )
            SELECT id AS "Value" FROM descendants
            """, [batchIds]);
}
