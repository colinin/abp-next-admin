using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace LINGYUN.Abp.Notifications;

public interface INotificationStore
{
    Task InsertSendStateAsync(
        NotificationSendInfo notificationSendInfo,
        CancellationToken cancellationToken = default);

    Task InsertUserSubscriptionAsync(
        Guid? tenantId, 
        UserIdentifier identifier, 
        string notificationName,
        string? provider = null,
        CancellationToken cancellationToken = default);

    Task InsertUserSubscriptionAsync(
        Guid? tenantId,
        IEnumerable<UserIdentifier> identifiers,
        string notificationName,
        string? provider = null,
        CancellationToken cancellationToken = default);

    Task DeleteUserSubscriptionAsync(
        Guid? tenantId,
        Guid userId, 
        string notificationName,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 删除用户对指定通知提供者的订阅
    /// </summary>
    /// <param name="tenantId">租户标识</param>
    /// <param name="userId">用户标识</param>
    /// <param name="notificationName">通知名称</param>
    /// <param name="provider">通知提供者, 为空表示订阅所有通知提供者的记录</param>
    /// <param name="cancellationToken"></param>
    /// <returns></returns>
    Task DeleteUserSubscriptionAsync(
        Guid? tenantId,
        Guid userId,
        string notificationName,
        string? provider,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 替换用户对指定通知的订阅(按通知提供者)
    /// </summary>
    /// <param name="tenantId">租户标识</param>
    /// <param name="identifier">用户标识</param>
    /// <param name="notificationName">通知名称</param>
    /// <param name="providers">
    /// 通知提供者列表, 为空的项表示订阅所有通知提供者, 空集合表示取消所有订阅
    /// </param>
    /// <param name="cancellationToken"></param>
    /// <returns></returns>
    Task ReplaceUserSubscriptionsAsync(
        Guid? tenantId,
        UserIdentifier identifier,
        string notificationName,
        IEnumerable<string?> providers,
        CancellationToken cancellationToken = default);

    Task DeleteAllUserSubscriptionAsync(
        Guid? tenantId, 
        string notificationName,
        CancellationToken cancellationToken = default);

    Task DeleteUserSubscriptionAsync(
        Guid? tenantId, 
        IEnumerable<UserIdentifier> identifiers, 
        string notificationName,
        CancellationToken cancellationToken = default);

    Task<List<NotificationSubscriptionInfo>> GetUserSubscriptionsAsync(
        Guid? tenantId, 
        string notificationName, 
        IEnumerable<UserIdentifier>? identifiers = null,
        CancellationToken cancellationToken = default);

    Task<List<NotificationSubscriptionInfo>> GetUserSubscriptionsAsync(
        Guid? tenantId, 
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<List<NotificationSubscriptionInfo>> GetUserSubscriptionsAsync(
        Guid? tenantId, 
        string userName,
        CancellationToken cancellationToken = default);

    Task<bool> IsSubscribedAsync(
        Guid? tenantId, 
        Guid userId, 
        string notificationName,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 是否订阅了指定通知提供者
    /// </summary>
    /// <param name="tenantId">租户标识</param>
    /// <param name="userId">用户标识</param>
    /// <param name="notificationName">通知名称</param>
    /// <param name="provider">
    /// 通知提供者, 为空表示订阅所有通知提供者的记录;
    /// 指定提供者时, 订阅所有通知提供者的记录也视为已订阅
    /// </param>
    /// <param name="cancellationToken"></param>
    /// <returns></returns>
    Task<bool> IsSubscribedAsync(
        Guid? tenantId,
        Guid userId,
        string notificationName,
        string? provider,
        CancellationToken cancellationToken = default);

    Task InsertNotificationAsync(
        NotificationInfo notification,
        CancellationToken cancellationToken = default);

    Task DeleteNotificationAsync(
        NotificationInfo notification,
        CancellationToken cancellationToken = default);

    Task DeleteExpritionNotificationAsync(
        Guid? tenantId,
        int batchCount,
        DateTime expritionTime,
        CancellationToken cancellationToken = default);

    Task InsertUserNotificationAsync(
        NotificationInfo notification, 
        Guid userId,
        CancellationToken cancellationToken = default);

    Task InsertUserNotificationsAsync(
        NotificationInfo notification, 
        IEnumerable<Guid> userIds,
        CancellationToken cancellationToken = default);

    Task DeleteUserNotificationAsync(
        Guid? tenantId, 
        Guid userId, 
        long notificationId,
        CancellationToken cancellationToken = default);

    Task<NotificationInfo> GetNotificationOrNullAsync(
        Guid? tenantId, 
        long notificationId,
        CancellationToken cancellationToken = default);

    Task<List<NotificationInfo>> GetUserNotificationsAsync(
        Guid? tenantId, 
        Guid userId, 
        NotificationReadState? readState = null, 
        int maxResultCount = 10,
        CancellationToken cancellationToken = default);

    Task<int> GetUserNotificationsCountAsync(
        Guid? tenantId,
        Guid userId,
        string filter = "",
        NotificationReadState? readState = null,
        CancellationToken cancellationToken = default);

    Task<List<NotificationInfo>> GetUserNotificationsAsync(
        Guid? tenantId,
        Guid userId,
        string filter = "",
        string sorting = nameof(NotificationInfo.CreationTime),
        NotificationReadState? readState = null,
        int skipCount = 1,
        int maxResultCount = 10,
        CancellationToken cancellationToken = default);

    Task ChangeUserNotificationReadStateAsync(
        Guid? tenantId, 
        Guid userId, 
        long notificationId, 
        NotificationReadState readState,
        CancellationToken cancellationToken = default);

    Task ChangeUserNotificationsReadStateAsync(
        Guid? tenantId,
        Guid userId,
        IEnumerable<long> notificationIds,
        NotificationReadState readState,
        CancellationToken cancellationToken = default);
}
