using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PurchaseLineKinds : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Plants, or an older line that never said, are plants; a line that said it wasn't plants is sundries.
            migrationBuilder.AddColumn<string>(
                name: "kind",
                table: "purchase_lines",
                type: "text",
                nullable: false,
                defaultValue: "Plants");

            // Purchase lines are never changed once recorded, so the rule is lifted for this one backfill only.
            migrationBuilder.Sql("""
                DROP TRIGGER purchase_lines_refuse_update_delete ON purchase_lines;
                UPDATE purchase_lines SET kind = 'Sundries' WHERE is_plants = FALSE;
                CREATE TRIGGER purchase_lines_refuse_update_delete
                    BEFORE UPDATE OR DELETE ON purchase_lines
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                ALTER TABLE purchase_lines ALTER COLUMN kind DROP DEFAULT;
                """);

            migrationBuilder.DropColumn(
                name: "is_plants",
                table: "purchase_lines");

            migrationBuilder.AddCheckConstraint(
                name: "ck_purchase_lines_kind",
                table: "purchase_lines",
                sql: "kind IN ('Seed', 'Plants', 'Sundries')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_purchase_lines_kind",
                table: "purchase_lines");

            migrationBuilder.AddColumn<bool>(
                name: "is_plants",
                table: "purchase_lines",
                type: "boolean",
                nullable: true);

            migrationBuilder.Sql("""
                DROP TRIGGER purchase_lines_refuse_update_delete ON purchase_lines;
                UPDATE purchase_lines SET is_plants = kind <> 'Sundries';
                CREATE TRIGGER purchase_lines_refuse_update_delete
                    BEFORE UPDATE OR DELETE ON purchase_lines
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);

            migrationBuilder.DropColumn(
                name: "kind",
                table: "purchase_lines");
        }
    }
}
