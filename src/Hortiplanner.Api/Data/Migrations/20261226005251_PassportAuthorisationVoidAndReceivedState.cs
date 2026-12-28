using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PassportAuthorisationVoidAndReceivedState : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateOnly>(
                name: "phytosanitary_certificate_date",
                table: "seed_stock",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "phytosanitary_certificate_number",
                table: "seed_stock",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "phytosanitary_certificate_recorded_at",
                table: "seed_stock",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "phytosanitary_certificate_recorded_by",
                table: "seed_stock",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "supplier_passport_asked_note",
                table: "seed_stock",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "supplier_passport_asked_on",
                table: "seed_stock",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "copied_from_label_confirmed",
                table: "received_passports",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "compliance_declarations",
                table: "nursery_settings",
                type: "jsonb",
                nullable: false,
                defaultValueSql: "'{}'::jsonb");

            migrationBuilder.AddColumn<string>(
                name: "passport_authorisation_status",
                table: "nursery_settings",
                type: "character varying(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "sells_trade_or_distance",
                table: "nursery_settings",
                type: "boolean",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "missing_received_passport_confirmed",
                table: "issued_passports",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "void_reason",
                table: "issued_passports",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "voided_at",
                table: "issued_passports",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "voided_by",
                table: "issued_passports",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "voided_on",
                table: "issued_passports",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "phytosanitary_certificate_date",
                table: "batches",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "phytosanitary_certificate_number",
                table: "batches",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "phytosanitary_certificate_recorded_at",
                table: "batches",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "phytosanitary_certificate_recorded_by",
                table: "batches",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "supplier_passport_asked_note",
                table: "batches",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "supplier_passport_asked_on",
                table: "batches",
                type: "date",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_phytosanitary_certificate_recorded_by",
                table: "seed_stock",
                column: "phytosanitary_certificate_recorded_by");

            migrationBuilder.AddCheckConstraint(
                name: "ck_nursery_settings_passport_auth",
                table: "nursery_settings",
                sql: "passport_authorisation_status IS NULL OR passport_authorisation_status IN ('Yes', 'NotYet', 'NotSure')");

            migrationBuilder.CreateIndex(
                name: "ix_issued_passports_voided_by",
                table: "issued_passports",
                column: "voided_by");

            migrationBuilder.CreateIndex(
                name: "ix_batches_phytosanitary_certificate_recorded_by",
                table: "batches",
                column: "phytosanitary_certificate_recorded_by");

            migrationBuilder.AddForeignKey(
                name: "fk_batches_asp_net_users_phytosanitary_certificate_recorded_by",
                table: "batches",
                column: "phytosanitary_certificate_recorded_by",
                principalTable: "AspNetUsers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_issued_passports_asp_net_users_voided_by",
                table: "issued_passports",
                column: "voided_by",
                principalTable: "AspNetUsers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_seed_stock_asp_net_users_phytosanitary_certificate_recorded_by",
                table: "seed_stock",
                column: "phytosanitary_certificate_recorded_by",
                principalTable: "AspNetUsers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.Sql("""
                DROP TRIGGER IF EXISTS issued_passports_refuse_changes ON issued_passports;

                CREATE TRIGGER issued_passports_refuse_changes
                    BEFORE UPDATE OF id, batch_id, container_id, quantity, part_a, part_b, part_c, part_d, origin_rule,
                        active_growth_confirmed, customer_id, package_id, issued_to, issued_on, examination_event_id,
                        issued_by, request_fingerprint, created_at, missing_received_passport_confirmed
                    ON issued_passports
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();

                CREATE TRIGGER issued_passports_refuse_revoid
                    BEFORE UPDATE OF voided_at, voided_on, voided_by, void_reason
                    ON issued_passports
                    FOR EACH ROW
                    WHEN (OLD.voided_at IS NOT NULL)
                    EXECUTE FUNCTION reject_event_change();

                DROP TRIGGER IF EXISTS received_passports_refuse_changes ON received_passports;

                CREATE TRIGGER received_passports_refuse_changes
                    BEFORE UPDATE OF batch_id, seed_stock_id, supplier_id, received_on, part_a, part_b, part_c, part_d,
                        part_e, copied_from_label_confirmed, recorded_by, created_at
                    ON received_passports
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER IF EXISTS issued_passports_refuse_revoid ON issued_passports;
                DROP TRIGGER IF EXISTS issued_passports_refuse_changes ON issued_passports;

                CREATE TRIGGER issued_passports_refuse_changes
                    BEFORE UPDATE ON issued_passports
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();

                DROP TRIGGER IF EXISTS received_passports_refuse_changes ON received_passports;

                CREATE TRIGGER received_passports_refuse_changes
                    BEFORE UPDATE OF batch_id, seed_stock_id, supplier_id, received_on, part_a, part_b, part_c, part_d, part_e, recorded_by, created_at
                    ON received_passports
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);

            migrationBuilder.DropForeignKey(
                name: "fk_batches_asp_net_users_phytosanitary_certificate_recorded_by",
                table: "batches");

            migrationBuilder.DropForeignKey(
                name: "fk_issued_passports_asp_net_users_voided_by",
                table: "issued_passports");

            migrationBuilder.DropForeignKey(
                name: "fk_seed_stock_asp_net_users_phytosanitary_certificate_recorded_by",
                table: "seed_stock");

            migrationBuilder.DropIndex(
                name: "ix_seed_stock_phytosanitary_certificate_recorded_by",
                table: "seed_stock");

            migrationBuilder.DropCheckConstraint(
                name: "ck_nursery_settings_passport_auth",
                table: "nursery_settings");

            migrationBuilder.DropIndex(
                name: "ix_issued_passports_voided_by",
                table: "issued_passports");

            migrationBuilder.DropIndex(
                name: "ix_batches_phytosanitary_certificate_recorded_by",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "phytosanitary_certificate_date",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "phytosanitary_certificate_number",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "phytosanitary_certificate_recorded_at",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "phytosanitary_certificate_recorded_by",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "supplier_passport_asked_note",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "supplier_passport_asked_on",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "copied_from_label_confirmed",
                table: "received_passports");

            migrationBuilder.DropColumn(
                name: "compliance_declarations",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "passport_authorisation_status",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "sells_trade_or_distance",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "missing_received_passport_confirmed",
                table: "issued_passports");

            migrationBuilder.DropColumn(
                name: "void_reason",
                table: "issued_passports");

            migrationBuilder.DropColumn(
                name: "voided_at",
                table: "issued_passports");

            migrationBuilder.DropColumn(
                name: "voided_by",
                table: "issued_passports");

            migrationBuilder.DropColumn(
                name: "voided_on",
                table: "issued_passports");

            migrationBuilder.DropColumn(
                name: "phytosanitary_certificate_date",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "phytosanitary_certificate_number",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "phytosanitary_certificate_recorded_at",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "phytosanitary_certificate_recorded_by",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "supplier_passport_asked_note",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "supplier_passport_asked_on",
                table: "batches");
        }
    }
}
