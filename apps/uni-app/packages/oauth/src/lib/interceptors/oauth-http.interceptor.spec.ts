import {
  ABP_STORAGE,
  UniStorageService,
  container as rootContainer,
  type AbpRequestConfig,
} from '@abp/core'
import { User, UserManager } from 'oidc-client-ts'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_OAUTH_OPTIONS,
  AbpOAuthHttpInterceptor,
  AbpOAuthService,
  AbpOAuthStateStorage,
  AbpOAuthUserStorage,
} from '../../public-api'

const managers: UserManager[] = []
const scopes: Array<ReturnType<typeof rootContainer.createChildContainer>> = []

function createStorage(): UniStorageService {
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
  return new UniStorageService()
}

function createUser(expiresAt: number): User {
  return new User({
    access_token: 'access-token',
    refresh_token: 'refresh-token',
    token_type: 'Bearer',
    expires_at: expiresAt,
    profile: {
      sub: 'user-1',
      iss: 'https://idp.example.com/',
      aud: 'abp-client',
      exp: expiresAt,
      iat: Math.floor(Date.now() / 1000),
    },
  })
}

async function setup(storedUser?: User): Promise<{
  interceptor: AbpOAuthHttpInterceptor
  manager: UserManager
}> {
  const storage = createStorage()
  const scope = rootContainer.createChildContainer()
  scopes.push(scope)
  scope.register(ABP_STORAGE, { useValue: storage })
  scope.register(ABP_OAUTH_OPTIONS, { useValue: {} })
  const manager = new UserManager({
    authority: 'https://idp.example.com/',
    client_id: 'abp-client',
    redirect_uri: 'https://app.example.com/oauth/callback',
    automaticSilentRenew: false,
    userStore: scope.resolve(AbpOAuthUserStorage),
    stateStore: scope.resolve(AbpOAuthStateStorage),
  })
  managers.push(manager)
  if (storedUser) {
    await manager.storeUser(storedUser)
  }
  const service = new AbpOAuthService(manager)
  return { interceptor: new AbpOAuthHttpInterceptor(service), manager }
}

afterEach(async () => {
  for (const manager of managers.splice(0)) {
    await manager.events.unload()
  }
  for (const scope of scopes.splice(0)) {
    await scope.dispose()
  }
  vi.unstubAllGlobals()
})

describe('AbpOAuthHttpInterceptor', () => {
  it('adds a Bearer token from the AbpStorage-backed session without mutating the input', async () => {
    const user = createUser(Math.floor(Date.now() / 1000) + 3600)
    const { interceptor } = await setup(user)
    const config: AbpRequestConfig = { url: '/todos', method: 'GET' }

    const next = await interceptor.onRequest(config)

    expect(next).toBeDefined()
    if (!next) throw new Error('Expected an updated request config')
    expect(next.headers).toMatchObject({ Authorization: 'Bearer access-token' })
    expect(config.headers).toBeUndefined()
  })

  it('keeps a caller supplied Authorization header, regardless of casing', async () => {
    const user = createUser(Math.floor(Date.now() / 1000) + 3600)
    const { interceptor } = await setup(user)

    expect(
      await interceptor.onRequest({
        url: '/todos',
        method: 'GET',
        headers: { authorization: 'Bearer custom-token' },
      }),
    ).toBeUndefined()
  })

  it('does not add a header when there is no stored user', async () => {
    const { interceptor } = await setup()

    expect(await interceptor.onRequest({ url: '/todos', method: 'GET' })).toBeUndefined()
  })

  it('does not attach an expired access token', async () => {
    const user = createUser(Math.floor(Date.now() / 1000) - 30)
    const { interceptor } = await setup(user)

    expect(await interceptor.onRequest({ url: '/todos', method: 'GET' })).toBeUndefined()
  })
})
