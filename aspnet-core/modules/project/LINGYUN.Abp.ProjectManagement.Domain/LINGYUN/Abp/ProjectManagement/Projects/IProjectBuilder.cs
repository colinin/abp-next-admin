using System.Threading;
using System.Threading.Tasks;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目构建器, 负责调用 dotnet new 并处理生成后的文件
/// </summary>
public interface IProjectBuilder
{
    Task<ProjectBuildResult> BuildAsync(
        ProjectBuildContext context,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 获取项目输出目录
    /// </summary>
    string GetOutputDirectory(Project project);
}
