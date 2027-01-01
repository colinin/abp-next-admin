import { describe, expect, it } from 'vitest'
import { readEnvironment, type AbpEnvironmentSource } from '../../public-api'

describe('readEnvironment', () => {
  it('builds an empty default environment', () => {
    expect(readEnvironment({ PROD: false })).toEqual({
      production: false,
      application: { name: '' },
      apis: { default: { url: '' } },
    })
  })

  it('maps trimmed VITE variables to the environment model', () => {
    const source: AbpEnvironmentSource = {
      PROD: false,
      VITE_APP_NAME: '  ABP  ',
      VITE_APP_PRODUCTION: 'true',
      VITE_APP_BASE_URL: ' https://abp.example.com ',
      VITE_APP_LOGO_URL: ' https://abp.example.com/logo.png ',
      VITE_API_DEFAULT_URL: ' https://api.example.com ',
      VITE_OAUTH_ISSUER: ' https://auth.example.com ',
      VITE_OAUTH_CLIENT_ID: ' abp-client ',
      VITE_OAUTH_REDIRECT_URI: ' https://abp.example.com/oauth/callback ',
      VITE_OAUTH_POST_LOGOUT_REDIRECT_URI: ' https://abp.example.com/ ',
      VITE_OAUTH_SCOPE: ' openid profile offline_access ',
      VITE_OAUTH_RESPONSE_TYPE: ' code ',
      VITE_LOCALIZATION_DEFAULT_RESOURCE_NAME: 'ABP',
    }

    expect(readEnvironment(source)).toEqual({
      production: true,
      application: {
        name: 'ABP',
        baseUrl: 'https://abp.example.com',
        logoUrl: 'https://abp.example.com/logo.png',
      },
      apis: { default: { url: 'https://api.example.com' } },
      oAuthConfig: {
        issuer: 'https://auth.example.com',
        clientId: 'abp-client',
        redirectUri: 'https://abp.example.com/oauth/callback',
        postLogoutRedirectUri: 'https://abp.example.com/',
        scope: 'openid profile offline_access',
        responseType: 'code',
      },
      localization: { defaultResourceName: 'ABP' },
    })
  })

  it('parses boolean flags and falls back to Vite PROD for unknown values', () => {
    expect(readEnvironment({ VITE_APP_PRODUCTION: '1' }).production).toBe(true)
    expect(readEnvironment({ VITE_APP_PRODUCTION: 'false', PROD: true }).production).toBe(false)
    expect(readEnvironment({ VITE_APP_PRODUCTION: 'maybe', PROD: true }).production).toBe(true)
    expect(readEnvironment({}).production).toBe(false)
  })
})
