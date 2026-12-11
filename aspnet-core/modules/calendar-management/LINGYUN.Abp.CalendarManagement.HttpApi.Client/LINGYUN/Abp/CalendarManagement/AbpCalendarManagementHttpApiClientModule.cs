using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Http.Client;
using Volo.Abp.Modularity;
using Volo.Abp.VirtualFileSystem;

namespace LINGYUN.Abp.CalendarManagement;

[DependsOn(
    typeof(AbpCalendarManagementApplicationContractsModule),
    typeof(AbpHttpClientModule)
)]
public class AbpCalendarManagementHttpApiClientModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddStaticHttpClientProxies(
            typeof(AbpCalendarManagementApplicationContractsModule).Assembly,
            CalendarManagementRemoteServiceConsts.RemoteServiceName);

        Configure<AbpVirtualFileSystemOptions>(options =>
        {
            options.FileSets.AddEmbedded<AbpCalendarManagementHttpApiClientModule>();
        });
    }
}
