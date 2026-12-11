<script setup lang="ts">
import type { NotificationProviderDto } from '@abp/notifications';

import { computed, onMounted, ref } from 'vue';

import { $t } from '@vben/locales';

import { useNotifications } from '@abp/core';
import { useMySubscribesApi, useNotificationsApi } from '@abp/notifications';
import {
  Card,
  Collapse,
  CollapsePanel,
  List,
  ListItem,
  ListItemMeta,
  Skeleton,
  Switch,
  TabPane,
  Tabs,
} from 'ant-design-vue';

const { toastSuccess } = useNotifications();

interface NotificationItem {
  description?: string;
  displayName: string;
  name: string;
  /** 通知提供者, 为空表示所有通知提供者都可以发布通知 */
  providers: string[];
}

interface NotificationGroup {
  displayName: string;
  name: string;
  notifications: NotificationItem[];
}

interface ProviderTab {
  key: string;
  label: string;
  value: string;
}

/**
 * 订阅了所有通知提供者的记录标识
 */
const ALL_PROVIDERS = '*';

const { getMySubscribesApi, subscribeApi, unSubscribeApi } =
  useMySubscribesApi();
const { getAssignableNotifiersApi, getAssignableProvidersApi } =
  useNotificationsApi();

const loading = ref(false);
const activeProvider = ref('');
const providers = ref<NotificationProviderDto[]>([]);
const notificationGroups = ref<NotificationGroup[]>([]);
/**
 * 通知名称 -> 已订阅的通知提供者列表
 * @description ALL_PROVIDERS 表示订阅了所有通知提供者
 */
const subscriptions = ref<Record<string, string[]>>({});
const pendingKey = ref('');

const providerTabs = computed((): ProviderTab[] => {
  if (providers.value.length === 0) {
    return [
      {
        key: '__all__',
        label: $t('abp.account.settings.allProviders'),
        value: '',
      },
    ];
  }
  return providers.value.map((provider) => ({
    key: provider.value,
    label: provider.name || provider.value,
    value: provider.value,
  }));
});

async function onInit() {
  try {
    loading.value = true;
    const [subRes, notifierRes, providerRes] = await Promise.all([
      getMySubscribesApi(),
      getAssignableNotifiersApi(),
      getAssignableProvidersApi(),
    ]);

    providers.value = providerRes.items;
    activeProvider.value = providerTabs.value[0]?.key ?? '';

    notificationGroups.value = notifierRes.items.map((group) => ({
      displayName: group.displayName,
      name: group.name,
      notifications: group.notifications.map((notification) => ({
        description: notification.description,
        displayName: notification.displayName,
        name: notification.name,
        providers: notification.providers ?? [],
      })),
    }));

    const subscribeMap: Record<string, string[]> = {};
    subRes.items.forEach((item) => {
      const providerNames =
        subscribeMap[item.name] ?? (subscribeMap[item.name] = []);
      providerNames.push(item.provider ?? ALL_PROVIDERS);
    });
    subscriptions.value = subscribeMap;
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

function isSubscribed(notificationName: string, providerName: string): boolean {
  const providerNames = subscriptions.value[notificationName] ?? [];
  return (
    providerNames.includes(ALL_PROVIDERS) ||
    providerNames.includes(providerName)
  );
}

/**
 * 获取指定通知提供者可以发布的通知
 */
function getProviderNotifications(
  group: NotificationGroup,
  providerName: string,
): NotificationItem[] {
  if (!providerName) {
    return group.notifications;
  }
  return group.notifications.filter(
    (notification) =>
      notification.providers.length === 0 ||
      notification.providers.some(
        (provider) => provider.toLowerCase() === providerName.toLowerCase(),
      ),
  );
}

/**
 * 获取指定通知提供者的通知分组
 */
function getProviderGroups(providerName: string): NotificationGroup[] {
  return notificationGroups.value
    .map((group) => ({
      ...group,
      notifications: getProviderNotifications(group, providerName),
    }))
    .filter((group) => group.notifications.length > 0);
}

function isPending(notificationName: string, providerName: string): boolean {
  return pendingKey.value === `${notificationName}:${providerName}`;
}

/**
 * 重新获取用户的订阅数据
 * @description 订阅所有提供者/取消单个提供者时, 后端会转换订阅记录, 需要刷新
 */
async function refreshSubscriptions() {
  const subRes = await getMySubscribesApi();
  const subscribeMap: Record<string, string[]> = {};
  subRes.items.forEach((item) => {
    const providerNames =
      subscribeMap[item.name] ?? (subscribeMap[item.name] = []);
    providerNames.push(item.provider ?? ALL_PROVIDERS);
  });
  subscriptions.value = subscribeMap;
}

async function onToggle(
  notification: NotificationItem,
  providerName: string,
  checked: boolean,
) {
  const previous = subscriptions.value;
  pendingKey.value = `${notification.name}:${providerName}`;

  try {
    if (providers.value.length === 0) {
      // 没有可用的通知提供者时, 退化为订阅所有通知提供者
      if (checked) {
        await subscribeApi(notification.name);
      } else {
        await unSubscribeApi(notification.name);
      }
    } else if (checked) {
      // 当前通知可用的通知提供者
      const availableProviders = providers.value
        .map((provider) => provider.value)
        .filter(
          (value) =>
            notification.providers.length === 0 ||
            notification.providers.some(
              (provider) => provider.toLowerCase() === value.toLowerCase(),
            ),
        );
      const currentProviders = availableProviders.filter((value) =>
        isSubscribed(notification.name, value),
      );
      const nextProviders = Array.from(
        new Set([...currentProviders, providerName]),
      );

      if (nextProviders.length === availableProviders.length) {
        // 所有可用提供者都已订阅, 直接订阅所有通知提供者
        await subscribeApi(notification.name);
      } else {
        await subscribeApi(notification.name, providerName);
      }
    } else {
      // 取消指定提供者的订阅;
      // 若用户订阅了所有提供者, 后端会转换为订阅其余提供者
      await unSubscribeApi(notification.name, providerName);
    }

    await refreshSubscriptions();
    toastSuccess($t('AbpUi.SavedSuccessfully'));
  } catch (error) {
    console.error(error);
    // 提交失败时回滚
    subscriptions.value = previous;
  } finally {
    pendingKey.value = '';
  }
}

onMounted(() => {
  onInit();
});
</script>

<template>
  <Card :title="$t('abp.account.settings.noticeSettings')">
    <Skeleton v-if="loading" active :paragraph="{ rows: 6 }" />
    <Tabs v-else v-model:active-key="activeProvider">
      <TabPane
        v-for="provider in providerTabs"
        :key="provider.key"
        :tab="provider.label"
      >
        <Collapse>
          <CollapsePanel
            v-for="group in getProviderGroups(provider.value)"
            :key="group.name"
            :header="group.displayName"
          >
            <List>
              <template
                v-for="notification in group.notifications"
                :key="notification.name"
              >
                <ListItem>
                  <template #actions>
                    <Switch
                      :checked="isSubscribed(notification.name, provider.value)"
                      :loading="isPending(notification.name, provider.value)"
                      @change="
                        (checked) =>
                          onToggle(
                            notification,
                            provider.value,
                            Boolean(checked),
                          )
                      "
                    />
                  </template>
                  <ListItemMeta>
                    <template #title>
                      {{ notification.displayName }}
                    </template>
                    <template #description>
                      <div>{{ notification.description }}</div>
                    </template>
                  </ListItemMeta>
                </ListItem>
              </template>
            </List>
          </CollapsePanel>
        </Collapse>
      </TabPane>
    </Tabs>
  </Card>
</template>

<style scoped></style>
