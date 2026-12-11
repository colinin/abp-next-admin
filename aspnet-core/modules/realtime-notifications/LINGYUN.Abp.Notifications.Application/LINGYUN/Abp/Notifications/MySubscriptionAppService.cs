using Microsoft.AspNetCore.Authorization;
using System;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.ChangeTracking;
using Volo.Abp.Users;

namespace LINGYUN.Abp.Notifications;

[Authorize]
public class MySubscriptionAppService : AbpNotificationsApplicationServiceBase, IMySubscriptionAppService
{
    protected IUserSubscribeRepository UserSubscribeRepository { get; }
    protected INotificationSubscriptionManager NotificationSubscriptionManager { get; }
    protected INotificationPublishProviderManager NotificationPublishProviderManager { get; }

    public MySubscriptionAppService(
        IUserSubscribeRepository userSubscribeRepository,
        INotificationSubscriptionManager notificationSubscriptionManager,
        INotificationPublishProviderManager notificationPublishProviderManager)
    {
        UserSubscribeRepository = userSubscribeRepository;
        NotificationSubscriptionManager = notificationSubscriptionManager;
        NotificationPublishProviderManager = notificationPublishProviderManager;
    }

    [DisableEntityChangeTracking]
    public async virtual Task<PagedResultDto<UserSubscreNotificationDto>> GetListAsync(SubscriptionsGetByPagedDto input)
    {
        var provider = NormalizeProvider(input.Provider, false);

        var userSubscribedCount = await UserSubscribeRepository.GetCountAsync(CurrentUser.GetId(), provider);

        var userSubscribes = await UserSubscribeRepository
            .GetUserSubscribesAsync(CurrentUser.GetId(), input.Sorting,
                    input.SkipCount, input.MaxResultCount, provider);

        return new PagedResultDto<UserSubscreNotificationDto>(userSubscribedCount,
            userSubscribes
                .Select(us => new UserSubscreNotificationDto
                {
                    Name = us.NotificationName,
                    Provider = us.Provider
                })
                .ToList());
    }

    [DisableEntityChangeTracking]
    public async virtual Task<ListResultDto<UserSubscreNotificationDto>> GetAllListAsync()
    {
        var userSubscribes = await NotificationSubscriptionManager
            .GetUserSubscriptionsAsync(
                CurrentTenant.Id,
                CurrentUser.GetId());

        return new ListResultDto<UserSubscreNotificationDto>(
            userSubscribes
                .Select(msn => new UserSubscreNotificationDto
                {
                    Name = msn.NotificationName,
                    Provider = msn.Provider
                })
                .ToList());
    }

    public async virtual Task<UserSubscriptionsResult> IsSubscribedAsync(SubscriptionsGetByNameDto input)
    {
        var isSubscribed = false;
        if (input.Provider.IsNullOrWhiteSpace())
        {
            isSubscribed = await NotificationSubscriptionManager
                .IsSubscribedAsync(CurrentTenant.Id, CurrentUser.GetId(), input.Name);
        }
        else
        {
            var provider = NormalizeProvider(input.Provider, false);
            if (provider != null)
            {
                isSubscribed = await NotificationSubscriptionManager
                    .IsSubscribedAsync(CurrentTenant.Id, CurrentUser.GetId(), input.Name, provider);
            }
        }

        return isSubscribed
            ? UserSubscriptionsResult.Subscribed()
            : UserSubscriptionsResult.UnSubscribed();
    }

    public async virtual Task SubscribeAsync(SubscriptionsGetByNameDto input)
    {
        var provider = NormalizeProvider(input.Provider);

        await NotificationSubscriptionManager
            .SubscribeAsync(
                CurrentTenant.Id,
                new UserIdentifier(CurrentUser.GetId(), CurrentUser.UserName),
                input.Name,
                provider);
    }

    public async virtual Task UnSubscribeAsync(SubscriptionsGetByNameDto input)
    {
        var userIdentifier = new UserIdentifier(CurrentUser.GetId(), CurrentUser.UserName);

        if (input.Provider.IsNullOrWhiteSpace())
        {
            // 取消该通知的所有订阅
            await NotificationSubscriptionManager
                .UnsubscribeAsync(
                    CurrentTenant.Id,
                    userIdentifier,
                    input.Name);
        }
        else
        {
            // 取消指定通知提供者的订阅;
            // 如果用户订阅了所有提供者, 管理器会转换为订阅其余提供者
            await NotificationSubscriptionManager
                .UnsubscribeAsync(
                    CurrentTenant.Id,
                    userIdentifier,
                    input.Name,
                    input.Provider!.Trim());
        }
    }

    /// <summary>
    /// 规范化通知提供者
    /// </summary>
    /// <param name="provider">通知提供者</param>
    /// <param name="throwIfNotSupported">不受支持时是否抛出业务异常</param>
    /// <returns></returns>
    protected virtual string? NormalizeProvider(string? provider, bool throwIfNotSupported = true)
    {
        if (provider.IsNullOrWhiteSpace())
        {
            return null;
        }

        var normalizedProvider = provider!.Trim();
        var publishProvider = NotificationPublishProviderManager.Providers
            .FirstOrDefault(p => string.Equals(p.Name, normalizedProvider, StringComparison.OrdinalIgnoreCase));
        if (publishProvider == null)
        {
            if (throwIfNotSupported)
            {
                throw new BusinessException(NotificationsErrorCodes.Subscription.ProviderNotSupported)
                    .WithData("Provider", normalizedProvider);
            }

            return null;
        }

        return publishProvider.Name;
    }
}
