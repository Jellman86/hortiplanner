using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class CorrectedPurchases : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "replaces_purchase_id",
                table: "purchases",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_purchases_replaces_purchase_id",
                table: "purchases",
                column: "replaces_purchase_id",
                unique: true,
                filter: "replaces_purchase_id IS NOT NULL");

            migrationBuilder.AddForeignKey(
                name: "fk_purchases_purchases_replaces_purchase_id",
                table: "purchases",
                column: "replaces_purchase_id",
                principalTable: "purchases",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            // What a purchase corrected is part of its permanent record, as everything else about it is.
            migrationBuilder.Sql("""
                DROP TRIGGER purchases_refuse_changes ON purchases;
                CREATE TRIGGER purchases_refuse_changes
                    BEFORE UPDATE OF supplier_id, purchased_on, reference, notes, recorded_by, created_at, replaces_purchase_id ON purchases
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER purchases_refuse_changes ON purchases;
                CREATE TRIGGER purchases_refuse_changes
                    BEFORE UPDATE OF supplier_id, purchased_on, reference, notes, recorded_by, created_at ON purchases
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);

            migrationBuilder.DropForeignKey(
                name: "fk_purchases_purchases_replaces_purchase_id",
                table: "purchases");

            migrationBuilder.DropIndex(
                name: "ix_purchases_replaces_purchase_id",
                table: "purchases");

            migrationBuilder.DropColumn(
                name: "replaces_purchase_id",
                table: "purchases");
        }
    }
}
