using Volo.Abp.Domain;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.ProjectManagement;

[DependsOn(
    typeof(AbpDddDomainModule),
    typeof(AbpProjectManagementDomainSharedModule))]
public class AbpProjectManagementDomainModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpProjectManagementOptions>(options =>
        {
            // 默认配置, 可以在宿主应用中覆盖
        });
    }
}
