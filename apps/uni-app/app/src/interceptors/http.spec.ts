import {
  ABP_HTTP_INTERCEPTORS,
  AbpEnvironmentService,
  AbpRemoteError,
  AbpRemoteErrorInterceptor,
  AbpResultInterceptor,
  AlovaHttpService,
  HttpStatusError,
  container as rootContainer,
  createAbpApp,
  provideAbpCore,
  type AbpEnvironment,
  type AbpRawResponse,
} from '@abp/core'
import { provideAbpOAuth, type AbpOAuthState } from '@abp/oauth'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthHttpInterceptor, provideAuthHttpInterceptor } from './http'

const ENVIRONMENT: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
  oAuthConfig: {
    issuer: 'https://idp.example.com',
    clientId: 'abp-client',
    redirectUri: 'https://app.example.com/oauth/callback',
    scope: 'openid profile offline_access',
    responseType: 'code',
  },
}

interface UniRequestOptions {
  readonly url: string
  readonly method?: string
  readonly data?: unknown
  readonly header?: Record<string, string>
  readonly timeout?: number
  readonly success?: (response: AbpRawResponse) => void
  readonly fail?: (error: { errMsg: string }) => void
}

interface OAuthSessionOptions {
  readonly accessToken?: string
  readonly nextAccessToken?: string
  readonly refreshToken?: string
  readonly refresh?: () => Promise<void>
}

function rawResponse(
  data: unknown,
  statusCode = 200,
  header: Record<string, unknown> = {},
): AbpRawResponse {
  return {
    statusCode,
    data,
    header,
    cookies: [],
    errMsg: 'request:ok',
  }
}

