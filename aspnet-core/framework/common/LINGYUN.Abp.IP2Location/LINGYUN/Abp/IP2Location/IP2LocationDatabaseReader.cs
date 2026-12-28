using System;
using System.Net;

namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// 基于官方 IP2Location .NET 组件的 BIN 数据库读取器
/// </summary>
public class IP2LocationDatabaseReader : IIP2LocationReader
{
    private readonly global::IP2Location.Component _component;
    private bool _disposed;

    public IP2LocationDatabaseReader(string databaseFile, bool useMemoryMappedFile = true)
    {
        _component = new global::IP2Location.Component();
        _component.Open(databaseFile, useMemoryMappedFile);
    }

    public virtual IP2LocationRecord? Query(IPAddress ipAddress)
    {
        var result = _component.IPQuery(ipAddress.ToString());
        if (result == null || !string.Equals(result.Status, "OK", StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        return new IP2LocationRecord
        {
            CountryCode = Normalize(result.CountryShort),
            Country = Normalize(result.CountryLong),
            Region = Normalize(result.Region),
            City = Normalize(result.City),
            Latitude = result.Latitude != 0 ? result.Latitude : (double?)null,
            Longitude = result.Longitude != 0 ? result.Longitude : (double?)null,
        };
    }

    public void Dispose()
    {
        if (_disposed)
        {
            return;
        }

        _component.Close();
        _disposed = true;
    }

    public static string? Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var trimmed = value!.Trim();
        if (string.Equals(trimmed, "-", StringComparison.Ordinal) ||
            string.Equals(trimmed, "?", StringComparison.Ordinal) ||
            trimmed.StartsWith("INVALID", StringComparison.OrdinalIgnoreCase) ||
            trimmed.IndexOf("not applicable", StringComparison.OrdinalIgnoreCase) >= 0 ||
            trimmed.IndexOf("unavailable", StringComparison.OrdinalIgnoreCase) >= 0)
        {
            return null;
        }

        return trimmed;
    }
}
