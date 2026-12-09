using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LINGYUN.Abp.MicroService.AllInOne.EntityFrameworkCore.SqlServer.Migrations
{
    /// <inheritdoc />
    public partial class AddProjectManagementModule : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "PJM_Projects",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TenantId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Name = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Version = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    TemplateId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TemplateName = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    TemplateDisplayName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    BuildTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    BuildError = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PackageIconUrl = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    PackageProjectUrl = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    PackageLicenseExpression = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: true),
                    RepositoryType = table.Column<int>(type: "int", nullable: true),
                    RepositoryUrl = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    ExtraProperties = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PJM_Projects", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PJM_Templates",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TenantId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Name = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    DisplayName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: true),
                    Icon = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    Version = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    Enabled = table.Column<bool>(type: "bit", nullable: false),
                    Sort = table.Column<int>(type: "int", nullable: false),
                    PackagePath = table.Column<string>(type: "nvarchar(1024)", maxLength: 1024, nullable: true),
                    ExtraProperties = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PJM_Templates", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PJM_ProductBuildLogs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Level = table.Column<int>(type: "int", nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PJM_ProductBuildLogs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PJM_ProductBuildLogs_PJM_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "PJM_Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PJM_ProjectOptions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Key = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    Value = table.Column<string>(type: "nvarchar(2048)", maxLength: 2048, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PJM_ProjectOptions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PJM_ProjectOptions_PJM_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "PJM_Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PJM_TemplateOptions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TemplateId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Key = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    FullKey = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: true),
                    Optional = table.Column<bool>(type: "bit", nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    DefaultValue = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: true),
                    Choices = table.Column<string>(type: "nvarchar(1024)", maxLength: 1024, nullable: true),
                    Description = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: true),
                    Sort = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PJM_TemplateOptions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PJM_TemplateOptions_PJM_Templates_TemplateId",
                        column: x => x.TemplateId,
                        principalTable: "PJM_Templates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PJM_ProductBuildLogs_ProjectId",
                table: "PJM_ProductBuildLogs",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_PJM_ProjectOptions_ProjectId",
                table: "PJM_ProjectOptions",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_PJM_Projects_TemplateId",
                table: "PJM_Projects",
                column: "TemplateId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectManagement_Projects_TenantId_Name",
                table: "PJM_Projects",
                columns: new[] { "TenantId", "Name" },
                unique: true,
                filter: "[TenantId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_PJM_TemplateOptions_TemplateId",
                table: "PJM_TemplateOptions",
                column: "TemplateId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectManagement_Templates_TenantId_Name",
                table: "PJM_Templates",
                columns: new[] { "TenantId", "Name" },
                unique: true,
                filter: "[TenantId] IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PJM_ProductBuildLogs");

            migrationBuilder.DropTable(
                name: "PJM_ProjectOptions");

            migrationBuilder.DropTable(
                name: "PJM_TemplateOptions");

            migrationBuilder.DropTable(
                name: "PJM_Projects");

            migrationBuilder.DropTable(
                name: "PJM_Templates");
        }
    }
}
