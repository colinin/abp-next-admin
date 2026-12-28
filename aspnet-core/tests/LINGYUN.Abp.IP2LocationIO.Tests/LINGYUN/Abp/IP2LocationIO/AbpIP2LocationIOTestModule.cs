using LINGYUN.Abp.IP.Location;
using LINGYUN.Abp.Tests;
using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.IP2LocationIO;

[DependsOn(
    typeof(AbpIP2LocationIOModule),
    typeof(AbpTestsBaseModule))]
public class AbpIP2LocationIOTestModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpIPLocationResolveOptions>(options =>
        {
            options.RemoveCountry = new[] { "China" };
            options.IPLocationResolvers.Add(new NextIPLocationResolveContributor());
        });

        context.Services.AddSingleton<FakeIP2LocationIOHandler>();
        context.Services.AddHttpClient(IP2LocationIOHttpConsts.HttpClientName)
            .ConfigurePrimaryHttpMessageHandler(provider => provider.GetRequiredService<FakeIP2LocationIOHandler>());
    }
}
