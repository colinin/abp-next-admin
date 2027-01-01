import type {
  ExtensibleFullAuditedEntityDto,
  ExtensibleObject,
  ExtensiblePagedAndSortedResultRequestDto,
} from '@abp/core'

export interface AbpIdentityUserDto extends ExtensibleFullAuditedEntityDto<string> {
  id: string
  tenantId?: string
  userName: string
  name?: string
  surname?: string
  email: string
  emailConfirmed: boolean
  phoneNumber?: string
  phoneNumberConfirmed: boolean
  isActive: boolean
  lockoutEnabled: boolean
  accessFailedCount: number
  lockoutEnd?: string
  concurrencyStamp: string
  entityVersion: number
  lastPasswordChangeTime?: string
}

export interface AbpIdentityUserCreateOrUpdateDto extends ExtensibleObject {
  userName: string
  name?: string
  surname?: string
  email: string
  phoneNumber?: string
  isActive: boolean
  lockoutEnabled: boolean
  roleNames?: string[]
}

export interface AbpIdentityUserCreateDto extends AbpIdentityUserCreateOrUpdateDto {
  password: string
}

export interface AbpIdentityUserUpdateDto extends AbpIdentityUserCreateOrUpdateDto {
  password?: string
  concurrencyStamp: string
}

export interface AbpIdentityUserUpdateRolesDto {
  roleNames: string[]
}

export interface AbpIdentityUserGetListInput extends ExtensiblePagedAndSortedResultRequestDto {
  filter?: string
}

export interface AbpIdentityUserOrganizationUnitUpdateDto {
  organizationUnitIds: string[]
}

export interface AbpIdentityUserSetPasswordInput {
  password: string
}

export interface AbpIdentityTwoFactorEnabledDto {
  enabled: boolean
}
