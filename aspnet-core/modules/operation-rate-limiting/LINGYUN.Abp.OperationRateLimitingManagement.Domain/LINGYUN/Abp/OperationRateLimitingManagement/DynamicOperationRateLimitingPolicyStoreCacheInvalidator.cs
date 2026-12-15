using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Options;
using System;
using System.Threading.Tasks;
using Volo.Abp.Caching;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Entities.Events;
using Volo.Abp.EventBus;
using Volo.Abp.Threading;
using Volo.Abp.Timing;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public class DynamicOperationRateLimitingPolicyStoreCacheInvalidator :
    ILocalEventHandler<EntityChangedEventData<OperationRateLimitingPolicyRecord>>,
    ILocalEventHandler<EntityChangedEventData<OperationRateLimitingRuleRecord>>,
    ITransientDependency
{
    protected IDynamicOperationRateLimitingPolicyStoreInMemoryCache StoreCache { get; }

    protected IClock Clock { get; }

    protected IDistributedCache DistributedCache { get; }

    protected AbpDistributedCacheOptions CacheOptions { get; }

    public DynamicOperationRateLimitingPolicyStoreCacheInvalidator(
        IClock clock,
        IDistributedCache distributedCache,
        IDynamicOperationRateLimitingPolicyStoreInMemoryCache storeCache,
        IOptions<AbpDistributedCacheOptions> cacheOptions)
    {
        Clock = clock;
        DistributedCache = distributedCache;
        StoreCache = storeCache;
        CacheOptions = cacheOptions.Value;
    }

    public async virtual Task HandleEventAsync(
        EntityChangedEventData<OperationRateLimitingPolicyRecord> eventData)
    {
        await RemoveStampInDistributedCacheAsync();
    }

    public async virtual Task HandleEventAsync(
        EntityChangedEventData<OperationRateLimitingRuleRecord> eventData)
    {
        await RemoveStampInDistributedCacheAsync();
    }

    protected async virtual Task RemoveStampInDistributedCacheAsync()
    {
        using (await StoreCache.SyncSemaphore.LockAsync())
        {
            var cacheKey = GetCommonStampCacheKey();

            await DistributedCache.RemoveAsync(cacheKey);

            StoreCache.CacheStamp = Guid.NewGuid().ToString();
            StoreCache.LastCheckTime = Clock.Now.AddMinutes(-5);
        }
    }

    protected virtual string GetCommonStampCacheKey()
    {
        return $"{CacheOptions.KeyPrefix}_AbpInMemoryOperationRateLimitingPolicyCacheStamp";
    }
}
