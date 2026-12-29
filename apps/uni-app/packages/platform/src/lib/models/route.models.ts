import type { Dictionary, EntityDto } from '@abp/core'

/** 后端 LINGYUN.Platform.Routes.RouteDto 的公共字段。 */
export interface AbpRouteDto extends EntityDto<string> {
  path: string
  name: string
  displayName: string
  description?: string
  redirect?: string
  meta: Dictionary
}
