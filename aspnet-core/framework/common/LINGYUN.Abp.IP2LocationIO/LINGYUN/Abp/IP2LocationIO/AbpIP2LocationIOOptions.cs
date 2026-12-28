using System;

namespace LINGYUN.Abp.IP2LocationIO;

/// <summary>
/// IP2Location.io 在线接口选项
/// </summary>
public class AbpIP2LocationIOOptions
{
    /// <summary>
    /// 按 IP2Location.io 服务条款, 查询结果最长缓存 30 天
    /// </summary>
    public static readonly TimeSpan MaxCacheDuration = TimeSpan.FromDays(30);

    private TimeSpan _cacheDuration = TimeSpan.FromDays(1);

    /// <summary>
    /// API Key(可选), 通过 Bearer 请求头发送
    /// </summary>
    /// <remarks>
    /// 未配置时支持免密查询(每日 1,000 次); 注册免费 Key 可获得每月 50,000 次查询.
    /// 请勿将 API Key 嵌入客户端应用中.
    /// </remarks>
    public string? ApiKey { get; set; }

    /// <summary>
    /// 单次查询的超时时间, 默认 3 秒
    /// </summary>
    public TimeSpan Timeout { get; set; } = TimeSpan.FromSeconds(3);

    /// <summary>
    /// 查询结果的缓存时间, 默认 1 天, 最长不超过 30 天
    /// </summary>
    public TimeSpan CacheDuration
    {
        get => _cacheDuration;
        set => _cacheDuration = value > MaxCacheDuration ? MaxCacheDuration : value;
    }

    /// <summary>
    /// 获取生效的缓存时长(保证在有效范围内且不超过 30 天)
    /// </summary>
    public TimeSpan GetEffectiveCacheDuration()
    {
        if (_cacheDuration <= TimeSpan.Zero)
        {
            return TimeSpan.FromDays(1);
        }

        return _cacheDuration > MaxCacheDuration ? MaxCacheDuration : _cacheDuration;
    }
}
