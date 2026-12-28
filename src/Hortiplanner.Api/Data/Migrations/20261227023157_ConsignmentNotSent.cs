using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class ConsignmentNotSent : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "not_sent_at",
                table: "consignments",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "not_sent_by",
                table: "consignments",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "not_sent_reason",
                table: "consignments",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_consignments_not_sent_by",
                table: "consignments",
                column: "not_sent_by");

            migrationBuilder.AddForeignKey(
                name: "fk_consignments_asp_net_users_not_sent_by",
                table: "consignments",
                column: "not_sent_by",
                principalTable: "AspNetUsers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_consignments_asp_net_users_not_sent_by",
                table: "consignments");

            migrationBuilder.DropIndex(
                name: "ix_consignments_not_sent_by",
                table: "consignments");

            migrationBuilder.DropColumn(
                name: "not_sent_at",
                table: "consignments");

            migrationBuilder.DropColumn(
                name: "not_sent_by",
                table: "consignments");

            migrationBuilder.DropColumn(
                name: "not_sent_reason",
                table: "consignments");
        }
    }
}
