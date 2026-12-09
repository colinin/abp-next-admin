using System.IO;

namespace LINGYUN.Abp.ProjectManagement;

/// <summary>
/// 项目管理模块配置
/// </summary>
public class AbpProjectManagementOptions
{
    /// <summary>
    /// 代码生成器的工作目录, 生成的项目会保存在此目录下(以项目Id为子目录)
    /// </summary>
    public string WorkingDirectory { get; set; } = Path.Combine(Directory.GetCurrentDirectory(), "Projects");

    /// <summary>
    /// 自定义模板文件存储目录
    /// </summary>
    public string TemplatesDirectory { get; set; } = Path.Combine(Directory.GetCurrentDirectory(), "Templates");

    /// <summary>
    /// dotnet 命令行可执行文件
    /// </summary>
    public string DotnetCommand { get; set; } = "dotnet";

    /// <summary>
    /// 前端代码生成 CLI 的默认工作目录
    /// </summary>
    public string CliWorkingDirectory { get; set; } = Path.Combine(Path.GetTempPath(), "projects");

    /// <summary>
    /// 前端代码生成使用的 cli 命令行可执行文件
    /// </summary>
    public string CliCommand { get; set; } = "labp";

    /// <summary>
    /// 允许上传的模板包扩展名
    /// </summary>
    public string[] AllowedTemplatePackageExtensions { get; set; } = { ".nupkg" };

    /// <summary>
    /// 构建超时时间(秒)
    /// </summary>
    public int BuildTimeoutSeconds { get; set; } = 600;

    /// <summary>
    /// 构建前是否删除已存在的输出目录
    /// </summary>
    public bool DeleteExistingOutput { get; set; } = true;

    /// <summary>
    /// 是否写入默认的项目模板数据
    /// </summary>
    public bool SeedDefaultTemplates { get; set; } = true;

    /// <summary>
    /// 不参与文本替换以及路径重命名的目录
    /// </summary>
    public string[] ExcludedDirectories { get; set; } =
    {
        ".git", ".github", ".vs", ".vscode", ".idea",
        "bin", "obj", "node_modules", "LocalNuget",
    };

    /// <summary>
    /// 不参与文本替换的文件扩展名
    /// </summary>
    public string[] IgnoredFileExtensions { get; set; } =
    {
        ".dll", ".exe", ".pdb", ".so", ".dylib",
        ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".ico", ".svg",
        ".woff", ".woff2", ".ttf", ".eot",
        ".zip", ".gz", ".7z", ".rar", ".nupkg",
        ".pdf", ".doc", ".docx", ".xls", ".xlsx",
        ".snk", ".pfx", ".cer",
    };
}
