using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hortiplanner.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedStockPhotos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "seed_stock_photos",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    seed_stock_id = table.Column<Guid>(type: "uuid", nullable: false),
                    is_main = table.Column<bool>(type: "boolean", nullable: false),
                    content_type = table.Column<string>(type: "text", nullable: false),
                    content = table.Column<byte[]>(type: "bytea", nullable: false),
                    uploaded_by = table.Column<Guid>(type: "uuid", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "now()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_seed_stock_photos", x => x.id);
                    table.ForeignKey(
                        name: "fk_seed_stock_photos_asp_net_users_uploaded_by",
                        column: x => x.uploaded_by,
                        principalTable: "AspNetUsers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_seed_stock_photos_seed_stock_seed_stock_id",
                        column: x => x.seed_stock_id,
                        principalTable: "seed_stock",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_photos_one_main",
                table: "seed_stock_photos",
                columns: new[] { "seed_stock_id", "is_main" },
                unique: true,
                filter: "is_main");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_photos_seed_stock_id",
                table: "seed_stock_photos",
                column: "seed_stock_id");

            migrationBuilder.CreateIndex(
                name: "ix_seed_stock_photos_uploaded_by",
                table: "seed_stock_photos",
                column: "uploaded_by");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "seed_stock_photos");
        }
    }
}
