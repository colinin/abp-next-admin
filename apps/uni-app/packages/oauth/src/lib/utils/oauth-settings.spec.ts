import type { AbpEnvironment } from '@abp/core'
import { describe, expect, it } from 'vitest'
import { getAbpOAuthSettingsFromEnvironment, resolveAbpOAuthSettings } from '../../public-api'

function environment(oauth?: AbpEnvironment['oAuthConfig']): AbpEnvironment {
  return {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
    ...(oauth ? { oAuthConfig: oauth } : {}),
  }
}

describe('OAuth settings from AbpEnvironment', () => {
  it('maps ABP camelCase oAuthConfig fields to UserManager settings', () => {
    const settings = getAbpOAuthSettingsFromEnvironment(
      environment({
        issuer: 'https://idp.example.com',
        clientId: 'abp-client',
        redirectUri: 'https://app.example.com/oauth/callback',
        postLogoutRedirectUri: 'https://app.example.com/',
        scope: 'openid profile offline_access',
        responseType: 'code',
      }),
    )

    expect(settings).toEqual({
      authority: 'https://idp.example.com/',
      client_id: 'abp-client',
      redirect_uri: 'https://app.example.com/oauth/callback',
      post_logout_redirect_uri: 'https://app.example.com/',
      scope: 'openid profile offline_access',
      response_type: 'code',
    })
  })

  it('also accepts oidc-client-ts snake_case settings in oAuthConfig', () => {
    const settings = getAbpOAuthSettingsFromEnvironment(
      environment({
        issuer: 'https://idp.example.com/',
        client_id: 'client-from-snake',
        redirect_uri: 'https://app.example.com/callback',
        response_type: 'code',
      }),
    )

    expect(settings.authority).toBe('https://idp.example.com/')
    expect(settings.client_id).toBe('client-from-snake')
    expect(settings.redirect_uri).toBe('https://app.example.com/callback')
    expect(settings.response_type).toBe('code')
  })

  it('merges explicit overrides after environment settings and normalizes authority', () => {
    const settings = resolveAbpOAuthSettings(
      environment({
        issuer: 'https://idp.example.com',
        clientId: 'environment-client',
        redirectUri: 'https://app.example.com/callback',
        scope: 'openid',
      }),
      {
        authority: 'https://override-idp.example.com',
        client_id: 'override-client',
        scope: 'openid offline_access',
      },
    )

    expect(settings.authority).toBe('https://override-idp.example.com/')
    expect(settings.client_id).toBe('override-client')
    expect(settings.redirect_uri).toBe('https://app.example.com/callback')
    expect(settings.scope).toBe('openid offline_access')
  })

  it('fails fast with all missing required fields when no OAuth settings exist', () => {
    expect(() => resolveAbpOAuthSettings(environment())).toThrowError(
      /authority.*client_id.*redirect_uri/,
    )
  })
})
