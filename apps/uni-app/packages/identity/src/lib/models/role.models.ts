import type {
  ExtensibleEntityDto,
  ExtensibleObject,
  ExtensiblePagedAndSortedResultRequestDto,
} from '@abp/core'

export interface AbpIdentityRoleDto extends ExtensibleEntityDto<string> {
  id: string
  name: string
  isDefault: boolean
  isStatic: boolean
  isPublic: boolean
  concurrencyStamp: string
  creationTime: string
}

export interface AbpIdentityRoleCreateDto extends ExtensibleObject {
  name: string
  isDefault: boolean
  isPublic: boolean
}

export interface AbpIdentityRoleUpdateDto extends AbpIdentityRoleCreateDto {
  concurrencyStamp: string
}

export interface AbpIdentityRoleGetListInput extends ExtensiblePagedAndSortedResultRequestDto {
  filter?: string
}

export interface AbpIdentityRoleOrganizationUnitUpdateDto {
  organizationUnitIds: string[]
}
