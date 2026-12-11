using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class CellsUsed : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "cells_used",
                table: "containers",
                type: "integer",
                nullable: true);

            // The original target line records the fill. Later counts, corrections and transfers out do not. Work that has
            // since been corrected, and a count more than the trays hold, say nothing about the cells.
            migrationBuilder.Sql("""
                WITH original_fills AS (
                    SELECT c.id, min(line.quantity_change) AS quantity
                    FROM containers c
                    JOIN events e ON e.container_id = c.id
                        AND e.type IN ('Sown', 'Received', 'CuttingsTaken', 'PrickedOut', 'PottedOn')
                    LEFT JOIN event_lines line ON line.event_id = e.id AND line.container_id = c.id
                    WHERE c.cells_per_tray IS NOT NULL
                        AND NOT EXISTS (SELECT 1 FROM events x WHERE x.corrects_event_id = e.id)
                    GROUP BY c.id, c.trays, c.cells_per_tray
                    HAVING count(*) = 1 AND min(line.quantity_change) BETWEEN 1 AND 100000
                        AND min(line.quantity_change) <= floor(c.trays * c.cells_per_tray)
                )
                UPDATE containers c
                SET cells_used = fill.quantity
                FROM original_fills fill
                WHERE c.id = fill.id
                """);

            migrationBuilder.AddCheckConstraint(
                name: "ck_containers_cells_used",
                table: "containers",
                sql: "cells_used IS NULL OR (cells_used BETWEEN 1 AND 100000 AND cells_per_tray IS NOT NULL)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_containers_cells_used",
                table: "containers");

            migrationBuilder.DropColumn(
                name: "cells_used",
                table: "containers");
        }
    }
}
