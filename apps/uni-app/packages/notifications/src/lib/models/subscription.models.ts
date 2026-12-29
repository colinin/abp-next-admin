import type { AbpPagedAndSortedResultRequestDto } from './common.models'

export interface AbpSubscriptionsGetByNameDto {
  name: string
  provider?: string
}

export interface AbpSubscriptionsGetByPagedDto extends AbpPagedAndSortedResultRequestDto {
  provider?: string
}

export interface AbpUserSubscreNotificationDto {
  name: string
  provider?: string
}

export interface AbpUserSubscriptionsResult {
  isSubscribed: boolean
}
