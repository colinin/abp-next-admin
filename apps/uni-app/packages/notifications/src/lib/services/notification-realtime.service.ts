import { ABP_ENVIRONMENT, inject, injectable, withBaseUrl } from '@abp/core'
import type { AbpEnvironmentService } from '@abp/core'
import { AbpSignalRClient } from '@abp/realtime'
import type { AbpSignalRClientOptions, AbpSignalRConnectionState } from '@abp/realtime'
import { shallowRef } from 'vue'
import type { ShallowRef } from 'vue'
import {
  ABP_NOTIFICATION_HUB_METHOD,
  ABP_NOTIFICATION_HUB_PATH,
  ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
} from '../constants'
import { useNotificationSerializer } from '../composables/use-notification-serializer'
import type { AbpResolvedUserNotification } from '../composables/use-notification-serializer'
import {
  AbpNotificationReadState,
  type AbpNotificationInfo,
  type AbpUserNotificationDto,
} from '../models'

/** 启动通知实时连接时可覆盖 Hub、API 名称与底层客户端参数。 */
export interface AbpNotificationRealtimeStartOptions extends Omit<
  AbpSignalRClientOptions,
  'url' | 'accessTokenFactory'
> {
  /** 每次建立连接或重连时读取访问令牌。 */
  accessTokenFactory?: AbpSignalRClientOptions['accessTokenFactory']
  /** 访问通知 Hub 时使用的 ABP API 名称，默认 Notifications。 */
  apiName?: string
  /** Hub 地址，默认 /signalr-hubs/notifications。 */
  hubUrl?: string
  /** 服务端推送通知的方法名，默认 get-notification。 */
  methodName?: string
}

/** SignalR 反序列化后的通知载荷；按 Hub 约定直接补充未读状态，不校验业务字段。 */
function toUserNotification(payload: unknown): AbpUserNotificationDto {
  // SignalR 通知载荷按 Hub 约定解释，不在客户端校验字段。
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Notification payload follows the Hub contract; no field validation by design.
  const info = payload as AbpNotificationInfo
  return {
    ...info,
    data: info.data,
    state: AbpNotificationReadState.UnRead,
  }
}

/**
 * 当前用户的即时通知服务。
 *
 * 通过 @abp/realtime 的 SignalR 客户端连接通知 Hub；连接、重连与状态由单例服务维护，
 * 页面和应用入口共享同一个 WebSocket。服务不直接依赖 OAuth，访问令牌由调用方传入。
 */
@injectable()
export class AbpNotificationRealtimeService {
  private readonly notificationListeners = new Set<
    (notification: AbpResolvedUserNotification) => void
  >()
  private readonly stateRef = shallowRef<AbpSignalRConnectionState>('disconnected')
  private readonly latestNotificationRef = shallowRef<AbpResolvedUserNotification | undefined>(
    undefined,
  )
  private readonly errorRef = shallowRef<Error | undefined>(undefined)
  private readonly serializer: ReturnType<typeof useNotificationSerializer>
  private client: AbpSignalRClient | undefined

  public constructor(@inject(ABP_ENVIRONMENT) private readonly environment: AbpEnvironmentService) {
    this.serializer = useNotificationSerializer()
  }

  public get state$(): Readonly<ShallowRef<AbpSignalRConnectionState>> {
    return this.stateRef
  }

  public get latestNotification$(): Readonly<ShallowRef<AbpResolvedUserNotification | undefined>> {
    return this.latestNotificationRef
  }

  public get error$(): Readonly<ShallowRef<Error | undefined>> {
    return this.errorRef
  }

  /**
   * 启动共享连接。自动重连开启时，首次连接失败会持续重试，
   * 返回的 Promise 在连接成功或调用 stop 后结束。
   */
  public start(options: AbpNotificationRealtimeStartOptions = {}): Promise<void> {
    if (this.client) {
      return this.client.start()
    }

    const {
      accessTokenFactory,
      apiName = ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
      hubUrl = ABP_NOTIFICATION_HUB_PATH,
      methodName = ABP_NOTIFICATION_HUB_METHOD,
      ...clientOptions
    } = options
    const client = new AbpSignalRClient({
      ...clientOptions,
      accessTokenFactory,
      url: () => withBaseUrl(this.environment.getApiUrl(apiName), hubUrl),
    })

    client.onStateChange((state) => {
      this.stateRef.value = state
      if (state === 'connected') {
        this.errorRef.value = undefined
      }
    })
    client.onError((error) => {
      this.errorRef.value = error
    })
    client.on(methodName, (payload) => {
      const notification = this.serializer.deserialize(toUserNotification(payload))
      this.latestNotificationRef.value = notification
      for (const listener of this.notificationListeners) {
        try {
          listener(notification)
        } catch (error) {
          console.error('[abp.notifications] realtime listener failed.', error)
        }
      }
    })

    this.errorRef.value = undefined
    this.client = client
    return client.start()
  }

  /** 停止共享连接并清空本次会话的实时通知。 */
  public stop(): void {
    this.client?.stop()
    this.client = undefined
    this.latestNotificationRef.value = undefined
    this.errorRef.value = undefined
    if (this.stateRef.value !== 'disconnected') {
      this.stateRef.value = 'disconnected'
    }
  }

  /** 监听解析后的新通知；返回取消监听函数。 */
  public onNotification(listener: (notification: AbpResolvedUserNotification) => void): () => void {
    this.notificationListeners.add(listener)
    return () => this.notificationListeners.delete(listener)
  }
}
