import { ABP_STORAGE, UniStorageService, container as rootContainer } from '@abp/core'
import { User, UserManager } from 'oidc-client-ts'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_OAUTH_OPTIONS,
  AbpOAuthService,
  AbpOAuthStateStorage,
  AbpOAuthUserStorage,
  type AbpOAuthState,
  DEFAULT_ABP_OAUTH_USER_STORE_PREFIX,
} from '../../public-api'

const AUTHORITY = 'https://idp.example.com/'
const CLIENT_ID = 'abp-client'
const REDIRECT_URI = 'https://app.example.com/oauth/callback'
const managers: UserManager[] = []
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

function createUser(
  options: {
    accessToken?: string
    refreshToken?: string
    expiresAt?: number
    sub?: string
  } = {},
): User {
  const expiresAt = options.expiresAt ?? Math.floor(Date.now() / 1000) + 3600
  return new User({
    access_token: options.accessToken ?? 'access-token',
    refresh_token: options.refreshToken ?? 'refresh-token',
    token_type: 'Bearer',
    expires_at: expiresAt,
    profile: {
      sub: options.sub ?? 'user-1',
      name: 'ABP User',
      iss: AUTHORITY,
      aud: CLIENT_ID,
      exp: expiresAt,
      iat: Math.floor(Date.now() / 1000),
    },
  })
}

function setup(): {
  service: AbpOAuthService
  manager: UserManager
  values: Map<string, unknown>
  storage: UniStorageService
} {
  const { values, storage } = createStorage()
  const scope = rootContainer.createChildContainer()
  scopes.push(scope)
  scope.register(ABP_STORAGE, { useValue: storage })
  scope.register(ABP_OAUTH_OPTIONS, { useValue: {} })
  const manager = new UserManager({
    authority: AUTHORITY,
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    automaticSilentRenew: false,
    userStore: scope.resolve(AbpOAuthUserStorage),
    stateStore: scope.resolve(AbpOAuthStateStorage),
  })
  managers.push(manager)
  return { service: new AbpOAuthService(manager), manager, values, storage }
}

afterEach(async () => {
  for (const manager of managers.splice(0)) {
    await manager.events.unload()
  }
  for (const scope of scopes.splice(0)) {
    await scope.dispose()
  }
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('AbpOAuthService', () => {
  it('restores the stored user from AbpStorage into reactive auth state', async () => {
    const { service, manager, values, storage } = setup()
    const user = createUser()
    await manager.storeUser(user)

    expect(service.isAuthenticated).toBe(false)
    expect(service.user$).toBeDefined()

    const first = service.initialize()
    expect(service.initialize()).toBe(first)
    expect(await first).toBeInstanceOf(User)
    expect(service.user$?.value).toBeInstanceOf(User)
    expect(service.user$?.value?.profile.sub).toBe('user-1')
    expect(service.isAuthenticated).toBe(true)
    expect(service.isAuthenticated$?.value).toBe(true)
    expect(service.accessToken$?.value).toBe('access-token')
    expect(service.getAccessToken()).toBe('access-token')
    expect(service.getRefreshToken()).toBe('refresh-token')
    expect(service.getAccessTokenExpiration()).toBe(user.expires_at ? user.expires_at * 1000 : null)
    expect(values.has(`${DEFAULT_ABP_OAUTH_USER_STORE_PREFIX}user:${AUTHORITY}:${CLIENT_ID}`)).toBe(
      true,
    )
    expect(storage.read('missing')).toBeUndefined()
  })

  it('reacts to UserManager user and expiry events and exposes onChange', async () => {
    const { service, manager } = setup()
    const changes: AbpOAuthState[] = []
    const off = service.onChange((state) => {
      changes.push(state)
    })
    const validUser = createUser()
    await manager.events.load(validUser, true)

    expect(service.user).toBe(validUser)
    expect(service.isAuthenticated).toBe(true)
    expect(changes).toHaveLength(1)

    const expiredUser = createUser({ expiresAt: Math.floor(Date.now() / 1000) - 10 })
    await manager.events.load(expiredUser, true)
    expect(service.isAuthenticated).toBe(false)
    expect(service.isAuthenticated$?.value).toBe(false)
    expect(service.getAccessToken()).toBe('access-token')
    expect(changes).toHaveLength(2)

    off()
    await manager.events.unload()
    expect(service.user).toBeNull()
    expect(service.isAuthenticated).toBe(false)
    expect(service.getAccessToken()).toBeNull()
    expect(changes).toHaveLength(2)
  })

  it('delegates redirect, callback and silent refresh while syncing returned users', async () => {
    const { service, manager } = setup()
    const redirect = vi.spyOn(manager, 'signinRedirect').mockResolvedValue(undefined)
    await service.login()
    expect(redirect).toHaveBeenCalledWith(undefined)

    const callbackUser = createUser({ accessToken: 'callback-token', sub: 'callback-user' })
    const callback = vi.spyOn(manager, 'signinCallback').mockResolvedValue(callbackUser)
    const result = await service.handleLoginCallback('https://app.example.com/oauth/callback')
    expect(callback).toHaveBeenCalledWith('https://app.example.com/oauth/callback')
    expect(result).toBe(callbackUser)
    expect(service.getAccessToken()).toBe('callback-token')
    expect(service.user?.profile.sub).toBe('callback-user')

    const refreshedUser = createUser({ accessToken: 'refreshed-token', sub: 'refreshed-user' })
    const silent = vi.spyOn(manager, 'signinSilent').mockResolvedValue(refreshedUser)
    expect(await service.refreshToken()).toBe(refreshedUser)
    expect(silent).toHaveBeenCalledWith(undefined)
    expect(service.getAccessToken()).toBe('refreshed-token')
    expect(service.isAuthenticated).toBe(true)
  })

  it('signs in with resource owner password credentials and syncs the user', async () => {
    const { service, manager } = setup()
    const passwordUser = createUser({ accessToken: 'password-token', sub: 'password-user' })
    const signin = vi
      .spyOn(manager, 'signinResourceOwnerCredentials')
      .mockResolvedValue(passwordUser)

    await expect(service.loginWithPassword('admin', 'secret')).resolves.toBe(passwordUser)

    expect(signin).toHaveBeenCalledWith({ username: 'admin', password: 'secret' })
    expect(service.getAccessToken()).toBe('password-token')
    expect(service.user?.profile.sub).toBe('password-user')
    expect(service.isAuthenticated).toBe(true)
  })

  it('delegates logout, signout callback and removeUser while clearing state', async () => {
    const { service, manager, storage } = setup()
    await manager.storeUser(createUser())
    await service.initialize()
    expect(service.isAuthenticated).toBe(true)

    const signout = vi.spyOn(manager, 'signoutRedirect').mockResolvedValue(undefined)
    await service.logout()
    expect(signout).toHaveBeenCalledWith(undefined)

    const signoutCallback = vi.spyOn(manager, 'signoutCallback').mockResolvedValue(undefined)
    await service.handleLogoutCallback('https://app.example.com/')
    expect(signoutCallback).toHaveBeenCalledWith('https://app.example.com/')
    expect(service.user).toBeNull()
    expect(service.isAuthenticated).toBe(false)

    const nextUser = createUser({ accessToken: 'new-token' })
    await manager.storeUser(nextUser)
    await service.initialize()
    await service.removeUser()
    expect(service.getAccessToken()).toBeNull()
    expect(await manager.getUser()).toBeNull()
    expect(storage.read('missing')).toBeUndefined()
  })
})
