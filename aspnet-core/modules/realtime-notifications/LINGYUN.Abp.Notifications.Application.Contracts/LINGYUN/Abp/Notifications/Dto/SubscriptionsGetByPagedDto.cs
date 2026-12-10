using System.ComponentModel;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.Notifications;

public class SubscriptionsGetByPagedDto : PagedAndSortedResultRequestDto
{
    /// <summary>
    /// 通知提供者
    /// </summary>
    [DynamicStringLength(typeof(SubscribeConsts), nameof(SubscribeConsts.MaxProviderLength))]
    [DisplayName("Notifications:Provider")]
    public string? Provider { get; set; }
}
