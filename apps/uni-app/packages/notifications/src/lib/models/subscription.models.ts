import type { PagedAndSortedResultRequestDto } from '@abp/core'

export interface AbpSubscriptionsGetByNameDto {
  name: string
  provider?: string
}

export interface AbpSubscriptionsGetByPagedDto extends PagedAndSortedResultRequestDto {
  provider?: string
}

export interface AbpUserSubscreNotificationDto {
  name: string
  provider?: string
}

export interface AbpUserSubscriptionsResult {
  isSubscribed: boolean
}
