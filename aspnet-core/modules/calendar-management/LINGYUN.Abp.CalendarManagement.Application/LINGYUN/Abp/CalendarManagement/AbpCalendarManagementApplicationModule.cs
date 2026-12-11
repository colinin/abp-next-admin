using Volo.Abp.Application;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.CalendarManagement;

[DependsOn(
    typeof(AbpDddApplicationModule),
    typeof(AbpCalendarManagementDomainModule),
    typeof(AbpCalendarManagementApplicationContractsModule)
)]
public class AbpCalendarManagementApplicationModule : AbpModule
{
}
