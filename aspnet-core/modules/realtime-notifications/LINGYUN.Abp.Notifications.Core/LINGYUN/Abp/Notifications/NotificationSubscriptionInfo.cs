using System;

namespace LINGYUN.Abp.Notifications;

public class NotificationSubscriptionInfo
{
    public Guid? TenantId { get; set; }
    public Guid UserId { get; set; }
    public string UserName { get; set; } = default!;
    public string NotificationName { get; set; } = default!;
    /// <summary>
    /// 通知提供者
    /// </summary>
    /// <remarks>
    /// 为空表示订阅了所有通知提供者
    /// </remarks>
    public string? Provider { get; set; }
}
