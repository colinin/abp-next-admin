import { ABP_AUTH_SERVICE } from '@abp/account'
import {
  ABP_HTTP_INTERCEPTORS,
  ABP_ROUTER,
  AbpRemoteErrorInterceptor,
  AbpResultInterceptor,
  container,
  createAbpApp,
  defineAbpModule,
  provideAbpCore,
  type AbpEnvironment,
  type AbpRouterService,
} from '@abp/core'
import { UserManager } from 'oidc-client-ts'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ABP_OAUTH,
  ABP_OAUTH_OPTIONS,
  ABP_OAUTH_STATE_STORE,
  ABP_OAUTH_USER_MANAGER,
  ABP_OAUTH_USER_STORE,
  AbpOAuthAuthService,
  AbpOAuthHttpInterceptor,
  AbpOAuthService,
  AbpOAuthStorage,
  provideAbpOAuth,
} from '../../public-api'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
  oAuthConfig: {
    issuer: 'https://idp.example.com',
    clientId: 'environment-client',
    redirectUri: 'https://app.example.com/oauth/callback',
    postLogoutRedirectUri: 'https://app.example.com/',
    scope: 'openid profile offline_access',
    responseType: 'code',
  },
}

function stubUniStorage(): Map<string, unknown> {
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
  return values
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('provideAbpOAuth', () => {
  it('registers an independent @abp/oauth module backed by core AbpStorage', async () => {
    const values = stubUniStorage()
    const router: AbpRouterService = {
      navigateTo: async () => undefined,
      redirectTo: async () => undefined,
      navigateBack: async () => undefined,
      goHome: async () => undefined,
    }
    const app = createAbpApp(
      provideAbpCore({ environment: ENVIRONMENT }),
      provideAbpOAuth(),
      defineAbpModule({
        name: 'test.router',
        providers: [{ provide: ABP_ROUTER, useValue: router }],
      }),
    )
    try {
      expect(app.modules).toEqual(['@abp/core', '@abp/oauth', 'test.router'])
      const oauth = app.resolve(ABP_OAUTH)
      expect(oauth).toBeInstanceOf(AbpOAuthService)
      expect(app.resolve(AbpOAuthService)).toBe(oauth)
      const authService = app.resolve(ABP_AUTH_SERVICE)
      expect(authService).toBeInstanceOf(AbpOAuthAuthService)
      expect(app.resolve(AbpOAuthAuthService)).toBe(authService)

      const manager = app.resolve(ABP_OAUTH_USER_MANAGER)
      expect(manager).toBeInstanceOf(UserManager)
      expect(app.resolve(UserManager)).toBe(manager)
      expect(oauth.userManager).toBe(manager)
      expect(manager.settings.authority).toBe('https://idp.example.com/')
      expect(manager.settings.client_id).toBe('environment-client')
      expect(manager.settings.redirect_uri).toBe('https://app.example.com/oauth/callback')
      expect(manager.settings.scope).toBe('openid profile offline_access')
      expect(manager.settings.post_logout_redirect_uri).toBe('https://app.example.com/')

      const userStore = app.resolve(ABP_OAUTH_USER_STORE)
      const stateStore = app.resolve(ABP_OAUTH_STATE_STORE)
      expect(userStore).toBeInstanceOf(AbpOAuthStorage)
      expect(stateStore).toBeInstanceOf(AbpOAuthStorage)
      expect(manager.settings.userStore).toBe(userStore)
      expect(manager.settings.stateStore).toBe(stateStore)
      await userStore.set('probe', 'user')
      await stateStore.set('probe', 'state')
      expect(values.get('abp.oauth.user.probe')).toBe('user')
      expect(values.get('abp.oauth.state.probe')).toBe('state')
    } finally {
      app.dispose()
    }
  })

  it('registers the OAuth interceptor after the default core interceptors', () => {
    stubUniStorage()
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }), provideAbpOAuth())
    try {
      const interceptors = container.resolveAll(ABP_HTTP_INTERCEPTORS)
      expect(interceptors).toHaveLength(3)
      expect(interceptors[0]).toBeInstanceOf(AbpResultInterceptor)
      expect(interceptors[1]).toBeInstanceOf(AbpRemoteErrorInterceptor)
      expect(interceptors[2]).toBeInstanceOf(AbpOAuthHttpInterceptor)
      expect(interceptors[2]).toBe(app.resolve(AbpOAuthHttpInterceptor))
    } finally {
      app.dispose()
    }
  })

  it('accepts explicit settings, custom storage prefixes and can disable the HTTP interceptor', async () => {
    const values = stubUniStorage()
    const options = {
      settings: {
        authority: 'https://override-idp.example.com',
        client_id: 'override-client',
        redirect_uri: 'https://app.example.com/custom-callback',
        scope: 'openid',
      },
      userStorePrefix: 'spec.oauth.user.',
      stateStorePrefix: 'spec.oauth.state.',
      attachAccessToken: false,
    } as const
    const app = createAbpApp(provideAbpCore({ environment: ENVIRONMENT }), provideAbpOAuth(options))
    try {
      expect(app.resolve(ABP_OAUTH_OPTIONS)).toBe(options)
      const manager = app.resolve(ABP_OAUTH_USER_MANAGER)
      expect(manager.settings.authority).toBe('https://override-idp.example.com/')
      expect(manager.settings.client_id).toBe('override-client')
      expect(manager.settings.redirect_uri).toBe('https://app.example.com/custom-callback')
      expect(manager.settings.scope).toBe('openid')

      await manager.settings.userStore.set('probe', 'user')
      await manager.settings.stateStore.set('probe', 'state')
      expect(values.get('spec.oauth.user.probe')).toBe('user')
      expect(values.get('spec.oauth.state.probe')).toBe('state')
      expect(container.resolveAll(ABP_HTTP_INTERCEPTORS)).toHaveLength(2)
    } finally {
      app.dispose()
    }
  })

  it('reports missing required OIDC settings when the OAuth service is resolved', () => {
    stubUniStorage()
    const environment: AbpEnvironment = {
      production: false,
      application: { name: 'ABP' },
      apis: { default: { url: 'https://api.example.com' } },
    }
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpOAuth())
    try {
      expect(() => app.resolve(ABP_OAUTH)).toThrowError(/authority.*client_id.*redirect_uri/)
    } finally {
      app.dispose()
    }
  })
})
