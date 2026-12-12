using LINGYUN.Abp.OperationRateLimitingManagement.Localization;
using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.AspNetCore.Mvc.Localization;
using Volo.Abp.Localization;
using Volo.Abp.Modularity;
using Volo.Abp.Validation.Localization;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[DependsOn(
    typeof(AbpAspNetCoreMvcModule),
    typeof(AbpOperationRateLimitingManagementApplicationContractsModule)
)]
public class AbpOperationRateLimitingManagementHttpApiModule : AbpModule
{
    public override void PreConfigureServices(ServiceConfigurationContext context)
    {
        PreConfigure<IMvcBuilder>(mvcBuilder =>
        {
            mvcBuilder.AddApplicationPartIfNotExists(
                typeof(AbpOperationRateLimitingManagementHttpApiModule).Assembly);
        });

        PreConfigure<AbpMvcDataAnnotationsLocalizationOptions>(options =>
        {
            options.AddAssemblyResource(
                typeof(OperationRateLimitingManagementResource),
                typeof(AbpOperationRateLimitingManagementApplicationContractsModule).Assembly);
        });
    }

    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpLocalizationOptions>(options =>
        {
            options.Resources
                .Get<OperationRateLimitingManagementResource>()
                .AddBaseTypes(typeof(AbpValidationResource));
        });
    }
}
