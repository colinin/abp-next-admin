using Volo.Abp.Reflection;

namespace LINGYUN.Abp.ProjectManagement.Permissions;

public static class AbpProjectManagementPermissions
{
    public const string GroupName = "AbpProjectManagement";

    public static class Templates
    {
        public const string Default = GroupName + ".Templates";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
    }

    public static class Projects
    {
        public const string Default = GroupName + ".Projects";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Build = Default + ".Build";
        public const string Download = Default + ".Download";
        public const string GenerateView = Default + ".GenerateView";
    }

    public static string[] GetAll()
    {
        return ReflectionHelper.GetPublicConstantsRecursively(typeof(AbpProjectManagementPermissions));
    }
}
