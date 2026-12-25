import type {
  AbpApplicationInfo,
  AbpEnvironment,
  AbpEnvironmentSource,
  AbpOAuthConfig,
} from '../models/environment.models'

function readText(source: AbpEnvironmentSource, key: string): string | undefined {
  const raw = source[key]
  if (typeof raw !== 'string') {
    return undefined
  }
  const value = raw.trim()
  return value || undefined
}

function readBoolean(raw: string | undefined, fallback: boolean): boolean {
  const value = raw?.trim().toLowerCase()
  if (value === 'true' || value === '1') return true
  if (value === 'false' || value === '0') return false
  return fallback
}

/**
 * 从 Vite 的 VITE_* 环境变量读取 AbpEnvironment。
 * 默认读取 import.meta.env；传入 source 可在测试或其他构建器中复用。
 */
export function readEnvironment(source: AbpEnvironmentSource = import.meta.env): AbpEnvironment {
  const application: AbpApplicationInfo = {
    name: readText(source, 'VITE_APP_NAME') ?? '',
  }
  const baseUrl = readText(source, 'VITE_APP_BASE_URL')
  if (baseUrl) {
    application.baseUrl = baseUrl
  }
  const logoUrl = readText(source, 'VITE_APP_LOGO_URL')
  if (logoUrl) {
    application.logoUrl = logoUrl
  }

  const environment: AbpEnvironment = {
    production: readBoolean(
      readText(source, 'VITE_APP_PRODUCTION'),
      typeof source.PROD === 'boolean' ? source.PROD : false,
    ),
    application,
    apis: {
      default: { url: readText(source, 'VITE_API_DEFAULT_URL') ?? '' },
    },
  }

  const oAuthConfig: AbpOAuthConfig = {}
  const oauthValues: readonly [keyof Omit<AbpOAuthConfig, 'impersonation'>, string][] = [
    ['issuer', 'VITE_OAUTH_ISSUER'],
    ['clientId', 'VITE_OAUTH_CLIENT_ID'],
    ['redirectUri', 'VITE_OAUTH_REDIRECT_URI'],
    ['postLogoutRedirectUri', 'VITE_OAUTH_POST_LOGOUT_REDIRECT_URI'],
    ['scope', 'VITE_OAUTH_SCOPE'],
    ['responseType', 'VITE_OAUTH_RESPONSE_TYPE'],
  ]
  for (const [key, sourceKey] of oauthValues) {
    const value = readText(source, sourceKey)
    if (value) {
      oAuthConfig[key] = value
    }
  }
  if (Object.keys(oAuthConfig).length > 0) {
    environment.oAuthConfig = oAuthConfig
  }
  const localizationResource = readText(source, 'VITE_LOCALIZATION_DEFAULT_RESOURCE_NAME')
  if (localizationResource) {
    environment.localization = { defaultResourceName: localizationResource }
  }

  return environment
}
