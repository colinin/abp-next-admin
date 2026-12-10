using LINGYUN.Abp.MicroService.MessageService.BackgroundJobs;
using LINGYUN.Abp.Notifications;
using LINGYUN.Abp.Notifications.Templating;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.BackgroundJobs;
using Volo.Abp.DependencyInjection;
using Volo.Abp.EventBus.Distributed;
using Volo.Abp.Json;
using Volo.Abp.Localization;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Settings;
using Volo.Abp.TextTemplating;
using Volo.Abp.Timing;
using Volo.Abp.Uow;

namespace LINGYUN.Abp.MicroService.MessageService.Handlers.Distributed
{
    /// <summary>
    /// 订阅通知发布事件,统一发布消息
    /// </summary>
    /// <remarks>
    /// 作用在于SignalR客户端只会与一台服务器建立连接,
    /// 只有启用了SignlR服务端的才能真正将消息发布到客户端
    /// </remarks>
    public class NotificationEventHandler :
        IDistributedEventHandler<NotificationEto<NotificationData>>,
        IDistributedEventHandler<NotificationEto<NotificationTemplate>>,
        ITransientDependency
    {
        /// <summary>
        /// Reference to <see cref="ILogger<DefaultNotificationDispatcher>"/>.
        /// </summary>
        public ILogger<NotificationEventHandler> Logger { get; set; }
        /// <summary>
        /// Reference to <see cref="AbpNotificationsPublishOptions"/>.
        /// </summary>
        protected AbpNotificationsPublishOptions Options { get; }
        /// <summary>
        /// Reference to <see cref="IClock"/>.
        /// </summary>
        protected IClock Clock { get; }
        /// <summary>
        /// Reference to <see cref="ISettingProvider"/>.
        /// </summary>
        protected ISettingProvider SettingProvider { get; }
        /// <summary>
        /// Reference to <see cref="ICurrentTenant"/>.
        /// </summary>
        protected ICurrentTenant CurrentTenant { get; }
        /// <summary>
        /// Reference to <see cref="ITenantStore"/>.
        /// </summary>
        protected ITenantStore TenantStore { get; }
        /// <summary>
        /// Reference to <see cref="IJsonSerializer"/>.
        /// </summary>
        protected IJsonSerializer JsonSerializer { get; }
        /// <summary>
        /// Reference to <see cref="IBackgroundJobManager"/>.
        /// </summary>
        protected IBackgroundJobManager BackgroundJobManager { get; }
        /// <summary>
        /// Reference to <see cref="ITemplateRenderer"/>.
        /// </summary>
        protected ITemplateRenderer TemplateRenderer { get; }
        /// <summary>
        /// Reference to <see cref="INotificationStore"/>.
        /// </summary>
        protected INotificationStore NotificationStore { get; }
        /// <summary>
        /// Reference to <see cref="IStringLocalizerFactory"/>.
        /// </summary>
        protected IStringLocalizerFactory StringLocalizerFactory { get; }
        /// <summary>
        /// Reference to <see cref="INotificationDataSerializer"/>.
        /// </summary>
        protected INotificationDataSerializer NotificationDataSerializer { get; }
        /// <summary>
        /// Reference to <see cref="INotificationTemplateResolver"/>.
        /// </summary>
        protected INotificationTemplateResolver NotificationTemplateResolver { get; }
        /// <summary>
        /// Reference to <see cref="INotificationDefinitionManager"/>.
        /// </summary>
        protected INotificationDefinitionManager NotificationDefinitionManager { get; }
        /// <summary>
        /// Reference to <see cref="INotificationSubscriptionManager"/>.
        /// </summary>
        protected INotificationSubscriptionManager NotificationSubscriptionManager { get; }
        /// <summary>
        /// Reference to <see cref="INotificationPublishProviderManager"/>.
        /// </summary>
        protected INotificationPublishProviderManager NotificationPublishProviderManager { get; }

        /// <summary>
        /// Initializes a new instance of the <see cref="NotificationEventHandler"/> class.
        /// </summary>
        public NotificationEventHandler(
            IClock clock,
            ICurrentTenant currentTenant,
            ISettingProvider settingProvider,
            ITenantStore tenantStore,
            IJsonSerializer jsonSerializer,
            ITemplateRenderer templateRenderer,
            IBackgroundJobManager backgroundJobManager,
            IStringLocalizerFactory stringLocalizerFactory,
            IOptions<AbpNotificationsPublishOptions> options,
            INotificationStore notificationStore,
            INotificationDataSerializer notificationDataSerializer,
            INotificationTemplateResolver notificationTemplateResolver,
            INotificationDefinitionManager notificationDefinitionManager,
            INotificationSubscriptionManager notificationSubscriptionManager,
            INotificationPublishProviderManager notificationPublishProviderManager)
        {
            Clock = clock;
            Options = options.Value;
            TenantStore = tenantStore;
            CurrentTenant = currentTenant;
            SettingProvider = settingProvider;
            JsonSerializer = jsonSerializer;
            TemplateRenderer = templateRenderer;
            BackgroundJobManager = backgroundJobManager;
            StringLocalizerFactory = stringLocalizerFactory;
            NotificationStore = notificationStore;
            NotificationDataSerializer = notificationDataSerializer;
            NotificationTemplateResolver = notificationTemplateResolver;
            NotificationDefinitionManager = notificationDefinitionManager;
            NotificationSubscriptionManager = notificationSubscriptionManager;
            NotificationPublishProviderManager = notificationPublishProviderManager;

            Logger = NullLogger<NotificationEventHandler>.Instance;
        }

        [UnitOfWork]
        public async virtual Task HandleEventAsync(NotificationEto<NotificationTemplate> eventData)
        {
            var notification = await NotificationDefinitionManager.GetOrNullAsync(eventData.Name);
            if (notification == null)
            {
                Logger.LogWarning("Notification definition {notificationName} is not registered in the message service. Subscription message cannot be sent!", eventData.Name);
                return;
            }

            var culture = eventData.Data.Culture;
            if (culture.IsNullOrWhiteSpace())
            {
                var cultureSet = await SettingProvider.GetOrNullAsync(LocalizationSettingNames.DefaultLanguage);
                culture = cultureSet ?? CultureInfo.CurrentCulture.Name;
            }
            using (CultureHelper.Use(culture, culture))
            {
                var result = await NotificationTemplateResolver.ResolveAsync(eventData.Data);

                if (notification.NotificationType == NotificationType.System)
                {
                    using (CurrentTenant.Change(null))
                    {
                        await SendToTenantAsync(null, notification, eventData, result);

                        var allActiveTenants = (await TenantStore.GetListAsync()).Where(x => x.IsActive);

                        foreach (var activeTenant in allActiveTenants)
                        {
                            await SendToTenantAsync(activeTenant.Id, notification, eventData, result);
                        }
                    }
                }
                else
                {
                    await SendToTenantAsync(eventData.TenantId, notification, eventData, result);
                }
            }
        }

        [UnitOfWork]
        public async virtual Task HandleEventAsync(NotificationEto<NotificationData> eventData)
        {
            var notification = await NotificationDefinitionManager.GetOrNullAsync(eventData.Name);
            if (notification == null)
            {
                Logger.LogWarning("Notification definition {notificationName} is not registered in the message service. Subscription message cannot be sent!", eventData.Name);
                return;
            }
            var culture = eventData.Data.TryGetData(NotificationData.CultureKey)?.ToString();
            if (culture.IsNullOrWhiteSpace())
            {
                var cultureSet = await SettingProvider.GetOrNullAsync(LocalizationSettingNames.DefaultLanguage);
                culture = cultureSet ?? CultureInfo.CurrentCulture.Name;
            }
            using (CultureHelper.Use(culture, culture))
            {
                if (notification.NotificationType == NotificationType.System)
                {
                    using (CurrentTenant.Change(null))
                    {
                        await SendToTenantAsync(null, notification, eventData);

                        var allActiveTenants = (await TenantStore.GetListAsync()).Where(x => x.IsActive);

                        foreach (var activeTenant in allActiveTenants)
                        {
                            await SendToTenantAsync(activeTenant.Id, notification, eventData);
                        }
                    }
                }
                else
                {
                    await SendToTenantAsync(eventData.TenantId, notification, eventData);
                }
            }
        }

        protected async virtual Task SendToTenantAsync(
            Guid? tenantId,
            NotificationDefinition notification,
            NotificationEto<NotificationTemplate> eventData,
            NotificationTemplateResolveResult templateResolveResult)
        {
            using (CurrentTenant.Change(tenantId))
            {
                var providers = FilterProviders(
                    Enumerable.Reverse(NotificationPublishProviderManager.Providers),
                    eventData.UseProviders,
                    notification.Providers);

                var notificationInfo = new NotificationInfo
                {
                    Name = notification.Name,
                    TenantId = tenantId,
                    Severity = eventData.Severity,
                    Type = notification.NotificationType,
                    ContentType = notification.ContentType,
                    CreationTime = eventData.CreationTime,
                    Lifetime = notification.NotificationLifetime,
                };
                notificationInfo.SetId(eventData.Id);

                var title = notification.DisplayName.Localize(StringLocalizerFactory);
                var message = "";

                try
                {
                    // 由于模板通知受租户影响, 格式化失败的消息将被丢弃.
                    message = await TemplateRenderer.RenderAsync(
                        templateName: eventData.Data.Name,
                        // 解决序列化后的数据无法渲染模板
                        model: templateResolveResult.Model ?? eventData.Data.ExtraProperties,
                        cultureName: eventData.Data.Culture,
                        globalContext: new Dictionary<string, object>
                        {
                            // 模板不支持 $ 字符, 改为普通关键字
                            { NotificationKeywords.Name, notification.Name },
                            { NotificationKeywords.FormUser, eventData.Data.FormUser },
                            { NotificationKeywords.Id, eventData.Id },
                            { NotificationKeywords.Title, title.ToString() },
                            { NotificationKeywords.CreationTime, eventData.CreationTime.ToString(Options.DateTimeFormat) },
                        });
                }
                catch (Exception ex)
                {
                    Logger.LogWarning("Formatting template notification failed, message will be discarded, cause :{message}", ex.Message);
                    return;
                }

                var notificationData = new NotificationData();
                notificationData.WriteStandardData(
                    title: title.ToString(),
                    message: message,
                    createTime: eventData.CreationTime,
                    formUser: eventData.Data.FormUser);
                notificationData.ExtraProperties.AddIfNotContains(eventData.Data.ExtraProperties);

                notificationInfo.Data = notificationData;

                // 获取用户订阅(包含通知提供者)
                var subscriptions = await GetNotificationSubscriptionsAsync(
                    notificationInfo.Name,
                    eventData.Users,
                    tenantId);

                // 持久化通知并按订阅的通知提供者发布
                await PublishToSubscribersAsync(
                    notificationInfo,
                    providers,
                    subscriptions);
            }
        }

        protected async virtual Task SendToTenantAsync(
            Guid? tenantId,
            NotificationDefinition notification,
            NotificationEto<NotificationData> eventData)
        {
            using (CurrentTenant.Change(tenantId))
            {
                var providers = FilterProviders(
                    Enumerable.Reverse(NotificationPublishProviderManager.Providers),
                    eventData.UseProviders,
                    notification.Providers);

                var notificationInfo = new NotificationInfo
                {
                    Name = notification.Name,
                    CreationTime = eventData.CreationTime,
                    Data = eventData.Data,
                    Severity = eventData.Severity,
                    Lifetime = notification.NotificationLifetime,
                    TenantId = tenantId,
                    Type = notification.NotificationType,
                    ContentType = notification.ContentType,
                };
                notificationInfo.SetId(eventData.Id);

                notificationInfo.Data = NotificationDataSerializer.Serialize(notificationInfo.Data);

                // 获取用户订阅(包含通知提供者)
                var subscriptions = await GetNotificationSubscriptionsAsync(
                    notificationInfo.Name,
                    eventData.Users,
                    tenantId);

                // 持久化通知并按订阅的通知提供者发布
                await PublishToSubscribersAsync(
                    notificationInfo,
                    providers,
                    subscriptions);
            }
        }
        /// <summary>
        /// 过滤通知发布提供者
        /// </summary>
        /// <param name="providers">所有发布提供者</param>
        /// <param name="useProviders">发送时指定的提供者</param>
        /// <param name="notificationProviders">通知定义允许的提供者</param>
        /// <returns></returns>
        protected virtual IEnumerable<INotificationPublishProvider> FilterProviders(
            IEnumerable<INotificationPublishProvider> providers,
            IEnumerable<string> useProviders,
            IEnumerable<string> notificationProviders)
        {
            // 过滤用户指定提供者
            if (useProviders?.Any() == true)
            {
                providers = providers.Where(p => useProviders.Contains(p.Name));
            }
            else if (notificationProviders?.Any() == true)
            {
                providers = providers.Where(p => notificationProviders.Contains(p.Name));
            }

            return providers;
        }
        /// <summary>
        /// 获取用户订阅列表
        /// </summary>
        /// <param name="notificationName">通知名称</param>
        /// <param name="sendToUsers">接收用户列表</param>
        /// <param name="tenantId">租户标识</param>
        /// <returns>用户订阅列表(包含通知提供者)</returns>
        protected async Task<List<NotificationSubscriptionInfo>> GetNotificationSubscriptionsAsync(
            string notificationName,
            IEnumerable<UserIdentifier> sendToUsers,
            Guid? tenantId = null)
        {
            try
            {
                // 获取用户订阅列表
                return await NotificationSubscriptionManager.GetUsersSubscriptionsAsync(
                    tenantId,
                    notificationName,
                    sendToUsers);
            }
            catch (Exception ex)
            {
                Logger.LogWarning("Failed to get user subscription, message will not be received by the user, reason: {message}", ex.Message);
            }

            return new List<NotificationSubscriptionInfo>();
        }
        /// <summary>
        /// 获取订阅用户列表
        /// </summary>
        /// <param name="subscriptions">用户订阅列表</param>
        /// <returns></returns>
        protected virtual List<UserIdentifier> GetSubscriptionUsers(
            IEnumerable<NotificationSubscriptionInfo> subscriptions)
        {
            return subscriptions
                .GroupBy(x => x.UserId)
                .Select(group => new UserIdentifier(group.First().UserId, group.First().UserName))
                .ToList();
        }
        /// <summary>
        /// 获取指定通知提供者的订阅用户
        /// </summary>
        /// <param name="subscriptions">用户订阅列表</param>
        /// <param name="providerName">通知提供者名称</param>
        /// <returns></returns>
        protected virtual List<UserIdentifier> GetProviderSubscribers(
            IEnumerable<NotificationSubscriptionInfo> subscriptions,
            string providerName)
        {
            return subscriptions
                // 未指定通知提供者的订阅对所有提供者生效
                .Where(x => x.Provider.IsNullOrWhiteSpace() ||
                            string.Equals(x.Provider, providerName, StringComparison.OrdinalIgnoreCase))
                .GroupBy(x => x.UserId)
                .Select(group => new UserIdentifier(group.First().UserId, group.First().UserName))
                .ToList();
        }
        /// <summary>
        /// 根据用户订阅的通知提供者过滤通知发布提供者
        /// </summary>
        /// <param name="providers">通知发布提供者</param>
        /// <param name="subscriptions">用户订阅列表</param>
        /// <returns></returns>
        protected virtual IEnumerable<INotificationPublishProvider> FilterProvidersBySubscriptions(
            IEnumerable<INotificationPublishProvider> providers,
            IEnumerable<NotificationSubscriptionInfo> subscriptions)
        {
            var subscriptionList = subscriptions.ToList();

            // 没有任何订阅时不限制提供者,
            // 只要存在未指定通知提供者的订阅, 所有提供者都允许发布
            if (subscriptionList.Count == 0 ||
                subscriptionList.Any(x => x.Provider.IsNullOrWhiteSpace()))
            {
                return providers;
            }

            var subscribedProviders = subscriptionList
                .Where(x => !x.Provider.IsNullOrWhiteSpace())
                .Select(x => x.Provider!)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            return providers.Where(provider => subscribedProviders.Contains(provider.Name));
        }
        /// <summary>
        /// 持久化通知并按订阅的通知提供者发布
        /// </summary>
        /// <param name="notificationInfo">通知实体</param>
        /// <param name="providers">通知发布提供者</param>
        /// <param name="subscriptions">用户订阅列表</param>
        /// <returns></returns>
        protected async virtual Task PublishToSubscribersAsync(
            NotificationInfo notificationInfo,
            IEnumerable<INotificationPublishProvider> providers,
            IEnumerable<NotificationSubscriptionInfo> subscriptions)
        {
            var subscriptionList = subscriptions.ToList();

            // 只使用订阅者订阅的通知提供者
            var publishingProviders = FilterProvidersBySubscriptions(providers, subscriptionList).ToList();

            await PersistentNotificationAsync(
                notificationInfo,
                subscriptionList,
                publishingProviders);

            foreach (var provider in publishingProviders)
            {
                // 每个提供者只发布给订阅了该提供者的用户
                var providerSubscribers = GetProviderSubscribers(subscriptionList, provider.Name);
                if (!providerSubscribers.Any())
                {
                    continue;
                }

                await PublishToSubscriberAsync(provider, notificationInfo, providerSubscribers);
            }
        }
        /// <summary>
        /// 持久化通知并返回订阅用户列表
        /// </summary>
        /// <param name="notificationInfo">通知实体</param>
        /// <param name="subscriptions">用户订阅列表</param>
        /// <param name="sendToProviders">通知发送提供者</param>
        /// <returns>返回订阅者列表</returns>
        protected async Task PersistentNotificationAsync(
            NotificationInfo notificationInfo,
            IEnumerable<NotificationSubscriptionInfo> subscriptions,
            IEnumerable<INotificationPublishProvider> sendToProviders)
        {
            var subscriptionUsers = GetSubscriptionUsers(subscriptions);
            try
            {
                // 持久化通知
                await NotificationStore.InsertNotificationAsync(notificationInfo);

                if (!subscriptionUsers.Any())
                {
                    return;
                }

                // 持久化用户通知
                await NotificationStore.InsertUserNotificationsAsync(notificationInfo, subscriptionUsers.Select(u => u.UserId));

                if (notificationInfo.Lifetime == NotificationLifetime.OnlyOne)
                {
                    // 一次性通知取消用户订阅
                    await NotificationStore.DeleteUserSubscriptionAsync(
                        notificationInfo.TenantId,
                        subscriptionUsers,
                        notificationInfo.Name);
                }
            }
            catch (Exception ex)
            {
                Logger.LogWarning("Failed to persistent notification failed, reason: {message}", ex.Message);

                foreach (var provider in sendToProviders)
                {
                    // 处理持久化失败进入后台队列
                    await ProcessingFailedToQueueAsync(
                        provider,
                        notificationInfo,
                        GetProviderSubscribers(subscriptions, provider.Name));
                }
            }
        }
        /// <summary>
        /// 发布订阅者通知
        /// </summary>
        /// <param name="provider">通知发布者</param>
        /// <param name="notificationInfo">通知信息</param>
        /// <param name="subscriptionUsers">订阅用户列表</param>
        /// <returns></returns>
        protected async Task PublishToSubscriberAsync(
            INotificationPublishProvider provider,
            NotificationInfo notificationInfo,
            IEnumerable<UserIdentifier> subscriptionUsers)
        {
            var sendInfo = OnPublishing(provider, notificationInfo, subscriptionUsers);

            try
            {
                Logger.LogDebug($"Sending notification with provider {provider.Name}");

                if (await provider.CanPublishAsync(notificationInfo))
                {
                    var context = new NotificationPublishContext(notificationInfo, subscriptionUsers);
                    // 发布
                    await provider.PublishAsync(context);

                    sendInfo.Sent(context.Exception);

                    if (context.Exception == null && !context.Reason.IsNullOrWhiteSpace())
                    {
                        sendInfo.Cancel(context.Reason);
                    }

                    Logger.LogDebug($"Send notification {notificationInfo.Name} with provider {provider.Name} was successful");
                }
                else
                {
                    sendInfo.Disbaled();
                }

                await OnPublished(sendInfo);
            }
            catch (Exception ex)
            {
                Logger.LogWarning($"Send notification error with provider {provider.Name}");
                Logger.LogWarning($"Error message:{ex.Message}");
                Logger.LogDebug($"Failed to send notification {notificationInfo.Name}. Try to push notification to background job");
                // 发送失败的消息进入后台队列
                await ProcessingFailedToQueueAsync(provider, notificationInfo, subscriptionUsers);

                try
                {
                    sendInfo.Sent(ex);
                    await OnPublished(sendInfo);
                }
                catch { }
            }
        }
        /// <summary>
        /// 处理失败的消息进入后台队列
        /// </summary>
        /// <remarks>
        /// 注: 如果入队失败,消息将被丢弃.
        /// </remarks>
        /// <param name="provider"></param>
        /// <param name="notificationInfo"></param>
        /// <param name="subscriptionUsers"></param>
        /// <returns></returns>
        protected async Task ProcessingFailedToQueueAsync(
            INotificationPublishProvider provider,
            NotificationInfo notificationInfo,
            IEnumerable<UserIdentifier> subscriptionUsers)
        {
            try
            {
                // 发送失败的消息进入后台队列
                await BackgroundJobManager.EnqueueAsync(
                    new NotificationPublishJobArgs(
                        notificationInfo.GetId(),
                        provider.GetType().AssemblyQualifiedName,
                        subscriptionUsers.ToList(),
                        notificationInfo.TenantId));
            }
            catch (Exception ex)
            {
                Logger.LogWarning("Failed to push to background job, notification will be discarded, error cause: {message}", ex.Message);
            }
        }

        protected virtual NotificationSendInfo OnPublishing(
            INotificationPublishProvider provider,
            NotificationInfo notification, 
            IEnumerable<UserIdentifier> identifiers)
        {
            return new NotificationSendInfo(
                provider.Name,
                Clock.Now,
                notification,
                identifiers);
        }

        protected async Task OnPublished(NotificationSendInfo sendInfo)
        {
            await NotificationStore.InsertSendStateAsync(sendInfo);
        }
    }
}
