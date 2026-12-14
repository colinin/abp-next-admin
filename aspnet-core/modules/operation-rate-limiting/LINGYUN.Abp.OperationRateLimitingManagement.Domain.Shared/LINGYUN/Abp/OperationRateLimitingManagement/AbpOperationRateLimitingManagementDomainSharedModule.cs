using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Abp.OperationRateLimiting.Localization;
using Volo.Abp.Domain;
using Volo.Abp.Localization;
using Volo.Abp.Localization.ExceptionHandling;
using Volo.Abp.Modularity;
using Volo.Abp.VirtualFileSystem;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[DependsOn(
    typeof(AbpDddDomainSharedModule),
    typeof(AbpLocalizationModule),
    typeof(AbpOperationRateLimitingAbstractionsModule)
)]
public class AbpOperationRateLimitingManagementDomainSharedModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpVirtualFileSystemOptions>(options =>
        {
            options.FileSets.AddEmbedded<AbpOperationRateLimitingManagementDomainSharedModule>();
        });

        Configure<AbpLocalizationOptions>(options =>
        {
            options.Resources
                .Get<OperationRateLimitingResource>()
                .AddVirtualJson("/LINGYUN/Abp/OperationRateLimitingManagement/Localization/Resources");
        });

        Configure<AbpExceptionLocalizationOptions>(options =>
        {
            options.MapCodeNamespace(
                OperationRateLimitingManagementErrorCodes.Namespace,
                typeof(OperationRateLimitingResource));
        });
    }
}
