using Volo.Abp.Http.Client;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[DependsOn(
    typeof(AbpHttpClientModule),
    typeof(AbpOperationRateLimitingManagementApplicationContractsModule)
)]
public class AbpOperationRateLimitingManagementHttpApiClientModule : AbpModule
{
}
