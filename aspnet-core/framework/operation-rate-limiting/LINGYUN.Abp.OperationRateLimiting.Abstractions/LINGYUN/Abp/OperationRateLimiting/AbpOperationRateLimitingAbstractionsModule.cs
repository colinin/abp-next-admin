using LINGYUN.Abp.OperationRateLimiting.Localization;
using Volo.Abp.Localization;
using Volo.Abp.Localization.ExceptionHandling;
using Volo.Abp.Modularity;
using Volo.Abp.VirtualFileSystem;

namespace LINGYUN.Abp.OperationRateLimiting;

[DependsOn(typeof(AbpLocalizationModule))]
public class AbpOperationRateLimitingAbstractionsModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpVirtualFileSystemOptions>(options =>
        {
            options.FileSets.AddEmbedded<AbpOperationRateLimitingAbstractionsModule>();
        });

        Configure<AbpLocalizationOptions>(options =>
        {
            options.Resources
                .Add<OperationRateLimitingResource>("en")
                .AddVirtualJson("/LINGYUN/Abp/OperationRateLimiting/Localization/Resources");
        });

        Configure<AbpExceptionLocalizationOptions>(options =>
        {
            options.MapCodeNamespace(AbpOperationRateLimitingErrorCodes.Namespace, typeof(OperationRateLimitingResource));
        });
    }
}
