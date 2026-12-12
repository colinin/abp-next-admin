using LINGYUN.Abp.OperationRateLimiting;
using Volo.Abp.Domain;
using Volo.Abp.Modularity;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[DependsOn(
    typeof(AbpDddDomainModule),
    typeof(AbpMultiTenancyModule),
    typeof(AbpOperationRateLimitingModule),
    typeof(AbpOperationRateLimitingManagementDomainSharedModule)
)]
public class AbpOperationRateLimitingManagementDomainModule : AbpModule
{
}
