using System.Collections.Generic;
using System.Runtime.CompilerServices;
using System.Threading;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目构建器, 负责调用 dotnet new 并处理生成后的文件
/// </summary>
public interface IProjectBuilder
{
    /// <summary>
    /// 构建项目, 实时返回命令执行输出
    /// </summary>
    IAsyncEnumerable<string> BuildAsync(
        ProjectBuildContext context,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 获取项目输出目录
    /// </summary>
    string GetOutputDirectory(Project project);
}
