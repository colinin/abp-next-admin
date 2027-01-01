/* oxlint-disable typescript/no-unsafe-type-assertion -- Narrow injection-token test doubles are intentional in this spec. */
import type { AbpHttp } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { AbpProfileService } from './profile.service'

describe('AbpProfileService', () => {
  it('covers profile, security settings, upload and download methods', async () => {
    const get = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const post = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const put = vi.fn<(url: string, data?: unknown, options?: unknown) => Promise<unknown>>()
    const del = vi.fn<(url: string, options?: unknown) => Promise<unknown>>()
    const http = { get, post, put, delete: del } as unknown as AbpHttp
    const service = new AbpProfileService(http)
    const input = {} as never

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
    await service.sendChangeEmailCode(input)
    await service.changeEmail(input)
    await service.sendEmailConfirmLink(input)
    await service.confirmEmail(input)
    await service.getAuthenticator()
    await service.verifyAuthenticatorCode(input)
    await service.resetAuthenticator()
    await service.getRecoveryCodeCount()
    await service.resetRecoveryCode()
    await service.changePicture('/tmp/avatar.png')
    await service.getPicture()

    expect(get.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/my-profile',
      '/api/account/my-profile/sessions',
      '/api/account/my-profile/two-factor',
      '/api/account/my-profile/authenticator',
      '/api/account/my-profile/recovery-code-count',
      '/api/account/my-profile/picture',
    ])
    expect(post.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/my-profile/change-password',
      '/api/account/my-profile/send-phone-number-change-code',
      '/api/account/my-profile/send-email-change-code',
      '/api/account/my-profile/send-email-confirm-link',
      '/api/account/my-profile/verify-authenticator-code',
      '/api/account/my-profile/reset-authenticator',
      '/api/account/my-profile/picture',
    ])
    expect(put.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/my-profile',
      '/api/account/my-profile/change-two-factor',
      '/api/account/my-profile/change-phone-number',
      '/api/account/my-profile/change-email',
      '/api/account/my-profile/confirm-email',
      '/api/account/my-profile/reset-recovery-code',
    ])
    expect(del.mock.calls.map(([url]) => url)).toEqual([
      '/api/account/my-profile/sessions/session%2F1/revoke',
    ])
    expect(get.mock.calls[1]?.[1]).toEqual({
      apiName: 'AbpAccount',
      params: {
        device: 'mobile',
        clientId: 'web',
        sorting: 'creationTime desc',
        skipCount: 5,
        maxResultCount: 10,
      },
    })
    expect(post.mock.calls[6]?.slice(1)).toEqual([
      { name: 'file', filePath: '/tmp/avatar.png' },
      { apiName: 'AbpAccount', requestType: 'upload' },
    ])
    expect(get.mock.calls[5]?.[1]).toEqual({
      apiName: 'AbpAccount',
      requestType: 'download',
    })
  })
})
