using LINGYUN.Abp.CalendarManagement.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace LINGYUN.Abp.CalendarManagement.Permissions;

public class CalendarManagementPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            CalendarManagementPermissions.GroupName,
            L("Permission:CalendarManagement"));

        var calendars = group.AddPermission(
            CalendarManagementPermissions.Calendars.Default,
            L("Permission:Calendars"));

        calendars.AddChild(
            CalendarManagementPermissions.Calendars.Create,
            L("Permission:Create"));
        calendars.AddChild(
            CalendarManagementPermissions.Calendars.Update,
            L("Permission:Update"));
        calendars.AddChild(
            CalendarManagementPermissions.Calendars.Delete,
            L("Permission:Delete"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<CalendarManagementResource>(name);
    }
}
