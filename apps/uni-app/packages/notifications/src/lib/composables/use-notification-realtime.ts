import { computed } from 'vue'
import type { ComputedRef, ShallowRef } from 'vue'
import { container } from '@abp/core'
import type { AbpSignalRConnectionState } from '@abp/realtime'
import type { AbpResolvedUserNotification } from './use-notification-serializer'
import type { AbpNotificationRealtimeStartOptions } from '../services/notification-realtime.service'
import { ABP_NOTIFICATION_REALTIME } from '../tokens'

export interface UseNotificationRealtimeReturn {
  /** 当前 WebSocket 连接状态。 */
  readonly state: Readonly<ShallowRef<AbpSignalRConnectionState>>
  /** 最近一次收到的通知，已解析标题、内容和说明。 */
  readonly latestNotification: Readonly<ShallowRef<AbpResolvedUserNotification | undefined>>
  /** 连接或协议错误。 */
  readonly error: Readonly<ShallowRef<Error | undefined>>
  readonly isConnected: ComputedRef<boolean>
  /** 启动共享连接；自动重连开启时 Promise 在连接成功或 stop 后结束。 */
  start: (options?: AbpNotificationRealtimeStartOptions) => Promise<void>
  /** 停止共享连接并取消自动重连。 */
  stop: () => void
  /** 订阅解析后的新通知；返回取消监听函数。 */
  onNotification: (listener: (notification: AbpResolvedUserNotification) => void) => () => void
}

/**
 * 即时通知组合式函数。
 * 所有调用方共享 provider 注册的单例服务与同一条 WebSocket 连接。
 */
export function useNotificationRealtime(): UseNotificationRealtimeReturn {
  const realtime = container.resolve(ABP_NOTIFICATION_REALTIME)

  return {
    state: realtime.state$,
    latestNotification: realtime.latestNotification$,
    error: realtime.error$,
    isConnected: computed(() => realtime.state$.value === 'connected'),
    start: (options) => realtime.start(options),
    stop: () => realtime.stop(),
    onNotification: (listener) => realtime.onNotification(listener),
  }
}
