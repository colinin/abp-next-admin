using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.CalendarManagement.EntityFrameworkCore;

[DependsOn(
    typeof(AbpCalendarManagementDomainModule),
    typeof(AbpEntityFrameworkCoreModule)
)]
public class AbpCalendarManagementEntityFrameworkCoreModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddAbpDbContext<CalendarManagementDbContext>(options =>
        {
            options.AddRepository<WorkdayCalendar, EfCoreWorkdayCalendarRepository>();

            options.AddDefaultRepositories<ICalendarManagementDbContext>();
        });
    }
}
