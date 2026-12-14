using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Collections.Immutable;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public class OperationRateLimitingDynamicPolicyStoreInMemoryCache :
    IOperationRateLimitingDynamicPolicyStoreInMemoryCache,
    ISingletonDependency
{
    protected ConcurrentBag<OperationRateLimitingPolicy> Policies { get; } = new ConcurrentBag<OperationRateLimitingPolicy>();

    public string? CacheStamp { get; set; }

    public SemaphoreSlim SyncSemaphore { get; } = new(1, 1);

    public DateTime? LastCheckTime { get; set; }

    public virtual Task FillAsync(List<OperationRateLimitingPolicyRecord> policies)
    {
        Policies.Clear();

        foreach (var policy in policies)
        {
            Policies.Add(policy.ToPolicy());
        }

        return Task.CompletedTask;
    }

    public virtual OperationRateLimitingPolicy? GetPolicyOrNull(string name)
    {
        return Policies
            .FirstOrDefault(policy => string.Equals(policy.Name, name, StringComparison.Ordinal));
    }

    public virtual Task<OperationRateLimitingPolicy?> GetPolicyOrNullAsync(
        string name,
        CancellationToken cancellationToken = default)
    {
        return Task.FromResult(GetPolicyOrNull(name));
    }

    public virtual IReadOnlyList<OperationRateLimitingPolicy> GetPolicies()
    {
        return Policies.ToImmutableList();
    }
}
