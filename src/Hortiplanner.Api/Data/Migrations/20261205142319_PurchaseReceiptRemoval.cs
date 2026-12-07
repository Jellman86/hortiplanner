using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PurchaseReceiptRemoval : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "removed_at",
                table: "purchase_receipts",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.Sql("""
                DROP TRIGGER purchase_receipts_refuse_update_delete ON purchase_receipts;

                CREATE TRIGGER purchase_receipts_refuse_changes
                    BEFORE UPDATE OF id, purchase_id, content_type, content, uploaded_by, created_at ON purchase_receipts
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();

                CREATE TRIGGER purchase_receipts_refuse_delete
                    BEFORE DELETE ON purchase_receipts
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER purchase_receipts_refuse_changes ON purchase_receipts;
                DROP TRIGGER purchase_receipts_refuse_delete ON purchase_receipts;

                CREATE TRIGGER purchase_receipts_refuse_update_delete
                    BEFORE UPDATE OR DELETE ON purchase_receipts
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);

            migrationBuilder.DropColumn(
                name: "removed_at",
                table: "purchase_receipts");
        }
    }
}
