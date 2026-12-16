using Microsoft.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.EntityFrameworkCore;
using LINGYUN.Abp.OperationRateLimitingManagement;

namespace LINGYUN.Abp.OperationRateLimitingManagement.EntityFrameworkCore;

[ConnectionStringName(OperationRateLimitingManagementDbProperties.ConnectionStringName)]
public class OperationRateLimitingManagementDbContext :
    AbpDbContext<OperationRateLimitingManagementDbContext>,
    IOperationRateLimitingManagementDbContext
{
    public DbSet<OperationRateLimitingPolicyRecord> Policies { get; set; }

    public DbSet<OperationRateLimitingRuleRecord> Rules { get; set; }

    public OperationRateLimitingManagementDbContext(
        DbContextOptions<OperationRateLimitingManagementDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ConfigureOperationRateLimitingManagement();
    }
}
