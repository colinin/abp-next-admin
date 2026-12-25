import { normalizeIssuer, type AbpEnvironment } from '@abp/core'
import type { AbpOAuthSettings } from '../models/oauth.models'

function readText(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined
  }
  const text = value.trim()
  return text || undefined
}

/**
 * 把 ABP Environment.oAuthConfig 映射为 oidc-client-ts 设置。
 * 同时接受 ABP 的 camelCase 字段与 oidc-client-ts 的 snake_case 字段。
 */
export function getAbpOAuthSettingsFromEnvironment(
  environment: AbpEnvironment,
): Partial<AbpOAuthSettings> {
  const config = environment.oAuthConfig
  if (!config) {
    return {}
  }

  const settings: Partial<AbpOAuthSettings> = {}
  const authority = normalizeIssuer(readText(config.issuer) ?? readText(config['authority']))
  if (authority) settings.authority = authority

  const clientId = readText(config['clientId']) ?? readText(config['client_id'])
  if (clientId) settings.client_id = clientId

  const redirectUri = readText(config['redirectUri']) ?? readText(config['redirect_uri'])
  if (redirectUri) settings.redirect_uri = redirectUri

  const postLogoutRedirectUri =
    readText(config['postLogoutRedirectUri']) ?? readText(config['post_logout_redirect_uri'])
  if (postLogoutRedirectUri) settings.post_logout_redirect_uri = postLogoutRedirectUri

  const scope = readText(config['scope'])
  if (scope) settings.scope = scope

  const responseType = readText(config['responseType']) ?? readText(config['response_type'])
  if (responseType) settings.response_type = responseType

  return settings
}

/**
 * 合并环境配置与调用方覆盖项，并校验 UserManager 必需的三个字段。
 * authority 会像 AbpEnvironmentService.getIssuer() 一样补全末尾斜杠。
 */
export function resolveAbpOAuthSettings(
  environment: AbpEnvironment,
  overrides: Partial<AbpOAuthSettings> = {},
): AbpOAuthSettings {
  const merged: Partial<AbpOAuthSettings> = {
    ...getAbpOAuthSettingsFromEnvironment(environment),
    ...overrides,
  }
  const authority = readText(merged.authority)
  const clientId = readText(merged.client_id)
  const redirectUri = readText(merged.redirect_uri)
  const missing: string[] = []

  if (!authority) missing.push('authority (or environment.oAuthConfig.issuer)')
  if (!clientId) missing.push('client_id (or environment.oAuthConfig.clientId)')
  if (!redirectUri) missing.push('redirect_uri (or environment.oAuthConfig.redirectUri)')
  if (!authority || !clientId || !redirectUri) {
    throw new Error(`[abp.oauth] Missing required OIDC settings: ${missing.join(', ')}.`)
  }

  return {
    ...merged,
    authority: normalizeIssuer(authority) ?? authority,
    client_id: clientId,
    redirect_uri: redirectUri,
  }
}
