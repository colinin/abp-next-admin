import { describe, expect, it } from 'vitest';

import { clearObsoleteAbpConfigurationCache } from './abp-configuration-cache';

function limitedStorage(limit = 8192): Storage {
  const values = new Map<string, string>();
  return {
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    get length() {
      return values.size;
    },
    removeItem: (key) => values.delete(key),
    setItem(key, value) {
      const next = new Map(values).set(key, value);
      const size = [...next].reduce(
        (total, [storedKey, storedValue]) =>
          total + storedKey.length + storedValue.length,
        0,
      );
      if (size > limit)
        throw new DOMException('Storage full', 'QuotaExceededError');
      values.set(key, value);
    },
  };
}

const scope = {
  environment: 'prod' as const,
  namespace: 'vben-web-antd',
  version: '2.4.2',
};

describe('retired ABP configuration snapshots', () => {
  it('recovers the space needed to save a successful login without removing credentials or preferences', () => {
    const storage = limitedStorage();
    storage.setItem('vben-web-antd-2.1.9-prod-abp', 'x'.repeat(3500));
    storage.setItem('vben-web-antd-2.1.15-prod-abp', 'y'.repeat(3500));
    storage.setItem('vben-web-antd-2.4.2-prod-preferences', 'saved theme');
    storage.setItem('oidc.pending-login', 'pending request');
    const loggedInUser = 'u'.repeat(2000);
    expect(() => storage.setItem('oidc.user:test', loggedInUser)).toThrow(
      'Storage full',
    );

    clearObsoleteAbpConfigurationCache(storage, scope);

    expect(() => storage.setItem('oidc.user:test', loggedInUser)).not.toThrow();
    expect(storage.getItem('oidc.pending-login')).toBe('pending request');
    expect(storage.getItem('vben-web-antd-2.4.2-prod-preferences')).toBe(
      'saved theme',
    );
    expect(storage.getItem('vben-web-antd-2.1.9-prod-abp')).toBeNull();
    expect(storage.getItem('vben-web-antd-2.1.15-prod-abp')).toBeNull();
  });

  it('preserves the current tenant selection, other environments, applications, drafts and OAuth state', () => {
    const storage = limitedStorage();
    const preserved = [
      'vben-web-antd-2.4.2-prod-abp',
      'vben-web-antd-2.1.9-dev-abp',
      'other-app-2.1.9-prod-abp',
      'vben-web-antd-2.1.9-prod-preferences',
      'vben-web-antd-2.1.9-prod-purchase-draft',
      'vben-web-antd-customer-prod-abp',
      'oidc.user:test',
      'customer-ordering:guest',
    ];
    for (const key of preserved) storage.setItem(key, `keep:${key}`);
    storage.setItem(
      'vben-web-antd-2.0.0-rc.1+build.2-prod-abp',
      'old server cache',
    );

    clearObsoleteAbpConfigurationCache(storage, scope);
    clearObsoleteAbpConfigurationCache(storage, scope);

    for (const key of preserved)
      expect(storage.getItem(key)).toBe(`keep:${key}`);
    expect(storage.length).toBe(preserved.length);
  });

  it('reclaims obsolete snapshots on successive upgrades without accumulating them', () => {
    const storage = limitedStorage();
    storage.setItem('oidc.user:test', 'signed-in user');
    for (let patch = 0; patch < 20; patch++) {
      storage.setItem(`vben-web-antd-2.4.${patch}-prod-abp`, 'x'.repeat(6000));
      clearObsoleteAbpConfigurationCache(storage, {
        ...scope,
        version: `2.4.${patch + 1}`,
      });
      expect(storage.length).toBe(1);
      expect(storage.getItem('oidc.user:test')).toBe('signed-in user');
    }
  });
});
