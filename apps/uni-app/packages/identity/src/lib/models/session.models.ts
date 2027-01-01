import type { ExtensibleEntityDto, PagedAndSortedResultRequestDto } from '@abp/core'

export interface AbpIdentitySessionDto extends ExtensibleEntityDto<string> {
  id: string
  sessionId: string
  device?: string
  deviceInfo?: string
  userId: string
  clientId?: string
  ipAddresses?: string
  signedIn: string
  lastAccessed?: string
}

export interface AbpIdentitySessionGetListInput extends PagedAndSortedResultRequestDto {
  userId?: string
  device?: string
  clientId?: string
}
