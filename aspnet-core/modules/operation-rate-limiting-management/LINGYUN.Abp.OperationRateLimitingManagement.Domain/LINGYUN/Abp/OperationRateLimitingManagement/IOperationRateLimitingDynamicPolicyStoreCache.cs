using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Caches the dynamic policy definitions loaded from the host database.
/// </summary>
/// <remarks>
/// The ABP hybrid cache key is normalized by the current tenant, so the cache
/// does not need to carry or filter a tenant key explicitly.
/// </remarks>
public interface IOperationRateLimitingDynamicPolicyStoreCache
{
    SemaphoreSlim SyncSemaphore { get; }

    Task<IReadOnlyList<OperationRateLimitingPolicy>> GetPoliciesAsync(
        CancellationToken cancellationToken = default);

    Task SetPolicyAsync(
        Guid policyId,
        OperationRateLimitingPolicy policy,
        CancellationToken cancellationToken = default);

    Task RemovePolicyAsync(
        Guid policyId,
        CancellationToken cancellationToken = default);
}
