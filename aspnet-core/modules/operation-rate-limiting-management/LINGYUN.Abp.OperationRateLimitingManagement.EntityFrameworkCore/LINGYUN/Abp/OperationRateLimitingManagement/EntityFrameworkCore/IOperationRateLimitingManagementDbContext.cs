using Microsoft.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.EntityFrameworkCore;
using LINGYUN.Abp.OperationRateLimitingManagement;

namespace LINGYUN.Abp.OperationRateLimitingManagement.EntityFrameworkCore;

[ConnectionStringName(OperationRateLimitingManagementDbProperties.ConnectionStringName)]
public interface IOperationRateLimitingManagementDbContext : IEfCoreDbContext
{
    DbSet<OperationRateLimitingPolicyRecord> Policies { get; }

    DbSet<OperationRateLimitingRuleRecord> Rules { get; }
}
