import { ABP_STORAGE, UniStorageService, container as rootContainer } from '@abp/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_OAUTH_OPTIONS,
  AbpOAuthStateStorage,
  AbpOAuthStorage,
  AbpOAuthUserStorage,
  DEFAULT_ABP_OAUTH_STATE_STORE_PREFIX,
  DEFAULT_ABP_OAUTH_STORAGE_PREFIX,
  DEFAULT_ABP_OAUTH_USER_STORE_PREFIX,
  type AbpOAuthOptions,
} from '../../public-api'

const scopes: Array<ReturnType<typeof rootContainer.createChildContainer>> = []

function createStorage(): { values: Map<string, unknown>; storage: UniStorageService } {
  const values = new Map<string, unknown>()
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => (values.has(key) ? values.get(key) : ''),
    setStorageSync: (key: string, value: unknown) => {
      values.set(key, value)
    },
    removeStorageSync: (key: string) => {
      values.delete(key)
    },
    clearStorageSync: () => {
      values.clear()
    },
    getStorageInfoSync: () => ({
      keys: [...values.keys()],
      currentSize: 0,
      limitSize: 0,
    }),
  })
  return { values, storage: new UniStorageService() }
}

function resolveStores(storage: UniStorageService, options: AbpOAuthOptions = {}) {
  const scope = rootContainer.createChildContainer()
  scopes.push(scope)
  scope.register(ABP_STORAGE, { useValue: storage })
  scope.register(ABP_OAUTH_OPTIONS, { useValue: options })
  return {
    scope,
    storage,
    userStore: scope.resolve(AbpOAuthUserStorage),
    stateStore: scope.resolve(AbpOAuthStateStorage),
  }
}

afterEach(async () => {
  for (const scope of scopes.splice(0)) {
    await scope.dispose()
  }
  vi.unstubAllGlobals()
})

describe('AbpOAuthStorage', () => {
  it('injects AbpStorage and options into AbpOAuthStorage through tsyringe', async () => {
    const { values, storage } = createStorage()
    const scope = rootContainer.createChildContainer()
    scopes.push(scope)
    scope.register(ABP_STORAGE, { useValue: storage })
    scope.register(ABP_OAUTH_OPTIONS, { useValue: {} })
    const oauthStorage = scope.resolve(AbpOAuthStorage)

    expect(oauthStorage).toBeInstanceOf(AbpOAuthStorage)
    expect(oauthStorage.prefix).toBe(DEFAULT_ABP_OAUTH_STORAGE_PREFIX)
    await oauthStorage.set('probe', 'value')
    expect(values.get(`${DEFAULT_ABP_OAUTH_STORAGE_PREFIX}probe`)).toBe('value')
  })

  it('persists oidc states as strings through AbpStorage under the configured prefix', async () => {
    const { values, storage } = createStorage()
    const { userStore } = resolveStores(storage, { userStorePrefix: 'spec.oauth.' })

    await userStore.set('user:issuer:client', '{"access_token":"token"}')

    expect(values.get('spec.oauth.user:issuer:client')).toBe('{"access_token":"token"}')
    expect(await userStore.get('user:issuer:client')).toBe('{"access_token":"token"}')
    expect(await userStore.get('missing')).toBeNull()
    expect(userStore.prefix).toBe('spec.oauth.')
    expect(userStore).toBeInstanceOf(AbpOAuthStorage)
  })

  it('enumerates only its own keys and returns the old value when removing', async () => {
    const { storage } = createStorage()
    const { userStore } = resolveStores(storage, { userStorePrefix: 'spec.oauth.' })
    storage.write('unrelated', 'keep')
    storage.write('other.oauth.key', 'other-prefix')
    await userStore.set('state-1', 'one')
    await userStore.set('state-2', 'two')

    const keys = await userStore.getAllKeys()
    expect(keys).toHaveLength(2)
    expect(keys).toEqual(expect.arrayContaining(['state-1', 'state-2']))
    expect(await userStore.remove('state-1')).toBe('one')
    expect(await userStore.remove('state-1')).toBeNull()
    expect(await userStore.getAllKeys()).toEqual(['state-2'])
    expect(await userStore.get('state-1')).toBeNull()
    expect(storage.read<string>('unrelated')).toBe('keep')
    expect(storage.read<string>('other.oauth.key')).toBe('other-prefix')
  })

  it('resolves isolated default user and interaction-state stores from injected options', async () => {
    const { values, storage } = createStorage()
    const { userStore, stateStore } = resolveStores(storage)

    expect(userStore).toBeInstanceOf(AbpOAuthUserStorage)
    expect(stateStore).toBeInstanceOf(AbpOAuthStateStorage)
    expect(userStore.prefix).toBe(DEFAULT_ABP_OAUTH_USER_STORE_PREFIX)
    expect(stateStore.prefix).toBe(DEFAULT_ABP_OAUTH_STATE_STORE_PREFIX)

    await userStore.set('user:issuer:client', 'user-value')
    await stateStore.set('nonce-1', 'nonce-value')

    expect(await userStore.getAllKeys()).toEqual(['user:issuer:client'])
    expect(await stateStore.getAllKeys()).toEqual(['nonce-1'])
    expect(values.has(`${DEFAULT_ABP_OAUTH_USER_STORE_PREFIX}user:issuer:client`)).toBe(true)
    expect(values.has(`${DEFAULT_ABP_OAUTH_STATE_STORE_PREFIX}nonce-1`)).toBe(true)
    expect(DEFAULT_ABP_OAUTH_STORAGE_PREFIX).toBe('abp.oauth.')
  })

  it('honors injected custom prefixes for both stores', async () => {
    const { values, storage } = createStorage()
    const { userStore, stateStore } = resolveStores(storage, {
      userStorePrefix: 'custom.user.',
      stateStorePrefix: 'custom.state.',
    })

    await userStore.set('probe', 'user')
    await stateStore.set('probe', 'state')
    expect(values.get('custom.user.probe')).toBe('user')
    expect(values.get('custom.state.probe')).toBe('state')
  })
})
