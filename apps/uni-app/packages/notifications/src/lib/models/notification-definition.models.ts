import type { ExtensibleObject } from '@abp/core'
import {
  AbpNotificationContentType,
  AbpNotificationLifetime,
  AbpNotificationType,
} from './notification.models'

export interface AbpNotificationGroupDefinitionDto extends ExtensibleObject {
  name: string
  displayName?: string
  description?: string
  isStatic: boolean
  allowSubscriptionToClients: boolean
}

export interface AbpNotificationGroupDefinitionCreateOrUpdateDto extends ExtensibleObject {
  displayName: string
  description?: string
  allowSubscriptionToClients?: boolean
}

export interface AbpNotificationGroupDefinitionCreateDto extends AbpNotificationGroupDefinitionCreateOrUpdateDto {
  name: string
}

export type AbpNotificationGroupDefinitionUpdateDto =
  AbpNotificationGroupDefinitionCreateOrUpdateDto

export interface AbpNotificationGroupDefinitionGetListInput {
  filter?: string
}

export interface AbpNotificationDefinitionDto extends ExtensibleObject {
  name: string
  isStatic: boolean
  groupName: string
  displayName?: string
  description?: string
  allowSubscriptionToClients: boolean
  notificationLifetime: AbpNotificationLifetime
  notificationType: AbpNotificationType
  contentType: AbpNotificationContentType
  providers: string[]
  template?: string
}

export interface AbpNotificationDefinitionCreateOrUpdateDto extends ExtensibleObject {
  template?: string
  displayName: string
  description?: string
  allowSubscriptionToClients?: boolean
  notificationLifetime?: AbpNotificationLifetime
  notificationType?: AbpNotificationType
  contentType?: AbpNotificationContentType
  providers?: string[]
}

export interface AbpNotificationDefinitionCreateDto extends AbpNotificationDefinitionCreateOrUpdateDto {
  name: string
  groupName: string
}

export type AbpNotificationDefinitionUpdateDto = AbpNotificationDefinitionCreateOrUpdateDto

export interface AbpNotificationDefinitionGetListInput {
  filter?: string
  groupName?: string
  template?: string
  allowSubscriptionToClients?: boolean
  notificationLifetime?: AbpNotificationLifetime
  notificationType?: AbpNotificationType
  contentType?: AbpNotificationContentType
}
