import type {
  AbpAuditedEntityDto,
  AbpCreationAuditedEntityDto,
  AbpExtensibleAuditedEntityDto,
  AbpPagedAndSortedResultRequestDto,
} from './common.models'

export enum AbpFeedbackStatus {
  Created = 1,
  InProgress = 2,
  Closed = 3,
  Resolved = 4,
}

export interface AbpFeedbackAttachmentDto extends AbpCreationAuditedEntityDto {
  name: string
  url: string
  size: number
}

export interface AbpFeedbackAttachmentTempFileDto {
  path: string
  id: string
  size: number
}

export interface AbpFeedbackAttachmentTempFileCreateDto {
  path: string
  id: string
}

export interface AbpFeedbackCommentDto extends AbpAuditedEntityDto {
  content: string
}

export interface AbpFeedbackDto extends AbpExtensibleAuditedEntityDto {
  content: string
  category: string
  status: AbpFeedbackStatus
  comments: AbpFeedbackCommentDto[]
  attachments?: AbpFeedbackAttachmentDto[]
}

export interface AbpFeedbackCreateDto {
  content: string
  category: string
  attachments?: AbpFeedbackAttachmentTempFileCreateDto[]
}

export interface AbpFeedbackGetListInput extends AbpPagedAndSortedResultRequestDto {
  filter?: string
  category?: string
  status?: AbpFeedbackStatus
}
