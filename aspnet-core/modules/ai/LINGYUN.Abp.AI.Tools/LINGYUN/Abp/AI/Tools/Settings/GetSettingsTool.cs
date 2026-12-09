using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Settings;

namespace LINGYUN.Abp.AI.Tools.Settings;
public class GetSettingsTool : ITransientDependency
{
    public const string Name = "GetSettings";

    private readonly ISettingDefinitionManager _settingDefinitionManager;
    private readonly ISettingProvider _settingProvider;
    public GetSettingsTool(
        ISettingDefinitionManager settingDefinitionManager,
        ISettingProvider settingProvider)
    {
        _settingDefinitionManager = settingDefinitionManager;
        _settingProvider = settingProvider;
    }

    public async virtual Task<object?> InvokeAsync()
    {
        var settings = await _settingDefinitionManager.GetAllAsync();
        var allowSettingNames = settings
            // 杜绝智能体获取敏感设置
            .Where(x => x.IsVisibleToClients)
            .Select(x => x.Name)
            .Distinct()
            .ToArray();
        return await _settingProvider.GetAllAsync(allowSettingNames);
    }
}
