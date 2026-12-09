using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Features;

namespace LINGYUN.Abp.AI.Tools.Features;

public class CheckFeatureTool : ITransientDependency
{
    public const string Name = "CheckFeature";
    private readonly IFeatureChecker _featureChecker;
    public CheckFeatureTool(
        IFeatureChecker featureChecker)
    {
        _featureChecker = featureChecker;
    }

    public async virtual Task<object?> InvokeAsync(params string[] names)
    {
        return await _featureChecker.IsEnabledAsync(names);
    }
}
