import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_MY_NOTIFICATION,
  ABP_MY_SUBSCRIPTION,
  ABP_NOTIFICATION,
  ABP_NOTIFICATION_DEFINITION,
  ABP_NOTIFICATION_GROUP_DEFINITION,
  ABP_NOTIFICATION_REALTIME,
  ABP_NOTIFICATION_SEND_RECORD,
  ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME,
  AbpMyNotificationService,
  AbpMySubscriptionService,
  AbpNotificationDefinitionService,
  AbpNotificationGroupDefinitionService,
  AbpNotificationRealtimeService,
  AbpNotificationSendRecordService,
  AbpNotificationService,
  provideAbpNotifications,
} from '../../public-api'

describe('provideAbpNotifications', () => {
  const environment: AbpEnvironment = {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
  }

  it('registers all notification services and tokens in the composition root', () => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpNotifications())
    try {
      expect(ABP_NOTIFICATIONS_REMOTE_SERVICE_NAME).toBe('Notifications')
      expect(app.modules).toEqual(['@abp/core', '@abp/notifications'])
      expect(app.resolve(ABP_NOTIFICATION)).toBeInstanceOf(AbpNotificationService)
      expect(app.resolve(ABP_NOTIFICATION)).toBe(app.resolve(AbpNotificationService))
      expect(app.resolve(ABP_MY_NOTIFICATION)).toBeInstanceOf(AbpMyNotificationService)
      expect(app.resolve(ABP_MY_NOTIFICATION)).toBe(app.resolve(AbpMyNotificationService))
      expect(app.resolve(ABP_MY_SUBSCRIPTION)).toBeInstanceOf(AbpMySubscriptionService)
      expect(app.resolve(ABP_MY_SUBSCRIPTION)).toBe(app.resolve(AbpMySubscriptionService))
      expect(app.resolve(ABP_NOTIFICATION_SEND_RECORD)).toBeInstanceOf(
        AbpNotificationSendRecordService,
      )
      expect(app.resolve(ABP_NOTIFICATION_SEND_RECORD)).toBe(
        app.resolve(AbpNotificationSendRecordService),
      )
      expect(app.resolve(ABP_NOTIFICATION_GROUP_DEFINITION)).toBeInstanceOf(
        AbpNotificationGroupDefinitionService,
      )
      expect(app.resolve(ABP_NOTIFICATION_GROUP_DEFINITION)).toBe(
        app.resolve(AbpNotificationGroupDefinitionService),
      )
      expect(app.resolve(ABP_NOTIFICATION_DEFINITION)).toBeInstanceOf(
        AbpNotificationDefinitionService,
      )
      expect(app.resolve(ABP_NOTIFICATION_DEFINITION)).toBe(
        app.resolve(AbpNotificationDefinitionService),
      )
      expect(app.resolve(ABP_NOTIFICATION_REALTIME)).toBeInstanceOf(AbpNotificationRealtimeService)
      expect(app.resolve(ABP_NOTIFICATION_REALTIME)).toBe(
        app.resolve(AbpNotificationRealtimeService),
      )
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })
})
