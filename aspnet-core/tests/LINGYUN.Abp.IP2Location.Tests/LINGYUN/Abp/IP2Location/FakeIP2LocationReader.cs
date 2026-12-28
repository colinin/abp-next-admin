using System;
using System.Collections.Generic;
using System.Net;

namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// 模拟 IP2Location BIN 数据库读取器
/// </summary>
public class FakeIP2LocationReader : IIP2LocationReader
{
    public List<IPAddress> QueriedAddresses { get; } = new();

    public IP2LocationRecord NextRecord { get; set; } = new IP2LocationRecord
    {
        CountryCode = "US",
        Country = "United States of America",
        Region = "California",
        City = "Mountain View",
    };

    public Exception ExceptionToThrow { get; set; }

    public IP2LocationRecord Query(IPAddress ipAddress)
    {
        QueriedAddresses.Add(ipAddress);

        if (ExceptionToThrow != null)
        {
            throw ExceptionToThrow;
        }

        return NextRecord;
    }

    public void Dispose()
    {
    }
}
