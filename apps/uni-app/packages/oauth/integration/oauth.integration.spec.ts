import {
  ABP_STORAGE,
  UniStorageService,
  container as rootContainer,
  type AbpRequestConfig,
} from '@abp/core'
import { UserManager, type INavigator, type IWindow, type NavigateParams } from 'oidc-client-ts'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import {
  ABP_OAUTH_OPTIONS,
  AbpOAuthHttpInterceptor,
  AbpOAuthService,
  AbpOAuthStateStorage,
  AbpOAuthUserStorage,
  type AbpOAuthSettings,
} from '../src/public-api'

const ISSUER = (process.env.ABP_OIDC_ISSUER ?? 'http://localhost:4011').replace(/\/+$/, '')
const AUTHORITY = `${ISSUER}/`
const CLIENT_ID = process.env.ABP_OIDC_CLIENT_ID ?? 'abp-oauth-integration-client'
const REDIRECT_URI = process.env.ABP_OIDC_REDIRECT_URI ?? 'http://localhost:5173/auth/oidc'
const POST_LOGOUT_REDIRECT_URI =
  process.env.ABP_OIDC_POST_LOGOUT_REDIRECT_URI ?? 'http://localhost:5173/'
const SCOPE = process.env.ABP_OIDC_SCOPE ?? 'openid profile email offline_access'
const USERNAME = process.env.ABP_OIDC_USERNAME ?? 'User1'
const PASSWORD = process.env.ABP_OIDC_PASSWORD ?? 'pwd'

const TIMEOUT_MS = 20_000
const harnesses: OAuthHarness[] = []

interface OAuthHarness {
  readonly navigator: CapturingNavigator
  readonly manager: UserManager
  readonly service: AbpOAuthService
  readonly userStore: AbpOAuthUserStorage
  readonly stateStore: AbpOAuthStateStorage
  readonly scope: ReturnType<typeof rootContainer.createChildContainer>
}

/** INavigator test double: captures the redirect URL instead of changing window.location. */
class CapturingNavigator implements INavigator {
  public url = ''

  public async prepare(): Promise<IWindow> {
    return {
      navigate: async (params: NavigateParams) => {
        this.url = params.url
        return { url: params.url }
      },
      close: () => {},
    }
  }

  public async callback(): Promise<void> {}
}

class CookieHttpClient {
  private readonly cookies = new Map<string, string>()

  public async get(url: string): Promise<Response> {
    return await this.request(url)
  }

