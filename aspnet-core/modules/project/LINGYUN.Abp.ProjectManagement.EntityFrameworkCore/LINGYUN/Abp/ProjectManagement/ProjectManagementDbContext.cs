using LINGYUN.Abp.ProjectManagement.Projects;
using LINGYUN.Abp.ProjectManagement.Templates;
using Microsoft.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.EntityFrameworkCore;

namespace LINGYUN.Abp.ProjectManagement.EntityFrameworkCore;

[ConnectionStringName(AbpProjectManagementDbProperties.ConnectionStringName)]
public class ProjectManagementDbContext : AbpDbContext<ProjectManagementDbContext>, IProjectManagementDbContext
{
    public DbSet<Template> Templates { get; set; } = default!;

    public DbSet<TemplateOption> TemplateOptions { get; set; } = default!;

    public DbSet<Project> Projects { get; set; } = default!;

    public DbSet<ProjectOption> ProjectOptions { get; set; } = default!;

    public DbSet<ProductBuildLog> ProductBuildLogs { get; set; } = default!;

    public ProjectManagementDbContext(DbContextOptions<ProjectManagementDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.ConfigureProjectManagement();
    }
}
