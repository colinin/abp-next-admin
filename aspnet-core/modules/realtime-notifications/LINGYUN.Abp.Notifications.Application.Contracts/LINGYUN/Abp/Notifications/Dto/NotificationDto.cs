using System.Collections.Generic;

namespace LINGYUN.Abp.Notifications;

public class NotificationDto
{
    /// <summary>
    /// 通知名称
    /// </summary>
    public string Name { get; set; } = default!;
    /// <summary>
    /// 显示名称
    /// </summary>
    public string? DisplayName { get; set; }
    /// <summary>
    /// 说明
    /// </summary>
    public string? Description { get; set; }
    /// <summary>
    /// 存活类型
    /// </summary>
    public NotificationLifetime Lifetime { get; set; }
    /// <summary>
    /// 通知类型
    /// </summary>
    public NotificationType Type { get; set; }
    /// <summary>
    /// 通知内容类型
    /// </summary>
    public NotificationContentType ContentType { get; set; }
    /// <summary>
    /// 通知提供者
    /// </summary>
    /// <remarks>
    /// 为空表示所有通知提供者都可以发布通知
    /// </remarks>
    public List<string> Providers { get; set; } = new List<string>();
}
