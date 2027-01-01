import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { ABP_SIGNALR_RECORD_SEPARATOR } from '@abp/realtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_NOTIFICATION_REALTIME,
  AbpNotificationContentType,
  AbpNotificationLifetime,
  AbpNotificationReadState,
  AbpNotificationRealtimeService,
  AbpNotificationSeverity,
  AbpNotificationType,
  provideAbpNotifications,
  useNotificationRealtime,
  type AbpNotificationInfo,
  type AbpResolvedUserNotification,
} from '../../public-api'

class FakeSocket {
  public readonly send = vi.fn<(options: UniNamespace.SendSocketMessageOptions) => void>(
    () => undefined,
  )
  public readonly close = vi.fn<(options: UniNamespace.CloseSocketOptions) => void>(() => undefined)
  private openListener: (() => void) | undefined
  private messageListener:
    | ((result: UniNamespace.OnSocketMessageCallbackResult) => void)
    | undefined

  public onOpen(callback: () => void): void {
    this.openListener = callback
  }

  public onMessage(callback: (result: UniNamespace.OnSocketMessageCallbackResult) => void): void {
    this.messageListener = callback
  }

  public onClose(_callback: (result: unknown) => void): void {}

  public onError(_callback: (result: UniNamespace.GeneralCallbackResult) => void): void {}

  public emitOpen(): void {
    this.openListener?.()
  }

  public emitMessage(data: unknown): void {
    this.messageListener?.({ data })
  }
}

async function flushPromises(): Promise<void> {
  for (let index = 0; index < 6; index += 1) {
    await Promise.resolve()
  }
}

function createInfo(id: string, title: string): AbpNotificationInfo {
  return {
    id,
    tenantId: null,
    name: 'Task.Assigned',
    creationTime: '2026-01-02T03:04:05Z',
    type: AbpNotificationType.User,
    lifetime: AbpNotificationLifetime.Persistent,
    severity: AbpNotificationSeverity.Info,
    contentType: AbpNotificationContentType.Text,
    data: {
      type: 'TaskNotificationData',
      extraProperties: {
        title,
        message: `Message for ${title}`,
      },
    },
  }
}

function invocation(notification: AbpNotificationInfo): string {
  return `${JSON.stringify({
    type: 1,
    target: 'get-notification',
    arguments: [notification],
  })}${ABP_SIGNALR_RECORD_SEPARATOR}`
}

describe('AbpNotificationRealtimeService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shares the connection, adds the unread state and publishes deserialized notifications', async () => {
    const environment: AbpEnvironment = {
      production: false,
      application: { name: 'ABP' },
      apis: {
        default: { url: 'https://api.example.com' },
        Notifications: { url: 'https://notifications.example.com' },
      },
    }
    const sockets: FakeSocket[] = []
    const connectSocket = vi.fn<(options: UniNamespace.ConnectSocketOption) => FakeSocket>(() => {
      const socket = new FakeSocket()
      sockets.push(socket)
      return socket
    })
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
      connectSocket,
    })
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpNotifications())
    let realtime: ReturnType<typeof useNotificationRealtime> | undefined
    try {
      realtime = useNotificationRealtime()
      expect(realtime.state.value).toBe('disconnected')
      expect(realtime.latestNotification.value).toBeUndefined()
      expect(realtime.error.value).toBeUndefined()
      expect(realtime.isConnected.value).toBe(false)

      const received: AbpResolvedUserNotification[] = []
      const stopListening = realtime.onNotification((notification) => {
        received.push(notification)
      })
      const startPromise = realtime.start({
        accessTokenFactory: () => 'token-1',
        autoReconnect: false,
      })
      await flushPromises()

      expect(connectSocket).toHaveBeenCalledOnce()
      expect(connectSocket.mock.calls[0]?.[0]?.url).toBe(
        'wss://notifications.example.com/signalr-hubs/notifications?access_token=token-1',
      )
      const socket = sockets[0]
      if (!socket) {
        throw new Error('Expected a SocketTask')
      }
      socket.emitOpen()
      socket.emitMessage(`{}${ABP_SIGNALR_RECORD_SEPARATOR}`)
      await startPromise
      expect(realtime.state.value).toBe('connected')
      expect(realtime.isConnected.value).toBe(true)

      const first = createInfo('notification-1', 'First task')
      socket.emitMessage(invocation(first))
      expect(received).toHaveLength(1)
      expect(realtime.latestNotification.value).toMatchObject({
        id: 'notification-1',
        title: 'First task',
        message: 'Message for First task',
        state: AbpNotificationReadState.UnRead,
      })
      expect(realtime.latestNotification.value?.data).toEqual({
        title: 'First task',
        message: 'Message for First task',
      })

      stopListening()
      socket.emitMessage(invocation(createInfo('notification-2', 'Second task')))
      expect(received).toHaveLength(1)
      expect(realtime.latestNotification.value?.id).toBe('notification-2')
      expect(realtime.latestNotification.value?.state).toBe(AbpNotificationReadState.UnRead)

      realtime.stop()
      expect(realtime.state.value).toBe('disconnected')
      expect(realtime.latestNotification.value).toBeUndefined()
      expect(socket.close).toHaveBeenCalled()
    } finally {
      realtime?.stop()
      app.dispose()
    }
  })

  it('registers one shared realtime service in the composition root', () => {
    const environment: AbpEnvironment = {
      production: false,
      application: { name: 'ABP' },
      apis: { default: { url: 'https://api.example.com' } },
    }
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpNotifications())
    try {
      expect(app.resolve(ABP_NOTIFICATION_REALTIME)).toBeInstanceOf(AbpNotificationRealtimeService)
      expect(app.resolve(ABP_NOTIFICATION_REALTIME)).toBe(
        app.resolve(AbpNotificationRealtimeService),
      )
    } finally {
      app.dispose()
    }
  })
})
