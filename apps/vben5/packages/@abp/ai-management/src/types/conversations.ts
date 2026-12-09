import type {
  AuditedEntityDto,
  PagedAndSortedResultRequestDto,
} from '@abp/core';

interface ConversationDto extends AuditedEntityDto<string> {
  createdAt: Date;
  expiredAt: Date;
  name: string;
  updateAt?: Date;
  workspace: string;
}

interface ConversationGetPagedListInput extends PagedAndSortedResultRequestDto {
  filter?: string;
}

interface ConversationCreateDto {
  name?: string;
  workspace: string;
}

interface ConversationUpdateDto {
  name: string;
}

interface ConversationTokenUsageDto {
  cachedInputTokenCount?: number;
  inputTokenCount?: number;
  outputTokenCount?: number;
  reasoningTokenCount?: number;
  totalTokenCount?: number;
}

export type {
  ConversationCreateDto,
  ConversationDto,
  ConversationGetPagedListInput,
  ConversationTokenUsageDto,
  ConversationUpdateDto,
};
