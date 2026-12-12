using LINGYUN.Abp.OperationRateLimitingManagement.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.OperationRateLimitingManagement.Permissions;

public class OperationRateLimitingManagementPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            OperationRateLimitingManagementPermissions.GroupName,
            L("Permission:OperationRateLimitingManagement"));

        var policies = group.AddPermission(
            OperationRateLimitingManagementPermissions.Policies.Default,
            L("Permission:Policies"),
            MultiTenancySides.Host);

        policies.AddChild(
            OperationRateLimitingManagementPermissions.Policies.Create,
            L("Permission:Create"),
            MultiTenancySides.Host);
        policies.AddChild(
            OperationRateLimitingManagementPermissions.Policies.Update,
            L("Permission:Update"),
            MultiTenancySides.Host);
        policies.AddChild(
            OperationRateLimitingManagementPermissions.Policies.Delete,
            L("Permission:Delete"),
            MultiTenancySides.Host);
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<OperationRateLimitingManagementResource>(name);
    }
}
