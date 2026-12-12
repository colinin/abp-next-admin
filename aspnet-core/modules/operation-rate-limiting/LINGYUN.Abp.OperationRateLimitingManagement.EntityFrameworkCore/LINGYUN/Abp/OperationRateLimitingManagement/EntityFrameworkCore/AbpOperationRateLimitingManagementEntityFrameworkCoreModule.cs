using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore.DependencyInjection;
using Volo.Abp.Modularity;
using LINGYUN.Abp.OperationRateLimitingManagement;

namespace LINGYUN.Abp.OperationRateLimitingManagement.EntityFrameworkCore;

[DependsOn(
    typeof(AbpOperationRateLimitingManagementDomainModule),
    typeof(AbpEntityFrameworkCoreModule)
)]
public class AbpOperationRateLimitingManagementEntityFrameworkCoreModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddAbpDbContext<OperationRateLimitingManagementDbContext>(options =>
        {
            options.AddRepository<
                OperationRateLimitingPolicyRecord,
                EfCoreOperationRateLimitingPolicyRecordRepository>();

            options.AddDefaultRepositories<IOperationRateLimitingManagementDbContext>();
        });

        Configure<AbpEntityOptions>(options =>
        {
            options.Entity<OperationRateLimitingPolicyRecord>(entity =>
            {
                entity.DefaultWithDetailsFunc = query => query.Include(policy => policy.Rules);
            });
        });
    }
}
