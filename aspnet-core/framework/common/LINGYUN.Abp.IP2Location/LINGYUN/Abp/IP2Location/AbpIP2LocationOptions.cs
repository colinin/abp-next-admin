using System;
using System.IO;

namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// IP2Location 离线库选项
/// </summary>
public class AbpIP2LocationOptions
{
    /// <summary>
    /// IP2Location BIN 数据库文件的物理路径 (支持 LITE 与商业版 DB1/DB3/DB5/DB11 等)
    /// </summary>
    /// <remarks>
    /// 本模块不内置 BIN 离线库文件, 请自行从 IP2Location 下载并通过配置节
    /// <c>IP2Location:DatabaseFile</c> 指定解压后的 BIN 文件路径;
    /// 文件未配置或不存在时使用 <see cref="EmptyIP2LocationReader"/> 并记录警告日志.
    /// </remarks>
    public string DatabaseFile { get; set; } = string.Empty;

    /// <summary>
    /// 是否使用内存映射文件加载 BIN 数据库, 默认为 <c>true</c>
    /// </summary>
    public bool UseMemoryMappedFile { get; set; } = true;

    /// <summary>
    /// 数据库文件是否存在
    /// </summary>
    public virtual bool DatabaseFileExists()
    {
        return !DatabaseFile.IsNullOrWhiteSpace() && File.Exists(DatabaseFile);
    }
}
