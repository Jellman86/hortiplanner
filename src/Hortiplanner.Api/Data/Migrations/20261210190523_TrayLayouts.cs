using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class TrayLayouts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "cells_per_tray",
                table: "containers",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "trays",
                table: "containers",
                type: "numeric(4,1)",
                precision: 4,
                scale: 1,
                nullable: true);

            migrationBuilder.AddCheckConstraint(
                name: "ck_containers_cells_per_tray",
                table: "containers",
                sql: "cells_per_tray IS NULL OR cells_per_tray BETWEEN 2 AND 1000");

            migrationBuilder.AddCheckConstraint(
                name: "ck_containers_layout",
                table: "containers",
                sql: "(trays IS NULL AND cells_per_tray IS NULL) OR (kind = 'Tray' AND trays IS NOT NULL)");

            migrationBuilder.AddCheckConstraint(
                name: "ck_containers_trays",
                table: "containers",
                sql: "trays IS NULL OR (trays BETWEEN 0.5 AND 99 AND trays * 2 = floor(trays * 2))");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_containers_cells_per_tray",
                table: "containers");

            migrationBuilder.DropCheckConstraint(
                name: "ck_containers_layout",
                table: "containers");

            migrationBuilder.DropCheckConstraint(
                name: "ck_containers_trays",
                table: "containers");

            migrationBuilder.DropColumn(
                name: "cells_per_tray",
                table: "containers");

            migrationBuilder.DropColumn(
                name: "trays",
                table: "containers");
        }
    }
}
