/** 同步键值存储契约，默认实现为 UniStorageService。 */
export interface AbpStorage {
  /** 读取 key 对应的值；不存在时返回 undefined。 */
  read<T>(key: string): T | undefined
  write(key: string, value: unknown): void
  remove(key: string): void
  clear(): void
  has(key: string): boolean
  keys(): string[]
}
