using LINGYUN.Abp.Dynamic.Definitions;
using Microsoft.Extensions.Options;
using Shouldly;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.Localization;
using Xunit;

namespace LINGYUN.Abp.Notifications
{
    public class NotificationDefinitionManager_Tests : AbpNotificationsTestsBase
    {
        private readonly IStaticNotificationDefinitionStore _staticStore;

        public NotificationDefinitionManager_Tests()
        {
            _staticStore = GetRequiredService<IStaticNotificationDefinitionStore>();
        }

        [Fact]
        public async Task MergeGroupDefinition_Should_Merge_Group_Properties()
        {
            var context = new NotificationDefinitionContext();
            var dynamicGroup = context.AddGroup(
                NotificationsTestsNames.GroupName,
                new FixedLocalizableString("Dynamic Group"),
                new FixedLocalizableString("Dynamic Description"),
                allowSubscriptionToClients: true);
            dynamicGroup.AddNotification(
                "Abp.NotificationTests.Dynamic",
                new FixedLocalizableString("Dynamic Notification"),
                allowSubscriptionToClients: true);
            dynamicGroup["TestProperty"] = "TestValue";

            var options = new AbpDynamicDefinitionsOptions();
            options.MapStrategy<NotificationGroupDefinition>(DynamicDefinitionStrategy.Merge);
            options.MapStrategy<NotificationDefinition>(DynamicDefinitionStrategy.Merge);

            var manager = new NotificationDefinitionManager(
                _staticStore,
                new FakeDynamicNotificationDefinitionStore(dynamicGroup),
                Options.Create(options));

            var groups = await manager.GetGroupsAsync();
            var mergedGroup = groups.First(group => group.Name == NotificationsTestsNames.GroupName);

            mergedGroup.DisplayName.ShouldBeOfType<FixedLocalizableString>()
                .Value.ShouldBe("Dynamic Group");
            mergedGroup.Description.ShouldNotBeNull();
            mergedGroup.Description.ShouldBeOfType<FixedLocalizableString>()
                .Value.ShouldBe("Dynamic Description");
            mergedGroup.AllowSubscriptionToClients.ShouldBeTrue();
            mergedGroup["TestProperty"].ShouldBe("TestValue");
            mergedGroup.GetNotificationOrNull("Abp.NotificationTests.Dynamic").ShouldNotBeNull();
        }

        private class FakeDynamicNotificationDefinitionStore : IDynamicNotificationDefinitionStore
        {
            private readonly NotificationGroupDefinition _group;

            public FakeDynamicNotificationDefinitionStore(NotificationGroupDefinition group)
            {
                _group = group;
            }

            public Task<NotificationDefinition> GetOrNullAsync(string name)
            {
                return Task.FromResult(_group.GetNotificationOrNull(name));
            }

            public Task<IReadOnlyList<NotificationDefinition>> GetNotificationsAsync()
            {
                return Task.FromResult(_group.Notifications);
            }

            public Task<NotificationGroupDefinition> GetGroupOrNullAsync(string name)
            {
                return Task.FromResult(_group.Name == name ? _group : null);
            }

            public Task<IReadOnlyList<NotificationGroupDefinition>> GetGroupsAsync()
            {
                return Task.FromResult<IReadOnlyList<NotificationGroupDefinition>>(
                    new List<NotificationGroupDefinition> { _group });
            }
        }
    }
}
