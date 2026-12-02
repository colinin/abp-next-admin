namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目构建状态
/// </summary>
public enum BuildStatus
{
    /// <summary>
    /// 已创建
    /// </summary>
    Created = 0,

    /// <summary>
    /// 构建成功
    /// </summary>
    Successed = 1,

    /// <summary>
    /// 构建中
    /// </summary>
    Building = 5,

    /// <summary>
    /// 构建失败
    /// </summary>
    Failed = 10,
}
