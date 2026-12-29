import type {
  AbpDictionary,
  AbpEntityDto,
  AbpExtensibleObject,
  AbpPagedAndSortedResultRequestDto,
} from './common.models'

export enum AbpNotificationContentType {
  Text = 0,
  Html = 1,
  Markdown = 2,
  Json = 3,
}

export enum AbpNotificationLifetime {
  Persistent = 0,
  OnlyOne = 1,
}

export enum AbpNotificationReadState {
  Read = 0,
  UnRead = 1,
}

export enum AbpNotificationSendState {
  None = 0,
  Disabled = 1,
  Sent = 2,
  Failed = 3,
}

export enum AbpNotificationSeverity {
  Success = 0,
  Info = 10,
  Warn = 20,
  Error = 30,
  Fatal = 40,
}

export enum AbpNotificationType {
  Application = 0,
  System = 10,
  User = 20,
  ServiceCallback = 30,
}

export interface AbpNotificationData extends AbpExtensibleObject {
  readonly type?: string
}

export interface AbpUserIdentifier {
  userId: string
  userName?: string
}

export interface AbpNotificationDto {
  name: string
  displayName?: string
  description?: string
  lifetime: AbpNotificationLifetime
  type: AbpNotificationType
  contentType: AbpNotificationContentType
  providers: string[]
}

export interface AbpNotificationGroupDto {
  name: string
  displayName?: string
  notifications: AbpNotificationDto[]
}

export interface AbpNotificationTemplateDto {
  name: string
  description?: string
  title?: string
  content?: string
  culture?: string
}

export interface AbpNotificationMarkReadStateInput {
  idList: string[]
  state?: AbpNotificationReadState
}

export interface AbpUserNotificationDto {
  name: string
  id: string
  data: AbpNotificationData
  creationTime: string
  type: AbpNotificationType
  lifetime: AbpNotificationLifetime
  severity: AbpNotificationSeverity
  state: AbpNotificationReadState
  contentType: AbpNotificationContentType
}

export interface AbpUserNotificationGetByPagedDto extends AbpPagedAndSortedResultRequestDto {
  filter?: string
  readState?: AbpNotificationReadState
  beginCreationTime?: string
  endCreationTime?: string
}

export interface AbpNotificationSendDto {
  name: string
  data?: AbpDictionary
  culture?: string
  toUsers?: AbpUserIdentifier[]
  severity?: AbpNotificationSeverity
}

export type AbpNotificationTemplateSendDto = AbpNotificationSendDto

export interface AbpNotificationSendRecordDto extends AbpEntityDto {
  provider: string
  sendTime: string
  userId: string
  userName: string
  state: AbpNotificationSendState
  reason?: string
  notification: AbpUserNotificationDto
}

export interface AbpNotificationSendRecordGetPagedListInput extends AbpPagedAndSortedResultRequestDto {
  provider?: string
  beginSendTime?: string
  endSendTime?: string
  userId?: string
  notificationName?: string
  state?: AbpNotificationSendState
}
