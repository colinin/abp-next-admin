using LINGYUN.Abp.ProjectManagement.Projects;
using LINGYUN.Abp.ProjectManagement.Templates;
using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.ProjectManagement.EntityFrameworkCore;

[DependsOn(
    typeof(AbpProjectManagementDomainModule),
    typeof(AbpEntityFrameworkCoreModule))]
public class AbpProjectManagementEntityFrameworkCoreModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddAbpDbContext<ProjectManagementDbContext>(options =>
        {
            options.AddRepository<Template, EfCoreTemplateRepository>();
            options.AddRepository<Project, EfCoreProjectRepository>();
            options.AddRepository<ProductBuildLog, EfCoreProjectLogRepository>();

            options.AddDefaultRepositories<IProjectManagementDbContext>(includeAllEntities: true);
        });
    }
}
