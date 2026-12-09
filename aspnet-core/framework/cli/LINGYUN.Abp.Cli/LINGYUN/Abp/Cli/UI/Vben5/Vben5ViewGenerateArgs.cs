using System;
using System.Collections.Generic;

namespace LINGYUN.Abp.Cli.UI.Vben5
{
    /// <summary>
    /// 由远程接口定义生成的实体模型
    /// </summary>
    public class Vben5ViewEntityModel
    {
        /// <summary>
        /// 生成的 TypeScript 类型定义
        /// </summary>
        public string TypeDefinitions { get; set; } = string.Empty;

        /// <summary>
        /// 生成的表格列定义
        /// </summary>
        public string TableColumns { get; set; } = string.Empty;

        /// <summary>
        /// 生成的表单配置
        /// </summary>
        public string FormSchema { get; set; } = string.Empty;

        /// <summary>
        /// 生成的查询表单配置
        /// </summary>
        public string QuerySchema { get; set; } = string.Empty;

        /// <summary>
        /// 字段本地化标签
        /// </summary>
        public Dictionary<string, string> FieldLabels { get; } = new(StringComparer.OrdinalIgnoreCase);
    }

    /// <summary>
    /// vben5 视图模块生成参数
    /// </summary>
    public class Vben5ViewGenerateArgs
    {
        /// <summary>
        /// 模块名称, 例如 demo
        /// </summary>
        public string Module { get; }

        /// <summary>
        /// 实体名称(单数), 例如 Book
        /// </summary>
        public string Entity { get; }

        /// <summary>
        /// 生成文件输出目录
        /// </summary>
        public string OutputFolder { get; }

        /// <summary>
        /// 是否覆盖已存在的文件
        /// </summary>
        public bool Force { get; }

        /// <summary>
        /// 远程接口解析出的实体模型
        /// </summary>
        public Vben5ViewEntityModel EntityModel { get; }

        public Vben5ViewGenerateArgs(
            string module,
            string outputFolder,
            string entity = null,
            bool force = false,
            Vben5ViewEntityModel entityModel = null)
        {
            Module = module ?? throw new ArgumentNullException(nameof(module));
            OutputFolder = outputFolder ?? throw new ArgumentNullException(nameof(outputFolder));
            Entity = entity;
            Force = force;
            EntityModel = entityModel ?? new Vben5ViewEntityModel();
        }
    }
}
