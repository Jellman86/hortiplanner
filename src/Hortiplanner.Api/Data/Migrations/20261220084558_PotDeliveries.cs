using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PotDeliveries : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "pot_count_id",
                table: "purchase_lines",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "pots_received",
                table: "purchase_lines",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "stock_pot_size_id",
                table: "purchase_lines",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_purchase_lines_stock_pot_size_id",
                table: "purchase_lines",
                column: "stock_pot_size_id");

            migrationBuilder.AddCheckConstraint(
                name: "ck_purchase_lines_pots",
                table: "purchase_lines",
                sql: "(stock_pot_size_id IS NULL AND pot_count_id IS NULL AND pots_received IS NULL) OR (stock_pot_size_id IS NOT NULL AND kind = 'Sundries' AND NOT not_for_nursery AND ((pot_count_id IS NULL AND pots_received IS NULL) OR (pot_count_id IS NOT NULL AND pots_received IS NOT NULL AND pots_received > 0)))");

            migrationBuilder.AddForeignKey(
                name: "fk_purchase_lines_pot_sizes_stock_pot_size_id",
                table: "purchase_lines",
                column: "stock_pot_size_id",
                principalTable: "pot_sizes",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_purchase_lines_pot_sizes_stock_pot_size_id",
                table: "purchase_lines");

            migrationBuilder.DropIndex(
                name: "ix_purchase_lines_stock_pot_size_id",
                table: "purchase_lines");

            migrationBuilder.DropCheckConstraint(
                name: "ck_purchase_lines_pots",
                table: "purchase_lines");

            migrationBuilder.DropColumn(
                name: "pot_count_id",
                table: "purchase_lines");

            migrationBuilder.DropColumn(
                name: "pots_received",
                table: "purchase_lines");

            migrationBuilder.DropColumn(
                name: "stock_pot_size_id",
                table: "purchase_lines");
        }
    }
}
