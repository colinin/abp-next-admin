using System;
using Volo.Abp.Caching;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.IP2LocationIO;

/// <summary>
/// IP2Location.io 位置缓存项(与租户无关)
/// </summary>
[Serializable]
[IgnoreMultiTenancy]
[CacheName("IP2LocationIOIPLocations")]
public class IP2LocationIOIPLocationCacheItem
{
    public string? CountryCode { get; set; }

    /// <summary>
    /// 国家英文名称, 保留地址为空
    /// </summary>
    public string? Country { get; set; }

    public string? Region { get; set; }

    public string? City { get; set; }

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }
}
