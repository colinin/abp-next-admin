import type { Notification as NotificationInfo } from '@abp/notifications';

import type { NotificationItem } from '@vben/layouts';

import { onMounted, onUnmounted, ref } from 'vue';

import { confirm } from '@vben/common-ui';
import { preferences } from '@vben/preferences';

import { Events, formatToDateTime, useAbpStore, useEventBus } from '@abp/core';
import {
  NotificationNames,
  NotificationReadState,
  NotificationSeverity,
  useMyNotifilersApi,
  useNotifications,
  useNotificationSerializer,
} from '@abp/notifications';

import { NotificationIcons } from '#/constants/icons';
import { useAuthStore } from '#/store';

export function useNotificationListener() {
  const authStore = useAuthStore();
  const abpStore = useAbpStore();
  const notifications = ref<NotificationItem[]>([]);
  const { subscribe, unSubscribe } = useEventBus();
  const { register, release } = useNotifications();
  const { getMyNotifilersApi, markReadStateApi } = useMyNotifilersApi();
  const { deserialize } = useNotificationSerializer();

  /** 处理会话过期事件 */
  function _onSessionExpired(event?: NotificationInfo) {
    if (!event) {
      return;
    }
    const { data, title, message } = event;
    const sessionId = data.SessionId;
    if (sessionId === abpStore.application?.currentUser?.sessionId) {
      stop();
      confirm({
        icon: 'warning',
        title,
        content: message,
        centered: true,
        beforeClose: async () => {
          await authStore.logout();
        },
      });
    }
  }

  /** 处理接收通知事件 */
  function _onNotificationRecevied(event?: NotificationInfo) {
    event && notifications.value.unshift(_mapNofitier(event));
  }

  function _mapNofitier(notification: NotificationInfo): NotificationItem {
    return {
      id: notification.id,
      avatar: _mapNotifierIcon(notification),
      date: formatToDateTime(notification.creationTime),
      title: notification.title,
      message: notification.message,
      state: notification.data,
    };
  }

  function _mapNotifierIcon(notification: NotificationInfo) {
    switch (notification.severity) {
      case NotificationSeverity.Error:
        return NotificationIcons.Error;
      case NotificationSeverity.Fatal:
        return NotificationIcons.Fatal;
      case NotificationSeverity.Success:
        return NotificationIcons.Success;
      case NotificationSeverity.Warn:
        return NotificationIcons.Warn;
      case NotificationSeverity.Info:
      default:
        return NotificationIcons.Info;
    }
  }

  async function _initNotifilers() {
    if (!preferences.widget.notification) {
      return;
    }
    const { items } = await getMyNotifilersApi({
      readState: NotificationReadState.UnRead,
    });
    notifications.value = items.map((item) => {
      const notification = deserialize(item);
      return _mapNofitier(notification);
    });
  }

  async function markNotifierRead(id: number | string) {
    const item = notifications.value.find((item) => item.id === id);
    if (item) {
      await markReadStateApi({
        idList: [String(id)],
        state: NotificationReadState.Read,
      });
      removeNotifier(id);
    }
  }

  async function markAllNotifierRead() {
    await markReadStateApi({
      idList: notifications.value.map((item) => String(item.id)),
      state: NotificationReadState.Read,
    });
    clearNotifier();
  }

  function removeNotifier(id: number | string) {
    notifications.value = notifications.value.filter((item) => item.id !== id);
  }

  function clearNotifier() {
    notifications.value = [];
  }

  function start() {
    subscribe(NotificationNames.SessionExpiration, _onSessionExpired);
    subscribe(Events.NotificationRecevied, _onNotificationRecevied);
    _initNotifilers();
    register();
  }

  function stop() {
    unSubscribe(NotificationNames.SessionExpiration, _onSessionExpired);
    unSubscribe(Events.NotificationRecevied, _onNotificationRecevied);
    release();
  }

  onMounted(start);
  onUnmounted(stop);

  return {
    clearNotifier,
    notifications,
    markNotifierRead,
    markAllNotifierRead,
    removeNotifier,
  };
}
