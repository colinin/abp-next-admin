using Microsoft.Extensions.Logging;
using System;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目构建日志项
/// </summary>
public class ProjectBuildLogEntry
{
    public string Message { get; }

    public LogLevel Level { get; }

    public DateTime CreationTime { get; }

    public ProjectBuildLogEntry(
        string message,
        LogLevel level = LogLevel.Information,
        DateTime? creationTime = null)
    {
        Message = message;
        Level = level;
        CreationTime = creationTime ?? DateTime.Now;
    }
}
