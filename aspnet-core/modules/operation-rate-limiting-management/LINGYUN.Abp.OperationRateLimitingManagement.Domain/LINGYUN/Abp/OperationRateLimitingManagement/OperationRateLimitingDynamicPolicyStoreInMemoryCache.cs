using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public class OperationRateLimitingDynamicPolicyStoreInMemoryCache :
    IOperationRateLimitingDynamicPolicyStoreInMemoryCache,
    ISingletonDependency
{
    public string? CacheStamp { get; set; }

    public SemaphoreSlim SyncSemaphore { get; } = new(1, 1);

    public DateTime? LastCheckTime { get; set; }

    protected ConcurrentDictionary<string, List<OperationRateLimitingPolicy>> Policies { get; } = new();

    protected ICurrentTenant CurrentTenant { get; }

    public OperationRateLimitingDynamicPolicyStoreInMemoryCache(ICurrentTenant currentTenant)
    {
        CurrentTenant = currentTenant;
    }

    public virtual Task FillAsync(List<OperationRateLimitingPolicyRecord> policies)
    {
        Policies.Clear();

        foreach (var group in policies.GroupBy(policy => GetCacheKey(policy.TenantId)))
        {
            Policies[group.Key] = group
                .Select(policy => policy.ToPolicy())
                .ToList();
        }

        return Task.CompletedTask;
    }

    public virtual OperationRateLimitingPolicy? GetPolicyOrNull(string name)
    {
        return GetCurrentPolicies()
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
        return GetCurrentPolicies();
    }

    protected virtual List<OperationRateLimitingPolicy> GetCurrentPolicies()
    {
        if (!Policies.TryGetValue(GetCacheKey(CurrentTenant.Id), out var policies))
        {
            return new List<OperationRateLimitingPolicy>();
        }

        return policies
            .Select(policy => policy.Clone())
            .ToList();
    }

    protected virtual string GetCacheKey(Guid? tenantId)
    {
        return tenantId?.ToString("N") ?? "host";
    }
}
