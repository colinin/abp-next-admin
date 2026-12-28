using System;

namespace LINGYUN.Abp.InternetData;

/// <summary>
/// InternetData 选项
/// </summary>
public class AbpInternetDataOptions
{
    /// <summary>
    /// API Key(可选)
    /// </summary>
    /// <remarks>
    /// 未设置时仅返回国家; 省份与城市需要付费套餐的 API Key
    /// </remarks>
    public string? ApiKey { get; set; }

    /// <summary>
    /// 单次查询的超时时间, 默认 3 秒
    /// </summary>
    /// <remarks>
    /// 超时或接口异常时记录警告日志, 并交由下一个位置解析贡献者处理, 不影响业务流程
    /// </remarks>
    public TimeSpan Timeout { get; set; } = TimeSpan.FromSeconds(3);

    /// <summary>
    /// 查询结果的缓存时间, 默认 1 天
    /// </summary>
    /// <remarks>
    /// 审计日志会为每个请求解析一次位置, 同一地址在缓存时间内仅查询一次接口
    /// </remarks>
    public TimeSpan CacheDuration { get; set; } = TimeSpan.FromDays(1);
}
