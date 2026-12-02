using Microsoft.Extensions.Logging;
using System;
using Volo.Abp.Domain.Entities;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目构建日志
/// </summary>
public class ProductBuildLog : Entity<int>
{
    /// <summary>
    /// 项目标识
    /// </summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>
    /// 日志内容
    /// </summary>
    public virtual string Message { get; protected set; } = default!;

    /// <summary>
    /// 日志级别
    /// </summary>
    public virtual LogLevel Level { get; protected set; }

    /// <summary>
    /// 创建时间
    /// </summary>
    public virtual DateTime CreationTime { get; protected set; }

    protected ProductBuildLog()
    {
    }

    public ProductBuildLog(
        Guid projectId,
        string message,
        LogLevel level = LogLevel.Information,
        DateTime? creationTime = null)
    {
        ProjectId = projectId;
        Message = message;
        Level = level;
        CreationTime = creationTime ?? DateTime.Now;
    }
}
