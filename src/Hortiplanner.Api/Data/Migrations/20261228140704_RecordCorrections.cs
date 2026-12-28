using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class RecordCorrections : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "record_corrections",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    consignment_id = table.Column<Guid>(type: "uuid", nullable: true),
                    batch_id = table.Column<Guid>(type: "uuid", nullable: true),
                    seed_stock_id = table.Column<Guid>(type: "uuid", nullable: true),
                    previous_number = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    previous_date = table.Column<DateOnly>(type: "date", nullable: true),
                    new_number = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    new_date = table.Column<DateOnly>(type: "date", nullable: true),
                    reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    corrected_by = table.Column<Guid>(type: "uuid", nullable: false),
                    corrected_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_record_corrections", x => x.id);
                    table.CheckConstraint("ck_record_corrections_date_sent", "consignment_id IS NULL OR (previous_date IS NOT NULL AND new_date IS NOT NULL)");
                    table.CheckConstraint("ck_record_corrections_subject", "num_nonnulls(consignment_id, batch_id, seed_stock_id) = 1");
                    table.ForeignKey(
                        name: "fk_record_corrections_asp_net_users_corrected_by",
                        column: x => x.corrected_by,
                        principalTable: "AspNetUsers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_record_corrections_batches_batch_id",
                        column: x => x.batch_id,
                        principalTable: "batches",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_record_corrections_consignments_consignment_id",
                        column: x => x.consignment_id,
                        principalTable: "consignments",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_record_corrections_seed_stock_seed_stock_id",
                        column: x => x.seed_stock_id,
                        principalTable: "seed_stock",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_record_corrections_batch_id",
                table: "record_corrections",
                column: "batch_id");

            migrationBuilder.CreateIndex(
                name: "ix_record_corrections_consignment_id",
                table: "record_corrections",
                column: "consignment_id");

            migrationBuilder.CreateIndex(
                name: "ix_record_corrections_corrected_by",
                table: "record_corrections",
                column: "corrected_by");

            migrationBuilder.CreateIndex(
                name: "ix_record_corrections_seed_stock_id",
                table: "record_corrections",
                column: "seed_stock_id");

            // A correction is never edited. One goes only with the consignment it belongs to, once that has been removed.
            migrationBuilder.Sql("""
                CREATE FUNCTION keep_record_corrections() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    IF OLD.consignment_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM consignments WHERE id = OLD.consignment_id) THEN
                        RETURN OLD;
                    END IF;
                    RAISE EXCEPTION 'corrections to legal records are kept: % refused', TG_OP;
                END
                $$;

                CREATE TRIGGER record_corrections_refuse_update
                    BEFORE UPDATE ON record_corrections
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();

                CREATE TRIGGER record_corrections_refuse_delete
                    BEFORE DELETE ON record_corrections
                    FOR EACH ROW EXECUTE FUNCTION keep_record_corrections();

                CREATE TRIGGER record_corrections_refuse_truncate
                    BEFORE TRUNCATE ON record_corrections
                    FOR EACH STATEMENT EXECUTE FUNCTION reject_event_change();
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "record_corrections");
            migrationBuilder.Sql("DROP FUNCTION keep_record_corrections();");
        }
    }
}
