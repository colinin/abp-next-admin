import { onUnmounted, watch } from 'vue'
import { useDialog } from '@wot-ui/ui'
import { container } from '@abp/core'
import { useI18n } from '@abp/i18n'
import {
  AbpNotificationContentType,
  AbpNotificationSeverity,
  AbpNotificationType,
  useNotificationRealtime,
  type AbpResolvedUserNotification,
} from '@abp/notifications'
import { ABP_OAUTH } from '@abp/oauth'

const NOTIFICATION_DIALOG_SELECTOR = 'abp-notifications'
const MESSAGE_PAGE = '/pages/home/message/index' as const
const NOTIFICATION_DIALOG_ICON_SIZE = 'var(--wot-dialog-icon-size, var(--wot-n-48, 48px))'

type NotificationDialogIconName = 'danger' | 'info' | 'success' | 'warning'

interface NotificationDialogIcon {
  readonly color: string
  readonly name: NotificationDialogIconName
}

function resolveNotificationDialogIcon(severity: AbpNotificationSeverity): NotificationDialogIcon {
  switch (severity) {
    case AbpNotificationSeverity.Success:
      return {
        name: 'success',
        color: 'var(--wot-dialog-success-color, var(--wot-success-main))',
      }
    case AbpNotificationSeverity.Warn:
      return {
        name: 'warning',
        color: 'var(--wot-dialog-warning-color, var(--wot-warning-main))',
      }
    case AbpNotificationSeverity.Error:
    case AbpNotificationSeverity.Fatal:
      return {
        name: 'danger',
        color: 'var(--wot-dialog-error-color, var(--wot-danger-main))',
      }
    case AbpNotificationSeverity.Info:
    default:
      return {
        name: 'info',
        color: 'var(--wot-dialog-primary-color, var(--wot-primary-6))',
      }
  }
}

function resolveNotificationTitle(
  notification: AbpResolvedUserNotification,
  untitled: string,
): string {
  return notification.title.trim() || notification.name || untitled
}

function resolveNotificationMessage(notification: AbpResolvedUserNotification): string {
  let message = notification.message
  if (notification.contentType === AbpNotificationContentType.Text && notification.description) {
    message = notification.description
  }
  return message
}

/**
 * 应用入口的即时通知监听：跟随 OAuth 登录态连接通知 Hub，
 * 收到非服务回调通知时显示全局 Wot Dialog，确认后可进入消息页。
 */
export function useNotificationListener() {
  const oauth = container.resolve(ABP_OAUTH)
  const { t } = useI18n()
  const dialog = useDialog(NOTIFICATION_DIALOG_SELECTOR)
  const realtime = useNotificationRealtime()
  const pendingNotifications: AbpResolvedUserNotification[] = []
  let presenting = false
  let dialogGeneration = 0

  async function presentNext(): Promise<void> {
    if (presenting) {
      return
    }
    const notification = pendingNotifications.shift()
    if (!notification) {
      return
    }
    presenting = true
    const generation = dialogGeneration
    try {
      const icon = resolveNotificationDialogIcon(notification.severity)
      await dialog.alert({
        title: resolveNotificationTitle(notification, t('message.untitled')),
        msg: resolveNotificationMessage(notification),
        icon: icon.name,
        iconProps: {
          size: NOTIFICATION_DIALOG_ICON_SIZE,
          color: icon.color,
        },
        zIndex: 300,
        closeOnClickModal: true,
        confirmButtonText: t('message.view'),
      })
      if (generation === dialogGeneration && oauth.isAuthenticated) {
        uni.switchTab({ url: MESSAGE_PAGE })
      }
    } catch {
      // 点击遮罩关闭 alert 时 Promise 会 reject，无需额外处理。
    } finally {
      if (generation === dialogGeneration) {
        presenting = false
        void presentNext()
      }
    }
  }

  function handleNotification(notification: AbpResolvedUserNotification): void {
    if (notification.type === AbpNotificationType.ServiceCallback || !oauth.isAuthenticated) {
      return
    }
    pendingNotifications.push(notification)
    void presentNext()
  }

  function clearPendingDialogs(): void {
    dialogGeneration += 1
    pendingNotifications.length = 0
    presenting = false
    dialog.close()
  }

  const stopListening = realtime.onNotification(handleNotification)
  const stopAuthWatch = watch(
    oauth.isAuthenticated$,
    (authenticated) => {
      if (authenticated && oauth.getAccessToken()) {
        void realtime
          .start({
            accessTokenFactory: () => oauth.getAccessToken(),
          })
          .catch(() => undefined)
        return
      }
      clearPendingDialogs()
      realtime.stop()
    },
    { immediate: true },
  )

  onUnmounted(() => {
    stopAuthWatch()
    stopListening()
    clearPendingDialogs()
    realtime.stop()
  })

  return {
    dialogSelector: NOTIFICATION_DIALOG_SELECTOR,
  }
}
