using System.Collections.Generic;
using System.Linq;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目构建结果
/// </summary>
public class ProjectBuildResult
{
    public bool Success { get; }

    /// <summary>
    /// 构建失败的错误信息
    /// </summary>
    public string? ErrorMessage { get; }

    public IReadOnlyList<ProjectBuildLogEntry> Logs { get; }

    public ProjectBuildResult(
        bool success,
        string? errorMessage,
        IReadOnlyList<ProjectBuildLogEntry>? logs = null)
    {
        Success = success;
        ErrorMessage = errorMessage;
        Logs = logs ?? Enumerable.Empty<ProjectBuildLogEntry>().ToArray();
    }

    public static ProjectBuildResult Successed(IReadOnlyList<ProjectBuildLogEntry>? logs = null)
    {
        return new ProjectBuildResult(true, null, logs);
    }

    public static ProjectBuildResult Failed(string errorMessage, IReadOnlyList<ProjectBuildLogEntry>? logs = null)
    {
        return new ProjectBuildResult(false, errorMessage, logs);
    }
}
