using LINGYUN.Abp.OperationRateLimiting;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Caching.Hybrid;
using Volo.Abp.DependencyInjection;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Threading;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public class OperationRateLimitingDynamicPolicyStoreCache :
    IOperationRateLimitingDynamicPolicyStoreCache,
    ISingletonDependency
{
    protected const string CacheKey = "Policies";

    protected IServiceScopeFactory ServiceScopeFactory { get; }

    protected IHybridCache<OperationRateLimitingPolicyCacheItem> HybridCache { get; }

    protected ICurrentTenant CurrentTenant { get; }

    public SemaphoreSlim SyncSemaphore { get; } = new(1, 1);

    public OperationRateLimitingDynamicPolicyStoreCache(
        IServiceScopeFactory serviceScopeFactory,
        IHybridCache<OperationRateLimitingPolicyCacheItem> hybridCache,
        ICurrentTenant currentTenant)
    {
        ServiceScopeFactory = serviceScopeFactory;
        HybridCache = hybridCache;
        CurrentTenant = currentTenant;
    }

    public async virtual Task<IReadOnlyList<OperationRateLimitingPolicy>> GetPoliciesAsync(
        CancellationToken cancellationToken = default)
    {
        var cacheItem = await GetOrLoadCacheItemAsync(cancellationToken);

        return cacheItem.Policies.Values
            .Select(policy => policy.Clone())
            .ToList();
    }

    public async virtual Task SetPolicyAsync(
        Guid policyId,
        OperationRateLimitingPolicy policy,
        CancellationToken cancellationToken = default)
    {
        using (await SyncSemaphore.LockAsync())
        {
            var cacheItem = await GetOrLoadCacheItemAsync(cancellationToken);

            cacheItem.Policies[policyId] = policy;

            await HybridCache.SetAsync(CacheKey, cacheItem);
        }
    }

    public async virtual Task RemovePolicyAsync(
        Guid policyId,
        CancellationToken cancellationToken = default)
    {
        using (await SyncSemaphore.LockAsync())
        {
            var cacheItem = await GetOrLoadCacheItemAsync(cancellationToken);

            cacheItem.Policies.Remove(policyId);

            await HybridCache.SetAsync(CacheKey, cacheItem);
        }
    }

    protected async virtual Task<OperationRateLimitingPolicyCacheItem> GetOrLoadCacheItemAsync(
        CancellationToken cancellationToken = default)
    {
        var cacheItem = await HybridCache.GetOrCreateAsync(
            CacheKey,
            () => LoadCacheItemAsync(cancellationToken),
            token: cancellationToken);

        return cacheItem ?? new OperationRateLimitingPolicyCacheItem();
    }

    protected async virtual Task<OperationRateLimitingPolicyCacheItem> LoadCacheItemAsync(
        CancellationToken cancellationToken = default)
    {
        var tenantId = CurrentTenant.Id;

        // Management data is always stored in the host database. The target tenant
        // is a data field, so switch to host context before querying.
        using (CurrentTenant.Change(null))
        {
            using (var scope = ServiceScopeFactory.CreateScope())
            {
                var repository = scope.ServiceProvider
                    .GetRequiredService<IOperationRateLimitingPolicyRecordRepository>();

                var records = await repository.GetListAsync(tenantId, cancellationToken);

                return new OperationRateLimitingPolicyCacheItem
                {
                    Policies = records.ToDictionary(
                        record => record.Id,
                        record => record.ToPolicy())
                };
            }
        }
    }
}
