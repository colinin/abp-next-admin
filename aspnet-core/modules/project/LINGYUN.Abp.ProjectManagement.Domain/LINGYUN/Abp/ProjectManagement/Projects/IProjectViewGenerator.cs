using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 前端代码生成参数
/// </summary>
public class ProjectViewGenerateArgs
{
    /// <summary>
    /// 远程接口地址
    /// </summary>
    public string Url { get; }

    /// <summary>
    /// 模块名称
    /// </summary>
    public string Module { get; }

    /// <summary>
    /// 实体名称
    /// </summary>
    public string Entity { get; }

    /// <summary>
    /// vben5 根目录
    /// </summary>
    public string OutputPath { get; }

    /// <summary>
    /// 是否覆盖已存在的文件
    /// </summary>
    public bool Force { get; }

    public ProjectViewGenerateArgs(
        string url,
        string module,
        string entity,
        string outputPath,
        bool force = false)
    {
        Url = url ?? throw new ArgumentNullException(nameof(url));
        Module = module ?? throw new ArgumentNullException(nameof(module));
        Entity = entity ?? throw new ArgumentNullException(nameof(entity));
        OutputPath = outputPath ?? throw new ArgumentNullException(nameof(outputPath));
        Force = force;
    }
}

/// <summary>
/// 调用 cli 生成前端代码
/// </summary>
public interface IProjectViewGenerator
{
    Task<List<string>> GenerateAsync(
        Project project,
        ProjectViewGenerateArgs args,
        CancellationToken cancellationToken = default);
}
