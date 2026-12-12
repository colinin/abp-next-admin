using Volo.Abp.Data;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

public static class OperationRateLimitingManagementDbProperties
{
    public static string DbTablePrefix { get; set; } = AbpCommonDbProperties.DbTablePrefix + "OperationRateLimiting";

    public static string? DbSchema { get; set; } = AbpCommonDbProperties.DbSchema;

    public const string ConnectionStringName = "OperationRateLimitingManagement";
}
