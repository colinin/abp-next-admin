using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LINGYUN.Abp.MicroService.AllInOne.EntityFrameworkCore.SqlServer.Migrations
{
    /// <inheritdoc />
    public partial class AddUserSubscribeProvider : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Tenant_User_Notification_Name",
                table: "AppUserSubscribes");

            migrationBuilder.AddColumn<string>(
                name: "Provider",
                table: "AppUserSubscribes",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Tenant_User_Notification_Name_Provider",
                table: "AppUserSubscribes",
                columns: new[] { "TenantId", "UserId", "NotificationName", "Provider" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Tenant_User_Notification_Name_Provider",
                table: "AppUserSubscribes");

            migrationBuilder.DropColumn(
                name: "Provider",
                table: "AppUserSubscribes");

            migrationBuilder.CreateIndex(
                name: "IX_Tenant_User_Notification_Name",
                table: "AppUserSubscribes",
                columns: new[] { "TenantId", "UserId", "NotificationName" },
                unique: true,
                filter: "[TenantId] IS NOT NULL");
        }
    }
}
