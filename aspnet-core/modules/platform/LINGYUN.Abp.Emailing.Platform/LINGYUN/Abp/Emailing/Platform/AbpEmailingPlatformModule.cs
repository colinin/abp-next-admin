using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Platform;
using LINGYUN.Platform.HttpApi.Client;
using System;
using Volo.Abp.Emailing;
using Volo.Abp.Modularity;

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
                    maxCount: 5)
                .WithName("SEC_RULE1")
                .WithMultiTenancy()
                .PartitionByParameter()
                .WithErrorCode(PlatformErrorCodes.SendEmailRepeatedly);
            });
        });
    }
}
