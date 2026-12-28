using System.Net;

namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// 空的 IP2Location 读取器, 在离线库未配置或文件不存在时使用
/// </summary>
public class EmptyIP2LocationReader : IIP2LocationReader
{
    public virtual IP2LocationRecord? Query(IPAddress ipAddress)
    {
        return null;
    }

    public virtual void Dispose()
    {
    }
}
