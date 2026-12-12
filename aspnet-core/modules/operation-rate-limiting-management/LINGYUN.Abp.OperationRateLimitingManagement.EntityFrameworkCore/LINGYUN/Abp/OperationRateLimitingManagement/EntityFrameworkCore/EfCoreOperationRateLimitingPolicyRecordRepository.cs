using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;
using LINGYUN.Abp.OperationRateLimitingManagement;

namespace LINGYUN.Abp.OperationRateLimitingManagement.EntityFrameworkCore;

public class EfCoreOperationRateLimitingPolicyRecordRepository :
    EfCoreRepository<IOperationRateLimitingManagementDbContext, OperationRateLimitingPolicyRecord, Guid>,
    IOperationRateLimitingPolicyRecordRepository
{
    public EfCoreOperationRateLimitingPolicyRecordRepository(
        IDbContextProvider<IOperationRateLimitingManagementDbContext> dbContextProvider)
        : base(dbContextProvider)
    {
    }

    public async virtual Task<OperationRateLimitingPolicyRecord?> FindByNameAsync(
        Guid? tenantId,
        string name,
        CancellationToken cancellationToken = default)
    {
        return await (await WithDetailsAsync())
            .FirstOrDefaultAsync(
                policy => policy.TenantId == tenantId && policy.Name == name,
                GetCancellationToken(cancellationToken));
    }

    public async virtual Task<bool> IsNameExistsAsync(
        Guid? tenantId,
        string name,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        return await (await GetQueryableAsync())
            .AnyAsync(
                policy => policy.TenantId == tenantId &&
                          policy.Name == name &&
                          (excludeId == null || policy.Id != excludeId),
                GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<OperationRateLimitingPolicyRecord>> GetListAsync(
        Guid? tenantId,
        CancellationToken cancellationToken = default)
    {
        return await (await WithDetailsAsync())
            .Where(policy => policy.TenantId == tenantId)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<OperationRateLimitingPolicyRecord>> GetListAsync(
        Guid? tenantId,
        string? filter,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default)
    {
        var query = (await WithDetailsAsync())
            .Where(policy => policy.TenantId == tenantId)
            .WhereIf(
                !filter.IsNullOrWhiteSpace(),
                policy => policy.Name.Contains(filter!) ||
                          (policy.DisplayName != null && policy.DisplayName.Contains(filter!)));

        return await query
            .OrderBy(sorting.IsNullOrWhiteSpace() ? nameof(OperationRateLimitingPolicyRecord.Name) : sorting)
            .PageBy(skipCount, maxResultCount)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<long> GetCountAsync(
        Guid? tenantId,
        string? filter,
        CancellationToken cancellationToken = default)
    {
        return await (await GetQueryableAsync())
            .Where(policy => policy.TenantId == tenantId)
            .WhereIf(
                !filter.IsNullOrWhiteSpace(),
                policy => policy.Name.Contains(filter!) ||
                          (policy.DisplayName != null && policy.DisplayName.Contains(filter!)))
            .LongCountAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<OperationRateLimitingPolicyRecord>> GetAllListAsync(
        string? filter,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default)
    {
        var query = (await WithDetailsAsync())
            .WhereIf(
                !filter.IsNullOrWhiteSpace(),
                policy => policy.Name.Contains(filter!) ||
                          (policy.DisplayName != null && policy.DisplayName.Contains(filter!)));

        return await query
            .OrderBy(sorting.IsNullOrWhiteSpace() ? nameof(OperationRateLimitingPolicyRecord.Name) : sorting)
            .PageBy(skipCount, maxResultCount)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<long> GetAllCountAsync(
        string? filter,
        CancellationToken cancellationToken = default)
    {
        return await (await GetQueryableAsync())
            .WhereIf(
                !filter.IsNullOrWhiteSpace(),
                policy => policy.Name.Contains(filter!) ||
                          (policy.DisplayName != null && policy.DisplayName.Contains(filter!)))
            .LongCountAsync(GetCancellationToken(cancellationToken));
    }
}
