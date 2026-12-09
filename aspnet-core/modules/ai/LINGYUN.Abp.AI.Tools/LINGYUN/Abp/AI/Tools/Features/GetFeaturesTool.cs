using Microsoft.Extensions.Localization;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Features;

namespace LINGYUN.Abp.AI.Tools.Features;

public class GetFeaturesTool : ITransientDependency
{
    public const string Name = "GetFeatures";
    private readonly IFeatureDefinitionManager _featureDefinitionManager;
    private readonly IStringLocalizerFactory _stringLocalizerFactory;
    public GetFeaturesTool(
        IFeatureDefinitionManager featureDefinitionManager,
        IStringLocalizerFactory stringLocalizerFactory)
    {
        _featureDefinitionManager = featureDefinitionManager;
        _stringLocalizerFactory = stringLocalizerFactory;
    }

    public async virtual Task<object?> InvokeAsync()
    {
        var features = await _featureDefinitionManager.GetAllAsync();

        return features.Select(WrapDefinition).ToArray();
    }

    protected virtual object WrapDefinition(FeatureDefinition feature)
    {
        return new
        {
            feature.Name,
            DisplayName = feature.DisplayName.Localize(_stringLocalizerFactory),
            Description = feature.Description != null ? feature.Description.Localize(_stringLocalizerFactory) : "",
            feature.DefaultValue,
            feature.IsVisibleToClients,
            Children = feature.Children.Select(WrapDefinition).ToArray(),
            feature.AllowedProviders,
            feature.IsAvailableToHost,
            feature.Properties,
        };
    }
}
