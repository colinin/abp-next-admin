using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.ChangeTracking;
using Volo.Abp.MultiTenancy;
using Volo.Abp.ObjectMapping;
using Volo.Abp.Timing;
using Volo.Abp.Uow;

namespace LINGYUN.Abp.Notifications;

[Dependency(ServiceLifetime.Transient, ReplaceServices = true)]
[ExposeServices(typeof(INotificationStore))]
public class NotificationStore : INotificationStore
{
    private readonly IClock _clock;

    private readonly ICurrentTenant _currentTenant;

    private readonly IUnitOfWorkManager _unitOfWorkManager;

    private readonly INotificationRepository _notificationRepository;

    private readonly INotificationSendRecordRepository _notificationSendRecordRepository;

    private readonly IUserNotificationRepository _userNotificationRepository;

    private readonly IUserSubscribeRepository _userSubscribeRepository;

    private readonly AbpNotificationsPublishOptions _options;

    private readonly IObjectMapper<AbpNotificationsDomainModule> _objectMapper;

    public NotificationStore(
        IClock clock,
        ICurrentTenant currentTenant,
        IUnitOfWorkManager unitOfWorkManager,
        INotificationRepository notificationRepository,
        IUserSubscribeRepository userSubscribeRepository,
        IUserNotificationRepository userNotificationRepository,
        INotificationSendRecordRepository notificationSendRecordRepository,
        IOptions<AbpNotificationsPublishOptions> options,
        IObjectMapper<AbpNotificationsDomainModule> objectMapper)
    {
        _clock = clock;
        _objectMapper = objectMapper;
        _currentTenant = currentTenant;
        _unitOfWorkManager = unitOfWorkManager;
        _notificationRepository = notificationRepository;
        _userSubscribeRepository = userSubscribeRepository;
        _userNotificationRepository = userNotificationRepository;
        _notificationSendRecordRepository = notificationSendRecordRepository;

        _options = options.Value;
    }

