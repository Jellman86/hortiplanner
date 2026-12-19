using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class LifecycleInputs : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "count_id",
                table: "pot_sizes",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateTable(
                name: "consumables",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    purchase_line_id = table.Column<Guid>(type: "uuid", nullable: true),
                    name = table.Column<string>(type: "citext", nullable: false),
                    unit = table.Column<string>(type: "text", nullable: false),
                    quantity = table.Column<decimal>(type: "numeric(12,3)", precision: 12, scale: 3, nullable: true),
                    count_id = table.Column<Guid>(type: "uuid", nullable: false),
                    archived = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_consumables", x => x.id);
                    table.CheckConstraint("ck_consumables_quantity", "quantity >= 0");
                    table.ForeignKey(
                        name: "fk_consumables_purchase_lines_purchase_line_id",
                        column: x => x.purchase_line_id,
                        principalTable: "purchase_lines",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "input_uses",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    batch_id = table.Column<Guid>(type: "uuid", nullable: false),
                    consumable_id = table.Column<Guid>(type: "uuid", nullable: true),
                    pot_size_id = table.Column<Guid>(type: "uuid", nullable: true),
                    name = table.Column<string>(type: "text", nullable: false),
                    unit = table.Column<string>(type: "text", nullable: false),
                    estimated = table.Column<bool>(type: "boolean", nullable: false),
                    quantity = table.Column<decimal>(type: "numeric(12,3)", precision: 12, scale: 3, nullable: true),
                    count_id = table.Column<Guid>(type: "uuid", nullable: false),
                    used_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    recorded_by = table.Column<Guid>(type: "uuid", nullable: false),
                    undone_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    undone_by = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_input_uses", x => x.id);
                    table.CheckConstraint("ck_input_uses_quantity", "quantity > 0 AND (pot_size_id IS NULL OR quantity = trunc(quantity))");
                    table.CheckConstraint("ck_input_uses_source", "num_nonnulls(consumable_id, pot_size_id) = 1");
                    table.ForeignKey(
                        name: "fk_input_uses_asp_net_users_recorded_by",
                        column: x => x.recorded_by,
                        principalTable: "AspNetUsers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_input_uses_asp_net_users_undone_by",
                        column: x => x.undone_by,
                        principalTable: "AspNetUsers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_input_uses_batches_batch_id",
                        column: x => x.batch_id,
                        principalTable: "batches",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_input_uses_consumables_consumable_id",
                        column: x => x.consumable_id,
                        principalTable: "consumables",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_input_uses_pot_sizes_pot_size_id",
                        column: x => x.pot_size_id,
                        principalTable: "pot_sizes",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_consumables_name",
                table: "consumables",
                column: "name",
                unique: true,
                filter: "NOT archived");

            migrationBuilder.CreateIndex(
                name: "ix_consumables_purchase_line_id",
                table: "consumables",
                column: "purchase_line_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_input_uses_batch_id",
                table: "input_uses",
                column: "batch_id");

            migrationBuilder.CreateIndex(
                name: "ix_input_uses_consumable_id",
                table: "input_uses",
                column: "consumable_id");

            migrationBuilder.CreateIndex(
                name: "ix_input_uses_pot_size_id",
                table: "input_uses",
                column: "pot_size_id");

            migrationBuilder.CreateIndex(
                name: "ix_input_uses_recorded_by",
                table: "input_uses",
                column: "recorded_by");

            migrationBuilder.CreateIndex(
                name: "ix_input_uses_undone_by",
                table: "input_uses",
                column: "undone_by");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "input_uses");

            migrationBuilder.DropTable(
                name: "consumables");

            migrationBuilder.DropColumn(
                name: "count_id",
                table: "pot_sizes");
        }
    }
}
