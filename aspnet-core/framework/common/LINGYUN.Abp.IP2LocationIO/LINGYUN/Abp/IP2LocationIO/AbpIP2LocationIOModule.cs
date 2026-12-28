using LINGYUN.Abp.IP.Location;
using Microsoft.Extensions.DependencyInjection;
using System;
using Volo.Abp.Caching;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.IP2LocationIO;

/// <summary>
/// IP2Location.io IP 位置解析模块(在线接口)
/// </summary>
[DependsOn(
    typeof(AbpIPLocationModule),
    typeof(AbpCachingModule))]
public class AbpIP2LocationIOModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        var configuration = context.Services.GetConfiguration();

        Configure<AbpIP2LocationIOOptions>(configuration.GetSection("IP2LocationIO"));

        Configure<AbpIPLocationResolveOptions>(options =>
        {
            options.IPLocationResolvers.Add(new IP2LocationIOIPLocationResolveContributor());
        });

        context.Services.AddHttpClient(IP2LocationIOHttpConsts.HttpClientName, client =>
        {
            client.BaseAddress = new Uri(IP2LocationIOHttpConsts.BaseUrl);
        });
    }
}
