using LINGYUN.Abp.OperationRateLimiting;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Caching;
using Volo.Abp.DependencyInjection;
using Volo.Abp.DistributedLocking;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Threading;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Loads dynamic policies from the host database into the in-memory cache.
/// </summary>
[Dependency(ReplaceServices = true)]
public class DynamicOperationRateLimitingPolicyStore :
    IDynamicOperationRateLimitingPolicyStore,
    ITransientDependency
{
    protected IOperationRateLimitingPolicyRecordRepository PolicyRepository { get; }

    protected IDynamicOperationRateLimitingPolicyStoreInMemoryCache StoreCache { get; }

    protected ICurrentTenant CurrentTenant { get; }

    protected IDistributedCache DistributedCache { get; }

    protected IAbpDistributedLock DistributedLock { get; }

    protected AbpDistributedCacheOptions CacheOptions { get; }

    protected OperationRateLimitingManagementOptions Options { get; }

    public DynamicOperationRateLimitingPolicyStore(
        IOperationRateLimitingPolicyRecordRepository policyRepository,
        IDynamicOperationRateLimitingPolicyStoreInMemoryCache storeCache,
        ICurrentTenant currentTenant,
        IDistributedCache distributedCache,
        IOptions<AbpDistributedCacheOptions> cacheOptions,
        IOptions<OperationRateLimitingManagementOptions> options,
        IAbpDistributedLock distributedLock)
    {
        PolicyRepository = policyRepository;
        StoreCache = storeCache;
        CurrentTenant = currentTenant;
        DistributedCache = distributedCache;
        CacheOptions = cacheOptions.Value;
        Options = options.Value;
        DistributedLock = distributedLock;
    }

    public async virtual Task<IReadOnlyList<OperationRateLimitingPolicy>> GetPoliciesAsync(
        CancellationToken cancellationToken = default)
    {
        if (!Options.IsDynamicOperationRateLimitingPolicyStoreEnabled)
        {
            return Array.Empty<OperationRateLimitingPolicy>();
        }

        using (await StoreCache.SyncSemaphore.LockAsync(cancellationToken))
        {
            await EnsureCacheIsUptoDateAsync(cancellationToken);
            return StoreCache.GetPolicies();
        }
    }

    public async virtual Task<OperationRateLimitingPolicy?> GetOrNullAsync(
        string name,
        CancellationToken cancellationToken = default)
    {
        Check.NotNull(name, nameof(name));

        if (!Options.IsDynamicOperationRateLimitingPolicyStoreEnabled)
        {
            return null;
        }

        using (await StoreCache.SyncSemaphore.LockAsync(cancellationToken))
        {
            await EnsureCacheIsUptoDateAsync(cancellationToken);
            return StoreCache.GetPolicyOrNull(name);
        }
    }

    protected virtual async Task EnsureCacheIsUptoDateAsync(
        CancellationToken cancellationToken = default)
    {
        if (StoreCache.LastCheckTime.HasValue &&
            DateTime.Now.Subtract(StoreCache.LastCheckTime.Value).TotalSeconds < 30)
        {
            return;
        }

        var stampInDistributedCache = await GetOrSetStampInDistributedCacheAsync(cancellationToken);

        if (stampInDistributedCache == StoreCache.CacheStamp)
        {
            StoreCache.LastCheckTime = DateTime.Now;
            return;
        }

        await UpdateInMemoryStoreCacheAsync(cancellationToken);

        StoreCache.CacheStamp = stampInDistributedCache;
        StoreCache.LastCheckTime = DateTime.Now;
    }

    protected virtual async Task UpdateInMemoryStoreCacheAsync(
        CancellationToken cancellationToken = default)
    {
        List<OperationRateLimitingPolicyRecord> policies;

        using (CurrentTenant.Change(null))
        {
            policies = await PolicyRepository.GetAllListAsync(
                filter: null,
                sorting: nameof(OperationRateLimitingPolicyRecord.Name),
                maxResultCount: int.MaxValue,
                skipCount: 0,
                cancellationToken: cancellationToken);
        }

        await StoreCache.FillAsync(policies);
    }

    protected virtual async Task<string> GetOrSetStampInDistributedCacheAsync(
        CancellationToken cancellationToken = default)
    {
        var cacheKey = GetCommonStampCacheKey();

        var stampInDistributedCache = await DistributedCache.GetStringAsync(cacheKey, cancellationToken);
        if (stampInDistributedCache != null)
        {
            return stampInDistributedCache;
        }

        await using (var commonLockHandle = await DistributedLock
            .TryAcquireAsync(
                GetCommonDistributedLockKey(), 
                TimeSpan.FromMinutes(2),
                cancellationToken))
        {
            if (commonLockHandle == null)
            {
                throw new AbpException(
                    "Could not acquire distributed lock for operation rate limiting policy common stamp check!"
                );
            }

            stampInDistributedCache = await DistributedCache.GetStringAsync(cacheKey, cancellationToken);
            if (stampInDistributedCache != null)
            {
                return stampInDistributedCache;
            }

            stampInDistributedCache = Guid.NewGuid().ToString();

            await DistributedCache.SetStringAsync(
                cacheKey,
                stampInDistributedCache,
                new DistributedCacheEntryOptions
                {
                    SlidingExpiration = TimeSpan.FromDays(30)
                },
                cancellationToken
            );
        }

        return stampInDistributedCache;
    }

    protected virtual string GetCommonStampCacheKey()
    {
        return $"{CacheOptions.KeyPrefix}_AbpInMemoryOperationRateLimitingPolicyCacheStamp";
    }

    protected virtual string GetCommonDistributedLockKey()
    {
        return $"{CacheOptions.KeyPrefix}_Common_AbpOperationRateLimitingPolicyUpdateLock";
    }
}
