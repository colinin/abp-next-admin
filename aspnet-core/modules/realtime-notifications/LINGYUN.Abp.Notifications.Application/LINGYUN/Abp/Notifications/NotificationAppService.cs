using LINGYUN.Abp.Notifications.Permissions;
using Microsoft.AspNetCore.Authorization;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.TextTemplating;

namespace LINGYUN.Abp.Notifications;

[Authorize]
public class NotificationAppService : AbpNotificationsApplicationServiceBase, INotificationAppService
{
    protected ITemplateContentProvider TemplateContentProvider { get; }
    protected INotificationSender NotificationSender { get; }
    protected INotificationDefinitionManager NotificationDefinitionManager { get; }
    protected INotificationPublishProviderManager NotificationPublishProviderManager { get; }

    public NotificationAppService(
        INotificationSender notificationSender,
        ITemplateContentProvider templateContentProvider,
        INotificationDefinitionManager notificationDefinitionManager,
        INotificationPublishProviderManager notificationPublishProviderManager)
    {
        NotificationSender = notificationSender;
        TemplateContentProvider = templateContentProvider;
        NotificationDefinitionManager = notificationDefinitionManager;
        NotificationPublishProviderManager = notificationPublishProviderManager;
    }

    public virtual Task<ListResultDto<NameValue<string>>> GetAssignableProvidersAsync()
    {
        var providerNames = NotificationPublishProviderManager.Providers.Select(x => x.Name);

        return Task.FromResult(new ListResultDto<NameValue<string>>(
            providerNames.Select(name =>
            {
                var provider = new NameValue<string>(name, name);
                var displayName = L[$"Providers:{name}"];
                if (!displayName.ResourceNotFound)
                {
                    provider.Name = displayName.Value;
                }
                return provider;
            }).ToList()));
    }

    public async virtual Task<ListResultDto<NotificationGroupDto>> GetAssignableNotifiersAsync()
    {
        var groups = new List<NotificationGroupDto>();
        var defineGroups = await NotificationDefinitionManager.GetGroupsAsync();

        foreach (var group in defineGroups)
        {
            if (!group.AllowSubscriptionToClients)
            {
                continue;
            }
            var notificationGroup = new NotificationGroupDto
            {
                Name = group.Name,
                DisplayName = group.DisplayName.Localize(StringLocalizerFactory)
            };

            foreach (var notification in group.Notifications)
            {
                if (!notification.AllowSubscriptionToClients)
                {
                    continue;
                }

                var notificationChildren = new NotificationDto
                {
                    Name = notification.Name,
                    DisplayName = notification.DisplayName.Localize(StringLocalizerFactory),
                    Description = notification.Description?.Localize(StringLocalizerFactory) ?? notification.Name,
                    Lifetime = notification.NotificationLifetime,
                    Type = notification.NotificationType,
                    ContentType = notification.ContentType,
                    Providers = notification.Providers
                };

                notificationGroup.Notifications.Add(notificationChildren);
            }

            groups.Add(notificationGroup);
        }

        return new ListResultDto<NotificationGroupDto>(groups);
    }

    public async virtual Task<ListResultDto<NotificationTemplateDto>> GetAssignableTemplatesAsync()
    {
        var templates = new List<NotificationTemplateDto>();
        var notifications = (await NotificationDefinitionManager
            .GetNotificationsAsync())
            .Where(n => n.Template != null);

        foreach (var notification in notifications)
        {
            if (!notification.AllowSubscriptionToClients)
            {
                continue;
            }

            templates.Add(
                new NotificationTemplateDto
                {
                    Name = notification.Name,
                    Culture = CultureInfo.CurrentCulture.Name,
                    Title = notification.DisplayName.Localize(StringLocalizerFactory),
                    Description = notification.Description?.Localize(StringLocalizerFactory)?.Value,
                });
        }

        return new ListResultDto<NotificationTemplateDto>(templates);
    }

    [Authorize(NotificationsPermissions.Notification.Send)]
    public async virtual Task SendAsync(NotificationSendDto input)
    {
        var notificationData = new NotificationData();
        notificationData.ExtraProperties.AddIfNotContains(input.Data);

        await NotificationSender
            .SendNofiterAsync(
                name: input.Name,
                data: notificationData,
                users: input.ToUsers,
                tenantId: CurrentTenant.Id,
                severity: input.Severity);
    }

    [Authorize(NotificationsPermissions.Notification.Send)]
    public async virtual Task SendTemplateAsync(NotificationTemplateSendDto input)
    {
        var notificationTemplate = new NotificationTemplate(
                input.Name,
                culture: input.Culture ?? CultureInfo.CurrentCulture.Name,
                formUser: CurrentUser.Name ?? CurrentUser.UserName,
                data: input.Data);

        await NotificationSender
            .SendNofiterAsync(
                name: input.Name,
                template: notificationTemplate,
                users: input.ToUsers,
                tenantId: CurrentTenant.Id,
                severity: input.Severity);
    }

    protected async virtual Task<NotificationDefinition> GetNotificationDefinition(string name)
    {
        return await NotificationDefinitionManager.GetAsync(name);
    }
}
