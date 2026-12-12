using LINGYUN.Abp.OperationRateLimiting;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Loads dynamic policies from the tenant-aware hybrid cache.
/// </summary>
[Dependency(ReplaceServices = true)]
public class OperationRateLimitingDynamicPolicyStore :
    IDynamicOperationRateLimitingPolicyStore,
    ITransientDependency
{
    protected IOperationRateLimitingDynamicPolicyStoreCache StoreCache { get; }

    public OperationRateLimitingDynamicPolicyStore(
        IOperationRateLimitingDynamicPolicyStoreCache storeCache)
    {
        StoreCache = storeCache;
    }

    public async virtual Task<IReadOnlyList<OperationRateLimitingPolicy>> GetPoliciesAsync(
        CancellationToken cancellationToken = default)
    {
        return await StoreCache.GetPoliciesAsync(cancellationToken);
    }

    public async virtual Task<OperationRateLimitingPolicy?> GetOrNullAsync(
        string name,
        CancellationToken cancellationToken = default)
    {
        var policies = await StoreCache.GetPoliciesAsync(cancellationToken);

        return policies.FirstOrDefault(
            policy => string.Equals(policy.Name, name, System.StringComparison.Ordinal));
    }
}
