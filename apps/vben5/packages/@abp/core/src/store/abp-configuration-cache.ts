interface AbpConfigurationCacheScope {
  environment: 'dev' | 'prod';
  namespace: string;
  version: string;
}

/** Remove retired server snapshots, without touching credentials or user-owned state. */
export function clearObsoleteAbpConfigurationCache(
  storage: Storage,
  { environment, namespace, version }: AbpConfigurationCacheScope,
) {
  const prefix = `${namespace}-`;
  const suffix = `-${environment}-abp`;
  const currentKey = `${prefix}${version}${suffix}`;
  const keys = Array.from({ length: storage.length }, (_, index) =>
    storage.key(index),
  );
  for (const key of keys) {
    if (
      key &&
      key !== currentKey &&
      key.startsWith(prefix) &&
      key.endsWith(suffix) &&
      /^\d+\.\d+\.\d+(?:-[\da-z.-]+)?(?:\+[\da-z.-]+)?$/i.test(
        key.slice(prefix.length, -suffix.length),
      )
    ) {
      storage.removeItem(key);
    }
  }
}
