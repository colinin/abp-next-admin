using LINGYUN.Abp.IP.Location;
using LINGYUN.Abp.Tests;
using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.InternetData;

[DependsOn(
    typeof(AbpInternetDataModule),
    typeof(AbpTestsBaseModule))]
public class AbpInternetDataTestModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpIPLocationResolveOptions>(options =>
        {
            options.RemoveCountry = new[] { "China" };
            options.IPLocationResolvers.Add(new NextIPLocationResolveContributor());
        });

        context.Services.AddSingleton<FakeInternetDataHandler>();
        context.Services.AddHttpClient(InternetDataHttpConsts.HttpClientName)
            .ConfigurePrimaryHttpMessageHandler(provider => provider.GetRequiredService<FakeInternetDataHandler>());
    }
}
