using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedStock : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<Guid>(
                name: "batch_id",
                table: "received_passports",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");

            migrationBuilder.AddColumn<Guid>(
                name: "seed_stock_id",
                table: "received_passports",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "seed_stock_id",
                table: "batches",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "seed_stock_used",
                table: "batches",
                type: "numeric(10,3)",
                precision: 10,
                scale: 3,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "seed_stock",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    plant_id = table.Column<Guid>(type: "uuid", nullable: true),
                    description = table.Column<string>(type: "text", nullable: false),
                    purchase_line_id = table.Column<Guid>(type: "uuid", nullable: true),
                    supplier_id = table.Column<Guid>(type: "uuid", nullable: true),
                    location_id = table.Column<Guid>(type: "uuid", nullable: true),
                    unit = table.Column<string>(type: "text", nullable: false),
                    initial_amount = table.Column<decimal>(type: "numeric(10,3)", precision: 10, scale: 3, nullable: false),
                    seeds_per_packet = table.Column<int>(type: "integer", nullable: true),
                    packet_says = table.Column<string>(type: "text", nullable: true),
                    source_reference = table.Column<string>(type: "text", nullable: true),
                    sow_by = table.Column<DateOnly>(type: "date", nullable: true),
                    origin_country = table.Column<string>(type: "text", nullable: false),
                    supplier_document_ref = table.Column<string>(type: "text", nullable: true),
                    notes = table.Column<string>(type: "text", nullable: true),
                    financial_voided_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    created_by = table.Column<Guid>(type: "uuid", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()"),
                    request_fingerprint = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_seed_stock", x => x.id);
                    table.CheckConstraint("ck_seed_stock_initial_amount", "initial_amount > 0");
                    table.CheckConstraint("ck_seed_stock_origin_country", "origin_country ~ '^[A-Z]{2}$'");
                    table.CheckConstraint("ck_seed_stock_seeds_per_packet", "seeds_per_packet IS NULL OR seeds_per_packet > 0");
                    table.CheckConstraint("ck_seed_stock_unit", "unit IN ('Packets', 'Seeds', 'Grams')");
                    table.ForeignKey(
                        name: "fk_seed_stock_asp_net_users_created_by",
                        column: x => x.created_by,
                        principalTable: "AspNetUsers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_seed_stock_locations_location_id",
                        column: x => x.location_id,
                        principalTable: "locations",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_seed_stock_plants_plant_id",
                        column: x => x.plant_id,
                        principalTable: "plants",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_seed_stock_purchase_lines_purchase_line_id",
                        column: x => x.purchase_line_id,
                        principalTable: "purchase_lines",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_seed_stock_suppliers_supplier_id",
                        column: x => x.supplier_id,
                        principalTable: "suppliers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "seed_stock_adjustments",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    seed_stock_id = table.Column<Guid>(type: "uuid", nullable: false),
                    kind = table.Column<string>(type: "text", nullable: false),
                    amount = table.Column<decimal>(type: "numeric(10,3)", precision: 10, scale: 3, nullable: true),
                    note = table.Column<string>(type: "text", nullable: true),
                    recorded_by = table.Column<Guid>(type: "uuid", nullable: false),
                    recorded_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()"),
                    request_fingerprint = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_seed_stock_adjustments", x => x.id);
                    table.CheckConstraint("ck_seed_stock_adjustments_kind", "kind IN ('Discard', 'Finish', 'Adjust')");
                    table.ForeignKey(
                        name: "fk_seed_stock_adjustments_asp_net_users_recorded_by",
                        column: x => x.recorded_by,
                        principalTable: "AspNetUsers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_seed_stock_adjustments_seed_stock_seed_stock_id",
                        column: x => x.seed_stock_id,
                        principalTable: "seed_stock",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "seed_stock_costs",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    seed_stock_id = table.Column<Guid>(type: "uuid", nullable: false),
                    answer = table.Column<string>(type: "text", nullable: false),
                    amount_paid = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: true),
                    includes_vat = table.Column<bool>(type: "boolean", nullable: true),
                    vat_band = table.Column<string>(type: "text", nullable: true),
                    vat_rate = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: true),
                    vat_said = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: true),
                    net_cost = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: true),
                    vat = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: true),
                    note = table.Column<string>(type: "text", nullable: true),
                    acquired_on = table.Column<DateOnly>(type: "date", nullable: false),
                    recorded_by = table.Column<Guid>(type: "uuid", nullable: false),
                    recorded_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()"),
                    replaces_id = table.Column<Guid>(type: "uuid", nullable: true),
                    request_fingerprint = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_seed_stock_costs", x => x.id);
                    table.CheckConstraint("ck_seed_stock_costs_answer", "answer IN ('Amount', 'Free', 'NotKnown', 'Removed')");
                    table.ForeignKey(
                        name: "fk_seed_stock_costs_asp_net_users_recorded_by",
                        column: x => x.recorded_by,
                        principalTable: "AspNetUsers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_seed_stock_costs_seed_stock_costs_replaces_id",
                        column: x => x.replaces_id,
                        principalTable: "seed_stock_costs",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_seed_stock_costs_seed_stock_seed_stock_id",
                        column: x => x.seed_stock_id,
                        principalTable: "seed_stock",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_received_passports_seed_stock_id",
                table: "received_passports",
                column: "seed_stock_id");

            migrationBuilder.AddCheckConstraint(
                name: "ck_received_passports_subject",
                table: "received_passports",
                sql: "(batch_id IS NOT NULL) <> (seed_stock_id IS NOT NULL)");

            migrationBuilder.CreateIndex(
                name: "ix_batches_seed_stock_id",
                table: "batches",
                column: "seed_stock_id");

            migrationBuilder.AddCheckConstraint(
                name: "ck_batches_seed_stock_used",
                table: "batches",
                sql: "seed_stock_used IS NULL OR seed_stock_used > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_batches_single_acquisition",
                table: "batches",
                sql: "NOT (purchase_line_id IS NOT NULL AND seed_stock_id IS NOT NULL)");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_created_by",
                table: "seed_stock",
                column: "created_by");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_location_id",
                table: "seed_stock",
                column: "location_id");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_plant_id",
                table: "seed_stock",
                column: "plant_id");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_purchase_line_id",
                table: "seed_stock",
                column: "purchase_line_id",
                unique: true,
                filter: "purchase_line_id IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_supplier_id",
                table: "seed_stock",
                column: "supplier_id");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_adjustments_recorded_by",
                table: "seed_stock_adjustments",
                column: "recorded_by");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_adjustments_seed_stock_id",
                table: "seed_stock_adjustments",
                column: "seed_stock_id");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_costs_recorded_by",
                table: "seed_stock_costs",
                column: "recorded_by");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_costs_replaces_id",
                table: "seed_stock_costs",
                column: "replaces_id",
                unique: true,
                filter: "replaces_id IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_costs_seed_stock_id",
                table: "seed_stock_costs",
                column: "seed_stock_id");

            migrationBuilder.AddForeignKey(
                name: "fk_batches_seed_stock_seed_stock_id",
                table: "batches",
                column: "seed_stock_id",
                principalTable: "seed_stock",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_received_passports_seed_stock_seed_stock_id",
                table: "received_passports",
                column: "seed_stock_id",
                principalTable: "seed_stock",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            // Keep received_passports immutable across both batch and seed stock links, and keep stock ledgers append-only.
            migrationBuilder.Sql("""
                DROP TRIGGER received_passports_refuse_changes ON received_passports;

                CREATE TRIGGER received_passports_refuse_changes
                    BEFORE UPDATE OF batch_id, seed_stock_id, supplier_id, received_on, part_a, part_b, part_c, part_d, part_e, recorded_by, created_at ON received_passports
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();

                CREATE TRIGGER seed_stock_adjustments_refuse_update_delete
                    BEFORE UPDATE OR DELETE ON seed_stock_adjustments
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();

                CREATE TRIGGER seed_stock_adjustments_refuse_truncate
                    BEFORE TRUNCATE ON seed_stock_adjustments
                    FOR EACH STATEMENT EXECUTE FUNCTION reject_event_change();

                CREATE TRIGGER seed_stock_costs_refuse_update_delete
                    BEFORE UPDATE OR DELETE ON seed_stock_costs
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();

                CREATE TRIGGER seed_stock_costs_refuse_truncate
                    BEFORE TRUNCATE ON seed_stock_costs
                    FOR EACH STATEMENT EXECUTE FUNCTION reject_event_change();
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER received_passports_refuse_changes ON received_passports;

                CREATE TRIGGER received_passports_refuse_changes
                    BEFORE UPDATE OF batch_id, supplier_id, received_on, part_a, part_b, part_c, part_d, part_e, recorded_by, created_at ON received_passports
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);

            migrationBuilder.DropForeignKey(
                name: "fk_batches_seed_stock_seed_stock_id",
                table: "batches");

            migrationBuilder.DropForeignKey(
                name: "fk_received_passports_seed_stock_seed_stock_id",
                table: "received_passports");

            migrationBuilder.DropTable(
                name: "seed_stock_adjustments");

            migrationBuilder.DropTable(
                name: "seed_stock_costs");

            migrationBuilder.DropTable(
                name: "seed_stock");

            migrationBuilder.DropIndex(
                name: "ix_received_passports_seed_stock_id",
                table: "received_passports");

            migrationBuilder.DropCheckConstraint(
                name: "ck_received_passports_subject",
                table: "received_passports");

            migrationBuilder.DropIndex(
                name: "ix_batches_seed_stock_id",
                table: "batches");

            migrationBuilder.DropCheckConstraint(
                name: "ck_batches_seed_stock_used",
                table: "batches");

            migrationBuilder.DropCheckConstraint(
                name: "ck_batches_single_acquisition",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "seed_stock_id",
                table: "received_passports");

            migrationBuilder.DropColumn(
                name: "seed_stock_id",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "seed_stock_used",
                table: "batches");

            migrationBuilder.AlterColumn<Guid>(
                name: "batch_id",
                table: "received_passports",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);
        }
    }
}
