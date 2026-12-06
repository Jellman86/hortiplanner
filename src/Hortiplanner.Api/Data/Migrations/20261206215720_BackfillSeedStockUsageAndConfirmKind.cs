using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class BackfillSeedStockUsageAndConfirmKind : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_seed_stock_adjustments_kind",
                table: "seed_stock_adjustments");

            migrationBuilder.AddCheckConstraint(
                name: "ck_seed_stock_adjustments_kind",
                table: "seed_stock_adjustments",
                sql: "kind IN ('Discard', 'Finish', 'Adjust', 'Confirm')");

            migrationBuilder.Sql("""
                WITH standing_sown AS (
                    SELECT
                        el.batch_id,
                        COALESCE(SUM(el.quantity_change), 0) AS start_qty
                    FROM event_lines el
                    JOIN events e ON e.id = el.event_id
                    LEFT JOIN events orig ON orig.id = e.corrects_event_id
                    LEFT JOIN events rev ON rev.corrects_event_id = e.id
                    WHERE rev.id IS NULL
                      AND (e.type = 'Sown' OR (e.type = 'Corrected' AND orig.type = 'Sown'))
                    GROUP BY el.batch_id
                ),
                candidates AS (
                    SELECT
                        b.id AS batch_id,
                        b.seed_stock_id,
                        ROUND(
                            CASE
                                WHEN b.sown_as = 'Unknown' THEN NULL
                                WHEN ss.unit = 'Packets' THEN
                                    CASE
                                        WHEN b.sown_as = 'Packet' AND b.packet_share = 'Whole'
                                            THEN CASE WHEN b.sown_amount > 1 THEN b.sown_amount ELSE 1.000 END
                                        WHEN b.sown_as = 'Packet' AND b.packet_share = 'Half'
                                            THEN 0.500
                                        WHEN COALESCE(b.sown_as, 'Counted') = 'Counted'
                                             AND s.start_qty > 0 AND ss.seeds_per_packet > 0
                                            THEN s.start_qty::numeric / ss.seeds_per_packet
                                        WHEN b.sown_as = 'About'
                                             AND b.sown_amount > 0 AND ss.seeds_per_packet > 0
                                            THEN b.sown_amount / ss.seeds_per_packet
                                        ELSE NULL
                                    END
                                WHEN ss.unit = 'Seeds' THEN
                                    CASE
                                        WHEN COALESCE(b.sown_as, 'Counted') = 'Counted' AND s.start_qty > 0
                                            THEN s.start_qty::numeric
                                        WHEN b.sown_as = 'About' AND b.sown_amount > 0
                                            THEN b.sown_amount
                                        WHEN b.sown_as = 'Packet' AND b.packet_share = 'Whole' AND ss.seeds_per_packet > 0
                                            THEN (CASE WHEN b.sown_amount > 1 THEN b.sown_amount ELSE 1.000 END) * ss.seeds_per_packet
                                        WHEN b.sown_as = 'Packet' AND b.packet_share = 'Half' AND ss.seeds_per_packet > 0
                                            THEN GREATEST(1.000, ROUND(ss.seeds_per_packet::numeric / 2.0, 0))
                                        ELSE NULL
                                    END
                                WHEN ss.unit = 'Grams' THEN
                                    CASE
                                        WHEN b.sown_as = 'Grams' AND b.sown_amount > 0
                                            THEN b.sown_amount
                                        ELSE NULL
                                    END
                                ELSE NULL
                            END,
                            3
                        ) AS derived_used
                    FROM batches b
                    JOIN seed_stock ss ON ss.id = b.seed_stock_id
                    JOIN standing_sown s ON s.batch_id = b.id
                    WHERE b.seed_stock_id IS NOT NULL
                      AND b.seed_stock_used IS NULL
                      AND b.source = 'SeedLot'
                ),
                lot_totals AS (
                    SELECT
                        ss.id AS seed_stock_id,
                        ss.initial_amount
                            + COALESCE((
                                SELECT SUM(a.amount)
                                FROM seed_stock_adjustments a
                                WHERE a.seed_stock_id = ss.id AND a.kind = 'Adjust' AND a.amount IS NOT NULL
                            ), 0) AS pool_amount,
                        COALESCE((
                            SELECT SUM(b2.seed_stock_used)
                            FROM batches b2
                            JOIN standing_sown s2 ON s2.batch_id = b2.id
                            WHERE b2.seed_stock_id = ss.id AND b2.seed_stock_used IS NOT NULL
                        ), 0) AS existing_used,
                        COALESCE((
                            SELECT SUM(c.derived_used)
                            FROM candidates c
                            WHERE c.seed_stock_id = ss.id AND c.derived_used >= 0.001
                        ), 0) AS candidate_used,
                        COALESCE((
                            SELECT COUNT(*)
                            FROM candidates c
                            WHERE c.seed_stock_id = ss.id
                              AND (c.derived_used IS NULL OR c.derived_used < 0.001)
                        ), 0) AS unmeasured_sibling_count
                    FROM seed_stock ss
                )
                UPDATE batches b
                SET seed_stock_used = c.derived_used
                FROM candidates c
                JOIN lot_totals lt ON lt.seed_stock_id = c.seed_stock_id
                WHERE b.id = c.batch_id
                  AND c.derived_used >= 0.001
                  AND (lt.existing_used + lt.candidate_used + (lt.unmeasured_sibling_count * 0.001)) <= lt.pool_amount;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER seed_stock_adjustments_refuse_update_delete ON seed_stock_adjustments;

                DELETE FROM seed_stock_adjustments
                WHERE kind = 'Confirm';

                CREATE TRIGGER seed_stock_adjustments_refuse_update_delete
                    BEFORE UPDATE OR DELETE ON seed_stock_adjustments
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);

            migrationBuilder.DropCheckConstraint(
                name: "ck_seed_stock_adjustments_kind",
                table: "seed_stock_adjustments");

            migrationBuilder.AddCheckConstraint(
                name: "ck_seed_stock_adjustments_kind",
                table: "seed_stock_adjustments",
                sql: "kind IN ('Discard', 'Finish', 'Adjust')");
        }
    }
}
