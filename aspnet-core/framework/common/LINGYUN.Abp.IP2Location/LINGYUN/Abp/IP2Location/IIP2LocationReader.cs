using System;
using System.Net;

namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// IP2Location BIN 数据库读取器
/// </summary>
public interface IIP2LocationReader : IDisposable
{
    /// <summary>
    /// 查询 IP 地址对应的地理位置记录; 读取器未初始化或查询无效时返回 <c>null</c>
    /// </summary>
    IP2LocationRecord? Query(IPAddress ipAddress);
}
