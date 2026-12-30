import type {
  ExtensibleAuditedEntityDto,
  ExtensibleObject,
  PagedAndSortedResultRequestDto,
} from '@abp/core'

export interface AbpIdentityOrganizationUnitDto extends ExtensibleAuditedEntityDto<string> {
  id: string
  parentId?: string
  code?: string
  displayName?: string
}

export interface AbpIdentityOrganizationUnitCreateDto extends ExtensibleObject {
  displayName: string
  parentId?: string
}

export interface AbpIdentityOrganizationUnitUpdateDto extends ExtensibleObject {
  displayName?: string
}

export interface AbpIdentityOrganizationUnitGetChildrenInput {
  id: string
  recursive?: boolean
}

export interface AbpIdentityOrganizationUnitGetListInput extends PagedAndSortedResultRequestDto {
  filter?: string
}

export interface AbpIdentityOrganizationUnitGetUnaddedUserInput extends PagedAndSortedResultRequestDto {
  filter?: string
}

export interface AbpIdentityOrganizationUnitGetUnaddedRoleInput extends PagedAndSortedResultRequestDto {
  filter?: string
}

export interface AbpIdentityOrganizationUnitAddUserDto {
  userIds: string[]
}

export interface AbpIdentityOrganizationUnitAddRoleDto {
  roleIds: string[]
}

export interface AbpIdentityOrganizationUnitMoveDto {
  parentId?: string
}
