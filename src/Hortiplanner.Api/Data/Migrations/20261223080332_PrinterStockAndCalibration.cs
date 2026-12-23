using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PrinterStockAndCalibration : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "darkness",
                table: "printers",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "gap_mm",
                table: "printers",
                type: "numeric(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 2m);

            migrationBuilder.AddColumn<Guid>(
                name: "loaded_stock_id",
                table: "printers",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "max_width_mm",
                table: "printers",
                type: "integer",
                nullable: false,
                defaultValue: 104);

            migrationBuilder.AddColumn<string>(
                name: "media_type",
                table: "printers",
                type: "text",
                nullable: false,
                defaultValue: "Gap");

            migrationBuilder.AddColumn<decimal>(
                name: "offset_x_mm",
                table: "printers",
                type: "numeric(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "offset_y_mm",
                table: "printers",
                type: "numeric(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "print_method",
                table: "printers",
                type: "text",
                nullable: false,
                defaultValue: "ThermalTransfer");

            migrationBuilder.AddColumn<int>(
                name: "rotation",
                table: "printers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "speed_ips",
                table: "printers",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "label_stocks",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "citext", nullable: false),
                    form = table.Column<string>(type: "text", nullable: false),
                    width_mm = table.Column<int>(type: "integer", nullable: false),
                    height_mm = table.Column<int>(type: "integer", nullable: false),
                    media_type = table.Column<string>(type: "text", nullable: false),
                    gap_mm = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                    print_method = table.Column<string>(type: "text", nullable: false),
                    core_mm = table.Column<int>(type: "integer", nullable: true),
                    ribbon_note = table.Column<string>(type: "text", nullable: true),
                    unprintable_left_mm = table.Column<int>(type: "integer", nullable: false),
                    unprintable_right_mm = table.Column<int>(type: "integer", nullable: false),
                    unprintable_top_mm = table.Column<int>(type: "integer", nullable: false),
                    unprintable_bottom_mm = table.Column<int>(type: "integer", nullable: false),
                    darkness = table.Column<int>(type: "integer", nullable: true),
                    speed_ips = table.Column<int>(type: "integer", nullable: true),
                    notes = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_label_stocks", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_printers_loaded_stock_id",
                table: "printers",
                column: "loaded_stock_id");

            migrationBuilder.CreateIndex(
                name: "ix_label_stocks_name",
                table: "label_stocks",
                column: "name",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "fk_printers_label_stocks_loaded_stock_id",
                table: "printers",
                column: "loaded_stock_id",
                principalTable: "label_stocks",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_printers_label_stocks_loaded_stock_id",
                table: "printers");

            migrationBuilder.DropTable(
                name: "label_stocks");

            migrationBuilder.DropIndex(
                name: "ix_printers_loaded_stock_id",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "darkness",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "gap_mm",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "loaded_stock_id",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "max_width_mm",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "media_type",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "offset_x_mm",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "offset_y_mm",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "print_method",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "rotation",
                table: "printers");

            migrationBuilder.DropColumn(
                name: "speed_ips",
                table: "printers");
        }
    }
}
