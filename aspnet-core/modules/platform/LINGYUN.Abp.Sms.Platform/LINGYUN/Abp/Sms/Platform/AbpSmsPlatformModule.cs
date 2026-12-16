using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Platform;
using LINGYUN.Platform.HttpApi.Client;
using System;
using Volo.Abp.Modularity;
using Volo.Abp.Sms;

namespace LINGYUN.Abp.Sms.Platform;

[DependsOn(
    typeof(AbpSmsModule),
    typeof(AbpOperationRateLimitingModule),
    typeof(PlatformHttpApiClientModule))]
public class AbpSmsPlatformModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpOperationRateLimitingOptions>(options =>
        {
            options.AddPolicy("SendSmsCode", policy =>
            {
                policy.WithFixedWindow(
                    TimeSpan.FromMinutes(1), 
                    maxCount: 1)
                .WithName("SSC_RULE1")
                .WithMultiTenancy()
                .PartitionByParameter()
                .WithErrorCode(PlatformErrorCodes.SendSmsRepeatedly);
            });
        });
    }
}
