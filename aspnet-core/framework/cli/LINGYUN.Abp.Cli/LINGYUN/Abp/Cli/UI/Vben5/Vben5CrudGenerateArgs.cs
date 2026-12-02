using System;

namespace LINGYUN.Abp.Cli.UI.Vben5
{
    /// <summary>
    /// vben5 CRUD 模块生成参数
    /// </summary>
    public class Vben5CrudGenerateArgs
    {
        /// <summary>
        /// 模块名称, 例如 demo
        /// </summary>
        public string Module { get; }

        /// <summary>
        /// 实体名称(单数), 例如 Book
        /// </summary>
        public string Entity { get; }

        public string ModuleTitle { get; }

        public string ModuleTitleEn { get; }

        public string EntityTitle { get; }

        public string EntityTitleEn { get; }

        /// <summary>
        /// vben5 根目录
        /// </summary>
        public string OutputFolder { get; }

        /// <summary>
        /// 是否覆盖已存在的文件
        /// </summary>
        public bool Force { get; }

        public Vben5CrudGenerateArgs(
            string module,
            string outputFolder,
            string entity = null,
            string moduleTitle = null,
            string moduleTitleEn = null,
            string entityTitle = null,
            string entityTitleEn = null,
            bool force = false)
        {
            Module = module ?? throw new ArgumentNullException(nameof(module));
            OutputFolder = outputFolder ?? throw new ArgumentNullException(nameof(outputFolder));
            Entity = entity;
            ModuleTitle = moduleTitle;
            ModuleTitleEn = moduleTitleEn;
            EntityTitle = entityTitle;
            EntityTitleEn = entityTitleEn;
            Force = force;
        }
    }
}
