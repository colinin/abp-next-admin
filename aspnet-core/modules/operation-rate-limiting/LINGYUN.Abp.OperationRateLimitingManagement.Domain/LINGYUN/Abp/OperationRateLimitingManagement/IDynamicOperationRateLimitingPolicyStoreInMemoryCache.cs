using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Per-process cache of the dynamic policy definitions loaded from the host database.
/// </summary>
public interface IDynamicOperationRateLimitingPolicyStoreInMemoryCache
{
    string? CacheStamp { get; set; }

    SemaphoreSlim SyncSemaphore { get; }

    DateTime? LastCheckTime { get; set; }

    Task FillAsync(List<OperationRateLimitingPolicyRecord> policies);

    OperationRateLimitingPolicy? GetPolicyOrNull(string name);

    Task<OperationRateLimitingPolicy?> GetPolicyOrNullAsync(
        string name,
        CancellationToken cancellationToken = default);

    IReadOnlyList<OperationRateLimitingPolicy> GetPolicies();
}