    public async virtual Task InsertSendStateAsync(
        NotificationSendInfo notificationSendInfo,
        CancellationToken cancellationToken = default)
    {
        if (!notificationSendInfo.Users.Any())
        {
            return;
        }
        var notificationSendRecords = notificationSendInfo.Users
            .Select(user => new NotificationSendRecord(
                notificationSendInfo.Provider,
                notificationSendInfo.SendTime,
                user.UserId,
                user.UserName,
                notificationSendInfo.NotificationInfo.GetId(),
                notificationSendInfo.NotificationInfo.Name,
                notificationSendInfo.State,
                notificationSendInfo.Reason,
                notificationSendInfo.NotificationInfo.TenantId));

        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(notificationSendInfo.NotificationInfo.TenantId))
        {
            await _notificationSendRecordRepository.InsertManyAsync(notificationSendRecords);

            await unitOfWork.CompleteAsync();
        }
    }

    public async virtual Task ChangeUserNotificationReadStateAsync(
        Guid? tenantId,
        Guid userId,
        long notificationId,
        NotificationReadState readState,
        CancellationToken cancellationToken = default)
    {
        await ChangeUserNotificationsReadStateAsync(
            tenantId, userId, new long[] { notificationId }, readState, cancellationToken);
    }

    public async virtual Task ChangeUserNotificationsReadStateAsync(
        Guid? tenantId,
        Guid userId,
        IEnumerable<long> notificationIds,
        NotificationReadState readState,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            var notifications = await _userNotificationRepository.GetListAsync(userId, notificationIds);
            if (notifications.Any())
            {
                notifications.ForEach(notification => notification.ChangeReadState(readState));

                await _userNotificationRepository.UpdateManyAsync(notifications);

                await unitOfWork.CompleteAsync();
            }
        }
    }

    public async virtual Task DeleteNotificationAsync(
        NotificationInfo notification,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(notification.TenantId))
        {
            var notify = await _notificationRepository.GetByIdAsync(notification.GetId(), cancellationToken);
            await _notificationRepository.DeleteAsync(notify.Id, cancellationToken: cancellationToken);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task DeleteExpritionNotificationAsync(
        Guid? tenantId,
        int batchCount,
        DateTime expritionTime,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            var notitications = await _notificationRepository.GetExpritionAsync(
                batchCount, expritionTime, cancellationToken);
            var userNotitications = await _userNotificationRepository.GetListByNotificationIdssync(
                notitications.Select(notification => notification.Id));

            // 清理过期通知
            await _notificationRepository.DeleteManyAsync(notitications);
            // 清理用户通知
            await _userNotificationRepository.DeleteManyAsync(userNotitications);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task DeleteUserNotificationAsync(
        Guid? tenantId,
        Guid userId,
        long notificationId,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            var notify = await _userNotificationRepository
                .GetByIdAsync(userId, notificationId, cancellationToken);
            await _userNotificationRepository
                .DeleteAsync(notify.Id, cancellationToken: cancellationToken);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task DeleteAllUserSubscriptionAsync(
        Guid? tenantId,
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            await _userSubscribeRepository
                .DeleteUserSubscriptionAsync(notificationName, cancellationToken);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task DeleteUserSubscriptionAsync(
        Guid? tenantId,
        Guid userId,
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            // 删除用户对该通知的所有订阅(包含所有通知提供者)
            var userSubscribes = await _userSubscribeRepository
                .GetUserSubscribesAsync(notificationName, userId, cancellationToken);
            if (userSubscribes.Any())
            {
                await _userSubscribeRepository
                    .DeleteManyAsync(userSubscribes, cancellationToken: cancellationToken);
            }

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task DeleteUserSubscriptionAsync(
        Guid? tenantId,
        Guid userId,
        string notificationName,
        string? provider,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            var userSubscribes = await _userSubscribeRepository
                .GetUserSubscribesAsync(notificationName, userId, cancellationToken);
            // provider 为空时匹配订阅所有通知提供者的记录
            var userSubscribesToDelete = userSubscribes
                .Where(x => string.Equals(x.Provider, provider, StringComparison.OrdinalIgnoreCase))
                .ToList();
            if (userSubscribesToDelete.Any())
            {
                await _userSubscribeRepository
                    .DeleteManyAsync(userSubscribesToDelete, cancellationToken: cancellationToken);
            }

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task ReplaceUserSubscriptionsAsync(
        Guid? tenantId,
        UserIdentifier identifier,
        string notificationName,
        IEnumerable<string?> providers,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            var providerNames = (providers ?? Enumerable.Empty<string?>())
                .ToList();
            // 存在空提供者时表示订阅所有通知提供者
            var subscribeAllProviders = providerNames.Any(provider => provider.IsNullOrWhiteSpace());

            var desiredProviders = subscribeAllProviders
                ? new List<string?> { null }
                : providerNames
                    .Where(provider => !provider.IsNullOrWhiteSpace())
                    .Select(provider => provider!.Trim())
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .Cast<string?>()
                    .ToList();

            var userSubscribes = await _userSubscribeRepository
                .GetUserSubscribesAsync(notificationName, identifier.UserId, cancellationToken);

            // 清理不在本次订阅列表中的记录
            var userSubscribesToDelete = userSubscribes
                .Where(x => !desiredProviders.Any(provider =>
                    string.Equals(provider, x.Provider, StringComparison.OrdinalIgnoreCase)))
                .ToList();
            if (userSubscribesToDelete.Any())
            {
                await _userSubscribeRepository
                    .DeleteManyAsync(userSubscribesToDelete, cancellationToken: cancellationToken);
            }

            var userSubscribesToInsert = new List<UserSubscribe>();
            foreach (var providerName in desiredProviders)
            {
                if (userSubscribes.Any(x => string.Equals(x.Provider, providerName, StringComparison.OrdinalIgnoreCase)))
                {
                    continue;
                }

                userSubscribesToInsert.Add(
                    new UserSubscribe(
                        notificationName,
                        identifier.UserId,
                        identifier.UserName,
                        tenantId,
                        providerName)
                    {
                        CreationTime = _clock.Now
                    });
            }

            if (userSubscribesToInsert.Any())
            {
                await _userSubscribeRepository
                    .InsertManyAsync(userSubscribesToInsert, cancellationToken: cancellationToken);
            }

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task DeleteUserSubscriptionAsync(
        Guid? tenantId,
        IEnumerable<UserIdentifier> identifiers,
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            await _userSubscribeRepository
                .DeleteUserSubscriptionAsync(notificationName, identifiers.Select(ids => ids.UserId), cancellationToken);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    [DisableEntityChangeTracking]
    public async virtual Task<NotificationInfo> GetNotificationOrNullAsync(
        Guid? tenantId,
        long notificationId,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
        {
            var notification = await _notificationRepository
                .GetByIdAsync(notificationId, cancellationToken);

            return _objectMapper.Map<Notification, NotificationInfo>(notification);
        }
    }

    [DisableEntityChangeTracking]
    public async virtual Task<List<NotificationSubscriptionInfo>> GetUserSubscriptionsAsync(
        Guid? tenantId,
        string notificationName,
        IEnumerable<UserIdentifier>? identifiers = null,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
        {
            var userIds = identifiers?.Select(ids => ids.UserId);
            var userSubscriptions = await _userSubscribeRepository
                .GetUserSubscribesAsync(notificationName, userIds, cancellationToken);

            return _objectMapper.Map<List<UserSubscribe>, List<NotificationSubscriptionInfo>>(userSubscriptions);
        }
    }

    [DisableEntityChangeTracking]
    public async virtual Task<List<NotificationInfo>> GetUserNotificationsAsync(
        Guid? tenantId,
        Guid userId,
        NotificationReadState? readState = null,
        int maxResultCount = 10,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
        {
            var notifications = await _userNotificationRepository
                .GetNotificationsAsync(userId, readState, maxResultCount, cancellationToken);

            return _objectMapper.Map<List<UserNotificationInfo>, List<NotificationInfo>>(notifications);
        }
    }

    public async virtual Task<int> GetUserNotificationsCountAsync(
        Guid? tenantId,
        Guid userId,
        string filter = "",
        NotificationReadState? readState = null,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
        {
            return await _userNotificationRepository
                .GetCountAsync(userId, filter, readState, cancellationToken);
        }
    }

    [DisableEntityChangeTracking]
    public async virtual Task<List<NotificationInfo>> GetUserNotificationsAsync(
        Guid? tenantId,
        Guid userId,
        string filter = "",
        string sorting = nameof(NotificationInfo.CreationTime),
        NotificationReadState? readState = null,
        int skipCount = 1,
        int maxResultCount = 10,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
        {
            var notifications = await _userNotificationRepository
                .GetListAsync(userId, filter, sorting, readState, skipCount, maxResultCount, cancellationToken);

            return _objectMapper.Map<List<UserNotificationInfo>, List<NotificationInfo>>(notifications);
        }
    }

    [DisableEntityChangeTracking]
    public async virtual Task<List<NotificationSubscriptionInfo>> GetUserSubscriptionsAsync(
        Guid? tenantId,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
        {
            var userSubscribes = await _userSubscribeRepository
                .GetUserSubscribeListAsync(userId, cancellationToken);

            return _objectMapper.Map<List<UserSubscribe>, List<NotificationSubscriptionInfo>>(userSubscribes);
        }
    }

    [DisableEntityChangeTracking]
    public async virtual Task<List<NotificationSubscriptionInfo>> GetUserSubscriptionsAsync(
        Guid? tenantId,
        string userName,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
        {
            var userSubscriptions = await _userSubscribeRepository
                .GetUserSubscribesByNameAsync(userName, cancellationToken);

            var userSubscriptionInfos = new List<NotificationSubscriptionInfo>();

            userSubscriptions.ForEach(us => userSubscriptionInfos.Add(
                new NotificationSubscriptionInfo
                {
                    UserId = us.UserId,
                    TenantId = us.TenantId,
                    NotificationName = us.NotificationName,
                    Provider = us.Provider
                }));

            return userSubscriptionInfos;
        }
    }

    public async virtual Task InsertNotificationAsync(
        NotificationInfo notification,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(notification.TenantId))
        {
            var notify = new Notification(
                notification.GetId(),
                notification.Name,
                notification.Data.GetType().AssemblyQualifiedName!,
                notification.Data,
                notification.Severity,
                notification.TenantId)
            {
                CreationTime = _clock.Now,
                Type = notification.Type,
                ContentType = notification.ContentType,
                ExpirationTime = _clock.Now.Add(_options.ExpirationTime)
            };

            await _notificationRepository.InsertAsync(notify, cancellationToken: cancellationToken);

            notification.SetId(notify.NotificationId);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task InsertUserNotificationAsync(
        NotificationInfo notification,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(notification.TenantId))
        {
            var userNotification = new UserNotification(notification.GetId(), userId, notification.TenantId);
            await _userNotificationRepository
                .InsertAsync(userNotification, cancellationToken: cancellationToken);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task InsertUserSubscriptionAsync(
        Guid? tenantId,
        UserIdentifier identifier,
        string notificationName,
        string? provider = null,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {

            var userSubscription = new UserSubscribe(notificationName, identifier.UserId, identifier.UserName, tenantId, provider)
            {
                CreationTime = _clock.Now
            };

            await _userSubscribeRepository
                .InsertAsync(userSubscription, cancellationToken: cancellationToken);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task InsertUserSubscriptionAsync(
        Guid? tenantId,
        IEnumerable<UserIdentifier> identifiers,
        string notificationName,
        string? provider = null,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(tenantId))
        {
            var userSubscribes = new List<UserSubscribe>();

            foreach (var identifier in identifiers)
            {
                userSubscribes.Add(new UserSubscribe(notificationName, identifier.UserId, identifier.UserName, tenantId, provider)
                {
                    CreationTime = _clock.Now
                });
            }

            await _userSubscribeRepository
                .InsertManyAsync(userSubscribes, cancellationToken: cancellationToken);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }

    public async virtual Task<bool> IsSubscribedAsync(
        Guid? tenantId,
        Guid userId,
        string notificationName,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
            return await _userSubscribeRepository
                    .UserSubscribeExistsAysnc(notificationName, userId, cancellationToken);
    }

    public async virtual Task<bool> IsSubscribedAsync(
        Guid? tenantId,
        Guid userId,
        string notificationName,
        string? provider,
        CancellationToken cancellationToken = default)
    {
        using (_currentTenant.Change(tenantId))
            return await _userSubscribeRepository
                    .UserSubscribeExistsAysnc(notificationName, userId, provider, cancellationToken);
    }

    public async virtual Task InsertUserNotificationsAsync(
        NotificationInfo notification,
        IEnumerable<Guid> userIds,
        CancellationToken cancellationToken = default)
    {
        using (var unitOfWork = _unitOfWorkManager.Begin())
        using (_currentTenant.Change(notification.TenantId))
        {
            var userNofitications = new List<UserNotification>();
            foreach (var userId in userIds)
            {
                // 重复检查
                // TODO:如果存在很多个订阅用户,这是个隐患
                if (!await _userNotificationRepository.AnyAsync(userId, notification.GetId(), cancellationToken))
                {
                    var userNofitication = new UserNotification(notification.GetId(), userId, notification.TenantId);
                    userNofitications.Add(userNofitication);
                }
            }
            await _userNotificationRepository.InsertManyAsync(userNofitications, cancellationToken: cancellationToken);

            await unitOfWork.CompleteAsync(cancellationToken);
        }
    }
}
