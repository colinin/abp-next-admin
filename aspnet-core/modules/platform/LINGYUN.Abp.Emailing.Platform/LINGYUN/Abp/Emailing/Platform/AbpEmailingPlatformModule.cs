using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Platform;
using LINGYUN.Platform.HttpApi.Client;
using LINGYUN.Platform.Localization;
using System;
using Volo.Abp.Emailing;
using Volo.Abp.Localization;
using Volo.Abp.Modularity;
using Volo.Abp.VirtualFileSystem;

namespace LINGYUN.Abp.Emailing.Platform;

[DependsOn(
    typeof(AbpEmailingModule),
    typeof(AbpOperationRateLimitingModule),
    typeof(PlatformHttpApiClientModule))]
public class AbpEmailingPlatformModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpOperationRateLimitingOptions>(options =>
        {
            options.AddPolicy("SendEmailCode", policy =>
            {
                policy.WithFixedWindow(
                    TimeSpan.FromMinutes(1),
                    maxCount: 10)
                .WithMultiTenancy()
                .PartitionByParameter()
                .WithErrorCode(PlatformErrorCodes.SendEmailRepeatedly);
            });
        });
    }
}
