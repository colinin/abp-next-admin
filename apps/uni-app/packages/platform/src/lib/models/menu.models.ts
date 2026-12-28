import type {
  AbpAuditedEntityDto,
  AbpDictionary,
  AbpPagedAndSortedResultRequestDto,
} from './common.models'
import type { AbpRouteDto } from './route.models'

export interface AbpMenuDto extends AbpRouteDto {
  code: string
  component: string
  framework: string
  parentId?: string
  layoutId: string
  isPublic: boolean
  startup: boolean
}

export interface AbpMenuItemDto extends AbpRouteDto {
  code: string
  component: string
  children: AbpMenuItemDto[]
}

export interface AbpMenuCreateOrUpdateDto {
  parentId?: string
  name: string
  displayName: string
  description?: string
  path: string
  redirect?: string
  component: string
  isPublic: boolean
  meta: AbpDictionary
}

export interface AbpMenuCreateDto extends AbpMenuCreateOrUpdateDto {
  layoutId: string
}

export type AbpMenuUpdateDto = AbpMenuCreateOrUpdateDto

export interface AbpMenuGetListInput extends AbpPagedAndSortedResultRequestDto {
  framework?: string
  filter?: string
  parentId?: string
  layoutId?: string
}

export interface AbpMenuGetAllInput {
  framework?: string
  filter?: string
  reverse?: boolean
  parentId?: string
  sorting?: string
  layoutId?: string
}

export interface AbpGetMenuInput {
  framework?: string
}

export interface AbpMenuGetByUserInput {
  userId: string
  roles?: string[]
  framework?: string
}

export interface AbpMenuGetByRoleInput {
  role: string
  framework?: string
}

export interface AbpUserMenuInput {
  userId: string
  framework?: string
  startupMenuId?: string
  menuIds: string[]
}

export interface AbpUserMenuStartupInput {
  userId: string
  framework?: string
}

export interface AbpRoleMenuInput {
  roleName: string
  framework?: string
  startupMenuId?: string
  menuIds: string[]
}

export interface AbpRoleMenuStartupInput {
  roleName: string
  framework?: string
}

export interface AbpUserFavoriteMenuDto extends AbpAuditedEntityDto {
  menuId: string
  userId: string
  aliasName?: string
  color?: string
  framework?: string
  name: string
  displayName: string
  path: string
  icon?: string
}

export interface AbpUserFavoriteMenuCreateOrUpdateDto {
  menuId: string
  color?: string
  aliasName?: string
  icon?: string
}

export interface AbpUserFavoriteMenuCreateDto extends AbpUserFavoriteMenuCreateOrUpdateDto {
  framework: string
}

export interface AbpUserFavoriteMenuUpdateDto extends AbpUserFavoriteMenuCreateOrUpdateDto {
  concurrencyStamp: string
}

export interface AbpUserFavoriteMenuGetListInput {
  framework?: string
}
