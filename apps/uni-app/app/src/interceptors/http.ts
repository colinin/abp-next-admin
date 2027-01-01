import {
  ABP_HTTP_INTERCEPTORS,
  defineAbpModule,
  inject,
  injectable,
  type AbpHttpInterceptor,
  type AbpModule,
  type AbpRawResponse,
} from '@abp/core'
import { ABP_OAUTH, type AbpOAuthService } from '@abp/oauth'
import type { Method } from 'alova'
import { goToLogin } from '@/hooks/useAuth'

const RETRY_META_KEY = 'abpAuthRetried'

type OAuthSession = Pick<
  AbpOAuthService,
  'getAccessToken' | 'getRefreshToken' | 'refreshToken' | 'removeUser' | 'onChange'
>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isRetried(method: Method): boolean {
  const meta: unknown = method.meta
  return isRecord(meta) && meta[RETRY_META_KEY] === true
}

function markRetried(method: Method): void {
  const meta: unknown = method.meta
  method.meta = {
    ...(isRecord(meta) ? meta : {}),
    [RETRY_META_KEY]: true,
  }
}

function readHeaders(method: Method): Record<string, unknown> {
  const headers: unknown = method.config.headers
  return isRecord(headers) ? headers : {}
}

function readBearerToken(method: Method): string | null {
  const authorization = Object.entries(readHeaders(method)).find(
    ([key]) => key.toLowerCase() === 'authorization',
  )?.[1]
  if (typeof authorization !== 'string') {
    return null
  }
  return /^Bearer\s+(.+)$/i.exec(authorization.trim())?.[1] ?? null
}

function updateAuthorization(method: Method, accessToken: string): void {
  const headers = { ...readHeaders(method) }
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === 'authorization') {
      delete headers[key]
    }
  }
  headers.Authorization = `Bearer ${accessToken}`
  method.config.headers = headers
}

/**
 * 响应 401 时使用 refresh token 换取新 access token，并重发原始请求。
 * 重试请求仍为 401 或刷新失败时清理会话并跳转登录页；并发 401 共享同一次刷新。
 */
@injectable()
export class AuthHttpInterceptor implements AbpHttpInterceptor {
  private refreshPromise: Promise<string | null> | null = null
  private redirectingToLogin = false

  public constructor(@inject(ABP_OAUTH) private readonly oauth: OAuthSession) {
    this.oauth.onChange((state) => {
      if (state.isAuthenticated) {
        this.redirectingToLogin = false
      }
    })
  }

  public async onResponse(response: AbpRawResponse, method: Method): Promise<AbpRawResponse> {
    if (response.statusCode !== 401) {
      return response
    }
    if (isRetried(method)) {
      await this.redirectToLogin()
      return response
    }

    const accessToken = await this.getTokenForRetry(method)
    if (!accessToken) {
      await this.redirectToLogin()
      return response
    }

    markRetried(method)
    updateAuthorization(method, accessToken)
    const data = await method.send(true)
    return { statusCode: 200, data }
  }

  private async getTokenForRetry(method: Method): Promise<string | null> {
    const requestToken = readBearerToken(method)
    const currentToken = this.oauth.getAccessToken()
    if (currentToken && requestToken && requestToken !== currentToken) {
      return currentToken
    }
    return this.refreshAccessToken()
  }

  private refreshAccessToken(): Promise<string | null> {
    if (!this.oauth.getRefreshToken()) {
      return Promise.resolve(null)
    }
    if (!this.refreshPromise) {
      this.refreshPromise = (async () => {
        try {
          const user = await this.oauth.refreshToken()
          return user?.access_token ?? this.oauth.getAccessToken()
        } catch {
          return null
        }
      })().finally(() => {
        this.refreshPromise = null
      })
    }
    return this.refreshPromise
  }

  private async redirectToLogin(): Promise<void> {
    if (this.redirectingToLogin) {
      return
    }
    this.redirectingToLogin = true
    try {
      await this.oauth.removeUser()
    } catch {
      // 即使本地会话清理失败，也必须跳转登录页重新认证。
    }
    goToLogin()
  }
}

/** 注册在主应用，并放在 core 默认拦截器之前，确保先处理原始 401 响应。 */
export function provideAuthHttpInterceptor(): AbpModule {
  return defineAbpModule({
    name: 'app.http.auth',
    providers: [
      { provide: AuthHttpInterceptor, useClass: AuthHttpInterceptor },
      { provide: ABP_HTTP_INTERCEPTORS, useExisting: AuthHttpInterceptor },
    ],
  })
}
