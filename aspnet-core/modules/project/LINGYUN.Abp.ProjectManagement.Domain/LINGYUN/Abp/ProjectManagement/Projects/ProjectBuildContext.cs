using LINGYUN.Abp.ProjectManagement.Templates;
using System.Collections.Generic;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目构建上下文
/// </summary>
public class ProjectBuildContext
{
    public Project Project { get; }

    public Template Template { get; }

    /// <summary>
    /// 输出目录
    /// </summary>
    public string OutputDirectory { get; }

    /// <summary>
    /// 项目参数(包含模板默认值)
    /// </summary>
    public IReadOnlyDictionary<string, string?> Options { get; }

    public ProjectBuildContext(
        Project project,
        Template template,
        string outputDirectory,
        IReadOnlyDictionary<string, string?> options)
    {
        Project = project;
        Template = template;
        OutputDirectory = outputDirectory;
        Options = options;
    }
}
