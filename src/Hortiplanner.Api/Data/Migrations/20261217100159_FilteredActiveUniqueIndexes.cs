using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class FilteredActiveUniqueIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_suppliers_name",
                table: "suppliers");

            migrationBuilder.DropIndex(
                name: "ix_pot_sizes_name",
                table: "pot_sizes");

            migrationBuilder.DropIndex(
                name: "ix_plants_common_name_variety",
                table: "plants");

            migrationBuilder.DropIndex(
                name: "ix_locations_parent_id_name",
                table: "locations");

            migrationBuilder.DropIndex(
                name: "ix_customers_name",
                table: "customers");

            migrationBuilder.CreateIndex(
                name: "ix_suppliers_name",
                table: "suppliers",
                column: "name",
                unique: true,
                filter: "archived_at IS NULL");

            migrationBuilder.CreateIndex(
                name: "ix_pot_sizes_name",
                table: "pot_sizes",
                column: "name",
                unique: true,
                filter: "archived_at IS NULL");

            migrationBuilder.CreateIndex(
                name: "ix_plants_common_name_variety",
                table: "plants",
                columns: new[] { "common_name", "variety" },
                unique: true,
                filter: "archived_at IS NULL")
                .Annotation("Npgsql:NullsDistinct", false);

            migrationBuilder.CreateIndex(
                name: "ix_locations_parent_id_name",
                table: "locations",
                columns: new[] { "parent_id", "name" },
                unique: true,
                filter: "archived_at IS NULL")
                .Annotation("Npgsql:NullsDistinct", false);

            migrationBuilder.CreateIndex(
                name: "ix_customers_name",
                table: "customers",
                column: "name",
                unique: true,
                filter: "archived_at IS NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_suppliers_name",
                table: "suppliers");

            migrationBuilder.DropIndex(
                name: "ix_pot_sizes_name",
                table: "pot_sizes");

            migrationBuilder.DropIndex(
                name: "ix_plants_common_name_variety",
                table: "plants");

            migrationBuilder.DropIndex(
                name: "ix_locations_parent_id_name",
                table: "locations");

            migrationBuilder.DropIndex(
                name: "ix_customers_name",
                table: "customers");

            migrationBuilder.CreateIndex(
                name: "ix_suppliers_name",
                table: "suppliers",
                column: "name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_pot_sizes_name",
                table: "pot_sizes",
                column: "name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_plants_common_name_variety",
                table: "plants",
                columns: new[] { "common_name", "variety" },
                unique: true)
                .Annotation("Npgsql:NullsDistinct", false);

            migrationBuilder.CreateIndex(
                name: "ix_locations_parent_id_name",
                table: "locations",
                columns: new[] { "parent_id", "name" },
                unique: true)
                .Annotation("Npgsql:NullsDistinct", false);

            migrationBuilder.CreateIndex(
                name: "ix_customers_name",
                table: "customers",
                column: "name",
                unique: true);
        }
    }
}
