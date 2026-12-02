namespace LINGYUN.Abp.Cli.Commands
{
    public static class CreateOptions
    {
        public static string[] ExclusionFolder = new string[3] { ".github", ".vs", ".svn" };

        public static class Package
        {
            public const string Short = "pk";
            public const string Long = "package";
        }

        public static class Company
        {
            public const string Short = "cp";
            public const string Long = "company";
        }

        public static class NoRandomPort
        {
            public const string Short = "nrp";
            public const string Long = "no-random-port";
        }

        /// <summary>
        /// vben5 前端 CRUD 模块模板相关参数
        /// </summary>
        public static class Vben5
        {
            public const string TemplateName = "vben5";

            public static class Module
            {
                public const string Short = "m";
                public const string Long = "module";
            }

            public static class Entity
            {
                public const string Short = "e";
                public const string Long = "entity";
            }

            public static class ModuleTitle
            {
                public const string Long = "module-title";
            }

            public static class ModuleTitleEn
            {
                public const string Long = "module-title-en";
            }

            public static class EntityTitle
            {
                public const string Long = "entity-title";
            }

            public static class EntityTitleEn
            {
                public const string Long = "entity-title-en";
            }

            public static class Force
            {
                public const string Short = "f";
                public const string Long = "force";
            }
        }
    }
}
