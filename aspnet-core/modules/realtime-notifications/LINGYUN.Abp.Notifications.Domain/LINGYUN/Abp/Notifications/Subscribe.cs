using System;
using Volo.Abp;
using Volo.Abp.Auditing;
using Volo.Abp.Domain.Entities;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.Notifications;

public abstract class Subscribe : Entity<long>, IMultiTenant, IHasCreationTime
{
    public virtual Guid? TenantId { get; protected set; }
    public virtual DateTime CreationTime { get; set; }
    public virtual string NotificationName { get; protected set; } = default!;
    /// <summary>
    /// 通知提供者
    /// </summary>
    /// <remarks>
    /// 为空表示订阅了所有通知提供者
    /// </remarks>
    public virtual string? Provider { get; protected set; }

    protected Subscribe() { }

    protected Subscribe(string notificationName, Guid? tenantId = null, string? provider = null)
    {
        NotificationName = Check.NotNullOrWhiteSpace(
            notificationName,
            nameof(notificationName),
            SubscribeConsts.MaxNotificationNameLength);
        TenantId = tenantId;
        Provider = NormalizeProvider(provider);
    }

    /// <summary>
    /// 规范化通知提供者
    /// </summary>
    /// <remarks>
    /// 空的提供者表示订阅所有通知提供者
    /// </remarks>
    protected virtual string? NormalizeProvider(string? provider)
    {
        if (provider.IsNullOrWhiteSpace())
        {
            return null;
        }

        return Check.Length(
            provider!.Trim(),
            nameof(provider),
            SubscribeConsts.MaxProviderLength);
    }
}
