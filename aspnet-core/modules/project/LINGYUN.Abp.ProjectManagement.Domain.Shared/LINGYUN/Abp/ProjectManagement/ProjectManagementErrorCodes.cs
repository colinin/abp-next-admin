namespace LINGYUN.Abp.ProjectManagement;

/// <summary>
/// 项目管理模块错误码定义
/// </summary>
public static class AbpProjectManagementErrorCodes
{
    /// <summary>
    /// 错误码命名空间
    /// </summary>
    public const string Namespace = "ProjectManagement";

    public static class Template
    {
        /// <summary>
        /// 模板名称已存在
        /// </summary>
        public const string NameAlreadyExists = "ProjectManagement:001100";

        /// <summary>
        /// 模板不存在
        /// </summary>
        public const string NotFound = "ProjectManagement:001404";

        /// <summary>
        /// 无效的模板包文件
        /// </summary>
        public const string InvalidPackageFile = "ProjectManagement:001101";
    }

    public static class Project
    {
        /// <summary>
        /// 项目名称已存在
        /// </summary>
        public const string NameAlreadyExists = "ProjectManagement:002100";

        /// <summary>
        /// 项目不存在
        /// </summary>
        public const string NotFound = "ProjectManagement:002404";

        /// <summary>
        /// 构建项目失败
        /// </summary>
        public const string BuildFailed = "ProjectManagement:002500";

        /// <summary>
        /// 项目尚未构建
        /// </summary>
        public const string NotBuilt = "ProjectManagement:002501";

        /// <summary>
        /// 缺少必要的模板参数
        /// </summary>
        public const string MissingRequiredOptions = "ProjectManagement:002502";

        /// <summary>
        /// 项目引用的模板不存在
        /// </summary>
        public const string TemplateNotFound = "ProjectManagement:002503";

        /// <summary>
        /// 项目正在构建中
        /// </summary>
        public const string Building = "ProjectManagement:002504";

        /// <summary>
        /// 项目已经构建成功, 不允许重复构建
        /// </summary>
        public const string AlreadyBuilt = "ProjectManagement:002505";
    }
}
