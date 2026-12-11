namespace LINGYUN.Abp.CalendarManagement;

public static class CalendarManagementErrorCodes
{
    public const string Namespace = "CalendarManagement";

    public static class Calendar
    {
        private const string Prefix = Namespace + ":001";

        public const string InvalidWorkTimeRange = Prefix + "400";

        public const string NameAlreadyExists = Prefix + "403";

        public const string SpecialDateAlreadyExists = Prefix + "409";
    }
}
