using Volo.Abp.DependencyInjection;
using Volo.Abp.GlobalFeatures;

namespace LINGYUN.Abp.AI.Tools.Features;

public class GetGlobalFeaturesTool : ITransientDependency
{
    public const string Name = "GetGlobalFeatures";

    public virtual object? Invoke()
    {
        return GlobalFeatureManager.Instance.GetEnabledFeatureNames();
    }
}
