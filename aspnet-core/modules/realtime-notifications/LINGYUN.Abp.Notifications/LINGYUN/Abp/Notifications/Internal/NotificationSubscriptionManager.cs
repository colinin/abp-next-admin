using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.Notifications.Internal;

internal class NotificationSubscriptionManager : INotificationSubscriptionManager, ITransientDependency
{
    private readonly INotificationStore _store;
    private readonly INotificationPublishProviderManager _notificationPublishProviderManager;

    public NotificationSubscriptionManager(
        INotificationStore store,
        INotificationPublishProviderManager notificationPublishProviderManager)
    {
        _store = store;
        _notificationPublishProviderManager = notificationPublishProviderManager;
    }

    public async virtual Task<List<NotificationSubscriptionInfo>> GetUsersSubscriptionsAsync(
        Guid? tenantId,
        string notificationName, 
        IEnumerable<UserIdentifier>? identifiers = null,
        CancellationToken cancellationToken = default)
    {
        return await _store.GetUserSubscriptionsAsync(tenantId, notificationName, identifiers, cancellationToken);
    }

    public async virtual Task<List<NotificationSubscriptionInfo>> GetUserSubscriptionsAsync(
        Guid? tenantId, 
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _store.GetUserSubscriptionsAsync(tenantId, userId, cancellationToken);
    }

    public async virtual Task<List<NotificationSubscriptionInfo>> GetUserSubscriptionsAsync(
        Guid? tenantId, 
        string userName,
        CancellationToken cancellationToken = default)
    {
        return await _store.GetUserSubscriptionsAsync(tenantId, userName, cancellationToken);
    }

    public async virtual Task<bool> IsSubscribedAsync(
        Guid? tenantId, 
        Guid userId, 
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        return await _store.IsSubscribedAsync(tenantId, userId, notificationName, cancellationToken);
    }

    public async virtual Task<bool> IsSubscribedAsync(
        Guid? tenantId,
        Guid userId,
        string notificationName,
        string? provider,
        CancellationToken cancellationToken = default)
    {
        return await _store.IsSubscribedAsync(tenantId, userId, notificationName, provider, cancellationToken);
    }

    public async virtual Task SubscribeAsync(
        Guid? tenantId,
        UserIdentifier identifier,
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        await SubscribeAsync(tenantId, identifier, notificationName, null, cancellationToken);
    }

    public async virtual Task SubscribeAsync(
        Guid? tenantId,
        UserIdentifier identifier,
        string notificationName,
        string? provider,
        CancellationToken cancellationToken = default)
    {
        var userSubscriptions = await GetUserNotificationSubscriptionsAsync(
            tenantId,
            notificationName,
            identifier,
            cancellationToken);

        // 已订阅所有通知提供者
        if (userSubscriptions.Any(x => x.Provider.IsNullOrWhiteSpace()))
        {
            return;
        }

        if (provider.IsNullOrWhiteSpace())
        {
            // 订阅所有通知提供者: 替换已有的提供者订阅
            await _store.ReplaceUserSubscriptionsAsync(
                tenantId,
                identifier,
                notificationName,
                new string?[] { null },
                cancellationToken);
            return;
        }

        if (userSubscriptions.Any(x => string.Equals(x.Provider, provider, StringComparison.OrdinalIgnoreCase)))
        {
            return;
        }

        await _store.InsertUserSubscriptionAsync(tenantId, identifier, notificationName, provider, cancellationToken);
    }

    public async virtual Task SubscribeAsync(
        Guid? tenantId, 
        IEnumerable<UserIdentifier> identifiers, 
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        foreach(var identifier in identifiers)
        {
            await SubscribeAsync(tenantId, identifier, notificationName, cancellationToken);
        }
    }

    public async virtual Task UnsubscribeAsync(
        Guid? tenantId, 
        UserIdentifier identifier, 
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        await _store.DeleteUserSubscriptionAsync(tenantId, identifier.UserId, notificationName, cancellationToken);
    }

    public async virtual Task UnsubscribeAsync(
        Guid? tenantId,
        UserIdentifier identifier,
        string notificationName,
        string? provider,
        CancellationToken cancellationToken = default)
    {
        if (provider.IsNullOrWhiteSpace())
        {
            // 取消该通知的所有订阅
            await UnsubscribeAsync(tenantId, identifier, notificationName, cancellationToken);
            return;
        }

        var userSubscriptions = await GetUserNotificationSubscriptionsAsync(
            tenantId,
            notificationName,
            identifier,
            cancellationToken);

        // 未订阅所有通知提供者时, 直接移除指定提供者
        if (!userSubscriptions.Any(x => x.Provider.IsNullOrWhiteSpace()))
        {
            await _store.DeleteUserSubscriptionAsync(
                tenantId,
                identifier.UserId,
                notificationName,
                provider,
                cancellationToken);
            return;
        }

        // 已订阅所有通知提供者时, 取消指定提供者需要转换为显式订阅其余提供者
        var remainingProviders = _notificationPublishProviderManager.Providers
            .Select(x => x.Name)
            .Where(x => !string.Equals(x, provider, StringComparison.OrdinalIgnoreCase))
            .Select(x => (string?)x)
            .ToList();

        await _store.ReplaceUserSubscriptionsAsync(
            tenantId,
            identifier,
            notificationName,
            remainingProviders,
            cancellationToken);
    }

    /// <summary>
    /// 获取用户对指定通知的订阅列表
    /// </summary>
    protected async virtual Task<List<NotificationSubscriptionInfo>> GetUserNotificationSubscriptionsAsync(
        Guid? tenantId,
        string notificationName,
        UserIdentifier identifier,
        CancellationToken cancellationToken = default)
    {
        return await _store.GetUserSubscriptionsAsync(
            tenantId,
            notificationName,
            new[] { identifier },
            cancellationToken);
    }

    public async virtual Task UnsubscribeAllAsync(
        Guid? tenantId, 
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        await _store.DeleteAllUserSubscriptionAsync(tenantId, notificationName, cancellationToken);
    }

    public async virtual Task UnsubscribeAsync(
        Guid? tenantId,
        IEnumerable<UserIdentifier> identifiers,
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        await _store.DeleteUserSubscriptionAsync(tenantId, identifiers, notificationName, cancellationToken);
    }
}
