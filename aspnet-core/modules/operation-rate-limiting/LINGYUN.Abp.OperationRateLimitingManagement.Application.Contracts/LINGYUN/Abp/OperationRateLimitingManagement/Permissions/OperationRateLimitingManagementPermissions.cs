namespace LINGYUN.Abp.OperationRateLimitingManagement.Permissions;

public static class OperationRateLimitingManagementPermissions
{
    public const string GroupName = "OperationRateLimitingManagement";

    public static class Policies
    {
        public const string Default = GroupName + ".Policies";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
    }
}