  public async postForm(url: string, form: URLSearchParams): Promise<Response> {
    return await this.request(url, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    })
  }

  private async request(url: string, init: RequestInit = {}): Promise<Response> {
    const headers = new Headers(init.headers)
    if (this.cookies.size > 0) {
      headers.set('cookie', [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; '))
    }
    const response = await fetch(url, {
      ...init,
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    for (const rawCookie of response.headers.getSetCookie()) {
      const pair = rawCookie.split(';', 1)[0] ?? ''
      const separator = pair.indexOf('=')
      if (separator > 0) {
        this.cookies.set(pair.slice(0, separator), pair.slice(separator + 1))
      }
    }
    return response
  }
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

function createHarness(storage: UniStorageService): OAuthHarness {
  const scope = rootContainer.createChildContainer()
  scope.register(ABP_STORAGE, { useValue: storage })
  scope.register(ABP_OAUTH_OPTIONS, { useValue: {} })
  const userStore = scope.resolve(AbpOAuthUserStorage)
  const stateStore = scope.resolve(AbpOAuthStateStorage)
  const settings: AbpOAuthSettings = {
    authority: AUTHORITY,
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    post_logout_redirect_uri: POST_LOGOUT_REDIRECT_URI,
    response_type: 'code',
    scope: SCOPE,
    automaticSilentRenew: false,
    loadUserInfo: true,
    requestTimeoutInSeconds: 30,
  }
  const navigator = new CapturingNavigator()
  const manager = new UserManager({ ...settings, userStore, stateStore }, navigator)
  const harness = {
    navigator,
    manager,
    service: new AbpOAuthService(manager),
    userStore,
    stateStore,
    scope,
  }
  harnesses.push(harness)
  return harness
}

function decodeHtml(value: string): string {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function readInputValue(html: string, name: string): string {
  const tag = html.match(new RegExp(`<input\\b[^>]*\\bname="${escapeRegExp(name)}"[^>]*>`))?.[0]
  const value = tag?.match(/\bvalue="([^"]*)"/)?.[1]
  if (value === undefined) {
    throw new Error(`[oauth.integration] Login form is missing input "${name}".`)
  }
  return decodeHtml(value)
}

/**
 * Emulates the browser redirect through the mock IdP:
 * authorize -> login page -> submit credentials -> redirect back to redirect_uri.
 * The final URL is handed to AbpOAuthService.handleLoginCallback(), which is where
 * oidc-client-ts exchanges the authorization code using the PKCE verifier in AbpStorage.
 */
async function loginThroughMockIdp(harness: OAuthHarness): Promise<{
  authorizationUrl: string
  callbackUrl: string
}> {
  await harness.service.login()
  const authorizationUrl = harness.navigator.url
  if (!authorizationUrl) {
    throw new Error('[oauth.integration] UserManager did not produce an authorization URL.')
  }

  const http = new CookieHttpClient()
  const authorizeResponse = await http.get(authorizationUrl)
  if (authorizeResponse.status !== 302) {
    throw new Error(`[oauth.integration] Authorize endpoint returned ${authorizeResponse.status}.`)
  }
  const loginUrl = authorizeResponse.headers.get('location')
  if (!loginUrl) {
    throw new Error('[oauth.integration] Authorize endpoint did not redirect to a login page.')
  }

  const loginPage = await http.get(loginUrl)
  const loginHtml = await loginPage.text()
  if (!loginPage.ok) {
    throw new Error(
      `[oauth.integration] Login page returned ${loginPage.status}: ${loginHtml.slice(0, 200)}`,
    )
  }

  const formTag = loginHtml.match(/<form\b[^>]*>/)?.[0]
  const action = formTag?.match(/\baction="([^"]+)"/)?.[1]
  if (!action) {
    throw new Error('[oauth.integration] Login page did not include a form action.')
  }
  const form = new URLSearchParams({
    'Input.ReturnUrl': readInputValue(loginHtml, 'Input.ReturnUrl'),
    'Input.Username': USERNAME,
    'Input.Password': PASSWORD,
    'Input.RememberLogin': 'false',
    'Input.Button': 'login',
    __RequestVerificationToken: readInputValue(loginHtml, '__RequestVerificationToken'),
  })
  let currentUrl = new URL(decodeHtml(action), loginUrl).toString()
  let response = await http.postForm(currentUrl, form)

  for (let redirect = 0; redirect < 10; redirect++) {
    const location = response.headers.get('location')
    if (!location) {
      throw new Error(
        `[oauth.integration] OIDC redirect stopped with ${response.status}: ${(await response.text()).slice(0, 200)}`,
      )
    }
    const nextUrl = new URL(location, currentUrl).toString()
    if (nextUrl.startsWith(REDIRECT_URI)) {
      return { authorizationUrl, callbackUrl: nextUrl }
    }
    currentUrl = nextUrl
    response = await http.get(currentUrl)
  }
  throw new Error('[oauth.integration] Too many redirects while completing the mock login.')
}

beforeAll(async () => {
  let response: Response
  try {
    response = await fetch(`${ISSUER}/.well-known/openid-configuration`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch (error) {
    throw new Error(
      `[oauth.integration] oidc-mock-server is not reachable at ${ISSUER}. Start it before running this test.`,
      { cause: error },
    )
  }
  if (!response.ok) {
    throw new Error(`[oauth.integration] OIDC discovery failed with ${response.status}.`)
  }
})

afterEach(async () => {
  for (const harness of harnesses.splice(0)) {
    await harness.manager.events.unload()
    await harness.scope.dispose()
  }
  vi.unstubAllGlobals()
})

describe('@abp/oauth with oidc-mock-server', () => {
  it('completes authorization code + PKCE and restores the stored user through AbpStorage', async () => {
    const values = stubUniStorage()
    const storage = new UniStorageService()
    const harness = createHarness(storage)

    const { authorizationUrl, callbackUrl } = await loginThroughMockIdp(harness)
    const authorizeRequest = new URL(authorizationUrl)
    const state = authorizeRequest.searchParams.get('state')

    expect(authorizeRequest.origin + authorizeRequest.pathname).toBe(`${ISSUER}/connect/authorize`)
    expect(authorizeRequest.searchParams.get('client_id')).toBe(CLIENT_ID)
    expect(authorizeRequest.searchParams.get('redirect_uri')).toBe(REDIRECT_URI)
    expect(authorizeRequest.searchParams.get('response_type')).toBe('code')
    expect(authorizeRequest.searchParams.get('scope')).toBe(SCOPE)
    expect(authorizeRequest.searchParams.get('code_challenge')).toBeTruthy()
    expect(authorizeRequest.searchParams.get('code_challenge_method')).toBe('S256')
    expect(state).toBeTruthy()
    expect(await harness.stateStore.getAllKeys()).toContain(state)
    expect(values.has(`abp.oauth.state.${state}`)).toBe(true)

    expect(new URL(callbackUrl).searchParams.get('state')).toBe(state)
    expect(new URL(callbackUrl).searchParams.get('code')).toBeTruthy()
    const user = await harness.service.handleLoginCallback(callbackUrl)
    expect(user?.profile).toMatchObject({
      sub: '1',
      name: 'Sam Tailor',
      email: 'sam.tailor@gmail.com',
    })
    expect(harness.service.isAuthenticated).toBe(true)
    expect(harness.service.isAuthenticated$?.value).toBe(true)
    expect(harness.service.user$?.value?.profile.sub).toBe('1')
    expect(harness.service.getAccessToken()).toBe(user?.access_token)
    expect(harness.service.getAccessTokenExpiration()).toBe((user?.expires_at ?? 0) * 1000)
    expect(harness.service.getRefreshToken()).toBeTruthy()

    const userStoreKey = `user:${AUTHORITY}:${CLIENT_ID}`
    expect(await harness.userStore.getAllKeys()).toEqual([userStoreKey])
    expect(await harness.stateStore.getAllKeys()).toEqual([])
    expect(values.has(`abp.oauth.state.${state}`)).toBe(false)
    expect(await harness.userStore.get(userStoreKey)).toContain(user?.access_token)

    const userinfo = await fetch(`${ISSUER}/connect/userinfo`, {
      headers: { Authorization: `Bearer ${user?.access_token}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    expect(userinfo.status).toBe(200)
    expect(await userinfo.json()).toMatchObject({
      sub: '1',
      name: 'Sam Tailor',
      email: 'sam.tailor@gmail.com',
    })

    // A new UserManager + service over the same AbpStorage must restore the session.
    const restored = createHarness(storage)
    const restoredUser = await restored.service.initialize()
    expect(restoredUser?.profile.sub).toBe('1')
    expect(restored.service.isAuthenticated).toBe(true)
    expect(restored.service.getAccessToken()).toBe(user?.access_token)

    const interceptor = new AbpOAuthHttpInterceptor(restored.service)
    const request: AbpRequestConfig = { url: '/connect/userinfo', method: 'GET' }
    const next = await interceptor.onRequest(request)
    if (!next) {
      throw new Error('[oauth.integration] Expected the OAuth interceptor to add a token.')
    }
    expect(next.headers).toMatchObject({
      Authorization: `Bearer ${user?.access_token}`,
    })
  })

  it('refreshes tokens through the mock server and persists the updated user', async () => {
    const values = stubUniStorage()
    const storage = new UniStorageService()
    const harness = createHarness(storage)
    const { callbackUrl } = await loginThroughMockIdp(harness)
    await harness.service.handleLoginCallback(callbackUrl)

    const previousAccessToken = harness.service.getAccessToken()
    const previousRefreshToken = harness.service.getRefreshToken()
    expect(previousAccessToken).toBeTruthy()
    expect(previousRefreshToken).toBeTruthy()

    const refreshed = await harness.service.refreshToken()
    expect(refreshed).not.toBeNull()
    expect(harness.service.isAuthenticated).toBe(true)
    expect(harness.service.getAccessToken()).toBe(refreshed?.access_token)
    expect(harness.service.getAccessToken()).not.toBe(previousAccessToken)
    expect(harness.service.getRefreshToken()).toBeTruthy()

    const storedUser = await harness.userStore.get(`user:${AUTHORITY}:${CLIENT_ID}`)
    expect(storedUser).toContain(harness.service.getAccessToken())
    expect(values.has(`abp.oauth.user.user:${AUTHORITY}:${CLIENT_ID}`)).toBe(true)

    const userinfo = await fetch(`${ISSUER}/connect/userinfo`, {
      headers: { Authorization: `Bearer ${harness.service.getAccessToken()}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    expect(userinfo.status).toBe(200)
    expect(await userinfo.json()).toMatchObject({ sub: '1', name: 'Sam Tailor' })
  })
})
