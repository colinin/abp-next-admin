using System;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Entities.Events;
using Volo.Abp.EventBus;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Threading;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Keeps the tenant-aware policy cache in sync with policy changes.
/// </summary>
public class OperationRateLimitingDynamicPolicyStoreCacheInvalidator :
    ILocalEventHandler<EntityCreatedEventData<OperationRateLimitingPolicyRecord>>,
    ILocalEventHandler<EntityUpdatedEventData<OperationRateLimitingPolicyRecord>>,
    ILocalEventHandler<EntityDeletedEventData<OperationRateLimitingPolicyRecord>>,
    ITransientDependency
{
    protected IOperationRateLimitingPolicyRecordRepository PolicyRepository { get; }

    protected IOperationRateLimitingDynamicPolicyStoreCache StoreCache { get; }

    protected ICurrentTenant CurrentTenant { get; }

    public OperationRateLimitingDynamicPolicyStoreCacheInvalidator(
        IOperationRateLimitingPolicyRecordRepository policyRepository,
        IOperationRateLimitingDynamicPolicyStoreCache storeCache,
        ICurrentTenant currentTenant)
    {
        PolicyRepository = policyRepository;
        StoreCache = storeCache;
        CurrentTenant = currentTenant;
    }

    public async virtual Task HandleEventAsync(
        EntityCreatedEventData<OperationRateLimitingPolicyRecord> eventData)
    {
        await SetPolicyAsync(eventData.Entity.Id);
    }

    public async virtual Task HandleEventAsync(
        EntityUpdatedEventData<OperationRateLimitingPolicyRecord> eventData)
    {
        await SetPolicyAsync(eventData.Entity.Id);
    }

    public async virtual Task HandleEventAsync(
        EntityDeletedEventData<OperationRateLimitingPolicyRecord> eventData)
    {
        using (CurrentTenant.Change(eventData.Entity.TenantId))
        {
            using (await StoreCache.SyncSemaphore.LockAsync())
            {
                await StoreCache.RemovePolicyAsync(eventData.Entity.Id);
            }
        }
    }

    protected async virtual Task SetPolicyAsync(Guid policyId)
    {
        // Load the full aggregate from the host database so rule changes are reflected.
        OperationRateLimitingPolicyRecord policy;
        using (CurrentTenant.Change(null))
        {
            policy = await PolicyRepository.GetAsync(policyId, includeDetails: true);
        }

        // ABP hybrid cache keys are tenant-aware; switch to the target tenant
        // so the corresponding tenant cache is updated.
        using (CurrentTenant.Change(policy.TenantId))
        {
            using (await StoreCache.SyncSemaphore.LockAsync())
            {
                await StoreCache.SetPolicyAsync(policy.Id, policy.ToPolicy());
            }
        }
    }
}
