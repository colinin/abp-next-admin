import type {
  AuditedEntityDto,
  CreationAuditedEntityDto,
  ExtensibleAuditedEntityDto,
  PagedAndSortedResultRequestDto,
} from '@abp/core'

export enum AbpFeedbackStatus {
  Created = 1,
  InProgress = 2,
  Closed = 3,
  Resolved = 4,
}

export interface AbpFeedbackAttachmentDto extends CreationAuditedEntityDto<string> {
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

export interface AbpFeedbackCommentDto extends AuditedEntityDto<string> {
  content: string
}

export interface AbpFeedbackDto extends ExtensibleAuditedEntityDto<string> {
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

export interface AbpFeedbackGetListInput extends PagedAndSortedResultRequestDto {
  filter?: string
  category?: string
  status?: AbpFeedbackStatus
}
