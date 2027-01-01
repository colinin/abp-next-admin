<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import { useDialog, useToast } from '@wot-ui/ui'
import { ABP_TIME, container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import {
  AbpNotificationReadState,
  useMyNotifications,
  useNotificationContent,
  useNotificationRealtime,
  type AbpResolvedUserNotification,
} from '@abp/notifications'

const { t } = useI18n()
const toast = useToast()
const detailDialog = useDialog()
const timeService = container.resolve(ABP_TIME)
const { resolveContent } = useNotificationContent()
const scrollIntoView = ref('')
const activeNotification = ref<AbpResolvedUserNotification>()
const {
  notifications,
  loading,
  error,
  currentPage,
  pageSize,
  total,
  readState,
  sorting,
  refresh,
  changePage,
  setReadState,
  setSorting,
  markAsRead,
} = useMyNotifications()
const realtime = useNotificationRealtime()
let pageVisible = false

const readStateOptions = computed(() => [
  { label: t('message.filter.unread'), value: AbpNotificationReadState.UnRead },
  { label: t('message.filter.read'), value: AbpNotificationReadState.Read },
  { label: t('message.filter.all'), value: 'all' },
])

const sortingOptions = computed(() => [
  { label: t('message.sort.none'), value: 'none' },
  { label: t('message.sort.latest'), value: 'creationTime desc' },
  { label: t('message.sort.earliest'), value: 'creationTime asc' },
])

const loadFailed = computed(() => Boolean(error.value))
const detailContent = computed(() =>
  activeNotification.value ? resolveContent(activeNotification.value) : undefined,
)
const emptyText = computed(() => {
  if (readState.value === 'all') {
    return t('message.empty')
  }
  return readState.value === AbpNotificationReadState.UnRead
    ? t('message.emptyUnread')
    : t('message.emptyRead')
})

function formatDateTime(value: string): string {
  return timeService.format(value, 'yyyy-LL-dd HH:mm') || value
}

function isUnread(notification: AbpResolvedUserNotification): boolean {
  return notification.state === AbpNotificationReadState.UnRead
}

function notificationTitle(notification: AbpResolvedUserNotification): string {
  return notification.title || notification.name || t('message.untitled')
}

function resetMessageScroll(): void {
  scrollIntoView.value = ''
  void nextTick(() => {
    scrollIntoView.value = 'message-list-top'
  })
}

async function runNotificationRequest(
  request: () => Promise<void>,
  options: { errorMessageKey?: string; resetScroll?: boolean } = {},
): Promise<void> {
  try {
    await request()
  } catch {
    toast.error({ msg: t(options.errorMessageKey ?? 'message.loadFailed') })
  } finally {
    if (options.resetScroll) {
      resetMessageScroll()
    }
  }
}

function reload(): void {
  void runNotificationRequest(refresh)
}

function handlePageChange(page: number): void {
  void runNotificationRequest(() => changePage(page), { resetScroll: true })
}

function handleReadStateChange(value: string | number): void {
  void runNotificationRequest(() => setReadState(value), { resetScroll: true })
}

function handleSortingChange(value: string | number): void {
  void runNotificationRequest(() => setSorting(value), { resetScroll: true })
}

function handleNotificationClick(notification: AbpResolvedUserNotification): void {
  activeNotification.value = notification
  void detailDialog
    .alert({
      title: notificationTitle(notification),
      zIndex: 100,
      closeOnClickModal: true,
      confirmButtonText: t('common.close'),
    })
    .catch(() => undefined)
  if (!isUnread(notification)) {
    return
  }
  void runNotificationRequest(() => markAsRead(notification), {
    errorMessageKey: 'message.markReadFailed',
  })
}

const stopRealtimeNotification = realtime.onNotification(() => {
  if (pageVisible) {
    reload()
  }
})

onShow(() => {
  pageVisible = true
  reload()
})
onHide(() => {
  pageVisible = false
})
onUnmounted(() => {
  pageVisible = false
  stopRealtimeNotification()
})
</script>

<template>
  <view>
    <view
      style="
        display: flex;
        flex-direction: column;
        height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px));
        overflow: hidden;
      "
    >
      <wd-navbar :title="t('tabbar.message')" safe-area-inset-top />
      <wd-drop-menu>
        <wd-drop-menu-item
          :model-value="readState"
          :options="readStateOptions"
          @change="handleReadStateChange($event.value)"
        />
        <wd-drop-menu-item
          :model-value="sorting"
          :options="sortingOptions"
          @change="handleSortingChange($event.value)"
        />
      </wd-drop-menu>

      <view style="flex: 1; min-height: 0; overflow: hidden">
        <scroll-view scroll-y :scroll-into-view="scrollIntoView" style="height: 100%">
          <view id="message-list-top" />
          <template v-if="loading && notifications.length === 0">
            <wd-gap :height="120" />
            <wd-loading :text="t('message.loading')" />
          </template>
          <template v-else-if="loadFailed && notifications.length === 0">
            <wd-gap :height="80" />
            <wd-empty :tip="t('message.loadFailed')">
              <template #bottom>
                <wd-gap :height="20" />
                <wd-button type="primary" size="small" variant="plain" @click="reload">
                  {{ t('message.retry') }}
                </wd-button>
              </template>
            </wd-empty>
          </template>
          <template v-else-if="notifications.length === 0">
            <wd-gap :height="80" />
            <wd-empty :tip="emptyText" />
          </template>
          <template v-else>
            <wd-gap :height="16" />
            <wd-card
              v-for="notification in notifications"
              :key="notification.id"
              :title="notificationTitle(notification)"
              @click="handleNotificationClick(notification)"
            >
              <wd-text
                v-if="notification.message"
                :text="notification.message"
                size="26rpx"
                line-height="42rpx"
                color="var(--wot-text-secondary)"
              />
              <template v-if="notification.description">
                <wd-gap :height="8" />
                <wd-text
                  :text="notification.description"
                  size="24rpx"
                  line-height="38rpx"
                  color="var(--wot-text-auxiliary)"
                />
              </template>
              <template #footer>
                <wd-row justify="space-between" align="middle" custom-style="width: 100%">
                  <wd-tag
                    :type="isUnread(notification) ? 'primary' : 'default'"
                    size="small"
                    variant="light"
                    round
                  >
                    {{
                      isUnread(notification) ? t('message.filter.unread') : t('message.filter.read')
                    }}
                  </wd-tag>
                  <wd-text
                    :text="formatDateTime(notification.creationTime)"
                    size="22rpx"
                    color="var(--wot-text-auxiliary)"
                  />
                </wd-row>
              </template>
            </wd-card>

            <wd-pagination
              :model-value="currentPage"
              :total="total"
              :page-size="pageSize"
              :prev-text="t('message.previous')"
              :next-text="t('message.next')"
              @change="handlePageChange($event.value)"
            />
          </template>
        </scroll-view>
      </view>
    </view>

    <wd-dialog>
      <view style="text-align: left">
        <wd-text
          v-if="activeNotification"
          :text="formatDateTime(activeNotification.creationTime)"
          size="22rpx"
          color="var(--wot-text-auxiliary)"
        />
        <template v-if="activeNotification?.description">
          <wd-gap :height="16" />
          <wd-text
            :text="activeNotification.description"
            size="24rpx"
            line-height="38rpx"
            color="var(--wot-text-auxiliary)"
          />
        </template>
        <wd-gap :height="16" />
        <wd-rich-text v-if="detailContent?.richText" :content="detailContent.html" selectable />
        <wd-text
          v-else
          :text="detailContent?.text ?? ''"
          size="28rpx"
          line-height="46rpx"
          color="var(--wot-text-main)"
        />
      </view>
    </wd-dialog>
    <wd-toast :z-index="200" />
  </view>
</template>
