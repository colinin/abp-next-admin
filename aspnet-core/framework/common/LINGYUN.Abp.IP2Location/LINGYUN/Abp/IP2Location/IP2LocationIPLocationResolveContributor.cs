using LINGYUN.Abp.IP.Location;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using System;
using System.Net;
using System.Net.Sockets;
using System.Threading.Tasks;

namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// IP2Location 离线库位置解析贡献者
/// </summary>
public class IP2LocationIPLocationResolveContributor : IPLocationResolveContributorBase
{
    public const string ContributorName = "IP2Location";
    public override string Name => ContributorName;

    public override Task ResolveAsync(IIPLocationResolveContext context)
    {
        var ipAddress = context.IpAddress.IsIPv4MappedToIPv6
            ? context.IpAddress.MapToIPv4()
            : context.IpAddress;

        // 内网与链路本地地址不查询离线库, 直接返回空位置
        if (IsPrivate(ipAddress))
        {
            context.Location = new IPLocation();
            return Task.CompletedTask;
        }

        var reader = context.ServiceProvider.GetRequiredService<IIP2LocationReader>();

        IP2LocationRecord? record;
        try
        {
            record = reader.Query(ipAddress);
        }
        catch (Exception exception)
        {
            // 离线库读取异常不阻断业务, 记录日志后交由下一个贡献者处理
            context.ServiceProvider
                .GetService<ILogger<IP2LocationIPLocationResolveContributor>>()
                ?.LogWarning(exception, "Failed to query the IP2Location database for {IpAddress}.", ipAddress);

            return Task.CompletedTask;
        }

        if (record == null)
        {
            // 离线库未加载或无法查询, 交由下一个贡献者处理
            return Task.CompletedTask;
        }

        var country = IP2LocationDatabaseReader.Normalize(record.Country);
        var region = IP2LocationDatabaseReader.Normalize(record.Region);
        var city = IP2LocationDatabaseReader.Normalize(record.City);

        context.Location = string.IsNullOrWhiteSpace(country)
            ? new IPLocation()
            : CreateIPLocation(context, country, region, city);

        return Task.CompletedTask;
    }

    protected virtual bool IsPrivate(IPAddress ipAddress)
    {
        var bytes = ipAddress.GetAddressBytes();

        if (ipAddress.AddressFamily == AddressFamily.InterNetworkV6)
        {
            // fc00::/7
            return ipAddress.IsIPv6LinkLocal || (bytes[0] & 0xFE) == 0xFC;
        }

        return bytes[0] == 10 ||
            (bytes[0] == 172 && bytes[1] >= 16 && bytes[1] <= 31) ||
            (bytes[0] == 192 && bytes[1] == 168) ||
            (bytes[0] == 169 && bytes[1] == 254) ||
            // 100.64.0.0/10
            (bytes[0] == 100 && bytes[1] >= 64 && bytes[1] <= 127);
    }
}
