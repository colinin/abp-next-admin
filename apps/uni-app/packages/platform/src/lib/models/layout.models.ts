import type { AbpPagedAndSortedResultRequestDto } from './common.models'
import type { AbpRouteDto } from './route.models'

export interface AbpLayoutDto extends AbpRouteDto {
  framework: string
  dataId: string
}

export interface AbpLayoutCreateOrUpdateDto {
  name: string
  displayName: string
  description?: string
  path: string
  redirect?: string
}

export interface AbpLayoutCreateDto extends AbpLayoutCreateOrUpdateDto {
  framework: string
  dataId: string
}

export type AbpLayoutUpdateDto = AbpLayoutCreateOrUpdateDto

export interface AbpGetLayoutListInput extends AbpPagedAndSortedResultRequestDto {
  filter?: string
  framework?: string
}
