/** ABP ObjectExtending 的字典载体。 */
export type Dictionary<T = unknown> = Record<string, T>

export type ExtraPropertyDictionary = Dictionary

/** ABP ExtensibleObject 在 JSON 中的载体。 */
export interface ExtensibleObject {
  extraProperties?: ExtraPropertyDictionary
}

/** ABP Application.Dtos 的实体传输对象基础类型。 */
export interface EntityDto<TKey> {
  id?: TKey
}

export interface CreationAuditedEntityDto<TKey> extends EntityDto<TKey> {
  creationTime?: string
  creatorId?: string
}

export interface AuditedEntityDto<TKey> extends CreationAuditedEntityDto<TKey> {
  lastModificationTime?: string
  lastModifierId?: string
}

export interface FullAuditedEntityDto<TKey> extends AuditedEntityDto<TKey> {
  isDeleted?: boolean
  deleterId?: string
  deletionTime?: string
}

export interface ExtensibleEntityDto<TKey> extends EntityDto<TKey>, ExtensibleObject {}

export interface ExtensibleCreationAuditedEntityDto<TKey>
  extends CreationAuditedEntityDto<TKey>, ExtensibleEntityDto<TKey> {}

export interface ExtensibleAuditedEntityDto<TKey>
  extends AuditedEntityDto<TKey>, ExtensibleEntityDto<TKey> {}

export interface ExtensibleFullAuditedEntityDto<TKey>
  extends FullAuditedEntityDto<TKey>, ExtensibleEntityDto<TKey> {}

/** ABP Application.Dtos 的分页、排序请求基础类型。 */
export interface LimitedResultRequestDto {
  maxResultCount?: number
}

export interface SortedResultRequest {
  sorting?: string
}

export interface PagedResultRequestDto extends LimitedResultRequestDto {
  skipCount?: number
}

export interface PagedAndSortedResultRequestDto
  extends PagedResultRequestDto, SortedResultRequest {}

export interface ExtensibleLimitedResultRequestDto
  extends LimitedResultRequestDto, ExtensibleObject {}

export interface ExtensiblePagedResultRequestDto extends PagedResultRequestDto, ExtensibleObject {}

export interface ExtensiblePagedAndSortedResultRequestDto
  extends PagedAndSortedResultRequestDto, ExtensibleObject {}

/** ABP Application.Dtos 的列表、分页结果基础类型。 */
export interface ListResultDto<T> {
  items: T[]
}

export interface ExtensibleListResultDto<T> extends ListResultDto<T>, ExtensibleObject {}

export interface PagedResultDto<T> extends ListResultDto<T> {
  totalCount: number
}

export interface ExtensiblePagedResultDto<T> extends PagedResultDto<T>, ExtensibleObject {}

/** uni.downloadFile 适配后的结果，不创建 Blob URL、不依赖 DOM。 */
export interface AbpRemoteDownloadedFile {
  tempFilePath: string
  statusCode: number
}
