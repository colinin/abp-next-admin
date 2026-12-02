namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 生成的项目文件项
/// </summary>
public class ProjectItemInfo
{
    /// <summary>
    /// 相对于项目输出目录的路径
    /// </summary>
    public string Path { get; }

    /// <summary>
    /// 文件或目录名称
    /// </summary>
    public string Name { get; }

    /// <summary>
    /// 是否为目录
    /// </summary>
    public bool IsFolder { get; }

    public ProjectItemInfo(string path, string name, bool isFolder)
    {
        Path = path;
        Name = name;
        IsFolder = isFolder;
    }
}
