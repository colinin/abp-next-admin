using Volo.Abp.Application;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[DependsOn(
    typeof(AbpDddApplicationModule),
    typeof(AbpOperationRateLimitingManagementDomainModule),
    typeof(AbpOperationRateLimitingManagementApplicationContractsModule)
)]
public class AbpOperationRateLimitingManagementApplicationModule : AbpModule
{
}
