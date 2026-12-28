using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class ConsignmentLatePassportAndDate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateOnly>(
                name: "late_passport_action_date",
                table: "consignments",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "late_passport_action_note",
                table: "consignments",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "late_passport_recorded_at",
                table: "consignments",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "late_passport_recorded_by",
                table: "consignments",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_consignments_late_passport_recorded_by",
                table: "consignments",
                column: "late_passport_recorded_by");

            migrationBuilder.AddForeignKey(
                name: "fk_consignments_asp_net_users_late_passport_recorded_by",
                table: "consignments",
                column: "late_passport_recorded_by",
                principalTable: "AspNetUsers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_consignments_asp_net_users_late_passport_recorded_by",
                table: "consignments");

            migrationBuilder.DropIndex(
                name: "ix_consignments_late_passport_recorded_by",
                table: "consignments");

            migrationBuilder.DropColumn(
                name: "late_passport_action_date",
                table: "consignments");

            migrationBuilder.DropColumn(
                name: "late_passport_action_note",
                table: "consignments");

            migrationBuilder.DropColumn(
                name: "late_passport_recorded_at",
                table: "consignments");

            migrationBuilder.DropColumn(
                name: "late_passport_recorded_by",
                table: "consignments");
        }
    }
}
