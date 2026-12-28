namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// IP2Location BIN 离线库查询记录
/// </summary>
public class IP2LocationRecord
{
    public string? CountryCode { get; set; }

    public string? Country { get; set; }

    public string? Region { get; set; }

    public string? City { get; set; }

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }
}
