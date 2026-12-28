using LINGYUN.Abp.IP.Location;
using Microsoft.Extensions.DependencyInjection;
using System;
using Volo.Abp.Caching;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.InternetData;

/// <summary>
/// InternetData IP 位置解析模块(在线接口)
/// </summary>
[DependsOn(
    typeof(AbpIPLocationModule),
    typeof(AbpCachingModule))]
public class AbpInternetDataModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        var configuration = context.Services.GetConfiguration();

        Configure<AbpInternetDataOptions>(configuration.GetSection("InternetData"));

        Configure<AbpIPLocationResolveOptions>(options =>
        {
            options.IPLocationResolvers.Add(new InternetDataIPLocationResolveContributor());
        });

        context.Services.AddHttpClient(InternetDataHttpConsts.HttpClientName, client =>
        {
            client.BaseAddress = new Uri(InternetDataHttpConsts.BaseUrl);
        });
    }
}
