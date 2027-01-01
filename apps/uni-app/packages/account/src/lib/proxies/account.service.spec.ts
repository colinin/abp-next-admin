/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { AbpAccountService } from './account.service'

describe('AbpAccountService', () => {
  it('maps every account lifecycle method to its AbpAccount endpoint', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = {
      get,
      post,
      put,
      delete: del,
    } as unknown as AbpHttp
    const service = new AbpAccountService(http)
    const input = {} as never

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

    expect(post.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/register',
      '/api/account/send-password-reset-code',
      '/api/account/verify-password-reset-token',
      '/api/account/reset-password',
      '/api/account/wechat/register',
      '/api/account/phone/register',
      '/api/account/phone/send-signin-code',
      '/api/account/email/send-register-code',
      '/api/account/email/verify-register-code',
      '/api/account/email/send-signin-code',
      '/api/account/email/send-confirm-link',
      '/api/account/email/confirm',
      '/api/account/phone/send-register-code',
      '/api/account/phone/send-password-reset-code',
      '/api/account/dynamic-claims/refresh',
    ])
    expect(put.mock.calls.map(([url]) => url)).toEqual(['/api/account/phone/reset-password'])
    expect(get.mock.calls).toEqual([
      [
        '/api/account/two-factor-providers',
        { apiName: 'AbpAccount', params: { userId: 'user-1' } },
      ],
    ])
    expect(post.mock.calls[0]?.[2]).toEqual({ apiName: 'AbpAccount' })
    expect(del).not.toHaveBeenCalled()
  })
})
