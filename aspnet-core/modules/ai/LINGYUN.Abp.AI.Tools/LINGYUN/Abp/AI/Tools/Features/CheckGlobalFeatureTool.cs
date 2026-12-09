using Volo.Abp.DependencyInjection;
using Volo.Abp.GlobalFeatures;

namespace LINGYUN.Abp.AI.Tools.Features;

public class CheckGlobalFeatureTool : ITransientDependency
{
    public const string Name = "CheckGlobalFeature";

    public virtual object? Invoke(string name)
    {
        return GlobalFeatureManager.Instance.IsEnabled(name);
    }
}
