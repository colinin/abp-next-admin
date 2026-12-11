namespace LINGYUN.Abp.CalendarManagement;

public static class CalendarManagementPermissions
{
    public const string GroupName = "CalendarManagement";

    public static class Calendars
    {
        public const string Default = GroupName + ".Calendars";

        public const string Create = Default + ".Create";

        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
    }
}
