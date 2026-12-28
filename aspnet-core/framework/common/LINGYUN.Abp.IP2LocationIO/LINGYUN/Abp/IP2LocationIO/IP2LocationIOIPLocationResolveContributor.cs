using LINGYUN.Abp.IP.Location;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Net.Sockets;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Caching;

namespace LINGYUN.Abp.IP2LocationIO;

/// <summary>
/// IP2Location.io 在线接口位置解析贡献者
/// </summary>
public class IP2LocationIOIPLocationResolveContributor : IPLocationResolveContributorBase
{
    public const string ContributorName = "IP2LocationIO";
    public override string Name => ContributorName;

    public async override Task ResolveAsync(IIPLocationResolveContext context)
    {
        var ipAddress = context.IpAddress.IsIPv4MappedToIPv6
            ? context.IpAddress.MapToIPv4()
            : context.IpAddress;

        // 内网地址不发送到外部接口
        if (IsPrivate(ipAddress))
        {
            context.Location = new IPLocation();
            return;
        }

        IP2LocationIOIPLocationCacheItem? item;
        try
        {
            item = await GetAsync(context.ServiceProvider, ipAddress);
        }
        catch (Exception exception)
        {
            // 接口异常(超时、额度用尽、返回错误对象等)不阻断业务, 记录日志后交由下一个贡献者处理
            context.ServiceProvider
                .GetService<ILogger<IP2LocationIOIPLocationResolveContributor>>()
                ?.LogWarning(exception, "Failed to query IP2Location.io for {IpAddress}.", ipAddress);

            return;
        }

        context.Location = string.IsNullOrWhiteSpace(item?.Country)
            ? new IPLocation()
            : CreateIPLocation(context, item!.Country, item.Region, item.City);
    }

    protected async virtual Task<IP2LocationIOIPLocationCacheItem?> GetAsync(IServiceProvider serviceProvider, IPAddress ipAddress)
    {
        var options = serviceProvider.GetRequiredService<IOptions<AbpIP2LocationIOOptions>>().Value;
        var cache = serviceProvider.GetRequiredService<IDistributedCache<IP2LocationIOIPLocationCacheItem>>();

        return await cache.GetOrAddAsync(
            ipAddress.ToString(),
            () => QueryAsync(serviceProvider, options, ipAddress),
            () => new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = options.GetEffectiveCacheDuration()
            });
    }

    protected async virtual Task<IP2LocationIOIPLocationCacheItem> QueryAsync(
        IServiceProvider serviceProvider,
        AbpIP2LocationIOOptions options,
        IPAddress ipAddress)
    {
        var client = serviceProvider
            .GetRequiredService<IHttpClientFactory>()
            .CreateClient(IP2LocationIOHttpConsts.HttpClientName);

        using var cancellationTokenSource = new CancellationTokenSource(options.Timeout);
        using var request = new HttpRequestMessage(HttpMethod.Get, $"?ip={Uri.EscapeDataString(ipAddress.ToString())}");
        if (!string.IsNullOrWhiteSpace(options.ApiKey))
        {
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", options.ApiKey);
        }

        using var response = await client.SendAsync(request, cancellationTokenSource.Token);
        response.EnsureSuccessStatusCode();

        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var root = document.RootElement;

        if (root.TryGetProperty("error", out var errorElement) &&
            errorElement.ValueKind != JsonValueKind.Null &&
            errorElement.ValueKind != JsonValueKind.Undefined)
        {
            var errorMessage = errorElement.ValueKind == JsonValueKind.Object
                ? GetString(errorElement, "error_message") ?? errorElement.GetRawText()
                : errorElement.GetRawText();

            throw new InvalidOperationException($"IP2Location.io API returned an error: {errorMessage}");
        }

        return new IP2LocationIOIPLocationCacheItem
        {
            CountryCode = GetString(root, "country_code"),
            Country = GetString(root, "country_name"),
            Region = GetString(root, "region_name"),
            City = GetString(root, "city_name"),
            Latitude = GetDouble(root, "latitude"),
            Longitude = GetDouble(root, "longitude"),
        };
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

    private static string? GetString(JsonElement element, string name)
    {
        if (!element.TryGetProperty(name, out var value) || value.ValueKind != JsonValueKind.String)
        {
            return null;
        }

        var text = value.GetString();
        if (string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        var trimmed = text!.Trim();
        return string.Equals(trimmed, "-", StringComparison.Ordinal) ? null : trimmed;
    }

    private static double? GetDouble(JsonElement element, string name)
    {
        return element.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.Number && value.TryGetDouble(out var number)
            ? number
            : (double?)null;
    }
}
