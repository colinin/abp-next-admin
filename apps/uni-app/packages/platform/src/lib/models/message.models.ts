import type { AbpAuditedEntityDto, AbpPagedAndSortedResultRequestDto } from './common.models'

export enum AbpMessageStatus {
  Pending = -1,
  Sent = 0,
  Failed = 10,
}

export enum AbpMailPriority {
  Low = 1,
  Normal = 0,
  High = 2,
}

export interface AbpMessageDto extends AbpAuditedEntityDto {
  userId?: string
  sender?: string
  provider?: string
  receiver: string
  content: string
  sendTime?: string
  sendCount: number
  status: AbpMessageStatus
  reason?: string
}

export interface AbpEmailMessageAttachmentDto {
  name: string
  blobName: string
  size: number
}

export interface AbpEmailMessageHeaderDto {
  key: string
  value: string
}

export interface AbpEmailMessageDto extends AbpMessageDto {
  from?: string
  subject?: string
  isBodyHtml: boolean
  cc?: string
  normalize: boolean
  priority?: AbpMailPriority
  /** System.Net.Mime.TransferEncoding 的数值。 */
  bodyTransferEncoding?: number
  /** System.Net.Mail.DeliveryNotificationOptions 的数值。 */
  deliveryNotificationOptions?: number
  attachments?: AbpEmailMessageAttachmentDto[]
  headers?: AbpEmailMessageHeaderDto[]
}

export interface AbpEmailMessageGetListInput extends AbpPagedAndSortedResultRequestDto {
  filter?: string
  emailAddress?: string
  content?: string
  from?: string
  subject?: string
  status?: AbpMessageStatus
  priority?: AbpMailPriority
  beginSendTime?: string
  endSendTime?: string
}

export type AbpSmsMessageDto = AbpMessageDto

export interface AbpSmsMessageGetListInput extends AbpPagedAndSortedResultRequestDto {
  phoneNumber?: string
  content?: string
  status?: AbpMessageStatus
  beginSendTime?: string
  endSendTime?: string
}
