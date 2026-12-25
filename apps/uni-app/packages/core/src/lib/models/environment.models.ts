export interface AbpApiEndpoint {
  url: string
  [key: string]: unknown
}

export interface AbpApis {
  default: AbpApiEndpoint
  [name: string]: AbpApiEndpoint | undefined
}

export interface AbpApplicationInfo {
  name: string
  baseUrl?: string
  logoUrl?: string
  [key: string]: unknown
}

export interface AbpOAuthConfig {
  issuer?: string
  clientId?: string
  redirectUri?: string
  postLogoutRedirectUri?: string
  scope?: string
  responseType?: string
  impersonation?: AbpImpersonation
  tenantImpersonation?: boolean
  userImpersonation?: boolean
  [key: string]: unknown
}

export interface AbpImpersonation {
  tenantImpersonation?: boolean
  userImpersonation?: boolean
  [key: string]: unknown
}

export interface AbpLocalizationConfig {
  defaultResourceName?: string
  [key: string]: unknown
}

/** 应用运行环境。字段命名沿用 ABP 的 Environment 模型。 */
export interface AbpEnvironment {
  production: boolean
  application: AbpApplicationInfo
  apis: AbpApis
  hmr?: boolean
  test?: boolean
  oAuthConfig?: AbpOAuthConfig
  localization?: AbpLocalizationConfig
  [key: string]: unknown
}

/** readEnvironment() 接受的最小输入，便于在非 Vite 环境中直接测试。 */
export interface AbpEnvironmentSource {
  readonly [key: string]: string | boolean | undefined
  readonly PROD?: boolean
}
