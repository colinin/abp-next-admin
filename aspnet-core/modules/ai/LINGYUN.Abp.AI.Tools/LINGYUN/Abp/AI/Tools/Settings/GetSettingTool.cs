using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Settings;

namespace LINGYUN.Abp.AI.Tools.Settings;
public class GetSettingTool : ITransientDependency
{
    public const string Name = "GetSetting";

    private readonly ISettingDefinitionManager _settingDefinitionManager;
    private readonly ISettingProvider _settingProvider;
    public GetSettingTool(
        ISettingDefinitionManager settingDefinitionManager,
        ISettingProvider settingProvider)
    {
        _settingDefinitionManager = settingDefinitionManager;
        _settingProvider = settingProvider;
    }

    public async virtual Task<object?> InvokeAsync(string name)
    {
        var setting = await _settingDefinitionManager.GetOrNullAsync(name);
        if (setting == null || !setting.IsVisibleToClients)
        {
            // 杜绝智能体获取敏感设置
            return null;
        }
        return await _settingProvider.GetOrNullAsync(name);
    }
}
