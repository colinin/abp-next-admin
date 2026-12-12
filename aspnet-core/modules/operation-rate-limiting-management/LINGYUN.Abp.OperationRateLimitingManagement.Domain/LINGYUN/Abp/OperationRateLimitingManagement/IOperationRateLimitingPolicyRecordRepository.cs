using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public interface IOperationRateLimitingPolicyRecordRepository : IRepository<OperationRateLimitingPolicyRecord, Guid>
{
    Task<OperationRateLimitingPolicyRecord?> FindByNameAsync(
        Guid? tenantId,
        string name,
        CancellationToken cancellationToken = default);

    Task<bool> IsNameExistsAsync(
        Guid? tenantId,
        string name,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task<List<OperationRateLimitingPolicyRecord>> GetListAsync(
        Guid? tenantId,
        CancellationToken cancellationToken = default);

    Task<List<OperationRateLimitingPolicyRecord>> GetListAsync(
        Guid? tenantId,
        string? filter,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default);

    Task<long> GetCountAsync(
        Guid? tenantId,
        string? filter,
        CancellationToken cancellationToken = default);

    Task<List<OperationRateLimitingPolicyRecord>> GetAllListAsync(
        string? filter,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default);

    Task<long> GetAllCountAsync(
        string? filter,
        CancellationToken cancellationToken = default);
}
