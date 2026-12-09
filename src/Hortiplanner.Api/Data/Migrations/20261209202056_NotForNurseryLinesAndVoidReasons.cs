using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class NotForNurseryLinesAndVoidReasons : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "set_aside_at",
                table: "seed_stock",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "void_reason",
                table: "purchases",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "voided_by",
                table: "purchases",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "not_for_nursery",
                table: "purchase_lines",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "count_not_for_nursery_spending",
                table: "nursery_settings",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateIndex(
                name: "ix_purchases_voided_by",
                table: "purchases",
                column: "voided_by");

            migrationBuilder.AddForeignKey(
                name: "fk_purchases_asp_net_users_voided_by",
                table: "purchases",
                column: "voided_by",
                principalTable: "AspNetUsers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            // A line's money and what it was stay part of the permanent record; only whether it was for the nursery can change.
            migrationBuilder.Sql("""
                DROP TRIGGER purchase_lines_refuse_update_delete ON purchase_lines;

                CREATE TRIGGER purchase_lines_refuse_changes
                    BEFORE UPDATE OF id, purchase_id, description, quantity, net_cost, vat, kind ON purchase_lines
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();

                CREATE TRIGGER purchase_lines_refuse_delete
                    BEFORE DELETE ON purchase_lines
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER purchase_lines_refuse_changes ON purchase_lines;
                DROP TRIGGER purchase_lines_refuse_delete ON purchase_lines;

                CREATE TRIGGER purchase_lines_refuse_update_delete
                    BEFORE UPDATE OR DELETE ON purchase_lines
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);

            migrationBuilder.DropForeignKey(
                name: "fk_purchases_asp_net_users_voided_by",
                table: "purchases");

            migrationBuilder.DropIndex(
                name: "ix_purchases_voided_by",
                table: "purchases");

            migrationBuilder.DropColumn(
                name: "set_aside_at",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "void_reason",
                table: "purchases");

            migrationBuilder.DropColumn(
                name: "voided_by",
                table: "purchases");

            migrationBuilder.DropColumn(
                name: "not_for_nursery",
                table: "purchase_lines");

            migrationBuilder.DropColumn(
                name: "count_not_for_nursery_spending",
                table: "nursery_settings");
        }
    }
}
