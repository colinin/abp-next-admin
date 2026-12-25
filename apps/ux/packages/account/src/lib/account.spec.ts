/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import {
  createAbpApp,
  provideAbpCore,
  type AbpConfigStateService,
  type AbpCurrentTenant,
  type AbpEnvironment,
  type AbpFindTenantResult,
  type AbpHttp,
  type AbpMultiTenancyService,
  type AbpSessionStateService,
} from '@abp/core'
import { computed, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_ACCOUNT,
  ABP_ACCOUNT_OPTIONS,
  ABP_AUTH_WRAPPER,
  ABP_IDENTITY_LINK_USER,
  ABP_IDENTITY_USER_PASSKEY,
  ABP_MANAGE_PROFILE_STATE,
  ABP_MY_CLAIM,
  ABP_MY_SECURITY_LOG,
  ABP_PROFILE,
  ABP_RE_LOGIN_CONFIRMATION,
  ABP_TENANT_BOX,
  AbpAccountService,
  AbpAuthWrapperService,
  AbpIdentityLinkUserService,
  AbpIdentityUserPasskeyService,
  AbpManageProfileStateService,
  AbpMyClaimService,
  AbpMySecurityLogService,
  AbpProfileService,
  AbpTenantBoxService,
  accountConfigOptionsFactory,
  getRedirectUrl,
  provideAbpAccount,
  type AbpProfileDto,
} from '../public-api'

interface HttpCall {
  method: string
  url: string
  args: unknown[]
}

function createHttpSpy(): { http: AbpHttp; calls: HttpCall[] } {
  const calls: HttpCall[] = []
  const record =
    (method: string) =>
    async (url: string, ...args: unknown[]) => {
      calls.push({ method, url, args })
      return {}
    }
  const http = {
    get: record('GET'),
    post: record('POST'),
    put: record('PUT'),
    patch: record('PATCH'),
    delete: record('DELETE'),
  }
  return { http: http as unknown as AbpHttp, calls }
}

const input = {} as never

describe('AbpAccountService', () => {
  it('maps every account lifecycle method to its AbpAccount endpoint', async () => {
    const { http, calls } = createHttpSpy()
    const service = new AbpAccountService(http)

    await service.register(input)
    await service.sendPasswordResetCode(input)
    await service.verifyPasswordResetToken(input)
    await service.resetPassword(input)
    await service.wechatRegister(input)
    await service.phoneRegister(input)
    await service.phoneResetPassword(input)
    await service.sendPhoneSigninCode(input)
    await service.sendEmailRegisterCode(input)
    await service.verifyEmailRegisterCode(input)
    await service.sendEmailSigninCode(input)
    await service.sendEmailConfirmLink(input)
    await service.confirmEmail(input)
    await service.sendPhoneRegisterCode(input)
    await service.sendPhonePasswordResetCode(input)
    await service.getTwoFactorProviders({ userId: 'user-1' })
    await service.refreshDynamicClaims()

    expect(calls.map((call) => `${call.method} ${call.url}`)).toEqual([
      'POST /api/account/register',
      'POST /api/account/send-password-reset-code',
      'POST /api/account/verify-password-reset-token',
      'POST /api/account/reset-password',
      'POST /api/account/wechat/register',
      'POST /api/account/phone/register',
      'PUT /api/account/phone/reset-password',
      'POST /api/account/phone/send-signin-code',
      'POST /api/account/email/send-register-code',
      'POST /api/account/email/verify-register-code',
      'POST /api/account/email/send-signin-code',
      'POST /api/account/email/send-confirm-link',
      'POST /api/account/email/confirm',
      'POST /api/account/phone/send-register-code',
      'POST /api/account/phone/send-password-reset-code',
      'GET /api/account/two-factor-providers',
      'POST /api/account/dynamic-claims/refresh',
    ])
    expect(calls[0]?.args[1]).toEqual({ apiName: 'AbpAccount' })
    expect(calls[15]?.args[0]).toEqual({
      apiName: 'AbpAccount',
      params: { userId: 'user-1' },
    })
  })
})

