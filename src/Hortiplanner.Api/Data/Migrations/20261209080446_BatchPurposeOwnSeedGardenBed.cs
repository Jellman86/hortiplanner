using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class BatchPurposeOwnSeedGardenBed : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_containers_kind",
                table: "containers");

            migrationBuilder.AddColumn<bool>(
                name: "own_saved_seed",
                table: "seed_stock",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<Guid>(
                name: "parent_batch_id",
                table: "seed_stock",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "purpose",
                table: "batches",
                type: "text",
                nullable: false,
                defaultValue: "ForSale");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_parent_batch_id",
                table: "seed_stock",
                column: "parent_batch_id");

            migrationBuilder.AddCheckConstraint(
                name: "ck_seed_stock_own_saved_no_purchase",
                table: "seed_stock",
                sql: "NOT (own_saved_seed AND purchase_line_id IS NOT NULL)");

            migrationBuilder.AddCheckConstraint(
                name: "ck_containers_kind",
                table: "containers",
                sql: "kind IN ('Tray', 'PotGroup', 'BenchLot', 'GardenBed')");

            migrationBuilder.AddCheckConstraint(
                name: "ck_batches_purpose",
                table: "batches",
                sql: "purpose IN ('ForSale', 'DisplayOrSeedSaving', 'PersonalUse')");

            migrationBuilder.AddForeignKey(
                name: "fk_seed_stock_batches_parent_batch_id",
                table: "seed_stock",
                column: "parent_batch_id",
                principalTable: "batches",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_seed_stock_batches_parent_batch_id",
                table: "seed_stock");

            migrationBuilder.DropIndex(
                name: "ix_seed_stock_parent_batch_id",
                table: "seed_stock");

            migrationBuilder.DropCheckConstraint(
                name: "ck_seed_stock_own_saved_no_purchase",
                table: "seed_stock");

            migrationBuilder.DropCheckConstraint(
                name: "ck_containers_kind",
                table: "containers");

            migrationBuilder.DropCheckConstraint(
                name: "ck_batches_purpose",
                table: "batches");

            migrationBuilder.DropColumn(
                name: "own_saved_seed",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "parent_batch_id",
                table: "seed_stock");

            migrationBuilder.DropColumn(
                name: "purpose",
                table: "batches");

            migrationBuilder.AddCheckConstraint(
                name: "ck_containers_kind",
                table: "containers",
                sql: "kind IN ('Tray', 'PotGroup', 'BenchLot')");
        }
    }
}
