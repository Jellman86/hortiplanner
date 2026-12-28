using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class RecentEventsIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_events_recorded_by",
                table: "events");

            migrationBuilder.CreateIndex(
                name: "ix_events_recorded_at_id",
                table: "events",
                columns: new[] { "recorded_at", "id" },
                descending: new bool[0]);

            migrationBuilder.CreateIndex(
                name: "ix_events_recorded_by_recorded_at_id",
                table: "events",
                columns: new[] { "recorded_by", "recorded_at", "id" },
                descending: new[] { false, true, true });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_events_recorded_at_id",
                table: "events");

            migrationBuilder.DropIndex(
                name: "ix_events_recorded_by_recorded_at_id",
                table: "events");

            migrationBuilder.CreateIndex(
                name: "ix_events_recorded_by",
                table: "events",
                column: "recorded_by");
        }
    }
}
