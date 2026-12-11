using Volo.Abp.Data;

namespace LINGYUN.Abp.CalendarManagement;

public static class CalendarManagementDbProperties
{
    public static string DbTablePrefix { get; set; } = AbpCommonDbProperties.DbTablePrefix;

    public static string? DbSchema { get; set; } = AbpCommonDbProperties.DbSchema;

    public const string ConnectionStringName = "CalendarManagement";
}
