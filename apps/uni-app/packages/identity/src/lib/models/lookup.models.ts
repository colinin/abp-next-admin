import type { ExtensibleObject, ExtensiblePagedAndSortedResultRequestDto } from '@abp/core'

/** ABP Users 模块的用户数据。 */
export interface AbpIdentityUserDataDto extends ExtensibleObject {
  id: string
  tenantId?: string
  userName: string
  name?: string
  surname?: string
  isActive: boolean
  email?: string
  emailConfirmed: boolean
  phoneNumber?: string
  phoneNumberConfirmed: boolean
}

/** ABP Users 模块的角色数据。 */
export interface AbpIdentityRoleDataDto extends ExtensibleObject {
  id: string
  tenantId?: string
  name: string
  isDefault: boolean
  isStatic: boolean
  isPublic: boolean
}

export interface AbpIdentityUserLookupSearchInput extends ExtensiblePagedAndSortedResultRequestDto {
  filter?: string
}

export interface AbpIdentityUserLookupCountInput {
  filter?: string
}

export interface AbpIdentityRoleLookupSearchInput extends ExtensiblePagedAndSortedResultRequestDto {
  filter?: string
}

export interface AbpIdentityRoleLookupCountInput {
  filter?: string
}
