using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System.Collections.Generic;
using Volo.Abp.AspNetCore.SignalR;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.AspNetCore.SignalR.JwtToken
{
    [DependsOn(
        typeof(AbpAspNetCoreSignalRModule))]
    public class AbpAspNetCoreSignalRJwtTokenModule : AbpModule
    {
        public override void ConfigureServices(ServiceConfigurationContext context)
        {
            var configuration = context.Services.GetConfiguration();

            Configure<AbpAspNetCoreSignalRJwtTokenMapPathOptions>(options =>
            {
                // 配置既支持短名称（notifications），也支持完整路径（/signalr-hubs/notifications），
                // 统一通过 MapPath 补全 /signalr-hubs/ 前缀。
                var mapPaths = configuration.GetSection("SignalR:MapPath").Get<List<string>>();
                if (mapPaths != null)
                {
                    foreach (var mapPath in mapPaths)
                    {
                        if (!string.IsNullOrWhiteSpace(mapPath))
                        {
                            options.MapPath(mapPath);
                        }
                    }
                }
            });
        }
    }
}