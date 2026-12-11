using LINGYUN.Abp.CalendarManagement.Localization;
using Volo.Abp.Domain;
using Volo.Abp.Localization;
using Volo.Abp.Localization.ExceptionHandling;
using Volo.Abp.Modularity;
using Volo.Abp.VirtualFileSystem;

namespace LINGYUN.Abp.CalendarManagement;

[DependsOn(
    typeof(AbpDddDomainSharedModule),
    typeof(AbpLocalizationModule)
)]
public class AbpCalendarManagementDomainSharedModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpVirtualFileSystemOptions>(options =>
        {
            options.FileSets.AddEmbedded<AbpCalendarManagementDomainSharedModule>();
        });

        Configure<AbpLocalizationOptions>(options =>
        {
            options.Resources
                .Add<CalendarManagementResource>("en")
                .AddVirtualJson("/LINGYUN/Abp/CalendarManagement/Localization/Resources");
        });

        Configure<AbpExceptionLocalizationOptions>(options =>
        {
            options.MapCodeNamespace(CalendarManagementErrorCodes.Namespace, typeof(CalendarManagementResource));
        });
    }
}
