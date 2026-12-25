import type { User, UserManagerSettings } from 'oidc-client-ts'

/**
 * 传给 oidc-client-ts UserManager 的设置。
 * userStore 与 stateStore 由 @abp/oauth 强制接管并落到 ABP_STORAGE，不允许调用方覆盖。
 */
export type AbpOAuthSettings = Omit<UserManagerSettings, 'userStore' | 'stateStore'>

/** provideAbpOAuth() 的模块配置。 */
export interface AbpOAuthOptions {
  /**
   * 覆盖或补全 OIDC 设置。
   * 省略时会从 AbpEnvironment.oAuthConfig 映射 authority / client_id / redirect_uri 等字段。
   */
  readonly settings?: Partial<AbpOAuthSettings>
  /** userStore 的 AbpStorage key 前缀，默认 "abp.oauth.user."。 */
  readonly userStorePrefix?: string
  /** stateStore 的 AbpStorage key 前缀，默认 "abp.oauth.state."。 */
  readonly stateStorePrefix?: string
  /** 是否追加自动携带 Bearer access token 的 ABP_HTTP 拦截器，默认 true。 */
  readonly attachAccessToken?: boolean
}

/** 当前 OAuth 会话的响应式快照。 */
export interface AbpOAuthState {
  /** 当前用户；未登录或已登出时为 null。 */
  readonly user: User | null
  /** 是否持有未过期的 access token。 */
  readonly isAuthenticated: boolean
  /** 当前 access token。 */
  readonly accessToken: string | null
  /** access token 过期时间（Unix epoch 毫秒）；未知时为 null。 */
  readonly expiresAt: number | null
}
