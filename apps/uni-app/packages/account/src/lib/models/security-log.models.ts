import type { ExtensibleEntityDto, PagedAndSortedResultRequestDto } from '@abp/core'

export interface AbpSecurityLogGetListInput extends PagedAndSortedResultRequestDto {
  startTime?: string
  endTime?: string
  applicationName?: string
  identity?: string
  actionName?: string
  clientId?: string
  correlationId?: string
}

export interface AbpSecurityLogDto extends ExtensibleEntityDto<string> {
  applicationName?: string
  identity?: string
  action?: string
  userId?: string
  userName?: string
  tenantName?: string
  clientId?: string
  correlationId?: string
  clientIpAddress?: string
  browserInfo?: string
  creationTime: string
}
