using LINGYUN.Abp.ProjectManagement.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace LINGYUN.Abp.ProjectManagement.Permissions;

public class AbpProjectManagementPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var projectManagementGroup = context.AddGroup(
            AbpProjectManagementPermissions.GroupName,
            L("Permission:ProjectManagement"));

        var templates = projectManagementGroup.AddPermission(
            AbpProjectManagementPermissions.Templates.Default,
            L("Permission:Templates"));
        templates.AddChild(AbpProjectManagementPermissions.Templates.Create, L("Permission:Create"));
        templates.AddChild(AbpProjectManagementPermissions.Templates.Update, L("Permission:Edit"));
        templates.AddChild(AbpProjectManagementPermissions.Templates.Delete, L("Permission:Delete"));

        var projects = projectManagementGroup.AddPermission(
            AbpProjectManagementPermissions.Projects.Default,
            L("Permission:Projects"));
        projects.AddChild(AbpProjectManagementPermissions.Projects.Create, L("Permission:Create"));
        projects.AddChild(AbpProjectManagementPermissions.Projects.Update, L("Permission:Edit"));
        projects.AddChild(AbpProjectManagementPermissions.Projects.Delete, L("Permission:Delete"));
        projects.AddChild(AbpProjectManagementPermissions.Projects.Build, L("Permission:Build"));
        projects.AddChild(AbpProjectManagementPermissions.Projects.Download, L("Permission:Download"));
        projects.AddChild(AbpProjectManagementPermissions.Projects.GenerateView, L("Permission:GenerateView"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<AbpProjectManagementResource>(name);
    }
}
