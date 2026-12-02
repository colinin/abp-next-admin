namespace LINGYUN.Abp.ProjectManagement.Templates;

/// <summary>
/// 模板常量定义
/// </summary>
public static class TemplateConsts
{
    /// <summary>
    /// 模板名称最大长度, 同时也是 dotnet new 的模板短名称
    /// </summary>
    public const int MaxNameLength = 64;

    /// <summary>
    /// 模板显示名称最大长度
    /// </summary>
    public const int MaxDisplayNameLength = 128;

    /// <summary>
    /// 模板描述最大长度
    /// </summary>
    public const int MaxDescriptionLength = 512;

    /// <summary>
    /// 模板图标最大长度
    /// </summary>
    public const int MaxIconLength = 256;

    /// <summary>
    /// 模板版本最大长度
    /// </summary>
    public const int MaxVersionLength = 32;

    /// <summary>
    /// 自定义模板包路径最大长度
    /// </summary>
    public const int MaxPackagePathLength = 1024;
}
