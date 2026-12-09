using LINGYUN.Abp.AI.Localization;
using LINGYUN.Abp.AI.Tools.Features;
using LINGYUN.Abp.AI.Tools.Permissions;
using LINGYUN.Abp.AI.Tools.Settings;
using LINGYUN.Abp.AI.Tools.Timing;
using LINGYUN.Abp.AI.Tools.Users;
using Volo.Abp.Localization;

namespace LINGYUN.Abp.AI.Tools;
public class GlobalFunctionAIToolDefinitionProvider : AIToolDefinitionProvider
{
    public override void Define(IAIToolDefinitionContext context)
    {
        context.Add(
            new AIToolDefinition(
                NowTimeTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:GetNowTime"))
            .WithFunction<NowTimeTool>(),

            new AIToolDefinition(
                CurrentUserTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:GetUserInfo"))
            .WithFunction<CurrentUserTool>(),

            new AIToolDefinition(
                GetSettingTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:GetSetting"))
            .WithFunction<GetSettingTool>(),
            new AIToolDefinition(
                GetSettingsTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:GetSettings"))
            .WithFunction<GetSettingsTool>(),

            new AIToolDefinition(
                GetPermissionsTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:GetPermissions"))
            .WithFunction<GetPermissionsTool>(),
            new AIToolDefinition(
                CheckPermissionTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:CheckPermission"))
            .WithFunction<CheckPermissionTool>(),

            new AIToolDefinition(
                GetFeaturesTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:GetFeatures"))
            .WithFunction<GetFeaturesTool>(),
            new AIToolDefinition(
                CheckFeatureTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:CheckFeature"))
            .WithFunction<CheckFeatureTool>(),
            new AIToolDefinition(
                GetGlobalFeaturesTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:GetGlobalFeatures"))
            .WithFunction<GetGlobalFeaturesTool>(),
            new AIToolDefinition(
                CheckGlobalFeatureTool.Name,
                FunctionAIToolProvider.ProviderName,
                L("Tools:CheckGlobalFeature"))
            .WithFunction<CheckGlobalFeatureTool>()
            );
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<AbpAIResource>(name);
    }
}
