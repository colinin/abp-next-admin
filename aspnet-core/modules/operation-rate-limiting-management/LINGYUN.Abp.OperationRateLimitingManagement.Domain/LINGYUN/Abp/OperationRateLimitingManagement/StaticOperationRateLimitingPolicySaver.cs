using LINGYUN.Abp.OperationRateLimiting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Guids;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Uow;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public class StaticOperationRateLimitingPolicySaver :
    IStaticOperationRateLimitingPolicySaver,
    ITransientDependency
{
    protected IStaticOperationRateLimitingPolicyStore StaticStore { get; }

    protected IOperationRateLimitingPolicyRecordRepository PolicyRepository { get; }

    protected ICurrentTenant CurrentTenant { get; }

    protected IGuidGenerator GuidGenerator { get; }

    public StaticOperationRateLimitingPolicySaver(
        IStaticOperationRateLimitingPolicyStore staticStore,
        IOperationRateLimitingPolicyRecordRepository policyRepository,
        ICurrentTenant currentTenant,
        IGuidGenerator guidGenerator)
    {
        StaticStore = staticStore;
        PolicyRepository = policyRepository;
        CurrentTenant = currentTenant;
        GuidGenerator = guidGenerator;
    }

    [UnitOfWork]
    public async virtual Task SaveAsync()
    {
        var staticPolicies = await StaticStore.GetPoliciesAsync();
        if (staticPolicies.Count == 0)
        {
            return;
        }

        using (CurrentTenant.Change(null))
        {
            var existingPolicies = (await PolicyRepository.GetListAsync(null))
                .ToDictionary(policy => policy.Name, StringComparer.OrdinalIgnoreCase);

            foreach (var staticPolicy in staticPolicies)
            {
                if (existingPolicies.TryGetValue(staticPolicy.Name, out var existingPolicy))
                {
                    existingPolicy.Update(
                        null,
                        staticPolicy.Name,
                        staticPolicy.DisplayName,
                        staticPolicy.ErrorCode,
                        staticPolicy.IsEnabled,
                        staticPolicy.Rules);

                    await PolicyRepository.UpdateAsync(existingPolicy, autoSave: true);
                }
                else
                {
                    var policy = new OperationRateLimitingPolicyRecord(
                        GuidGenerator.Create(),
                        null,
                        staticPolicy.Name,
                        staticPolicy.DisplayName,
                        staticPolicy.ErrorCode,
                        staticPolicy.IsEnabled,
                        staticPolicy.Rules);

                    await PolicyRepository.InsertAsync(policy, autoSave: true);
                }
            }
        }
    }
}
