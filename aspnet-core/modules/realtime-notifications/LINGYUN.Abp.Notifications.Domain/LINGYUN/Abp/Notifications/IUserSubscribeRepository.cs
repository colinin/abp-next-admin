using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace LINGYUN.Abp.Notifications;

public interface IUserSubscribeRepository : IBasicRepository<UserSubscribe, long>
{
    Task<bool> UserSubscribeExistsAysnc(
        string notificationName, 
        Guid userId,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 检查用户是否订阅了指定通知提供者
    /// </summary>
    /// <param name="notificationName">通知名称</param>
    /// <param name="userId">用户标识</param>
    /// <param name="provider">
    /// 通知提供者, 为空表示订阅所有通知提供者的记录;
    /// 指定提供者时, 订阅所有通知提供者的记录也视为已订阅
    /// </param>
    /// <param name="cancellationToken"></param>
    /// <returns></returns>
    Task<bool> UserSubscribeExistsAysnc(
        string notificationName,
        Guid userId,
        string? provider,
        CancellationToken cancellationToken = default);

    Task<UserSubscribe?> GetUserSubscribeAsync(
        string notificationName,
        Guid userId,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 获取用户对指定通知的订阅列表(包含所有通知提供者)
    /// </summary>
    /// <param name="notificationName">通知名称</param>
    /// <param name="userId">用户标识</param>
    /// <param name="cancellationToken"></param>
    /// <returns></returns>
    Task<List<UserSubscribe>> GetUserSubscribesAsync(
        string notificationName,
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<List<UserSubscribe>> GetUserSubscribesAsync(
        string notificationName,
        IEnumerable<Guid>? userIds = null, 
        CancellationToken cancellationToken = default);

    Task<List<string>> GetUserSubscribesAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 获取用户的所有订阅列表(包含通知提供者)
    /// </summary>
    /// <param name="userId">用户标识</param>
    /// <param name="cancellationToken"></param>
    /// <returns></returns>
    Task<List<UserSubscribe>> GetUserSubscribeListAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<List<UserSubscribe>> GetUserSubscribesByNameAsync(
        string userName,
        CancellationToken cancellationToken = default);

    Task<List<Guid>> GetUserSubscribesAsync(
        string notificationName,
        CancellationToken cancellationToken = default);

    [Obsolete("This method will be removed soon. Please use InsertManyAsync")]
    Task InsertUserSubscriptionAsync(
        IEnumerable<UserSubscribe> userSubscribes,
        CancellationToken cancellationToken = default);

    [Obsolete("This method will be removed soon. Please use DeleteManyAsync")]
    Task DeleteUserSubscriptionAsync(
        IEnumerable<UserSubscribe> userSubscribes,
        CancellationToken cancellationToken = default);

    Task DeleteUserSubscriptionAsync(
        string notificationName, 
        IEnumerable<Guid> userIds, 
        CancellationToken cancellationToken = default);

    Task DeleteUserSubscriptionAsync(
        string notificationName,
        CancellationToken cancellationToken = default);

    Task<List<UserSubscribe>> GetUserSubscribesAsync(
        Guid userId, 
        string? sorting = nameof(UserSubscribe.Id),
        int skipCount = 1, 
        int maxResultCount = 10,
        string? provider = null,
        CancellationToken cancellationToken = default);

    Task<long> GetCountAsync(
        Guid userId,
        string? provider = null,
        CancellationToken cancellationToken = default);
}