function stubUni(reply: (options: UniRequestOptions) => AbpRawResponse): {
  calls: UniRequestOptions[]
  navigateTo: ReturnType<typeof vi.fn>
} {
  const calls: UniRequestOptions[] = []
  const values = new Map<string, unknown>()
  const navigateTo = vi.fn<(options: { url: string }) => void>()
  vi.stubGlobal('uni', {
    request: (options: UniRequestOptions) => {
      calls.push(options)
      queueMicrotask(() => options.success?.(reply(options)))
      return { abort: vi.fn<() => void>() }
    },
    navigateTo,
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
  return { calls, navigateTo }
}

function createOAuthSession(options: OAuthSessionOptions = {}) {
  let accessToken = options.accessToken ?? 'old-token'
  let refreshToken = options.refreshToken ?? 'refresh-token'
  const listeners = new Set<(next: AbpOAuthState, previous: AbpOAuthState) => void>()

  const state = (): AbpOAuthState => ({
    user: null,
    isAuthenticated: Boolean(accessToken),
    accessToken,
    expiresAt: null,
  })

  const notify = (): void => {
    const next = state()
    for (const listener of listeners) {
      listener(next, next)
    }
  }

  const refreshTokenSpy = vi.fn<() => Promise<null>>(async () => {
    await options.refresh?.()
    accessToken = options.nextAccessToken ?? 'new-token'
    notify()
    return null
  })

  const removeUser = vi.fn<() => Promise<void>>(async () => {
    accessToken = ''
    refreshToken = ''
    notify()
  })

  const oauth = {
    getAccessToken: (): string | null => accessToken || null,
    getRefreshToken: (): string | null => refreshToken || null,
    refreshToken: refreshTokenSpy,
    removeUser,
    onChange: (listener: (next: AbpOAuthState, previous: AbpOAuthState) => void): (() => void) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }

  return { oauth, refreshTokenSpy, removeUser }
}

function createService(interceptor: AuthHttpInterceptor): AlovaHttpService {
  return new AlovaHttpService(new AbpEnvironmentService({ environment: ENVIRONMENT }), [
    interceptor,
    new AbpResultInterceptor(),
    new AbpRemoteErrorInterceptor(),
  ])
}

function deferred(): { promise: Promise<void>; resolve: () => void } {
  let resolveValue: (() => void) | undefined
  const promise = new Promise<void>((resolve) => {
    resolveValue = resolve
  })
  return {
    promise,
    resolve: () => resolveValue?.(),
  }
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('AuthHttpInterceptor', () => {
  it('refreshes the access token and retries the original request after a 401', async () => {
    const { calls, navigateTo } = stubUni((options) => {
      if (options.header?.Authorization === 'Bearer old-token') {
        return rawResponse({ message: 'Unauthorized' }, 401, { _AbpErrorFormat: 'true' })
      }
      return rawResponse({ code: '0', message: 'OK', result: { id: 1 } }, 200, {
        _AbpWrapResult: 'true',
      })
    })
    const session = createOAuthSession()
    const service = createService(new AuthHttpInterceptor(session.oauth))

    const result = await service.post<{ id: number }>(
      '/secure',
      { title: 'original' },
      {
        params: { page: 2 },
        headers: { Authorization: 'Bearer old-token' },
        timeout: 5000,
      },
    )

    expect(result).toEqual({ id: 1 })
    expect(session.refreshTokenSpy).toHaveBeenCalledTimes(1)
    expect(calls).toHaveLength(2)
    expect(calls[1]?.method).toBe('POST')
    expect(calls[1]?.data).toEqual({ title: 'original' })
    expect(calls[1]?.timeout).toBe(5000)
    expect(calls[1]?.header?.Authorization).toBe('Bearer new-token')
    expect(new URL(calls[1]?.url ?? '').searchParams.get('page')).toBe('2')
    expect(navigateTo).not.toHaveBeenCalled()
  })

  it('clears the session and navigates to login when the retried request is 401 again', async () => {
    const { calls, navigateTo } = stubUni(() =>
      rawResponse({ error: { code: 'Unauthorized', message: 'Unauthorized' } }, 401, {
        _AbpErrorFormat: 'true',
      }),
    )
    const session = createOAuthSession()
    const service = createService(new AuthHttpInterceptor(session.oauth))

    await expect(
      service.get('/secure', { headers: { Authorization: 'Bearer old-token' } }),
    ).rejects.toBeInstanceOf(AbpRemoteError)

    expect(session.refreshTokenSpy).toHaveBeenCalledTimes(1)
    expect(calls).toHaveLength(2)
    expect(session.removeUser).toHaveBeenCalledTimes(1)
    expect(navigateTo).toHaveBeenCalledTimes(1)
    expect(navigateTo).toHaveBeenCalledWith({ url: '/pages/public/login/index' })
  })

  it('navigates to login without retrying when refreshing the token fails', async () => {
    const { calls, navigateTo } = stubUni(() => rawResponse({ message: 'Unauthorized' }, 401))
    const session = createOAuthSession({
      refresh: () => Promise.reject(new Error('refresh failed')),
    })
    const service = createService(new AuthHttpInterceptor(session.oauth))

    await expect(
      service.get('/secure', { headers: { Authorization: 'Bearer old-token' } }),
    ).rejects.toBeInstanceOf(HttpStatusError)

    expect(session.refreshTokenSpy).toHaveBeenCalledTimes(1)
    expect(calls).toHaveLength(1)
    expect(session.removeUser).toHaveBeenCalledTimes(1)
    expect(navigateTo).toHaveBeenCalledTimes(1)
  })

  it('shares one refresh request across concurrent 401 responses', async () => {
    const refreshGate = deferred()
    const { calls, navigateTo } = stubUni((options) => {
      if (options.header?.Authorization === 'Bearer new-token') {
        return rawResponse({ url: options.url })
      }
      return rawResponse({ message: 'Unauthorized' }, 401)
    })
    const session = createOAuthSession({
      refresh: async () => {
        await refreshGate.promise
      },
    })
    const service = createService(new AuthHttpInterceptor(session.oauth))

    const first = service.get<{ url: string }>('/first', {
      headers: { Authorization: 'Bearer old-token' },
    })
    const second = service.get<{ url: string }>('/second', {
      headers: { Authorization: 'Bearer old-token' },
    })

    await vi.waitFor(() => {
      expect(calls).toHaveLength(2)
      expect(session.refreshTokenSpy).toHaveBeenCalledTimes(1)
    })
    refreshGate.resolve()
    const [firstResult, secondResult] = await Promise.all([first, second])

    expect(firstResult.url).toContain('/first')
    expect(secondResult.url).toContain('/second')
    expect(session.refreshTokenSpy).toHaveBeenCalledTimes(1)
    expect(calls).toHaveLength(4)
    expect(calls.filter((call) => call.header?.Authorization === 'Bearer new-token')).toHaveLength(
      2,
    )
    expect(navigateTo).not.toHaveBeenCalled()
  })
})

describe('provideAuthHttpInterceptor', () => {
  it('registers before the default core error interceptors', () => {
    stubUni(() => rawResponse({}))
    const app = createAbpApp(
      provideAuthHttpInterceptor(),
      provideAbpCore({ environment: ENVIRONMENT }),
      provideAbpOAuth(),
    )
    try {
      const interceptors = rootContainer.resolveAll(ABP_HTTP_INTERCEPTORS)
      expect(interceptors).toHaveLength(4)
      expect(interceptors[0]).toBeInstanceOf(AuthHttpInterceptor)
      expect(interceptors[1]).toBeInstanceOf(AbpResultInterceptor)
      expect(interceptors[2]).toBeInstanceOf(AbpRemoteErrorInterceptor)
    } finally {
      app.dispose()
    }
  })
})
