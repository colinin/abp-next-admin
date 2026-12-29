export type AbpDictionary<T = unknown> = Record<string, T>

/** ABP ObjectExtending 的 extraProperties 在 JSON 中的载体。 */
export interface AbpExtensibleObject {
  extraProperties?: AbpDictionary
}

export interface AbpEntityDto<TKey = string> {
  id?: TKey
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
