export type AbpDictionary<T = unknown> = Record<string, T>

/** ABP ObjectExtending 的 extraProperties 在 JSON 中的载体。 */
export interface AbpExtensibleObject {
  extraProperties?: AbpDictionary
}

export interface AbpEntityDto<TKey = string> {
  id?: TKey
}

export interface AbpExtensibleEntityDto<TKey = string>
  extends AbpEntityDto<TKey>, AbpExtensibleObject {}

export interface AbpAuditedEntityDto<TKey = string> extends AbpExtensibleEntityDto<TKey> {
  creationTime?: string
  creatorId?: string
  lastModificationTime?: string
  lastModifierId?: string
}

export interface AbpFullAuditedEntityDto<TKey = string> extends AbpAuditedEntityDto<TKey> {
  isDeleted?: boolean
  deleterId?: string
  deletionTime?: string
}

export interface AbpListResultDto<T> {
  items: T[]
}

export interface AbpPagedResultDto<T> extends AbpListResultDto<T> {
  totalCount: number
}

export interface AbpPagedAndSortedResultRequestDto {
  sorting?: string
  skipCount?: number
  maxResultCount?: number
}

/**
 * POST /api/account/register 的返回值。
 * 字段与 ABP 10.7 IdentityUserDto 对齐，包含 Angular v11 旧 proxy 缺少的三个字段。
 */
export interface AbpIdentityUserDto extends AbpFullAuditedEntityDto {
  tenantId?: string
  userName?: string
  name?: string
  surname?: string
  email?: string
  emailConfirmed?: boolean
  phoneNumber?: string
  phoneNumberConfirmed?: boolean
  isActive?: boolean
  lockoutEnabled?: boolean
  accessFailedCount?: number
  lockoutEnd?: string
  concurrencyStamp?: string
  entityVersion?: number
  lastPasswordChangeTime?: string
}
