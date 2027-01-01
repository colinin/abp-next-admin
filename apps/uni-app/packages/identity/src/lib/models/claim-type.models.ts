import type {
  ExtensibleEntityDto,
  ExtensibleObject,
  PagedAndSortedResultRequestDto,
} from '@abp/core'

/** 声明类型的值类型。 */
export enum AbpIdentityClaimValueType {
  String = 0,
  Int = 1,
  Boolean = 2,
  DateTime = 3,
}

export interface AbpIdentityClaimTypeDto extends ExtensibleEntityDto<string> {
  id: string
  name: string
  required: boolean
  isStatic: boolean
  regex?: string
  regexDescription?: string
  description?: string
  valueType: AbpIdentityClaimValueType
}

export interface AbpIdentityClaimTypeCreateOrUpdateDto extends ExtensibleObject {
  required: boolean
  regex?: string
  regexDescription?: string
  description?: string
}

export interface AbpIdentityClaimTypeCreateDto extends AbpIdentityClaimTypeCreateOrUpdateDto {
  name: string
  isStatic: boolean
  valueType: AbpIdentityClaimValueType
}

export type AbpIdentityClaimTypeUpdateDto = AbpIdentityClaimTypeCreateOrUpdateDto

export interface AbpIdentityClaimTypeGetListInput extends PagedAndSortedResultRequestDto {
  filter?: string
}
