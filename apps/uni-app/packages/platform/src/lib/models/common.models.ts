export type AbpDictionary<T = unknown> = Record<string, T>

/** ABP ObjectExtending 的 extraProperties 在 JSON 中的载体。 */
export interface AbpExtensibleObject {
  extraProperties?: AbpDictionary
}

export interface AbpEntityDto<TKey = string> {
  id?: TKey
}

export interface AbpCreationAuditedEntityDto<TKey = string> extends AbpEntityDto<TKey> {
  creationTime?: string
  creatorId?: string
}

export interface AbpAuditedEntityDto<TKey = string> extends AbpCreationAuditedEntityDto<TKey> {
  lastModificationTime?: string
  lastModifierId?: string
}

export interface AbpExtensibleAuditedEntityDto<TKey = string>
  extends AbpAuditedEntityDto<TKey>, AbpExtensibleObject {}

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

/** uni.downloadFile 适配后的结果，不创建 Blob URL、不依赖 DOM。 */
export interface AbpRemoteDownloadedFile {
  tempFilePath: string
  statusCode: number
}
