import { createToken } from '@abp/core'
import type { AbpMyNotificationService } from '../services/my-notification.service'
import type { AbpMySubscriptionService } from '../services/my-subscription.service'
import type { AbpNotificationDefinitionService } from '../services/notification-definition.service'
import type { AbpNotificationGroupDefinitionService } from '../services/notification-group-definition.service'
import type { AbpNotificationRealtimeService } from '../services/notification-realtime.service'
import type { AbpNotificationSendRecordService } from '../services/notification-send-record.service'
import type { AbpNotificationService } from '../services/notification.service'

export const ABP_NOTIFICATION = createToken<AbpNotificationService>('notifications.notification')
export const ABP_MY_NOTIFICATION = createToken<AbpMyNotificationService>(
  'notifications.my-notification',
)
export const ABP_MY_SUBSCRIPTION = createToken<AbpMySubscriptionService>(
  'notifications.my-subscription',
)
export const ABP_NOTIFICATION_SEND_RECORD = createToken<AbpNotificationSendRecordService>(
  'notifications.send-record',
)
export const ABP_NOTIFICATION_GROUP_DEFINITION = createToken<AbpNotificationGroupDefinitionService>(
  'notifications.group-definition',
)
export const ABP_NOTIFICATION_DEFINITION = createToken<AbpNotificationDefinitionService>(
  'notifications.notification-definition',
)
export const ABP_NOTIFICATION_REALTIME =
  createToken<AbpNotificationRealtimeService>('notifications.realtime')
