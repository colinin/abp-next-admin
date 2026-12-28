import type { AbpEntityDto, AbpPagedAndSortedResultRequestDto } from './common.models'

export enum AbpValueType {
  String = 0,
  /** 与后端枚举名保持一致，后端拼写为 Numeic。 */
  Numeic = 1,
  Boolean = 2,
  Date = 3,
  DateTime = 4,
  Array = 5,
  Object = 6,
}

export interface AbpDataItemDto extends AbpEntityDto {
  name: string
  displayName: string
  defaultValue?: string
  description?: string
  allowBeNull: boolean
  valueType: AbpValueType
}

export interface AbpDataDto extends AbpEntityDto {
  name: string
  code: string
  displayName: string
  description?: string
  parentId?: string
  items: AbpDataItemDto[]
}

export interface AbpDataCreateOrUpdateDto {
  name: string
  displayName: string
  description?: string
}

export interface AbpDataCreateDto extends AbpDataCreateOrUpdateDto {
  parentId?: string
}

export type AbpDataUpdateDto = AbpDataCreateOrUpdateDto

export interface AbpDataItemCreateOrUpdateDto {
  displayName: string
  defaultValue?: string
  description?: string
  allowBeNull: boolean
  valueType: AbpValueType
}

export interface AbpDataItemCreateDto extends AbpDataItemCreateOrUpdateDto {
  name: string
}

export type AbpDataItemUpdateDto = AbpDataItemCreateOrUpdateDto

export interface AbpDataMoveDto {
  parentId?: string
}

export interface AbpGetDataListInput extends AbpPagedAndSortedResultRequestDto {
  filter?: string
}