describe('AbpProfileService', () => {
  it('covers profile, security settings, upload and download methods', async () => {
    const { http, calls } = createHttpSpy()
    const service = new AbpProfileService(http)

    await service.get()
    await service.update(input)
    await service.changePassword(input)
    await service.getSessions({
      device: 'mobile',
      clientId: 'web',
      sorting: 'creationTime desc',
      skipCount: 5,
      maxResultCount: 10,
    })
    await service.revokeSession('session/1')
    await service.getTwoFactorEnabled()
    await service.changeTwoFactorEnabled(input)
    await service.sendChangePhoneNumberCode(input)
    await service.changePhoneNumber(input)
    await service.sendEmailConfirmLink(input)
    await service.confirmEmail(input)
    await service.getAuthenticator()
    await service.verifyAuthenticatorCode(input)
    await service.resetAuthenticator()
    await service.getRecoveryCodeCount()
    await service.resetRecoveryCode()
    await service.changePicture('/tmp/avatar.png')
    await service.getPicture()

    expect(calls.map((call) => `${call.method} ${call.url}`)).toEqual([
      'GET /api/account/my-profile',
      'PUT /api/account/my-profile',
      'POST /api/account/my-profile/change-password',
      'GET /api/account/my-profile/sessions',
      'DELETE /api/account/my-profile/sessions/session%2F1/revoke',
      'GET /api/account/my-profile/two-factor',
      'PUT /api/account/my-profile/change-two-factor',
      'POST /api/account/my-profile/send-phone-number-change-code',
      'PUT /api/account/my-profile/change-phone-number',
      'POST /api/account/my-profile/send-email-confirm-link',
      'PUT /api/account/my-profile/confirm-email',
      'GET /api/account/my-profile/authenticator',
      'POST /api/account/my-profile/verify-authenticator-code',
      'POST /api/account/my-profile/reset-authenticator',
      'GET /api/account/my-profile/recovery-code-count',
      'PUT /api/account/my-profile/reset-recovery-code',
      'POST /api/account/my-profile/picture',
      'GET /api/account/my-profile/picture',
    ])
    expect(calls[3]?.args[0]).toMatchObject({
      params: {
        device: 'mobile',
        clientId: 'web',
        sorting: 'creationTime desc',
        skipCount: 5,
        maxResultCount: 10,
      },
    })
    expect(calls[16]?.args).toEqual([
      { name: 'file', filePath: '/tmp/avatar.png' },
      { apiName: 'AbpAccount', requestType: 'upload' },
    ])
    expect(calls[17]?.args[0]).toEqual({
      apiName: 'AbpAccount',
      requestType: 'download',
    })
  })
})

describe('linked account, claim, security log and passkey proxies', () => {
  it('maps linked-account methods', async () => {
    const { http, calls } = createHttpSpy()
    const service = new AbpIdentityLinkUserService(http)

    await service.generateLinkLoginToken()
    await service.generateLinkToken()
    await service.getList()
    await service.link(input)
    await service.unlink(input)
    await service.verifyLinkUser(input)
    await service.verifyLinkLoginToken(input)
    await service.verifyLinkToken(input)

    expect(calls.map((call) => `${call.method} ${call.url}`)).toEqual([
      'POST /api/account/link-users/generate-link-login-token',
      'POST /api/account/link-users/generate-link-token',
      'GET /api/account/link-users',
      'POST /api/account/link-users/link',
      'POST /api/account/link-users/unlink',
      'POST /api/account/link-users/verify-link-user',
      'POST /api/account/link-users/verify-link-login-token',
      'POST /api/account/link-users/verify-link-token',
    ])
  })

  it('maps claim, security log and passkey methods including encoded path ids', async () => {
    const { http, calls } = createHttpSpy()
    const claim = new AbpMyClaimService(http)
    const securityLog = new AbpMySecurityLogService(http)
    const passkey = new AbpIdentityUserPasskeyService(http)

    await claim.getState('custom/claim')
    await claim.reset('custom/claim')
    await securityLog.getList({ actionName: 'Login', skipCount: 0, maxResultCount: 20 })
    await securityLog.get('log/1')
    await securityLog.delete('log/1')
    await passkey.getList()
    await passkey.get('credential/1')
    await passkey.create(input)
    await passkey.update('credential/1', input)
    await passkey.delete('credential/1')
    await passkey.getCreationOptions()
    await passkey.register(input)

    expect(calls.map((call) => `${call.method} ${call.url}`)).toEqual([
      'GET /api/account/my-claim/state/custom%2Fclaim',
      'DELETE /api/account/my-claim/reset/custom%2Fclaim',
      'GET /api/account/security-logs',
      'GET /api/account/security-logs/log%2F1',
      'DELETE /api/account/security-logs/log%2F1',
      'GET /api/account/my-passkeys',
      'GET /api/account/my-passkeys/credential%2F1',
      'POST /api/account/my-passkeys',
      'PUT /api/account/my-passkeys/credential%2F1',
      'DELETE /api/account/my-passkeys/credential%2F1',
      'POST /api/account/my-passkeys/creation-options',
      'POST /api/account/my-passkeys/register',
    ])
    expect(calls[2]?.args[0]).toMatchObject({
      params: { actionName: 'Login', skipCount: 0, maxResultCount: 20 },
    })
  })
})

