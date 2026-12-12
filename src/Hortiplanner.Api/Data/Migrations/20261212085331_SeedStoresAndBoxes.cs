using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedStoresAndBoxes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_locations_kind",
                table: "locations");

            migrationBuilder.CreateTable(
                name: "seed_put_aways",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    fingerprint = table.Column<string>(type: "text", nullable: false),
                    count = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_seed_put_aways", x => x.id);
                });

            migrationBuilder.AddCheckConstraint(
                name: "ck_locations_kind",
                table: "locations",
                sql: "kind IN ('Site', 'Greenhouse', 'Polytunnel', 'Bench', 'Bay', 'StandingBed', 'ColdFrame', 'SalesArea', 'Area', 'SeedStore', 'SeedBox')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "seed_put_aways");

            migrationBuilder.DropCheckConstraint(
                name: "ck_locations_kind",
                table: "locations");

            migrationBuilder.AddCheckConstraint(
                name: "ck_locations_kind",
                table: "locations",
                sql: "kind IN ('Site', 'Greenhouse', 'Polytunnel', 'Bench', 'Bay', 'StandingBed', 'ColdFrame', 'SalesArea', 'Area')");
        }
    }
}
