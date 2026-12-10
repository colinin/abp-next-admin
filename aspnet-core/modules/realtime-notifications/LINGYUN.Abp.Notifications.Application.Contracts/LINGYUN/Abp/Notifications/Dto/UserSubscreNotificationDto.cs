namespace LINGYUN.Abp.Notifications;

public class UserSubscreNotificationDto
{
    public string Name { get; set; } = default!;
    /// <summary>
    /// 通知提供者
    /// </summary>
    /// <remarks>
    /// 为空表示订阅所有通知提供者
    /// </remarks>
    public string? Provider { get; set; }
}
