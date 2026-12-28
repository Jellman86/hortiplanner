using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class InvoicePaymentDetailsAndSupplyDate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "payment_details",
                table: "nursery_settings",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "seller_payment_details",
                table: "invoices",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "supplied_on",
                table: "invoices",
                type: "date",
                nullable: true);

            migrationBuilder.Sql("""
                DROP TRIGGER IF EXISTS invoices_refuse_changes ON invoices;
                CREATE TRIGGER invoices_refuse_changes
                    BEFORE UPDATE OF number, kind, customer_id, customer_name, seller_name, seller_address,
                        seller_vat_number, seller_contact, seller_payment_details, customer_address, customer_vat_number,
                        issued_on, supplied_on, due_on, credits_invoice_id, vat_charged, notes, sold_event_id,
                        issued_by, request_fingerprint, created_at
                    ON invoices
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DROP TRIGGER IF EXISTS invoices_refuse_changes ON invoices;
                CREATE TRIGGER invoices_refuse_changes
                    BEFORE UPDATE OF number, kind, customer_id, customer_name, customer_address, customer_vat_number,
                        issued_on, due_on, credits_invoice_id, vat_charged, notes, sold_event_id, issued_by, created_at
                    ON invoices
                    FOR EACH ROW EXECUTE FUNCTION reject_event_change();
                """);

            migrationBuilder.DropColumn(
                name: "payment_details",
                table: "nursery_settings");

            migrationBuilder.DropColumn(
                name: "seller_payment_details",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "supplied_on",
                table: "invoices");
        }
    }
}
