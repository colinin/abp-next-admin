using LINGYUN.Abp.Dynamic.Definitions;
using Microsoft.Extensions.Options;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.OperationRateLimiting;

/// <summary>
/// Merges the statically defined policies with the dynamic ones, using the same
/// <c>DynamicDefinitionStrategy</c> mechanism as the dynamic definition module.
/// </summary>
public class OperationRateLimitingPolicyManager :
    DynamicDefinitionManager<OperationRateLimitingPolicy>,
    IOperationRateLimitingPolicyManager,
    ITransientDependency
{
    protected IStaticOperationRateLimitingPolicyStore StaticStore { get; }

    protected IDynamicOperationRateLimitingPolicyStore DynamicStore { get; }

    public OperationRateLimitingPolicyManager(
        IOptions<AbpDynamicDefinitionsOptions> dynamicDefinitionsOptions,
        IStaticOperationRateLimitingPolicyStore staticStore,
        IDynamicOperationRateLimitingPolicyStore dynamicStore)
        : base(dynamicDefinitionsOptions)
    {
        StaticStore = staticStore;
        DynamicStore = dynamicStore;
    }

    public virtual async Task<OperationRateLimitingPolicy?> GetOrNullAsync(
        string name,
        CancellationToken cancellationToken = default)
    {
        var staticPolicy = await StaticStore.GetOrNullAsync(name, cancellationToken);
        var dynamicPolicy = await DynamicStore.GetOrNullAsync(name, cancellationToken);

        // The merge mutates the target definition, never mutate a definition owned by a store.
        return await GetDefinitionAsync(staticPolicy, dynamicPolicy);
    }

    public virtual async Task<IReadOnlyList<OperationRateLimitingPolicy>> GetPoliciesAsync(
        CancellationToken cancellationToken = default)
    {
        var staticPolicies = await StaticStore.GetPoliciesAsync(cancellationToken);
        var dynamicPolicies = await DynamicStore.GetPoliciesAsync(cancellationToken);

        return await GetDefinitionsAsync(staticPolicies, dynamicPolicies);
    }

    protected override string GetDefinitionKey(OperationRateLimitingPolicy definition)
    {
        return definition.Name;
    }

    protected override Task<OperationRateLimitingPolicy> MergeDefinitionAsync(
        OperationRateLimitingPolicy targetDefinition,
        OperationRateLimitingPolicy sourceDefinition)
    {
        targetDefinition.DisplayName = sourceDefinition.DisplayName ?? targetDefinition.DisplayName;
        targetDefinition.ErrorCode = sourceDefinition.ErrorCode ?? targetDefinition.ErrorCode;
        targetDefinition.IsEnabled = sourceDefinition.IsEnabled;

        if (sourceDefinition.Rules.Count > 0)
        {
            targetDefinition.Rules = sourceDefinition.Rules;
        }

        return Task.FromResult(targetDefinition);
    }
}
