/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type {
  AbpConfigStateService,
  AbpEnvironment,
  AbpEnvironmentService,
  AbpRouterService,
  AbpSessionStateService,
} from '@abp/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AbpOAuthAuthService,
  rememberOAuthCallbackUrl,
  takeOAuthCallbackUrl,
} from '../../public-api'
import type { AbpOAuthService } from './oauth.service'

function environment(responseType?: string): AbpEnvironment {
  return {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
    oAuthConfig: {
      issuer: 'https://idp.example.com',
      clientId: 'abp-client',
      redirectUri: 'https://app.example.com/oauth/callback',
      ...(responseType ? { responseType } : {}),
    },
  }
}

function setup(responseType?: string) {
  const oauth = {
    initialize: vi.fn<() => Promise<unknown>>().mockResolvedValue(null),
    isAuthenticated: false,
    login: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
    loginWithPassword:
      vi.fn<(userName: string, password: string) => Promise<unknown>>().mockResolvedValue({}),
    handleLoginCallback: vi.fn<(url?: string) => Promise<unknown>>().mockResolvedValue({}),
  }
  const environmentService = { snapshot: environment(responseType) }
  const configState = {
    refreshAppState: vi.fn<(language?: string) => Promise<unknown>>().mockResolvedValue({}),
  }
  const sessionState = {
    getLanguage: vi.fn<() => string>().mockReturnValue('zh-Hans'),
  }
  const router = {
    goHome: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
  }
  const service = new AbpOAuthAuthService(
    environmentService as unknown as AbpEnvironmentService,
    oauth as unknown as AbpOAuthService,
    configState as unknown as AbpConfigStateService,
    sessionState as unknown as AbpSessionStateService,
    router as unknown as AbpRouterService,
  )
  return { service, oauth, configState, sessionState, router }
}

afterEach(() => {
  vi.unstubAllGlobals()
  takeOAuthCallbackUrl()
})

describe('AbpOAuthAuthService', () => {
  it('keeps the password form for responseType password', async () => {
    const { oauth, router, service } = setup(' PASSWORD ')

    await expect(service.init()).resolves.toBeUndefined()

    expect(oauth.initialize).toHaveBeenCalledTimes(1)
    expect(oauth.login).not.toHaveBeenCalled()
    expect(router.goHome).not.toHaveBeenCalled()
  })

  it('redirects to SSO when responseType is code or not configured', async () => {
    const code = setup('code')
    const missing = setup()

    await expect(code.service.init()).resolves.toBeUndefined()
    await expect(missing.service.init()).resolves.toBeUndefined()

    expect(code.oauth.login).toHaveBeenCalledTimes(1)
    expect(missing.oauth.login).toHaveBeenCalledTimes(1)
    expect(code.router.goHome).not.toHaveBeenCalled()
    expect(missing.router.goHome).not.toHaveBeenCalled()
  })

  it('goes home when an existing session is restored', async () => {
    const { oauth, router, service } = setup('password')
    oauth.isAuthenticated = true

    await expect(service.init()).resolves.toBeUndefined()

    expect(oauth.login).not.toHaveBeenCalled()
    expect(oauth.loginWithPassword).not.toHaveBeenCalled()
    expect(router.goHome).toHaveBeenCalledTimes(1)
  })

  it('completes a pending OAuth callback and goes home', async () => {
    const replaceState = vi.fn<(...args: unknown[]) => void>()
    vi.stubGlobal('window', {
      location: {
        search: '?code=callback-code&state=callback-state',
        href: 'https://app.example.com/?code=callback-code&state=callback-state',
        pathname: '/',
        hash: '',
      },
      history: { replaceState },
    })
    vi.stubGlobal('document', { title: 'ABP' })
    const { oauth, service, configState, router } = setup('code')
    rememberOAuthCallbackUrl()
    oauth.handleLoginCallback.mockImplementation(async () => {
      oauth.isAuthenticated = true
      return {}
    })

    await expect(service.init()).resolves.toBeUndefined()

    expect(oauth.handleLoginCallback).toHaveBeenCalledWith(
      'https://app.example.com/?code=callback-code&state=callback-state',
    )
    expect(configState.refreshAppState).toHaveBeenCalledWith('zh-Hans')
    expect(replaceState).toHaveBeenCalledWith({}, 'ABP', '/')
    expect(oauth.login).not.toHaveBeenCalled()
    expect(router.goHome).toHaveBeenCalledTimes(1)
  })

  it('logs in with the supplied credentials and refreshes application state', async () => {
    const { oauth, service, configState } = setup('password')

    await service.login({ userName: 'admin', password: 'secret' })

    expect(oauth.loginWithPassword).toHaveBeenCalledWith('admin', 'secret')
    expect(configState.refreshAppState).toHaveBeenCalledWith('zh-Hans')
  })
})
