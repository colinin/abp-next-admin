using LINGYUN.Abp.IP.Location;
using LINGYUN.Abp.Tests;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.IP2Location;

[DependsOn(
    typeof(AbpIP2LocationModule),
    typeof(AbpTestsBaseModule))]
public class AbpIP2LocationTestModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpIPLocationResolveOptions>(options =>
        {
            options.RemoveCountry = new[] { "China" };
            options.IPLocationResolvers.Add(new NextIPLocationResolveContributor());
        });

        context.Services.AddSingleton<FakeIP2LocationReader>();
        context.Services.Replace(ServiceDescriptor.Singleton<IIP2LocationReader>(
            provider => provider.GetRequiredService<FakeIP2LocationReader>()));
    }
}
