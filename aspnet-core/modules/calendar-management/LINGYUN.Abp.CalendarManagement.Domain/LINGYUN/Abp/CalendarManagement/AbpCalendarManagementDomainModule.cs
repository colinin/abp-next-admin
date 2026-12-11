using LINGYUN.Abp.Calendar;
using Volo.Abp.Domain;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.CalendarManagement;

[DependsOn(
    typeof(AbpDddDomainModule),
    typeof(AbpCalendarModule),
    typeof(AbpCalendarManagementDomainSharedModule)
)]
public class AbpCalendarManagementDomainModule : AbpModule
{
}
