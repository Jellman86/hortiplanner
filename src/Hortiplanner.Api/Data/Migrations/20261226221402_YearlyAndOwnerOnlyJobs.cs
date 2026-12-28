using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class YearlyAndOwnerOnlyJobs : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "owner_only",
                table: "jobs",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "yearly_day",
                table: "jobs",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "yearly_month",
                table: "jobs",
                type: "integer",
                nullable: true);

            migrationBuilder.AddCheckConstraint(
                name: "ck_jobs_yearly",
                table: "jobs",
                sql: "(yearly_month IS NULL AND yearly_day IS NULL) OR (yearly_month BETWEEN 1 AND 12 AND yearly_day BETWEEN 1 AND 31)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_jobs_yearly",
                table: "jobs");

            migrationBuilder.DropColumn(
                name: "owner_only",
                table: "jobs");

            migrationBuilder.DropColumn(
                name: "yearly_day",
                table: "jobs");

            migrationBuilder.DropColumn(
                name: "yearly_month",
                table: "jobs");
        }
    }
}
