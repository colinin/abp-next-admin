import type { AbpHttpInterceptor, AbpRequestConfig } from '@abp/core'
import { inject, injectable } from 'tsyringe'
import type { AbpOAuthService } from '../services/oauth.service'
import { ABP_OAUTH } from '../tokens/oauth.token'

function hasAuthorizationHeader(headers: Record<string, unknown>): boolean {
  return Object.keys(headers).some((key) => key.toLowerCase() === 'authorization')
}

/**
 * 在 ABP_HTTP 请求上自动附加 Authorization: Bearer <access token>。
 * 首次请求会等待 OAuth 状态从 AbpStorage 恢复；已有 Authorization 头时不会覆盖。
 */
@injectable()
export class AbpOAuthHttpInterceptor implements AbpHttpInterceptor {
  public constructor(@inject(ABP_OAUTH) private readonly oauth: AbpOAuthService) {}

  public async onRequest(config: AbpRequestConfig): Promise<AbpRequestConfig | void> {
    await this.oauth.initialize()
    if (!this.oauth.isAuthenticated) {
      return
    }

    const token = this.oauth.getAccessToken()
    if (!token) {
      return
    }

    const headers: Record<string, unknown> = config.headers ?? {}
    if (hasAuthorizationHeader(headers)) {
      return
    }

    return {
      ...config,
      headers: {
        ...headers,
        Authorization: `Bearer ${token}`,
      },
    }
  }
}
