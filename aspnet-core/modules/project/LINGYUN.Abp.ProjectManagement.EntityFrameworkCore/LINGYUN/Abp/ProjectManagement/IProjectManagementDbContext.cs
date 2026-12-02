using LINGYUN.Abp.ProjectManagement.Projects;
using LINGYUN.Abp.ProjectManagement.Templates;
using Microsoft.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.EntityFrameworkCore;

namespace LINGYUN.Abp.ProjectManagement.EntityFrameworkCore;

[ConnectionStringName(AbpProjectManagementDbProperties.ConnectionStringName)]
public interface IProjectManagementDbContext : IEfCoreDbContext
{
    DbSet<Template> Templates { get; }

    DbSet<TemplateOption> TemplateOptions { get; }

    DbSet<Project> Projects { get; }

    DbSet<ProjectOption> ProjectOptions { get; }

    DbSet<ProductBuildLog> ProductBuildLogs { get; }
}
