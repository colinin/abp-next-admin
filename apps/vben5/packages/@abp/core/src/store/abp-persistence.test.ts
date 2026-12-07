import type {
  ApplicationConfigurationDto,
  ApplicationLocalizationDto,
} from '../types/dto';

import { createApp, nextTick } from 'vue';

import { createPinia, disposePinia } from 'pinia';
import { createPersistedState } from 'pinia-plugin-persistedstate';
import Cookies from 'universal-cookie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { useAbpStore } from './abp';

const storageKey = 'abp-persistence-test-abp';
const cookies = new Cookies();
let pinia: ReturnType<typeof createPinia>;

function application(tenantId: string): ApplicationConfigurationDto {
  return {
    currentTenant: {
      id: tenantId,
      name: 'Selected tenant',
      isAvailable: true,
    },
    auth: { grantedPolicies: { 'Example.Permission': true } },
  } as ApplicationConfigurationDto;
}
function localization(value: string): ApplicationLocalizationDto {
  return {
    currentCulture: { cultureName: 'en' },
    resources: { Inventory: { baseResources: [], texts: { Bulk: value } } },
  } as ApplicationLocalizationDto;
}
function createStore() {
  pinia = createPinia();
  pinia.use(
    createPersistedState({
      key: (key) => `abp-persistence-test-${key}`,
      storage: localStorage,
    }),
  );
  createApp({}).use(pinia);
  return useAbpStore(pinia);
}
beforeEach(() => {
  localStorage.clear();
  cookies.set('XSRF-TOKEN', 'fresh-xsrf', { path: '/' });
});
afterEach(() => {
  disposePinia(pinia);
  localStorage.clear();
  cookies.remove('XSRF-TOKEN', { path: '/' });
});

describe('abp tenant-only persistence with the real Pinia persistence plugin', () => {
  it('hydrates only the selected tenant from an old full configuration snapshot', async () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        tenantId: 'selected-tenant',
        application: application('stale-tenant'),
        localization: localization('Stale translations'),
        xsrfToken: 'stale-xsrf',
      }),
    );
    const store = createStore();
    expect(store.tenantId).toBe('selected-tenant');
    expect(store.application).toBeUndefined();
    expect(store.localization).toBeUndefined();
    expect(store.xsrfToken).toBeUndefined();
    expect(store.getI18nLocales()).toEqual({});

    store.setApplication(application('selected-tenant'));
    store.setLocalization(localization('Fresh translations'));
    await nextTick();
    expect(store.xsrfToken).toBe('fresh-xsrf');
    expect(store.getI18nLocales()).toEqual({
      Inventory: { Bulk: 'Fresh translations' },
    });
    expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toEqual({
      tenantId: 'selected-tenant',
    });
  });

  it('writes only tenantId while repeatedly replacing large runtime configuration and translations', async () => {
    const store = createStore();
    const bulk = 'Translation text '.repeat(32_768);
    for (let index = 0; index < 20; index++) {
      const tenantId = `tenant-${index}`;
      store.setApplication(application(tenantId));
      store.setLocalization(localization(`${bulk}${index}`));
      await nextTick();
      expect(store.application?.currentTenant.id).toBe(tenantId);
      expect(store.localization?.resources.Inventory?.texts.Bulk).toBe(
        `${bulk}${index}`,
      );
      expect(localStorage.getItem(storageKey)).toBe(
        JSON.stringify({ tenantId }),
      );
      expect(localStorage.length).toBe(1);
    }
    store.setTenantId('chosen-next');
    await nextTick();
    expect(localStorage.getItem(storageKey)).toBe('{"tenantId":"chosen-next"}');
    store.setTenantId(undefined);
    await nextTick();
    expect(localStorage.getItem(storageKey)).toBe('{}');
  });
});
