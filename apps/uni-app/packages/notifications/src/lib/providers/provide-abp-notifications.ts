import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import { AbpMyNotificationService } from '../services/my-notification.service'
import { AbpMySubscriptionService } from '../services/my-subscription.service'
import { AbpNotificationDefinitionService } from '../services/notification-definition.service'
import { AbpNotificationGroupDefinitionService } from '../services/notification-group-definition.service'
import { AbpNotificationRealtimeService } from '../services/notification-realtime.service'
import { AbpNotificationSendRecordService } from '../services/notification-send-record.service'
import { AbpNotificationService } from '../services/notification.service'
import {
  ABP_MY_NOTIFICATION,
  ABP_MY_SUBSCRIPTION,
  ABP_NOTIFICATION,
  ABP_NOTIFICATION_DEFINITION,
  ABP_NOTIFICATION_GROUP_DEFINITION,
  ABP_NOTIFICATION_REALTIME,
  ABP_NOTIFICATION_SEND_RECORD,
} from '../tokens/notifications.token'

/**
 * 启用 @abp/notifications：通知、当前用户通知、订阅、发送记录、
 * 通知分组定义与通知定义的 HTTP 代理。
 *
 * 用法：createAbpApp(provideAbpCore(...), provideAbpNotifications())
 */
export function provideAbpNotifications(): AbpModule {
  const providers: AbpProvider[] = [
    { provide: AbpNotificationService, useClass: AbpNotificationService },
    { provide: ABP_NOTIFICATION, useExisting: AbpNotificationService },
    { provide: AbpMyNotificationService, useClass: AbpMyNotificationService },
    { provide: ABP_MY_NOTIFICATION, useExisting: AbpMyNotificationService },
    { provide: AbpMySubscriptionService, useClass: AbpMySubscriptionService },
    { provide: ABP_MY_SUBSCRIPTION, useExisting: AbpMySubscriptionService },
    { provide: AbpNotificationSendRecordService, useClass: AbpNotificationSendRecordService },
    {
      provide: ABP_NOTIFICATION_SEND_RECORD,
      useExisting: AbpNotificationSendRecordService,
    },
    {
      provide: AbpNotificationGroupDefinitionService,
      useClass: AbpNotificationGroupDefinitionService,
    },
    {
      provide: ABP_NOTIFICATION_GROUP_DEFINITION,
      useExisting: AbpNotificationGroupDefinitionService,
    },
    { provide: AbpNotificationDefinitionService, useClass: AbpNotificationDefinitionService },
    {
      provide: ABP_NOTIFICATION_DEFINITION,
      useExisting: AbpNotificationDefinitionService,
    },
    { provide: AbpNotificationRealtimeService, useClass: AbpNotificationRealtimeService },
    { provide: ABP_NOTIFICATION_REALTIME, useExisting: AbpNotificationRealtimeService },
  ]
  return defineAbpModule({ name: '@abp/notifications', providers })
}
