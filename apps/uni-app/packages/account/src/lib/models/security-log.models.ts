import type { AbpExtensibleEntityDto, AbpPagedAndSortedResultRequestDto } from './common.models'

export interface AbpSecurityLogGetListInput extends AbpPagedAndSortedResultRequestDto {
  startTime?: string
  endTime?: string
  applicationName?: string
  identity?: string
  actionName?: string
  clientId?: string
  correlationId?: string
}

export interface AbpSecurityLogDto extends AbpExtensibleEntityDto {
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
