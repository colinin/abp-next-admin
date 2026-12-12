using LINGYUN.Abp.OperationRateLimitingManagement.Localization;
using Volo.Abp.Domain;
using Volo.Abp.Localization;
using Volo.Abp.Localization.ExceptionHandling;
using Volo.Abp.Modularity;
using Volo.Abp.VirtualFileSystem;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

[DependsOn(
    typeof(AbpDddDomainSharedModule),
    typeof(AbpLocalizationModule)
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
                .Add<OperationRateLimitingManagementResource>("en")
                .AddVirtualJson("/LINGYUN/Abp/OperationRateLimitingManagement/Localization/Resources");
        });

        Configure<AbpExceptionLocalizationOptions>(options =>
        {
            options.MapCodeNamespace(
                OperationRateLimitingManagementErrorCodes.Namespace,
                typeof(OperationRateLimitingManagementResource));
        });
    }
}
