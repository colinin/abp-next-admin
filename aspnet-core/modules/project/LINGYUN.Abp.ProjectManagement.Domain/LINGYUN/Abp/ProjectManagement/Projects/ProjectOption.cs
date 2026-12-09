using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目参数
/// </summary>
public class ProjectOption : Entity<int>
{
    /// <summary>
    /// 所属项目标识
    /// </summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>
    /// 参数键
    /// </summary>
    public virtual string Key { get; protected set; } = default!;

    /// <summary>
    /// 参数值
    /// </summary>
    public virtual string? Value { get; protected set; }

    protected ProjectOption()
    {
    }

    public ProjectOption(
        Guid projectId,
        string key,
        string? value = null)
    {
        ProjectId = projectId;
        Key = Check.NotNullOrWhiteSpace(key, nameof(key), ProjectOptionConsts.MaxKeyLength);
        Value = Check.Length(value, nameof(value), ProjectOptionConsts.MaxValueLength);
    }

    public virtual void Update(string? value)
    {
        Value = Check.Length(value, nameof(value), ProjectOptionConsts.MaxValueLength);
    }
}
