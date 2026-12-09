namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目常量定义
/// </summary>
public static class ProjectConsts
{
    /// <summary>
    /// 项目名称最大长度
    /// </summary>
    public static int MaxNameLength { get; } = 128;

    /// <summary>
    /// 项目版本最大长度
    /// </summary>
    public static int MaxVersionLength { get; } = 32;

    /// <summary>
    /// 包图标地址最大长度
    /// </summary>
    public static int MaxPackageIconUrlLength { get; } = 256;

    /// <summary>
    /// 包项目地址最大长度
    /// </summary>
    public static int MaxPackageProjectUrlLength { get; } = 256;

    /// <summary>
    /// 包许可证最大长度
    /// </summary>
    public static int MaxPackageLicenseExpressionLength { get; } = 64;

    /// <summary>
    /// 仓库地址最大长度
    /// </summary>
    public static int MaxRepositoryUrlLength { get; } = 256;
}
