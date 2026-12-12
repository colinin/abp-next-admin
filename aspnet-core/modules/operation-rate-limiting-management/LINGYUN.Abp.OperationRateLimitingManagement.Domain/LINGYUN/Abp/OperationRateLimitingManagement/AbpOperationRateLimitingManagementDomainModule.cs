using LINGYUN.Abp.OperationRateLimiting;
using Volo.Abp.Caching;
using Volo.Abp.Domain;
using Volo.Abp.Modularity;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[DependsOn(
    typeof(AbpCachingModule),
    typeof(AbpDddDomainModule),
    typeof(AbpMultiTenancyModule),
    typeof(AbpOperationRateLimitingModule),
    typeof(AbpOperationRateLimitingManagementDomainSharedModule)
)]
public class AbpOperationRateLimitingManagementDomainModule : AbpModule
{
}
