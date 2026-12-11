using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.Notifications;

public class SubscriptionsGetByNameDto
{
    [Required]
    [StringLength(NotificationConsts.MaxNameLength)]
    [DisplayName("Notifications:Name")]
    public string Name { get; set; } = default!;

    /// <summary>
    /// 通知提供者
    /// </summary>
    /// <remarks>
    /// 为空表示订阅所有通知提供者
    /// </remarks>
    [DynamicStringLength(typeof(SubscribeConsts), nameof(SubscribeConsts.MaxProviderLength))]
    [DisplayName("Notifications:Provider")]
    public string? Provider { get; set; }
}
