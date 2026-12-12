using Volo.Abp.Application;
using Volo.Abp.Authorization;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[DependsOn(
    typeof(AbpAuthorizationAbstractionsModule),
    typeof(AbpDddApplicationContractsModule),
    typeof(AbpOperationRateLimitingManagementDomainSharedModule)
)]
public class AbpOperationRateLimitingManagementApplicationContractsModule : AbpModule
{
}
