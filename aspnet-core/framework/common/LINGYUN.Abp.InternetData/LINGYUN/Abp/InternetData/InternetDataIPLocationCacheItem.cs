using System;
using Volo.Abp.Caching;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.InternetData;

/// <summary>
/// IP 位置缓存项(与租户无关)
/// </summary>
[Serializable]
[IgnoreMultiTenancy]
[CacheName("InternetDataIPLocations")]
public class InternetDataIPLocationCacheItem
{
    /// <summary>
    /// 国家英文名称, 保留地址为空
    /// </summary>
    public string? Country { get; set; }

    public string? Region { get; set; }

    public string? City { get; set; }
}
