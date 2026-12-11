using Volo.Abp.Application;
using Volo.Abp.Authorization;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.CalendarManagement;

[DependsOn(
    typeof(AbpAuthorizationAbstractionsModule),
    typeof(AbpDddApplicationContractsModule),
    typeof(AbpCalendarManagementDomainSharedModule)
)]
public class AbpCalendarManagementApplicationContractsModule : AbpModule
{
}
