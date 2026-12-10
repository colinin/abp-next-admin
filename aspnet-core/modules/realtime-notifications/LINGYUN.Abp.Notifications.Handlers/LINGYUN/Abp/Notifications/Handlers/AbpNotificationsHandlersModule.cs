using LINGYUN.Abp.Notifications.Templating;
using Volo.Abp.BackgroundJobs;
using Volo.Abp.Modularity;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Settings;
using Volo.Abp.Timing;

namespace LINGYUN.Abp.Notifications.Handlers;

[DependsOn(
    typeof(AbpNotificationsModule),
    typeof(AbpNotificationsTemplatingModule),
    typeof(AbpBackgroundJobsAbstractionsModule),
    typeof(AbpMultiTenancyModule),
    typeof(AbpSettingsModule),
    typeof(AbpTimingModule)
)]
public class AbpNotificationsHandlersModule : AbpModule
{
}
