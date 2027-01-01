export type AbpDeepPartial<T> = T extends readonly unknown[] | ((...args: never[]) => unknown)
  ? T
  : T extends object
    ? { [K in keyof T]?: AbpDeepPartial<T[K]> | undefined }
    : T

export type AbpNetworkType = string
