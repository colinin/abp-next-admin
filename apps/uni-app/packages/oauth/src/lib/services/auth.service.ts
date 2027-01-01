import type { AbpAuthLoginInput, AbpAuthMode, AbpAuthService } from '@abp/account'
import {
  ABP_CONFIG_STATE,
  ABP_ENVIRONMENT,
  ABP_SESSION_STATE,
  inject,
  injectable,
} from '@abp/core'
import type {
  AbpConfigStateService,
  AbpEnvironmentService,
  AbpSessionStateService,
} from '@abp/core'
import { ABP_OAUTH } from '../tokens/oauth.token'
import { clearOAuthQueryFromUrl, takeOAuthCallbackUrl } from '../utils/oauth-callback'
import type { AbpOAuthService } from './oauth.service'

/**
 * 基于 OAuth / OIDC 的认证服务适配器。
 * password 模式用于展示密码登录表单；code 模式会直接跳转到 SSO。
 */
@injectable()
export class AbpOAuthAuthService implements AbpAuthService {
  public constructor(
    @inject(ABP_ENVIRONMENT) private readonly environment: AbpEnvironmentService,
    @inject(ABP_OAUTH) private readonly oauth: AbpOAuthService,
    @inject(ABP_CONFIG_STATE) private readonly configState: AbpConfigStateService,
    @inject(ABP_SESSION_STATE) private readonly sessionState: AbpSessionStateService,
  ) {}

  public async init(): Promise<AbpAuthMode> {
    const callbackUrl = takeOAuthCallbackUrl()
    if (callbackUrl) {
      try {
        const user = await this.oauth.handleLoginCallback(callbackUrl)
        if (!user || !this.oauth.isAuthenticated) {
          throw new Error('The OIDC callback did not return a valid session.')
        }
        await this.refreshAppState()
        return 'authenticated'
      } finally {
        clearOAuthQueryFromUrl()
      }
    }

    await this.oauth.initialize()
    if (this.oauth.isAuthenticated) {
      return 'authenticated'
    }

    if (this.getResponseType() === 'password') {
      return 'password'
    }

    await this.oauth.login()
    return 'code'
  }

  public async login(input: AbpAuthLoginInput): Promise<void> {
    await this.oauth.loginWithPassword(input.userName, input.password)
    await this.refreshAppState()
  }

  private getResponseType(): 'code' | 'password' {
    const config = this.environment.snapshot.oAuthConfig
    const responseType = config?.responseType ?? config?.['response_type']
    return typeof responseType === 'string' && responseType.trim().toLowerCase() === 'password'
      ? 'password'
      : 'code'
  }

  private async refreshAppState(): Promise<void> {
    await this.configState.refreshAppState(this.sessionState.getLanguage() || undefined)
  }
}
