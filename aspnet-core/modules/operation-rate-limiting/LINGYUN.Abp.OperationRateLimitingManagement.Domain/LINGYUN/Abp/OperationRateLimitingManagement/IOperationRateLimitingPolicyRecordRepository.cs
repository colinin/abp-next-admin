using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public interface IOperationRateLimitingPolicyRecordRepository : IRepository<OperationRateLimitingPolicyRecord, Guid>
{
    Task<OperationRateLimitingPolicyRecord?> FindByNameAsync(
        string name,
        CancellationToken cancellationToken = default);

    Task<bool> IsNameExistsAsync(
        string name,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task<List<OperationRateLimitingPolicyRecord>> GetListAsync(
        CancellationToken cancellationToken = default);

    Task<List<OperationRateLimitingPolicyRecord>> GetListAsync(
        string? filter,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default);

    Task<long> GetCountAsync(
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
