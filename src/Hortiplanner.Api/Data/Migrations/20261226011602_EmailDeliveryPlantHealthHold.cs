using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class EmailDeliveryPlantHealthHold : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_email_deliveries_kind",
                table: "email_deliveries");

            migrationBuilder.AddCheckConstraint(
                name: "ck_email_deliveries_kind",
                table: "email_deliveries",
                sql: "kind IN ('Test', 'InspectionReadiness', 'AlertDigest', 'PlantHealthHold')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_email_deliveries_kind",
                table: "email_deliveries");

            migrationBuilder.AddCheckConstraint(
                name: "ck_email_deliveries_kind",
                table: "email_deliveries",
                sql: "kind IN ('Test', 'InspectionReadiness', 'AlertDigest')");
        }
    }
}
