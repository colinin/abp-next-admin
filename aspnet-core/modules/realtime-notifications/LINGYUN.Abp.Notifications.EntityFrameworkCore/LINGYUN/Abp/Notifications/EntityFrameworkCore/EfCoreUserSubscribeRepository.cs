using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

namespace LINGYUN.Abp.Notifications.EntityFrameworkCore;

public class EfCoreUserSubscribeRepository : EfCoreRepository<INotificationsDbContext, UserSubscribe, long>,
        IUserSubscribeRepository, ITransientDependency
{
    public EfCoreUserSubscribeRepository(
        IDbContextProvider<INotificationsDbContext> dbContextProvider)
        : base(dbContextProvider)
    {
    }

    public async virtual Task<List<UserSubscribe>> GetUserSubscribesAsync(
        string notificationName,
        IEnumerable<Guid>? userIds = null,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Distinct()
            .Where(x => x.NotificationName.Equals(notificationName))
            .WhereIf(userIds?.Count() > 0, x => userIds!.Contains(x.UserId))
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<UserSubscribe>> GetUserSubscribesAsync(
        string notificationName,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Where(x => x.UserId.Equals(userId) && x.NotificationName.Equals(notificationName))
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<UserSubscribe>> GetUserSubscribeListAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Where(x => x.UserId.Equals(userId))
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<UserSubscribe?> GetUserSubscribeAsync(
        string notificationName,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Where(x => x.UserId.Equals(userId) && x.NotificationName.Equals(notificationName))
            .FirstOrDefaultAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<string>> GetUserSubscribesAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Distinct()
            .Where(x => x.UserId.Equals(userId))
            .Select(x => x.NotificationName)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<UserSubscribe>> GetUserSubscribesByNameAsync(
        string userName,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Distinct()
            .Where(x => x.UserName.Equals(userName))
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<Guid>> GetUserSubscribesAsync(
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Distinct()
            .Where(x => x.NotificationName.Equals(notificationName))
            .Select(x => x.UserId)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    [Obsolete("This method will be removed soon. Please use InsertManyAsync")]
    public async virtual Task InsertUserSubscriptionAsync(
        IEnumerable<UserSubscribe> userSubscribes,
        CancellationToken cancellationToken = default)
    {
        await InsertManyAsync(userSubscribes, cancellationToken: GetCancellationToken(cancellationToken));
    }

    public async virtual Task DeleteUserSubscriptionAsync(
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        var userSubscribes = await (await GetDbSetAsync())
            .Where(x => x.NotificationName.Equals(notificationName))
            .ToListAsync(GetCancellationToken(cancellationToken));

        await DeleteManyAsync(userSubscribes, cancellationToken: GetCancellationToken(cancellationToken));
    }

    [Obsolete("This method will be removed soon. Please use DeleteManyAsync")]
    public async virtual Task DeleteUserSubscriptionAsync(
        IEnumerable<UserSubscribe> userSubscribes,
        CancellationToken cancellationToken = default)
    {
        await DeleteManyAsync(userSubscribes, cancellationToken: GetCancellationToken(cancellationToken));
    }

    public async virtual Task DeleteUserSubscriptionAsync(
        string notificationName,
        IEnumerable<Guid> userIds,
        CancellationToken cancellationToken = default)
    {
        var userSubscribes = await (await GetDbSetAsync())
            .Where(x => x.NotificationName.Equals(notificationName) && userIds.Contains(x.UserId))
            .ToListAsync(GetCancellationToken(cancellationToken));

        await DeleteManyAsync(userSubscribes, cancellationToken: GetCancellationToken(cancellationToken));
    }

    public async virtual Task<bool> UserSubscribeExistsAysnc(
        string notificationName,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Where(x => x.UserId.Equals(userId) && x.NotificationName.Equals(notificationName))
            .AnyAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<bool> UserSubscribeExistsAysnc(
        string notificationName,
        Guid userId,
        string? provider,
        CancellationToken cancellationToken = default)
    {
        // 兼容旧版本订阅记录: Provider 为空表示订阅了所有通知提供者
        return await (await GetDbSetAsync())
            .AnyAsync(x => x.UserId.Equals(userId)
                && x.NotificationName.Equals(notificationName)
                && (x.Provider == provider || x.Provider == null),
                GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<UserSubscribe>> GetUserSubscribesAsync(
        Guid userId,
        string? sorting = nameof(UserSubscribe.Id),
        int skipCount = 1,
        int maxResultCount = 10,
        string? provider = null,
        CancellationToken cancellationToken = default)
    {
        if (sorting.IsNullOrWhiteSpace())
        {
            sorting = nameof(UserSubscribe.Id);
        }
        return await (await GetDbSetAsync())
             .Distinct()
             .Where(x => x.UserId.Equals(userId))
             // 兼容旧版本订阅记录: Provider 为空表示订阅了所有通知提供者
             .WhereIf(!provider.IsNullOrWhiteSpace(), x => x.Provider == provider || x.Provider == null)
             .OrderBy(sorting)
             .Page(skipCount, maxResultCount)
             .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<long> GetCountAsync(
        Guid userId,
        string? provider = null,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
             .Distinct()
             .Where(x => x.UserId.Equals(userId))
             // 兼容旧版本订阅记录: Provider 为空表示订阅了所有通知提供者
             .WhereIf(!provider.IsNullOrWhiteSpace(), x => x.Provider == provider || x.Provider == null)
             .LongCountAsync(GetCancellationToken(cancellationToken));
    }
}
