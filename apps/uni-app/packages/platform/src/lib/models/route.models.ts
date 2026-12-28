import type { AbpDictionary, AbpEntityDto } from './common.models'

/** 后端 LINGYUN.Platform.Routes.RouteDto 的公共字段。 */
export interface AbpRouteDto extends AbpEntityDto {
  path: string
  name: string
  displayName: string
  description?: string
  redirect?: string
  meta: AbpDictionary
}
