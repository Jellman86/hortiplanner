using Microsoft.EntityFrameworkCore;

namespace Hortiplanner.Api.Data;

internal static class BatchAncestry
{
    internal static IQueryable<Guid> AncestorIds(HortiplannerDbContext db, Guid[] batchIds) =>
        db.Database.SqlQuery<Guid>($"""
            WITH RECURSIVE ancestors AS (
                SELECT id, parent_batch_id FROM batches WHERE id = ANY({batchIds})
                UNION
                SELECT batch.id, batch.parent_batch_id FROM batches batch JOIN ancestors ON ancestors.parent_batch_id = batch.id
            )
            SELECT id AS "Value" FROM ancestors
            """);
}
