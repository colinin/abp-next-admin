using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Abp.Wrapper;
using Volo.Abp.AspNetCore;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.AspNetCore.Wrapper;

[DependsOn(
    typeof(AbpWrapperModule),
    typeof(AbpAspNetCoreModule),
    typeof(AbpOperationRateLimitingAbstractionsModule))]
public class AbpAspNetCoreWrapperModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpWrapperOptions>(options =>
        {
            options.AddHandler<AbpOperationRateLimitingException>(new AbpOperationRateLimitingExceptionWrapHandler());
        });
    }
}
