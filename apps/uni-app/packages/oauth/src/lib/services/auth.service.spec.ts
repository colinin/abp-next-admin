/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpConfigStateService, AbpEnvironment, AbpEnvironmentService } from '@abp/core'
import type { AbpSessionStateService } from '@abp/core'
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
  const service = new AbpOAuthAuthService(
    environmentService as unknown as AbpEnvironmentService,
    oauth as unknown as AbpOAuthService,
    configState as unknown as AbpConfigStateService,
    sessionState as unknown as AbpSessionStateService,
  )
  return { service, oauth, configState, sessionState }
}

afterEach(() => {
  vi.unstubAllGlobals()
  takeOAuthCallbackUrl()
})

describe('AbpOAuthAuthService', () => {
  it('returns password mode without redirecting for responseType password', async () => {
    const { oauth, service } = setup(' PASSWORD ')

    await expect(service.init()).resolves.toBe('password')

    expect(oauth.initialize).toHaveBeenCalledTimes(1)
    expect(oauth.login).not.toHaveBeenCalled()
  })

  it('redirects to SSO when responseType is code or not configured', async () => {
    const code = setup('code')
    const missing = setup()

    await expect(code.service.init()).resolves.toBe('code')
    await expect(missing.service.init()).resolves.toBe('code')

    expect(code.oauth.login).toHaveBeenCalledTimes(1)
    expect(missing.oauth.login).toHaveBeenCalledTimes(1)
  })

  it('returns authenticated when an existing session is restored', async () => {
    const { oauth, service } = setup('password')
    oauth.isAuthenticated = true

    await expect(service.init()).resolves.toBe('authenticated')

    expect(oauth.login).not.toHaveBeenCalled()
    expect(oauth.loginWithPassword).not.toHaveBeenCalled()
  })

  it('completes a pending OAuth callback before choosing a login mode', async () => {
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
    const { oauth, service, configState } = setup('code')
    rememberOAuthCallbackUrl()
    oauth.handleLoginCallback.mockImplementation(async () => {
      oauth.isAuthenticated = true
      return {}
    })

    await expect(service.init()).resolves.toBe('authenticated')

    expect(oauth.handleLoginCallback).toHaveBeenCalledWith(
      'https://app.example.com/?code=callback-code&state=callback-state',
    )
    expect(configState.refreshAppState).toHaveBeenCalledWith('zh-Hans')
    expect(replaceState).toHaveBeenCalledWith({}, 'ABP', '/')
    expect(oauth.login).not.toHaveBeenCalled()
  })

  it('logs in with the supplied credentials and refreshes application state', async () => {
    const { oauth, service, configState } = setup('password')

    await service.login({ userName: 'admin', password: 'secret' })

    expect(oauth.loginWithPassword).toHaveBeenCalledWith('admin', 'secret')
    expect(configState.refreshAppState).toHaveBeenCalledWith('zh-Hans')
  })
})
