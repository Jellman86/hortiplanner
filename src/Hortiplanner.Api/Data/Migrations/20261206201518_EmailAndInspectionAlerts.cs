using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class EmailAndInspectionAlerts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "email_digest_enabled",
                table: "nursery_settings",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "email_digest_frequency",
                table: "nursery_settings",
                type: "character varying(16)",
                maxLength: 16,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "email_digest_recipients",
                table: "nursery_settings",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "email_from_address",
                table: "nursery_settings",
                type: "character varying(255)",
                maxLength: 255,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "email_from_name",
                table: "nursery_settings",
                type: "character varying(120)",
                maxLength: 120,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "email_last_digest_sent_at",
                table: "nursery_settings",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "email_smtp_host",
                table: "nursery_settings",
                type: "character varying(255)",
                maxLength: 255,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "email_smtp_password",
                table: "nursery_settings",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "email_smtp_port",
                table: "nursery_settings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "email_smtp_security",
                table: "nursery_settings",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "email_smtp_username",
                table: "nursery_settings",
                type: "character varying(255)",
                maxLength: 255,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "email_deliveries",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    kind = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    recipients = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    subject = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    status = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    error_summary = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    sent_by = table.Column<Guid>(type: "uuid", nullable: true),
                    sent_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_email_deliveries", x => x.id);
                    table.CheckConstraint("ck_email_deliveries_kind", "kind IN ('Test', 'InspectionReadiness', 'AlertDigest')");
                    table.CheckConstraint("ck_email_deliveries_status", "status IN ('Sent', 'Failed')");
                    table.ForeignKey(
                        name: "fk_email_deliveries_asp_net_users_sent_by",
                        column: x => x.sent_by,
                        principalTable: "AspNetUsers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.AddCheckConstraint(
                name: "ck_nursery_settings_email_digest_frequency",
                table: "nursery_settings",
                sql: "email_digest_frequency IS NULL OR email_digest_frequency IN ('Daily', 'Weekly')");

            migrationBuilder.AddCheckConstraint(
                name: "ck_nursery_settings_email_smtp_port",
                table: "nursery_settings",
                sql: "email_smtp_port IS NULL OR (email_smtp_port BETWEEN 1 AND 65535)");

            migrationBuilder.AddCheckConstraint(
                name: "ck_nursery_settings_email_smtp_security",
                table: "nursery_settings",
                sql: "email_smtp_security IS NULL OR email_smtp_security IN ('StartTls', 'SslOnConnect', 'None')");

            migrationBuilder.CreateIndex(
                name: "ix_email_deliveries_sent_at",
                table: "email_deliveries",
                column: "sent_at");

            migrationBuilder.CreateIndex(
                name: "ix_email_deliveries_sent_by",
                table: "email_deliveries",
                column: "sent_by");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "email_deliveries");

            migrationBuilder.DropCheckConstraint(
                name: "ck_nursery_settings_email_digest_frequency",
                table: "nursery_settings");

            migrationBuilder.DropCheckConstraint(
                name: "ck_nursery_settings_email_smtp_port",
                table: "nursery_settings");

            migrationBuilder.DropCheckConstraint(
                name: "ck_nursery_settings_email_smtp_security",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_digest_enabled",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_digest_frequency",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_digest_recipients",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_from_address",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_from_name",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_last_digest_sent_at",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_smtp_host",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_smtp_password",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_smtp_port",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_smtp_security",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "email_smtp_username",
                table: "nursery_settings");
        }
    }
}