describe('account options and account-core state services', () => {
  const environment: AbpEnvironment = {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
  }

  it('normalizes options and keeps the redirect fallback chain', () => {
    expect(accountConfigOptionsFactory()).toEqual({
      redirectUrl: '/',
      isPersonalSettingsChangedConfirmationActive: true,
    })
    expect(
      accountConfigOptionsFactory({
        redirectUrl: '/dashboard',
        isPersonalSettingsChangedConfirmationActive: false,
      }),
    ).toEqual({
      redirectUrl: '/dashboard',
      isPersonalSettingsChangedConfirmationActive: false,
    })
    expect(getRedirectUrl('/back', { redirectUrl: '/dashboard' })).toBe('/back')
    expect(getRedirectUrl(undefined, { redirectUrl: '/dashboard' })).toBe('/dashboard')
    expect(getRedirectUrl()).toBe('/')
  })

  it('registers all account services and tokens in the core composition root', () => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(
      provideAbpCore({ environment }),
      provideAbpAccount({ redirectUrl: '/dashboard' }),
    )
    try {
      expect(app.modules).toEqual(['@abp/core', '@abp/account'])
      expect(app.resolve(ABP_ACCOUNT)).toBeInstanceOf(AbpAccountService)
      expect(app.resolve(ABP_PROFILE)).toBeInstanceOf(AbpProfileService)
      expect(app.resolve(ABP_IDENTITY_LINK_USER)).toBeInstanceOf(AbpIdentityLinkUserService)
      expect(app.resolve(ABP_MY_CLAIM)).toBeInstanceOf(AbpMyClaimService)
      expect(app.resolve(ABP_MY_SECURITY_LOG)).toBeInstanceOf(AbpMySecurityLogService)
      expect(app.resolve(ABP_IDENTITY_USER_PASSKEY)).toBeInstanceOf(AbpIdentityUserPasskeyService)
      expect(app.resolve(ABP_MANAGE_PROFILE_STATE)).toBeInstanceOf(AbpManageProfileStateService)
      expect(app.resolve(ABP_AUTH_WRAPPER)).toBeInstanceOf(AbpAuthWrapperService)
      expect(app.resolve(ABP_TENANT_BOX)).toBeInstanceOf(AbpTenantBoxService)
      expect(app.resolve(ABP_ACCOUNT_OPTIONS)).toEqual({
        redirectUrl: '/dashboard',
        isPersonalSettingsChangedConfirmationActive: true,
      })
      expect(app.resolve(ABP_RE_LOGIN_CONFIRMATION)).toBe(true)
      expect(app.resolve(AbpProfileService)).toBe(app.resolve(ABP_PROFILE))
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })

  it('keeps ManageProfileState reactive through getProfile$()', () => {
    const state = new AbpManageProfileStateService()
    const profile$ = state.getProfile$()
    const profile: AbpProfileDto = {
      userName: 'alice',
      isExternal: false,
      hasPassword: true,
    }

    expect(state.getProfile()).toBeUndefined()
    state.setProfile(profile)
    expect(state.getProfile()).toEqual(profile)
    expect(profile$.value).toEqual(profile)
    state.clear()
    expect(state.getProfile()).toBeUndefined()
    expect(profile$.value).toBeUndefined()
  })

  it('derives enableLocalLogin and multi-tenancy flags from config state', () => {
    const multiTenancyEnabled = ref<boolean | undefined>(true)
    const setting = ref<string | undefined>()
    const configState = {
      getDeep: () => multiTenancyEnabled.value,
      getSetting: () => setting.value,
    } as unknown as AbpConfigStateService
    const service = new AbpAuthWrapperService(configState)

    expect(service.isMultiTenancyEnabled$.value).toBe(true)
    multiTenancyEnabled.value = undefined
    expect(service.isMultiTenancyEnabled$.value).toBe(false)
    expect(service.enableLocalLogin$.value).toBe(true)
    setting.value = 'False'
    expect(service.enableLocalLogin$.value).toBe(false)
  })

  it('switches or clears the tenant without modal or DOM state', async () => {
    const tenant = ref<AbpCurrentTenant | null>(null)
    const sessionState = {
      getTenant$: () => computed(() => tenant.value),
      setTenant: (next: AbpCurrentTenant | null) => {
        tenant.value = next
      },
    } as unknown as AbpSessionStateService
    let refreshCount = 0
    const refreshAppState = async () => {
      refreshCount += 1
      return {}
    }
    const configState = { refreshAppState } as unknown as AbpConfigStateService
    const found: AbpFindTenantResult = {
      success: true,
      tenantId: 'tenant-1',
      name: 'acme',
      normalizedName: 'ACME',
      isActive: true,
    }
    const switchedNames: string[] = []
    const setTenantByName = async (name: string) => {
      switchedNames.push(name)
      return found
    }
    const service = new AbpTenantBoxService(sessionState, configState, {
      setTenantByName,
    } as unknown as AbpMultiTenancyService)

    await expect(service.switchTenant(' acme ')).resolves.toEqual(found)
    expect(switchedNames).toEqual(['acme'])
    await service.switchTenant('   ')
    expect(tenant.value).toBeNull()
    expect(refreshCount).toBe(1)
  })
})
