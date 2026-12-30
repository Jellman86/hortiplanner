using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class NurseryDetailsVersionAndOptionalSeedOrigin : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_seed_stock_origin_country",
                table: "seed_stock");

            migrationBuilder.AddColumn<int>(
                name: "details_version",
                table: "nursery_settings",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddCheckConstraint(
                name: "ck_seed_stock_origin_country",
                table: "seed_stock",
                sql: "origin_country = '' OR origin_country ~ '^[A-Z]{2}$'");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_seed_stock_origin_country",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "details_version",
                table: "nursery_settings");

            migrationBuilder.AddCheckConstraint(
                name: "ck_seed_stock_origin_country",
                table: "seed_stock",
                sql: "origin_country ~ '^[A-Z]{2}$'");
        }
    }
}
