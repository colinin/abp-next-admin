namespace LINGYUN.Abp.ProjectManagement.Templates;

/// <summary>
/// 模板参数常量定义
/// </summary>
public static class TemplateOptionConsts
{
    /// <summary>
    /// 参数键最大长度
    /// </summary>
    public static int MaxKeyLength { get; } = 64;

    /// <summary>
    /// 命令行参数最大长度
    /// </summary>
    public static int MaxFullKeyLength { get; } = 128;

    /// <summary>
    /// 默认值最大长度
    /// </summary>
    public static int MaxDefaultValueLength { get; } = 512;

    /// <summary>
    /// 可选值最大长度
    /// </summary>
    public static int MaxChoicesLength { get; } = 1024;

    /// <summary>
    /// 参数描述最大长度
    /// </summary>
    public static int MaxDescriptionLength { get; } = 512;
}
