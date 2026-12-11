using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Application;
using Volo.Abp.Mapperly;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.CalendarManagement;

[DependsOn(
    typeof(AbpDddApplicationModule),
    typeof(AbpMapperlyModule),
    typeof(AbpCalendarManagementDomainModule),
    typeof(AbpCalendarManagementApplicationContractsModule)
)]
public class AbpCalendarManagementApplicationModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddMapperlyObjectMapper<AbpCalendarManagementApplicationModule>();
    }
}
